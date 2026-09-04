begin;

create or replace function public.garhy_commerce_add_item(
    p_token_hash text,
    p_product_id bigint,
    p_quantity integer,
    p_currency_code text default 'OMR'
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
    v_cart_id uuid;
    v_cart_currency text;
    v_product_currency text;
    v_stock integer;
    v_current integer;
begin
    if p_quantity < 1 or p_quantity > 9999 then
        raise exception 'invalid quantity';
    end if;

    v_cart_id := public.garhy_commerce_ensure_cart(p_token_hash, upper(p_currency_code));

    select c.currency_code into v_cart_currency
    from public.commerce_carts c
    where c.id = v_cart_id and c.status = 'active'
    for update;
    if v_cart_currency is null then raise exception 'cart unavailable'; end if;

    select p.stock_quantity, p.currency_code
      into v_stock, v_product_currency
    from public.commerce_products p
    where p.id = p_product_id and p.is_active = true and p.status = 'active'
    for update;

    if v_stock is null then
        raise exception 'product unavailable';
    end if;
    if v_product_currency <> v_cart_currency then
        raise exception 'mixed cart currencies are not supported';
    end if;

    select i.quantity into v_current
    from public.commerce_cart_items i
    where i.cart_id = v_cart_id and i.product_id = p_product_id
    for update;

    v_current := coalesce(v_current, 0) + p_quantity;
    if v_current > v_stock then
        raise exception 'insufficient stock';
    end if;

    insert into public.commerce_cart_items (cart_id, product_id, quantity)
    values (v_cart_id, p_product_id, p_quantity)
    on conflict (cart_id, product_id) do update
       set quantity = public.commerce_cart_items.quantity + excluded.quantity,
           updated_at = now();

    return v_cart_id;
end;
$$;

revoke all on function public.garhy_commerce_add_item(text,bigint,integer,text) from public, anon, authenticated;
grant execute on function public.garhy_commerce_add_item(text,bigint,integer,text) to service_role;

commit;
