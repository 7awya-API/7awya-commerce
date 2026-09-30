-- Complete the existing server-only commerce table boundary; no data changes.
alter table public.commerce_admins force row level security;
