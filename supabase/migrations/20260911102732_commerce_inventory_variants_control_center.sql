create table if not exists public.commerce_product_variants (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.commerce_products(id) on delete cascade,
  sku text,
  title_ar text not null default '',
  title_en text not null default '',
  option_values jsonb not null default '{}'::jsonb,
  price_delta numeric(14,3) not null default 0,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint commerce_product_variants_options_object check (jsonb_typeof(option_values) = 'object')
);

create unique index if not exists commerce_product_variants_sku_uidx
  on public.commerce_product_variants (lower(sku))
  where sku is not null and btrim(sku) <> '';
create index if not exists commerce_product_variants_product_idx
  on public.commerce_product_variants (product_id, is_active, id);

create table if not exists public.commerce_inventory_ledger (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.commerce_products(id) on delete restrict,
  variant_id bigint references public.commerce_product_variants(id) on delete set null,
  delta integer not null check (delta <> 0),
  quantity_before integer not null check (quantity_before >= 0),
  quantity_after integer not null check (quantity_after >= 0),
  reason text not null check (reason in ('adjustment','restock','sale','return','cancellation','damage','correction','import')),
  note text,
  actor_id uuid,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);
create index if not exists commerce_inventory_ledger_product_idx
  on public.commerce_inventory_ledger (product_id, created_at desc, id desc);
create index if not exists commerce_inventory_ledger_variant_idx
  on public.commerce_inventory_ledger (variant_id, created_at desc, id desc)
  where variant_id is not null;

alter table public.commerce_product_variants enable row level security;
alter table public.commerce_inventory_ledger enable row level security;

revoke all on table public.commerce_product_variants from anon, authenticated;
revoke all on table public.commerce_inventory_ledger from anon, authenticated;
grant select, insert, update, delete on table public.commerce_product_variants to service_role;
grant select, insert on table public.commerce_inventory_ledger to service_role;
grant usage, select on sequence public.commerce_product_variants_id_seq to service_role;
grant usage, select on sequence public.commerce_inventory_ledger_id_seq to service_role;

drop trigger if exists commerce_product_variants_touch_updated_at on public.commerce_product_variants;
create trigger commerce_product_variants_touch_updated_at
before update on public.commerce_product_variants
for each row execute function public.commerce_touch_updated_at();

create or replace function public.commerce_sync_product_stock_from_variants()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_product_id bigint;
  v_old_product_id bigint;
begin
  v_product_id := case when tg_op = 'DELETE' then old.product_id else new.product_id end;
  v_old_product_id := case when tg_op = 'UPDATE' then old.product_id else null end;

  update public.commerce_products p
  set stock_quantity = coalesce((
    select sum(v.stock_quantity)::integer
    from public.commerce_product_variants v
    where v.product_id = v_product_id and v.is_active
  ), 0)
  where p.id = v_product_id;

  if v_old_product_id is not null and v_old_product_id <> v_product_id then
    update public.commerce_products p
    set stock_quantity = coalesce((
      select sum(v.stock_quantity)::integer
      from public.commerce_product_variants v
      where v.product_id = v_old_product_id and v.is_active
    ), 0)
    where p.id = v_old_product_id;
  end if;

  return null;
end;
$$;

revoke all on function public.commerce_sync_product_stock_from_variants() from public, anon, authenticated;
grant execute on function public.commerce_sync_product_stock_from_variants() to service_role;

drop trigger if exists commerce_product_variants_sync_product_stock on public.commerce_product_variants;
create trigger commerce_product_variants_sync_product_stock
after insert or update of stock_quantity, is_active, product_id or delete on public.commerce_product_variants
for each row execute function public.commerce_sync_product_stock_from_variants();

create or replace function public.commerce_adjust_inventory(
  p_product_id bigint,
  p_delta integer,
  p_reason text,
  p_actor_id uuid default null,
  p_variant_id bigint default null,
  p_note text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns table (
  product_id bigint,
  variant_id bigint,
  quantity_before integer,
  quantity_after integer
)
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_before integer;
  v_after integer;
begin
  if p_delta = 0 then
    raise exception 'inventory delta must be non-zero';
  end if;
  if p_reason not in ('adjustment','restock','sale','return','cancellation','damage','correction','import') then
    raise exception 'invalid inventory reason';
  end if;
  if jsonb_typeof(coalesce(p_metadata, '{}'::jsonb)) <> 'object' then
    raise exception 'inventory metadata must be a JSON object';
  end if;

  if p_variant_id is null then
    if exists (
      select 1 from public.commerce_product_variants v
      where v.product_id = p_product_id and v.is_active
    ) then
      raise exception 'variant-managed product requires variant_id';
    end if;

    select p.stock_quantity into v_before
    from public.commerce_products p
    where p.id = p_product_id
    for update;
    if not found then raise exception 'product not found'; end if;

    v_after := v_before + p_delta;
    if v_after < 0 then raise exception 'insufficient inventory'; end if;

    update public.commerce_products p
    set stock_quantity = v_after
    where p.id = p_product_id;
  else
    select v.stock_quantity into v_before
    from public.commerce_product_variants v
    where v.id = p_variant_id and v.product_id = p_product_id
    for update;
    if not found then raise exception 'variant not found for product'; end if;

    v_after := v_before + p_delta;
    if v_after < 0 then raise exception 'insufficient inventory'; end if;

    update public.commerce_product_variants v
    set stock_quantity = v_after
    where v.id = p_variant_id and v.product_id = p_product_id;
  end if;

  insert into public.commerce_inventory_ledger (
    product_id, variant_id, delta, quantity_before, quantity_after, reason, note, actor_id, metadata
  ) values (
    p_product_id, p_variant_id, p_delta, v_before, v_after, p_reason, nullif(btrim(coalesce(p_note, '')), ''), p_actor_id, coalesce(p_metadata, '{}'::jsonb)
  );

  return query select p_product_id, p_variant_id, v_before, v_after;
end;
$$;

revoke all on function public.commerce_adjust_inventory(bigint, integer, text, uuid, bigint, text, jsonb) from public, anon, authenticated;
grant execute on function public.commerce_adjust_inventory(bigint, integer, text, uuid, bigint, text, jsonb) to service_role;
