begin;

create schema if not exists legacy_marketplace;
create schema if not exists integration;

comment on schema legacy_marketplace is
'Archived pre-WordPress GT Marketplace schema. Retained for reference and migration only; not exposed to storefront clients.';
comment on schema integration is
'Backend-only GT Marketplace integration control plane. WooCommerce remains the authoritative commerce system.';

do $migration$
declare
    table_name text;
begin
    foreach table_name in array array[
        'addresses',
        'brands',
        'categories',
        'coupons',
        'customers',
        'deposits',
        'flash_deals',
        'notifications',
        'order_items',
        'orders',
        'product_images',
        'products',
        'reviews',
        'wallet_transactions',
        'wishlist'
    ]
    loop
        if to_regclass(format('public.%I', table_name)) is not null then
            execute format('alter table public.%I set schema legacy_marketplace', table_name);
        end if;
    end loop;

    if to_regprocedure('public.update_updated_at()') is not null then
        execute 'alter function public.update_updated_at() set schema legacy_marketplace';
    end if;

    if to_regprocedure('legacy_marketplace.update_updated_at()') is not null then
        execute 'alter function legacy_marketplace.update_updated_at() set search_path = pg_catalog';
    end if;
end
$migration$;

revoke all on schema legacy_marketplace from public, anon, authenticated;
revoke all on all tables in schema legacy_marketplace from public, anon, authenticated;
revoke all on all sequences in schema legacy_marketplace from public, anon, authenticated;
revoke all on all functions in schema legacy_marketplace from public, anon, authenticated;

create table if not exists integration.projects (
    id uuid primary key default gen_random_uuid(),
    project_key text not null unique,
    name text not null,
    canonical_url text not null,
    github_repository text not null,
    commerce_source_of_truth text not null default 'woocommerce'
        check (commerce_source_of_truth = 'woocommerce'),
    integration_status text not null default 'prepared'
        check (integration_status in ('prepared', 'active', 'paused', 'retired')),
    metadata jsonb not null default '{}'::jsonb
        check (jsonb_typeof(metadata) = 'object'),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists integration.entity_links (
    id uuid primary key default gen_random_uuid(),
    project_id uuid not null references integration.projects(id) on delete cascade,
    entity_type text not null,
    wordpress_id bigint not null check (wordpress_id > 0),
    wordpress_site text not null,
    external_reference text,
    content_hash text,
    last_synced_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (project_id, entity_type, wordpress_id)
);

create table if not exists integration.webhook_events (
    id uuid primary key default gen_random_uuid(),
    project_id uuid not null references integration.projects(id) on delete cascade,
    idempotency_key text not null,
    source text not null default 'woocommerce',
    event_type text not null,
    entity_type text,
    entity_id text,
    occurred_at timestamptz,
    payload jsonb not null default '{}'::jsonb
        check (jsonb_typeof(payload) = 'object'),
    signature_verified boolean not null default false,
    processing_status text not null default 'received'
        check (processing_status in ('received', 'processing', 'processed', 'failed', 'ignored')),
    attempts integer not null default 0 check (attempts >= 0),
    last_error text,
    received_at timestamptz not null default now(),
    processed_at timestamptz,
    unique (project_id, idempotency_key)
);

create table if not exists integration.sync_checkpoints (
    project_id uuid not null references integration.projects(id) on delete cascade,
    stream_name text not null,
    cursor_data jsonb not null default '{}'::jsonb
        check (jsonb_typeof(cursor_data) = 'object'),
    last_success_at timestamptz,
    last_failure_at timestamptz,
    last_error text,
    updated_at timestamptz not null default now(),
    primary key (project_id, stream_name)
);

create table if not exists integration.audit_log (
    id bigint generated always as identity primary key,
    project_id uuid references integration.projects(id) on delete set null,
    actor_type text not null,
    action text not null,
    object_type text,
    object_id text,
    request_id text,
    metadata jsonb not null default '{}'::jsonb
        check (jsonb_typeof(metadata) = 'object'),
    created_at timestamptz not null default now()
);

create index if not exists entity_links_external_reference_idx
    on integration.entity_links (project_id, entity_type, external_reference)
    where external_reference is not null;
create index if not exists entity_links_last_synced_at_idx
    on integration.entity_links (last_synced_at);
create index if not exists webhook_events_status_received_idx
    on integration.webhook_events (processing_status, received_at);
create index if not exists webhook_events_entity_idx
    on integration.webhook_events (entity_type, entity_id)
    where entity_type is not null and entity_id is not null;
create index if not exists audit_log_project_created_idx
    on integration.audit_log (project_id, created_at desc);

create or replace function integration.touch_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $function$
begin
    new.updated_at = now();
    return new;
end;
$function$;

revoke all on function integration.touch_updated_at() from public, anon, authenticated;

drop trigger if exists projects_touch_updated_at on integration.projects;
create trigger projects_touch_updated_at
before update on integration.projects
for each row execute function integration.touch_updated_at();

drop trigger if exists entity_links_touch_updated_at on integration.entity_links;
create trigger entity_links_touch_updated_at
before update on integration.entity_links
for each row execute function integration.touch_updated_at();

drop trigger if exists sync_checkpoints_touch_updated_at on integration.sync_checkpoints;
create trigger sync_checkpoints_touch_updated_at
before update on integration.sync_checkpoints
for each row execute function integration.touch_updated_at();

insert into integration.projects (
    project_key,
    name,
    canonical_url,
    github_repository,
    commerce_source_of_truth,
    integration_status,
    metadata
) values (
    'gt-marketplace',
    'GT Marketplace',
    'https://garhy.ai',
    'Garhy-tech/gt-marketplace-wordpress',
    'woocommerce',
    'prepared',
    jsonb_build_object(
        'company', 'GARHY TECH',
        'default_locale', 'ar',
        'default_direction', 'rtl',
        'secondary_locale', 'en',
        'secondary_direction', 'ltr',
        'hosting_configured', false,
        'runtime_link_configured', false
    )
)
on conflict (project_key) do update set
    name = excluded.name,
    canonical_url = excluded.canonical_url,
    github_repository = excluded.github_repository,
    commerce_source_of_truth = excluded.commerce_source_of_truth,
    metadata = integration.projects.metadata || excluded.metadata,
    updated_at = now();

revoke all on schema integration from public, anon, authenticated;
revoke all on all tables in schema integration from public, anon, authenticated;
revoke all on all sequences in schema integration from public, anon, authenticated;
revoke all on all functions in schema integration from public, anon, authenticated;

grant usage on schema integration to service_role;
grant all on all tables in schema integration to service_role;
grant all on all sequences in schema integration to service_role;
grant execute on all functions in schema integration to service_role;

alter default privileges in schema integration revoke all on tables from public, anon, authenticated;
alter default privileges in schema integration revoke all on sequences from public, anon, authenticated;
alter default privileges in schema integration revoke execute on functions from public, anon, authenticated;
alter default privileges in schema integration grant all on tables to service_role;
alter default privileges in schema integration grant all on sequences to service_role;
alter default privileges in schema integration grant execute on functions to service_role;

comment on table integration.projects is
'Registry for GT Marketplace integrations. WooCommerce is the authoritative commerce system.';
comment on table integration.entity_links is
'Non-authoritative mapping between WordPress/WooCommerce identifiers and external references.';
comment on table integration.webhook_events is
'Idempotent backend-only event inbox. Payloads are never exposed to browser clients.';
comment on table integration.sync_checkpoints is
'Synchronization cursors and operational status, not commerce records.';
comment on table integration.audit_log is
'Backend integration audit trail; excludes credentials and payment secrets.';

commit;
