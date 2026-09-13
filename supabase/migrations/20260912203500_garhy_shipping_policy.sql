begin;

alter table public.commerce_shipping_rates
    add column if not exists minimum_subtotal numeric(14,3) not null default 0
        check (minimum_subtotal >= 0);

comment on column public.commerce_shipping_rates.minimum_subtotal is
'Lowest authoritative cart subtotal, in the rate currency, for which this shipping rate is eligible.';

create or replace function public.garhy_commerce_select_shipping_rate(
    p_token_hash text,
    p_rate_id bigint
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
    v_cart_id uuid;
    v_country text;
    v_currency text;
    v_subtotal numeric(14,3) := 0;
begin
    select c.id,
           upper(coalesce(c.shipping_address->>'country','')),
           c.currency_code
      into v_cart_id, v_country, v_currency
    from public.commerce_carts c
    where c.token_hash = p_token_hash and c.status = 'active'
    for update;

    if v_cart_id is null then raise exception 'cart not found'; end if;
    if v_country !~ '^[A-Z]{2}$' then raise exception 'shipping country is required'; end if;

    select coalesce(sum(p.price * i.quantity), 0)::numeric(14,3)
      into v_subtotal
    from public.commerce_cart_items i
    join public.commerce_products p on p.id = i.product_id
    where i.cart_id = v_cart_id;

    if not exists (
        select 1
        from public.commerce_shipping_rates r
        where r.id = p_rate_id
          and r.is_active = true
          and r.country_code = v_country
          and r.currency_code = v_currency
          and v_subtotal >= r.minimum_subtotal
    ) then
        raise exception 'shipping rate unavailable';
    end if;

    update public.commerce_carts
    set selected_shipping_rate_id = p_rate_id, updated_at = now()
    where id = v_cart_id;

    return v_cart_id;
end;
$$;

revoke all on function public.garhy_commerce_select_shipping_rate(text,bigint) from public, anon, authenticated;
grant execute on function public.garhy_commerce_select_shipping_rate(text,bigint) to service_role;

-- Egypt: free delivery for every order.
insert into public.commerce_shipping_rates (
    country_code,name_ar,name_en,description_ar,description_en,
    delivery_time_ar,delivery_time_en,price,currency_code,display_order,is_active,minimum_subtotal
)
select 'EG','توصيل مجاني داخل مصر','Free delivery in Egypt',
       'توصيل مجاني لجميع الطلبات داخل مصر.','Free delivery for all orders in Egypt.',
       '','',0,'OMR',10,true,0
where not exists (
    select 1 from public.commerce_shipping_rates
    where country_code='EG' and currency_code='OMR' and price=0 and minimum_subtotal=0 and is_active=true
);

-- GCC: free only when authoritative subtotal is strictly greater than OMR 200.
insert into public.commerce_shipping_rates (
    country_code,name_ar,name_en,description_ar,description_en,
    delivery_time_ar,delivery_time_en,price,currency_code,display_order,is_active,minimum_subtotal
)
select code,'توصيل مجاني للطلبات المؤهلة','Free delivery for eligible orders',
       'مجاني للطلبات التي تتجاوز قيمتها 200 ريال عماني.','Free for orders with subtotal above OMR 200.',
       '','',0,'OMR',10,true,200.001
from unnest(array['OM','SA','AE','KW','QA','BH']) as code
where not exists (
    select 1 from public.commerce_shipping_rates r
    where r.country_code=code and r.currency_code='OMR' and r.price=0
      and r.minimum_subtotal=200.001 and r.is_active=true
);

commit;