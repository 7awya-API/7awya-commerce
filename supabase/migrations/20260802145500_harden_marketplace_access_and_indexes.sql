begin;

-- Internal schemas are server-only. Browser roles receive no direct schema,
-- table, sequence, or function privileges.
revoke all on schema legacy_marketplace from public, anon, authenticated;
revoke all on all tables in schema legacy_marketplace from public, anon, authenticated;
revoke all on all sequences in schema legacy_marketplace from public, anon, authenticated;
revoke all on all functions in schema legacy_marketplace from public, anon, authenticated;

grant usage on schema legacy_marketplace to service_role;
grant all privileges on all tables in schema legacy_marketplace to service_role;
grant all privileges on all sequences in schema legacy_marketplace to service_role;
grant execute on all functions in schema legacy_marketplace to service_role;

revoke all on schema integration from public, anon, authenticated;
revoke all on all tables in schema integration from public, anon, authenticated;
revoke all on all sequences in schema integration from public, anon, authenticated;
revoke all on all functions in schema integration from public, anon, authenticated;

grant usage on schema integration to service_role;
grant all privileges on all tables in schema integration to service_role;
grant all privileges on all sequences in schema integration to service_role;
grant execute on all functions in schema integration to service_role;

alter default privileges in schema legacy_marketplace revoke all on tables from public, anon, authenticated;
alter default privileges in schema legacy_marketplace revoke all on sequences from public, anon, authenticated;
alter default privileges in schema legacy_marketplace revoke execute on functions from public, anon, authenticated;
alter default privileges in schema integration revoke all on tables from public, anon, authenticated;
alter default privileges in schema integration revoke all on sequences from public, anon, authenticated;
alter default privileges in schema integration revoke execute on functions from public, anon, authenticated;

-- Defense in depth for every legacy table.
alter table legacy_marketplace.product_images enable row level security;

alter table legacy_marketplace.addresses force row level security;
alter table legacy_marketplace.brands force row level security;
alter table legacy_marketplace.categories force row level security;
alter table legacy_marketplace.coupons force row level security;
alter table legacy_marketplace.customers force row level security;
alter table legacy_marketplace.deposits force row level security;
alter table legacy_marketplace.flash_deals force row level security;
alter table legacy_marketplace.notifications force row level security;
alter table legacy_marketplace.order_items force row level security;
alter table legacy_marketplace.orders force row level security;
alter table legacy_marketplace.product_images force row level security;
alter table legacy_marketplace.products force row level security;
alter table legacy_marketplace.reviews force row level security;
alter table legacy_marketplace.wallet_transactions force row level security;
alter table legacy_marketplace.wishlist force row level security;

-- Remove broad legacy policies that permitted every operation on owner rows.
drop policy if exists customer_own_addresses on legacy_marketplace.addresses;
drop policy if exists public_read_brands on legacy_marketplace.brands;
drop policy if exists public_read_categories on legacy_marketplace.categories;
drop policy if exists customer_own_profile on legacy_marketplace.customers;
drop policy if exists customer_own_deposits on legacy_marketplace.deposits;
drop policy if exists public_read_flash_deals on legacy_marketplace.flash_deals;
drop policy if exists customer_own_notifications on legacy_marketplace.notifications;
drop policy if exists customer_own_orders on legacy_marketplace.orders;
drop policy if exists public_read_products on legacy_marketplace.products;
drop policy if exists public_read_reviews on legacy_marketplace.reviews;
drop policy if exists customer_own_wallet on legacy_marketplace.wallet_transactions;
drop policy if exists customer_own_wishlist on legacy_marketplace.wishlist;

-- Catalogue access is read-only and limited to publishable records.
create policy catalogue_read_brands
on legacy_marketplace.brands
for select to anon, authenticated
using (true);

create policy catalogue_read_categories
on legacy_marketplace.categories
for select to anon, authenticated
using (is_active is true);

create policy catalogue_read_products
on legacy_marketplace.products
for select to anon, authenticated
using (is_active is true);

create policy catalogue_read_product_images
on legacy_marketplace.product_images
for select to anon, authenticated
using (
  exists (
    select 1
    from legacy_marketplace.products p
    where p.id = product_images.product_id
      and p.is_active is true
  )
);

create policy catalogue_read_flash_deals
on legacy_marketplace.flash_deals
for select to anon, authenticated
using (
  is_active is true
  and starts_at <= now()
  and ends_at > now()
);

create policy catalogue_read_verified_reviews
on legacy_marketplace.reviews
for select to anon, authenticated
using (is_verified is true);

-- Customer data is readable only by its authenticated owner. Sensitive writes
-- remain server-only through service_role.
create policy owner_read_customer_profile
on legacy_marketplace.customers
for select to authenticated
using (id = (select auth.uid()));

create policy owner_read_addresses
on legacy_marketplace.addresses
for select to authenticated
using (customer_id = (select auth.uid()));

create policy owner_read_orders
on legacy_marketplace.orders
for select to authenticated
using (customer_id = (select auth.uid()));

create policy owner_read_order_items
on legacy_marketplace.order_items
for select to authenticated
using (
  exists (
    select 1
    from legacy_marketplace.orders o
    where o.id = order_items.order_id
      and o.customer_id = (select auth.uid())
  )
);

create policy owner_read_deposits
on legacy_marketplace.deposits
for select to authenticated
using (customer_id = (select auth.uid()));

create policy owner_read_wallet_transactions
on legacy_marketplace.wallet_transactions
for select to authenticated
using (customer_id = (select auth.uid()));

create policy owner_read_wishlist
on legacy_marketplace.wishlist
for select to authenticated
using (customer_id = (select auth.uid()));

create policy owner_read_notifications
on legacy_marketplace.notifications
for select to authenticated
using (customer_id = (select auth.uid()));

-- Coupon validation is server-side only.
create policy deny_client_coupon_access
on legacy_marketplace.coupons
for all to anon, authenticated
using (false)
with check (false);

-- Cover foreign keys used by ownership policies and relational operations.
create index if not exists addresses_customer_id_idx
  on legacy_marketplace.addresses (customer_id);
create index if not exists flash_deals_product_id_idx
  on legacy_marketplace.flash_deals (product_id);
create index if not exists notifications_customer_id_idx
  on legacy_marketplace.notifications (customer_id);
create index if not exists order_items_order_id_idx
  on legacy_marketplace.order_items (order_id);
create index if not exists order_items_product_id_idx
  on legacy_marketplace.order_items (product_id);
create index if not exists orders_address_id_idx
  on legacy_marketplace.orders (address_id);
create index if not exists product_images_product_id_idx
  on legacy_marketplace.product_images (product_id);
create index if not exists reviews_customer_id_idx
  on legacy_marketplace.reviews (customer_id);
create index if not exists wishlist_product_id_idx
  on legacy_marketplace.wishlist (product_id);

commit;
