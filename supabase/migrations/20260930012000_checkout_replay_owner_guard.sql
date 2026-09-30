-- Preserve the existing checkout, shipping and idempotency implementation.
-- A replay of an account-owned checkout must keep the same verified owner.
-- Guest checkouts still use their opaque cart capability and null owner.
begin;
do $$
declare
  definition text;
  marker text := 'and c.status = ''converted''';
  guard text := 'and o.customer_id is not distinct from p_customer_id';
begin
  definition := pg_get_functiondef(
    'public.garhy_commerce_checkout(text,jsonb,jsonb,text,text,uuid)'::regprocedure
  );
  if position(guard in definition) > 0 then return; end if;
  if position(marker in definition) = 0 then
    raise exception 'checkout definition requires review before adding replay ownership';
  end if;
  execute replace(definition, marker, marker || E'\n          ' || guard);
end;
$$;
commit;
