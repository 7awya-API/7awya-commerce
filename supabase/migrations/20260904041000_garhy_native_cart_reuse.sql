begin;

-- A client cart token identifies the current active cart session, not a lifetime
-- order identity. After checkout the old cart is converted and retained for
-- audit/history, while a later shopping session may safely reuse the same
-- opaque browser token and receive a new active cart.
alter table public.commerce_carts
    drop constraint if exists commerce_carts_token_hash_key;

create unique index if not exists commerce_carts_active_token_hash_uidx
    on public.commerce_carts (token_hash)
    where status = 'active';

create index if not exists commerce_carts_token_history_idx
    on public.commerce_carts (token_hash, created_at desc);

create or replace function public.garhy_commerce_ensure_cart(
    p_token_hash text,
    p_currency_code text default 'OMR'
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
    v_cart_id uuid;
begin
    if p_token_hash !~ '^[0-9a-f]{64}$' then
        raise exception 'invalid cart token hash';
    end if;
    if upper(p_currency_code) !~ '^[A-Z]{3}$' then
        raise exception 'invalid currency code';
    end if;

    select c.id into v_cart_id
    from public.commerce_carts c
    where c.token_hash = p_token_hash
      and c.status = 'active'
    order by c.created_at desc
    limit 1;

    if v_cart_id is null then
        insert into public.commerce_carts (token_hash, currency_code)
        values (p_token_hash, upper(p_currency_code))
        on conflict (token_hash) where status = 'active'
        do update set updated_at = now()
        returning id into v_cart_id;
    end if;

    return v_cart_id;
end;
$$;

revoke all on function public.garhy_commerce_ensure_cart(text,text) from public, anon, authenticated;
grant execute on function public.garhy_commerce_ensure_cart(text,text) to service_role;

comment on index public.commerce_carts_active_token_hash_uidx is
'Only one active cart may exist for an opaque token hash; converted/abandoned carts remain immutable history.';

commit;
