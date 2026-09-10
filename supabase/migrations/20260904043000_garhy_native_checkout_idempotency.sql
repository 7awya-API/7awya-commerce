begin;

alter table public.commerce_orders
    add column if not exists source_cart_id uuid references public.commerce_carts(id) on delete restrict;

create unique index if not exists commerce_orders_source_cart_uidx
    on public.commerce_orders (source_cart_id)
    where source_cart_id is not null;

create or replace function public.garhy_commerce_checkout(
    p_token_hash text,
    p_billing_address jsonb,
    p_shipping_address jsonb,
    p_payment_method_id text,
    p_customer_note text default '',
    p_customer_id uuid default null
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
    v_cart public.commerce_carts%rowtype;
    v_existing record;
    v_item record;
    v_subtotal numeric(14,3) := 0;
    v_shipping numeric(14,3) := 0;
    v_total numeric(14,3);
    v_requires_shipping boolean := false;
    v_order_id uuid;
    v_order_number bigint;
    v_order_key text;
    v_email text;
    v_country text;
begin
    if p_token_hash !~ '^[0-9a-f]{64}$' then
        raise exception 'invalid cart token hash';
    end if;

    select * into v_cart
    from public.commerce_carts c
    where c.token_hash = p_token_hash and c.status = 'active'
    order by c.created_at desc
    limit 1
    for update;

    -- Safe retry after a response loss: a converted cart with an attached order
    -- is the authoritative result for this token. Return it instead of creating
    -- a duplicate order.
    if v_cart.id is null then
        select o.order_number, o.order_key, o.status, o.payment_status
          into v_existing
        from public.commerce_carts c
        join public.commerce_orders o on o.source_cart_id = c.id
        where c.token_hash = p_token_hash
          and c.status = 'converted'
        order by c.updated_at desc, o.created_at desc
        limit 1;

        if v_existing.order_number is not null then
            return jsonb_build_object(
                'order_id', v_existing.order_number,
                'order_key', v_existing.order_key,
                'status', v_existing.status,
                'payment_status', v_existing.payment_status,
                'redirect_url', '',
                'idempotent_replay', true
            );
        end if;
        raise exception 'cart not found';
    end if;

    if not exists (select 1 from public.commerce_cart_items i where i.cart_id = v_cart.id) then
        raise exception 'cart is empty';
    end if;

    if not exists (
        select 1 from public.commerce_payment_methods m
        where m.id = p_payment_method_id
          and m.is_active = true
          and m.headless_supported = true
          and m.requires_fields = false
    ) then
        raise exception 'payment method unavailable';
    end if;

    if jsonb_typeof(p_billing_address) <> 'object' or jsonb_typeof(p_shipping_address) <> 'object' then
        raise exception 'invalid address payload';
    end if;

    v_email := lower(trim(coalesce(p_billing_address->>'email','')));
    if v_email = '' or position('@' in v_email) <= 1 then
        raise exception 'valid email is required';
    end if;

    for v_item in
        select i.id, i.product_id, i.quantity, p.sku, p.title_en, p.title_ar,
               p.price, p.stock_quantity, p.requires_shipping, p.is_active, p.status,
               p.primary_image_url, p.currency_code
        from public.commerce_cart_items i
        join public.commerce_products p on p.id = i.product_id
        where i.cart_id = v_cart.id
        order by p.id
        for update of p
    loop
        if v_item.is_active is not true or v_item.status <> 'active' then
            raise exception 'product unavailable';
        end if;
        if v_item.quantity > v_item.stock_quantity then
            raise exception 'insufficient stock';
        end if;
        if v_item.currency_code <> v_cart.currency_code then
            raise exception 'mixed cart currencies are not supported';
        end if;
        v_subtotal := v_subtotal + (v_item.price * v_item.quantity);
        v_requires_shipping := v_requires_shipping or v_item.requires_shipping;
    end loop;

    if v_requires_shipping then
        v_country := upper(coalesce(p_shipping_address->>'country',''));
        if v_country !~ '^[A-Z]{2}$' then
            raise exception 'shipping country is required';
        end if;

        select r.price into v_shipping
        from public.commerce_shipping_rates r
        where r.id = v_cart.selected_shipping_rate_id
          and r.is_active = true
          and r.country_code = v_country
          and r.currency_code = v_cart.currency_code;

        if v_shipping is null then
            raise exception 'shipping rate is required';
        end if;
    end if;

    v_total := v_subtotal + coalesce(v_shipping, 0);

    insert into public.commerce_orders (
        source_cart_id, customer_id, email, currency_code, subtotal, shipping_total, total,
        billing_address, shipping_address, shipping_rate_id, payment_method_id,
        customer_note, status, payment_status
    ) values (
        v_cart.id, p_customer_id, v_email, v_cart.currency_code, v_subtotal, coalesce(v_shipping,0), v_total,
        p_billing_address, p_shipping_address,
        case when v_requires_shipping then v_cart.selected_shipping_rate_id else null end,
        p_payment_method_id, left(coalesce(p_customer_note,''), 1000), 'pending', 'pending'
    ) returning id, order_number, order_key into v_order_id, v_order_number, v_order_key;

    insert into public.commerce_order_items (
        order_id, product_id, sku, product_name, quantity, unit_price, line_total, product_snapshot
    )
    select v_order_id, p.id, p.sku, p.title_en, i.quantity, p.price, p.price * i.quantity,
           jsonb_build_object(
             'slug', p.slug,
             'title_ar', p.title_ar,
             'title_en', p.title_en,
             'brand_name', p.brand_name,
             'image_url', p.primary_image_url,
             'currency_code', p.currency_code
           )
    from public.commerce_cart_items i
    join public.commerce_products p on p.id = i.product_id
    where i.cart_id = v_cart.id;

    update public.commerce_products p
    set stock_quantity = p.stock_quantity - i.quantity,
        updated_at = now()
    from public.commerce_cart_items i
    where i.cart_id = v_cart.id and i.product_id = p.id;

    update public.commerce_carts
    set status = 'converted',
        billing_address = p_billing_address,
        shipping_address = p_shipping_address,
        customer_id = coalesce(p_customer_id, customer_id),
        updated_at = now()
    where id = v_cart.id;

    insert into public.commerce_audit_log (actor_type, actor_id, action, object_type, object_id, metadata)
    values (
        'checkout', p_customer_id::text, 'order.created', 'order', v_order_id::text,
        jsonb_build_object('order_number', v_order_number, 'cart_id', v_cart.id)
    );

    return jsonb_build_object(
        'order_id', v_order_number,
        'order_key', v_order_key,
        'status', 'pending',
        'payment_status', 'pending',
        'redirect_url', '',
        'idempotent_replay', false
    );
end;
$$;

revoke all on function public.garhy_commerce_checkout(text,jsonb,jsonb,text,text,uuid) from public, anon, authenticated;
grant execute on function public.garhy_commerce_checkout(text,jsonb,jsonb,text,text,uuid) to service_role;

comment on column public.commerce_orders.source_cart_id is
'Idempotency and audit link to the exact cart transaction that produced the order.';

commit;
