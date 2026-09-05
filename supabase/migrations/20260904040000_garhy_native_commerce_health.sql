begin;

create or replace function public.garhy_commerce_health()
returns jsonb
language sql
stable
set search_path = ''
as $$
    select jsonb_build_object(
        'schema_version', 1,
        'active_products', (
            select count(*)
            from public.commerce_products p
            where p.is_active = true and p.status = 'active'
        ),
        'active_categories', (
            select count(*)
            from public.commerce_categories c
            where c.is_active = true
        ),
        'eligible_payment_methods', (
            select count(*)
            from public.commerce_payment_methods m
            where m.is_active = true
              and m.headless_supported = true
              and m.requires_fields = false
        ),
        'shippable_products', (
            select count(*)
            from public.commerce_products p
            where p.is_active = true
              and p.status = 'active'
              and p.requires_shipping = true
        ),
        'active_shipping_rates', (
            select count(*)
            from public.commerce_shipping_rates r
            where r.is_active = true
        )
    );
$$;

revoke all on function public.garhy_commerce_health() from public, anon, authenticated;
grant execute on function public.garhy_commerce_health() to service_role;

comment on function public.garhy_commerce_health() is
'Read-only GARHY Commerce production readiness contract. It reports counts only and never mutates cart, order, payment or inventory state.';

commit;
