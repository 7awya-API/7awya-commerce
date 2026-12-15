begin;

-- Marketplace foundation: seller tenancy, offers, seller-level fulfilment,
-- commission versioning and an immutable double-entry settlement subledger.
-- This migration is additive. Existing single-merchant checkout remains active
-- until a separate, tested marketplace checkout cutover is approved.

create table if not exists public.commerce_sellers (
    id uuid primary key default gen_random_uuid(),
    seller_code text not null unique
        check (seller_code ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
    legal_entity_name text not null,
    display_name_ar text not null,
    display_name_en text not null,
    country_code text not null check (country_code ~ '^[A-Z]{2}$'),
    default_currency_code text not null check (default_currency_code ~ '^[A-Z]{3}$'),
    status text not null default 'pending_review'
        check (status in ('pending_review','active','suspended','closed')),
    verification_status text not null default 'not_started'
        check (verification_status in ('not_started','pending','verified','rejected','expired')),
    support_email text,
    returns_country_code text check (
        returns_country_code is null or returns_country_code ~ '^[A-Z]{2}$'
    ),
    terms_version text,
    terms_accepted_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check ((terms_version is null) = (terms_accepted_at is null))
);

create table if not exists public.commerce_seller_memberships (
    id uuid primary key default gen_random_uuid(),
    seller_id uuid not null references public.commerce_sellers(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    role text not null
        check (role in ('owner','admin','catalog','orders','finance','support')),
    status text not null default 'invited'
        check (status in ('invited','active','suspended','revoked')),
    invited_by uuid references auth.users(id) on delete set null,
    activated_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (seller_id, user_id)
);

create table if not exists public.commerce_seller_verification_cases (
    id uuid primary key default gen_random_uuid(),
    seller_id uuid not null references public.commerce_sellers(id) on delete restrict,
    country_code text not null check (country_code ~ '^[A-Z]{2}$'),
    provider text not null check (length(trim(provider)) between 2 and 80),
    external_case_reference text,
    status text not null default 'pending'
        check (status in ('pending','in_review','verified','rejected','expired','cancelled')),
    reviewer_user_id uuid references auth.users(id) on delete set null,
    reviewed_at timestamptz,
    rejection_code text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (provider, external_case_reference),
    check (
        status <> 'verified'
        or (reviewed_at is not null and reviewer_user_id is not null)
    )
);

create table if not exists public.commerce_product_offers (
    id uuid primary key default gen_random_uuid(),
    seller_id uuid not null references public.commerce_sellers(id) on delete restrict,
    product_id bigint not null references public.commerce_products(id) on delete restrict,
    seller_sku text not null check (length(trim(seller_sku)) between 1 and 120),
    market_country_code text not null check (market_country_code ~ '^[A-Z]{2}$'),
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    unit_price numeric(14,3) not null check (unit_price >= 0),
    compare_at_price numeric(14,3),
    available_quantity integer not null default 0 check (available_quantity >= 0),
    product_condition text not null default 'new'
        check (product_condition in ('new','refurbished','used_like_new','used_good','used_fair')),
    fulfilment_mode text not null default 'seller'
        check (fulfilment_mode in ('seller','marketplace','third_party')),
    status text not null default 'draft'
        check (status in ('draft','pending_review','active','paused','suspended','archived')),
    seller_return_policy_version text,
    seller_warranty_policy_version text,
    published_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (seller_id, seller_sku, market_country_code),
    check (compare_at_price is null or compare_at_price >= unit_price)
);

create table if not exists public.commerce_commission_rules (
    id uuid primary key default gen_random_uuid(),
    rule_code text not null unique
        check (rule_code ~ '^[a-z0-9]+(?:[._-][a-z0-9]+)*$'),
    seller_id uuid references public.commerce_sellers(id) on delete restrict,
    market_country_code text check (
        market_country_code is null or market_country_code ~ '^[A-Z]{2}$'
    ),
    category_id bigint references public.commerce_categories(id) on delete restrict,
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    fixed_fee_per_unit numeric(14,3) not null default 0 check (fixed_fee_per_unit >= 0),
    variable_rate numeric(7,6) not null default 0 check (variable_rate between 0 and 1),
    minimum_item_amount numeric(14,3) not null default 0 check (minimum_item_amount >= 0),
    maximum_item_amount numeric(14,3),
    priority integer not null default 0,
    status text not null default 'draft'
        check (status in ('draft','active','retired')),
    effective_from timestamptz not null,
    effective_until timestamptz,
    contract_reference text,
    created_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (maximum_item_amount is null or maximum_item_amount >= minimum_item_amount),
    check (effective_until is null or effective_until > effective_from)
);

create table if not exists public.commerce_seller_orders (
    id uuid primary key default gen_random_uuid(),
    seller_order_number bigint generated by default as identity unique not null,
    order_id uuid not null references public.commerce_orders(id) on delete restrict,
    seller_id uuid not null references public.commerce_sellers(id) on delete restrict,
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    subtotal numeric(14,3) not null check (subtotal >= 0),
    shipping_total numeric(14,3) not null default 0 check (shipping_total >= 0),
    total numeric(14,3) not null check (total >= 0),
    status text not null default 'pending'
        check (status in ('pending','accepted','processing','shipped','delivered','completed','cancelled','partially_returned','returned','on_hold')),
    fulfilment_mode text not null
        check (fulfilment_mode in ('seller','marketplace','third_party')),
    carrier_code text,
    tracking_reference text,
    shipped_at timestamptz,
    delivered_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (order_id, seller_id)
);

-- Reserve an offer reference for the later checkout cutover, but preserve
-- the current (cart_id, product_id) unique constraint because the live cart
-- RPC uses ON CONFLICT (cart_id, product_id). Multi-offer carts require a
-- coordinated RPC and application release and are intentionally not enabled
-- by this schema-only foundation.
alter table public.commerce_cart_items
    add column if not exists offer_id uuid
    references public.commerce_product_offers(id) on delete restrict;

create index if not exists commerce_cart_items_offer_id_idx
    on public.commerce_cart_items (offer_id)
    where offer_id is not null;

alter table public.commerce_order_items
    add column if not exists offer_id uuid
        references public.commerce_product_offers(id) on delete restrict,
    add column if not exists seller_order_id uuid
        references public.commerce_seller_orders(id) on delete restrict,
    add column if not exists commission_rule_id uuid
        references public.commerce_commission_rules(id) on delete restrict,
    add column if not exists platform_commission_amount numeric(14,3)
        not null default 0 check (platform_commission_amount >= 0);

create table if not exists public.commerce_financial_transactions (
    id uuid primary key default gen_random_uuid(),
    seller_id uuid references public.commerce_sellers(id) on delete restrict,
    seller_order_id uuid references public.commerce_seller_orders(id) on delete restrict,
    order_id uuid references public.commerce_orders(id) on delete restrict,
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    transaction_kind text not null
        check (transaction_kind in (
            'sale','commission','shipping','fulfilment','refund','return',
            'reserve','reserve_release','chargeback','cod_remittance',
            'payout','adjustment','reversal'
        )),
    source_type text not null check (length(trim(source_type)) between 2 and 80),
    source_reference text,
    idempotency_key text not null unique
        check (length(trim(idempotency_key)) between 8 and 180),
    status text not null default 'draft' check (status in ('draft','posted','void')),
    metadata jsonb not null default '{}'::jsonb
        check (jsonb_typeof(metadata) = 'object'),
    created_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    posted_at timestamptz,
    unique (id, currency_code),
    check (
        (status = 'posted' and posted_at is not null)
        or (status <> 'posted' and posted_at is null)
    )
);

create table if not exists public.commerce_financial_entries (
    id uuid primary key default gen_random_uuid(),
    transaction_id uuid not null,
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    ledger_account text not null
        check (ledger_account in (
            'psp_clearing','seller_payable','platform_commission_revenue',
            'refunds_payable','shipping_revenue','fulfilment_expense',
            'reserve_payable','chargeback_expense','cod_clearing',
            'payment_fee_expense','tax_payable','adjustment'
        )),
    entry_side text not null check (entry_side in ('debit','credit')),
    amount numeric(14,3) not null check (amount > 0),
    seller_id uuid references public.commerce_sellers(id) on delete restrict,
    description text not null default '',
    created_at timestamptz not null default now(),
    unique (id, seller_id, currency_code),
    foreign key (transaction_id, currency_code)
        references public.commerce_financial_transactions(id, currency_code)
        on delete restrict
);

create index if not exists commerce_sellers_status_country_idx
    on public.commerce_sellers (status, country_code);

create index if not exists commerce_seller_memberships_user_status_idx
    on public.commerce_seller_memberships (user_id, status);

create index if not exists commerce_seller_verification_status_idx
    on public.commerce_seller_verification_cases (seller_id, status, created_at desc);

create index if not exists commerce_product_offers_public_idx
    on public.commerce_product_offers (market_country_code, currency_code, product_id, unit_price)
    where status = 'active';

create index if not exists commerce_product_offers_seller_status_idx
    on public.commerce_product_offers (seller_id, status, updated_at desc);

create index if not exists commerce_commission_rules_resolution_idx
    on public.commerce_commission_rules (
        status, market_country_code, currency_code, seller_id, category_id,
        priority desc, effective_from desc
    );

create index if not exists commerce_seller_orders_seller_status_idx
    on public.commerce_seller_orders (seller_id, status, created_at desc);

create index if not exists commerce_seller_orders_parent_idx
    on public.commerce_seller_orders (order_id);

create index if not exists commerce_order_items_seller_order_idx
    on public.commerce_order_items (seller_order_id)
    where seller_order_id is not null;

create index if not exists commerce_order_items_offer_idx
    on public.commerce_order_items (offer_id)
    where offer_id is not null;

create index if not exists commerce_financial_transactions_seller_period_idx
    on public.commerce_financial_transactions (seller_id, created_at desc);

create index if not exists commerce_financial_entries_transaction_idx
    on public.commerce_financial_entries (transaction_id);

create index if not exists commerce_financial_entries_seller_account_idx
    on public.commerce_financial_entries (seller_id, ledger_account, created_at desc);

create table if not exists public.commerce_settlement_statements (
    id uuid primary key default gen_random_uuid(),
    statement_number bigint generated by default as identity unique not null,
    seller_id uuid not null references public.commerce_sellers(id) on delete restrict,
    period_start date not null,
    period_end date not null,
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    gross_sales numeric(14,3) not null default 0,
    commission_total numeric(14,3) not null default 0,
    other_fee_total numeric(14,3) not null default 0,
    refunds_total numeric(14,3) not null default 0,
    reserve_total numeric(14,3) not null default 0,
    adjustments_total numeric(14,3) not null default 0,
    net_payable numeric(14,3) not null default 0,
    status text not null default 'draft'
        check (status in ('draft','issued','partially_paid','paid','void')),
    issued_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (seller_id, period_start, period_end, currency_code),
    unique (id, seller_id, currency_code),
    check (period_end >= period_start),
    check (gross_sales >= 0 and commission_total >= 0 and other_fee_total >= 0
        and refunds_total >= 0 and reserve_total >= 0)
);

create table if not exists public.commerce_settlement_statement_entries (
    id uuid primary key default gen_random_uuid(),
    statement_id uuid not null,
    seller_id uuid not null,
    currency_code text not null check (currency_code ~ '^[A-Z]{3}

create table if not exists public.commerce_payout_requests (
    id uuid primary key default gen_random_uuid(),
    statement_id uuid not null,
    seller_id uuid not null references public.commerce_sellers(id) on delete restrict,
    provider text not null check (length(trim(provider)) between 2 and 80),
    connected_account_reference text not null
        check (length(trim(connected_account_reference)) between 2 and 180),
    provider_transfer_reference text,
    idempotency_key text not null unique
        check (length(trim(idempotency_key)) between 8 and 180),
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    amount numeric(14,3) not null check (amount > 0),
    status text not null default 'pending'
        check (status in ('pending','submitted','paid','failed','cancelled','on_hold')),
    failure_code text,
    submitted_at timestamptz,
    paid_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (provider, provider_transfer_reference),
    foreign key (statement_id, seller_id, currency_code)
        references public.commerce_settlement_statements(id, seller_id, currency_code)
        on delete restrict,
    check (
        (status = 'paid' and paid_at is not null)
        or (status <> 'paid' and paid_at is null)
    )
);

create index if not exists commerce_settlement_statements_seller_period_idx
    on public.commerce_settlement_statements (seller_id, period_end desc);

create index if not exists commerce_payout_requests_seller_status_idx
    on public.commerce_payout_requests (seller_id, status, created_at desc);

create table if not exists public.commerce_seller_audit_events (
    id bigint generated always as identity primary key,
    seller_id uuid references public.commerce_sellers(id) on delete restrict,
    actor_user_id uuid references auth.users(id) on delete set null,
    event_type text not null check (length(trim(event_type)) between 2 and 100),
    object_type text not null check (length(trim(object_type)) between 2 and 80),
    object_id text,
    reason_code text,
    request_id text,
    metadata jsonb not null default '{}'::jsonb
        check (jsonb_typeof(metadata) = 'object'),
    created_at timestamptz not null default now()
);

create index if not exists commerce_seller_audit_events_seller_time_idx
    on public.commerce_seller_audit_events (seller_id, created_at desc);

-- A journal becomes immutable when posted. Corrections must be new reversal
-- transactions; never edit or delete a posted transaction or posted entry.
create or replace function public.commerce_guard_marketplace_posted_transaction()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    v_transaction_id uuid;
    v_new_transaction_id uuid;
    v_is_posted boolean;
begin
    if tg_table_name = 'commerce_financial_transactions' then
        if tg_op = 'DELETE' then
            if old.status = 'posted' then
                raise exception 'posted financial transactions are immutable';
            end if;
            return old;
        end if;

        if tg_op = 'UPDATE' and old.status = 'posted' then
            raise exception 'posted financial transactions are immutable';
        end if;
        return new;
    end if;

    if tg_op = 'DELETE' then
        v_transaction_id := old.transaction_id;
    elsif tg_op = 'UPDATE' then
        v_transaction_id := old.transaction_id;
        v_new_transaction_id := new.transaction_id;
    else
        v_transaction_id := new.transaction_id;
    end if;

    select exists (
        select 1
        from public.commerce_financial_transactions t
        where t.status = 'posted'
          and (t.id = v_transaction_id or t.id = v_new_transaction_id)
    ) into v_is_posted;

    if v_is_posted then
        raise exception 'entries in a posted financial transaction are immutable';
    end if;

    if tg_op = 'DELETE' then
        return old;
    end if;
    return new;
end;
$$;

drop trigger if exists commerce_financial_transactions_immutable
    on public.commerce_financial_transactions;
create trigger commerce_financial_transactions_immutable
before update or delete on public.commerce_financial_transactions
for each row execute function public.commerce_guard_marketplace_posted_transaction();

drop trigger if exists commerce_financial_entries_immutable
    on public.commerce_financial_entries;
create trigger commerce_financial_entries_immutable
before insert or update or delete on public.commerce_financial_entries
for each row execute function public.commerce_guard_marketplace_posted_transaction();

create or replace function public.commerce_assert_marketplace_journal_balanced()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    v_transaction_id uuid;
    v_status text;
    v_header_seller_id uuid;
    v_entry_count bigint;
    v_mismatched_seller_count bigint;
    v_debits numeric(18,3);
    v_credits numeric(18,3);
begin
    if tg_table_name = 'commerce_financial_transactions' then
        v_transaction_id := new.id;
    elsif tg_op = 'DELETE' then
        v_transaction_id := old.transaction_id;
    else
        v_transaction_id := new.transaction_id;
    end if;

    select t.status, t.seller_id
    into v_status, v_header_seller_id
    from public.commerce_financial_transactions t
    where t.id = v_transaction_id;

    if v_status is distinct from 'posted' then
        return null;
    end if;

    select
        count(*),
        count(*) filter (where e.seller_id is distinct from v_header_seller_id),
        coalesce(sum(e.amount) filter (where e.entry_side = 'debit'), 0),
        coalesce(sum(e.amount) filter (where e.entry_side = 'credit'), 0)
    into v_entry_count, v_mismatched_seller_count, v_debits, v_credits
    from public.commerce_financial_entries e
    where e.transaction_id = v_transaction_id;

    if v_entry_count < 2 or v_debits <= 0 or v_credits <= 0 or v_debits <> v_credits then
        raise exception 'posted financial transaction must have balanced debit and credit entries';
    end if;

    if v_mismatched_seller_count > 0 then
        raise exception 'financial entry seller does not match its transaction seller';
    end if;

    return null;
end;
$$;

drop trigger if exists commerce_financial_transactions_balance_check
    on public.commerce_financial_transactions;
create constraint trigger commerce_financial_transactions_balance_check
after insert or update on public.commerce_financial_transactions
deferrable initially deferred
for each row execute function public.commerce_assert_marketplace_journal_balanced();

drop trigger if exists commerce_financial_entries_balance_check
    on public.commerce_financial_entries;
create constraint trigger commerce_financial_entries_balance_check
after insert or update or delete on public.commerce_financial_entries
deferrable initially deferred
for each row execute function public.commerce_assert_marketplace_journal_balanced();

-- Audit events are append-only even for privileged server-side writers.
create or replace function public.commerce_reject_seller_audit_mutation()
returns trigger
language plpgsql
set search_path = ''
as $
begin
    raise exception 'seller audit events are append-only';
end;
$;

drop trigger if exists commerce_seller_audit_events_immutable
    on public.commerce_seller_audit_events;
create trigger commerce_seller_audit_events_immutable
before update or delete on public.commerce_seller_audit_events
for each row execute function public.commerce_reject_seller_audit_mutation();

-- Touch timestamps for mutable operational records.
drop trigger if exists commerce_sellers_touch_updated_at on public.commerce_sellers;
create trigger commerce_sellers_touch_updated_at
before update on public.commerce_sellers
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_seller_memberships_touch_updated_at on public.commerce_seller_memberships;
create trigger commerce_seller_memberships_touch_updated_at
before update on public.commerce_seller_memberships
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_seller_verification_cases_touch_updated_at on public.commerce_seller_verification_cases;
create trigger commerce_seller_verification_cases_touch_updated_at
before update on public.commerce_seller_verification_cases
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_product_offers_touch_updated_at on public.commerce_product_offers;
create trigger commerce_product_offers_touch_updated_at
before update on public.commerce_product_offers
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_commission_rules_touch_updated_at on public.commerce_commission_rules;
create trigger commerce_commission_rules_touch_updated_at
before update on public.commerce_commission_rules
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_seller_orders_touch_updated_at on public.commerce_seller_orders;
create trigger commerce_seller_orders_touch_updated_at
before update on public.commerce_seller_orders
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_settlement_statements_touch_updated_at on public.commerce_settlement_statements;
create trigger commerce_settlement_statements_touch_updated_at
before update on public.commerce_settlement_statements
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_payout_requests_touch_updated_at on public.commerce_payout_requests;
create trigger commerce_payout_requests_touch_updated_at
before update on public.commerce_payout_requests
for each row execute function public.commerce_touch_updated_at();

-- All seller, order-splitting and financial data is server-only.
do $$
declare
    table_name text;
begin
    foreach table_name in array array[
        'commerce_sellers',
        'commerce_seller_memberships',
        'commerce_seller_verification_cases',
        'commerce_product_offers',
        'commerce_commission_rules',
        'commerce_seller_orders',
        'commerce_financial_transactions',
        'commerce_financial_entries',
        'commerce_settlement_statements',
        'commerce_settlement_statement_entries',
        'commerce_payout_requests',
        'commerce_seller_audit_events',
        'commerce_cart_items',
        'commerce_order_items'
    ] loop
        execute format('alter table public.%I enable row level security', table_name);
        execute format('alter table public.%I force row level security', table_name);
        execute format('revoke all on table public.%I from public, anon, authenticated', table_name);
        execute format('grant all on table public.%I to service_role', table_name);
    end loop;
end;
$$;

grant usage, select on all sequences in schema public to service_role;

comment on table public.commerce_sellers is
'Verified seller organisations. Seller status and verification state gate offer publication and settlement eligibility.';
comment on table public.commerce_product_offers is
'Seller-owned offer layer over the canonical GARHY product catalogue. Public offer publication is mediated by server functions.';
comment on table public.commerce_seller_orders is
'Seller-specific fulfilment suborders grouped under a customer-facing marketplace order.';
comment on table public.commerce_financial_transactions is
'Immutable marketplace financial journal headers. Posted transactions require balanced double-entry lines.';
comment on table public.commerce_financial_entries is
'Immutable debit/credit ledger lines for seller payable, platform commission, PSP clearing, refunds, reserves and COD reconciliation.';
comment on table public.commerce_settlement_statements is
'Period-based seller financial statements. Totals must be derived from posted ledger entries.';
comment on table public.commerce_payout_requests is
'PSP payout instructions and reconciliation references only; no raw bank credentials or payment secrets are stored.';

commit;
),
    financial_entry_id uuid not null,
    line_type text not null
        check (line_type in ('sale','commission','fee','refund','reserve','release','adjustment','other')),
    amount numeric(14,3) not null check (amount <> 0),
    description text not null default '',
    created_at timestamptz not null default now(),
    foreign key (statement_id, seller_id, currency_code)
        references public.commerce_settlement_statements(id, seller_id, currency_code)
        on delete restrict,
    foreign key (financial_entry_id, seller_id, currency_code)
        references public.commerce_financial_entries(id, seller_id, currency_code)
        on delete restrict,
    unique (financial_entry_id)
);

create table if not exists public.commerce_payout_requests (
    id uuid primary key default gen_random_uuid(),
    statement_id uuid not null
        references public.commerce_settlement_statements(id) on delete restrict,
    seller_id uuid not null references public.commerce_sellers(id) on delete restrict,
    provider text not null check (length(trim(provider)) between 2 and 80),
    connected_account_reference text not null
        check (length(trim(connected_account_reference)) between 2 and 180),
    provider_transfer_reference text,
    idempotency_key text not null unique
        check (length(trim(idempotency_key)) between 8 and 180),
    currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
    amount numeric(14,3) not null check (amount > 0),
    status text not null default 'pending'
        check (status in ('pending','submitted','paid','failed','cancelled','on_hold')),
    failure_code text,
    submitted_at timestamptz,
    paid_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (provider, provider_transfer_reference),
    check (
        (status = 'paid' and paid_at is not null)
        or (status <> 'paid' and paid_at is null)
    )
);

create index if not exists commerce_settlement_statements_seller_period_idx
    on public.commerce_settlement_statements (seller_id, period_end desc);

create index if not exists commerce_payout_requests_seller_status_idx
    on public.commerce_payout_requests (seller_id, status, created_at desc);

create table if not exists public.commerce_seller_audit_events (
    id bigint generated always as identity primary key,
    seller_id uuid references public.commerce_sellers(id) on delete restrict,
    actor_user_id uuid references auth.users(id) on delete set null,
    event_type text not null check (length(trim(event_type)) between 2 and 100),
    object_type text not null check (length(trim(object_type)) between 2 and 80),
    object_id text,
    reason_code text,
    request_id text,
    metadata jsonb not null default '{}'::jsonb
        check (jsonb_typeof(metadata) = 'object'),
    created_at timestamptz not null default now()
);

create index if not exists commerce_seller_audit_events_seller_time_idx
    on public.commerce_seller_audit_events (seller_id, created_at desc);

-- A journal becomes immutable when posted. Corrections must be new reversal
-- transactions; never edit or delete a posted transaction or posted entry.
create or replace function public.commerce_guard_marketplace_posted_transaction()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    v_transaction_id uuid;
    v_new_transaction_id uuid;
    v_is_posted boolean;
begin
    if tg_table_name = 'commerce_financial_transactions' then
        if tg_op = 'DELETE' then
            if old.status = 'posted' then
                raise exception 'posted financial transactions are immutable';
            end if;
            return old;
        end if;

        if tg_op = 'UPDATE' and old.status = 'posted' then
            raise exception 'posted financial transactions are immutable';
        end if;
        return new;
    end if;

    if tg_op = 'DELETE' then
        v_transaction_id := old.transaction_id;
    elsif tg_op = 'UPDATE' then
        v_transaction_id := old.transaction_id;
        v_new_transaction_id := new.transaction_id;
    else
        v_transaction_id := new.transaction_id;
    end if;

    select exists (
        select 1
        from public.commerce_financial_transactions t
        where t.status = 'posted'
          and (t.id = v_transaction_id or t.id = v_new_transaction_id)
    ) into v_is_posted;

    if v_is_posted then
        raise exception 'entries in a posted financial transaction are immutable';
    end if;

    if tg_op = 'DELETE' then
        return old;
    end if;
    return new;
end;
$$;

drop trigger if exists commerce_financial_transactions_immutable
    on public.commerce_financial_transactions;
create trigger commerce_financial_transactions_immutable
before update or delete on public.commerce_financial_transactions
for each row execute function public.commerce_guard_marketplace_posted_transaction();

drop trigger if exists commerce_financial_entries_immutable
    on public.commerce_financial_entries;
create trigger commerce_financial_entries_immutable
before insert or update or delete on public.commerce_financial_entries
for each row execute function public.commerce_guard_marketplace_posted_transaction();

create or replace function public.commerce_assert_marketplace_journal_balanced()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    v_transaction_id uuid;
    v_status text;
    v_entry_count bigint;
    v_debits numeric(18,3);
    v_credits numeric(18,3);
begin
    if tg_table_name = 'commerce_financial_transactions' then
        v_transaction_id := new.id;
    elsif tg_op = 'DELETE' then
        v_transaction_id := old.transaction_id;
    else
        v_transaction_id := new.transaction_id;
    end if;

    select t.status into v_status
    from public.commerce_financial_transactions t
    where t.id = v_transaction_id;

    if v_status is distinct from 'posted' then
        return null;
    end if;

    select
        count(*),
        coalesce(sum(e.amount) filter (where e.entry_side = 'debit'), 0),
        coalesce(sum(e.amount) filter (where e.entry_side = 'credit'), 0)
    into v_entry_count, v_debits, v_credits
    from public.commerce_financial_entries e
    where e.transaction_id = v_transaction_id;

    if v_entry_count < 2 or v_debits <= 0 or v_credits <= 0 or v_debits <> v_credits then
        raise exception 'posted financial transaction must have balanced debit and credit entries';
    end if;

    return null;
end;
$;

drop trigger if exists commerce_financial_transactions_balance_check
    on public.commerce_financial_transactions;
create constraint trigger commerce_financial_transactions_balance_check
after insert or update on public.commerce_financial_transactions
deferrable initially deferred
for each row execute function public.commerce_assert_marketplace_journal_balanced();

drop trigger if exists commerce_financial_entries_balance_check
    on public.commerce_financial_entries;
create constraint trigger commerce_financial_entries_balance_check
after insert or update or delete on public.commerce_financial_entries
deferrable initially deferred
for each row execute function public.commerce_assert_marketplace_journal_balanced();

-- Touch timestamps for mutable operational records.
drop trigger if exists commerce_sellers_touch_updated_at on public.commerce_sellers;
create trigger commerce_sellers_touch_updated_at
before update on public.commerce_sellers
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_seller_memberships_touch_updated_at on public.commerce_seller_memberships;
create trigger commerce_seller_memberships_touch_updated_at
before update on public.commerce_seller_memberships
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_seller_verification_cases_touch_updated_at on public.commerce_seller_verification_cases;
create trigger commerce_seller_verification_cases_touch_updated_at
before update on public.commerce_seller_verification_cases
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_product_offers_touch_updated_at on public.commerce_product_offers;
create trigger commerce_product_offers_touch_updated_at
before update on public.commerce_product_offers
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_commission_rules_touch_updated_at on public.commerce_commission_rules;
create trigger commerce_commission_rules_touch_updated_at
before update on public.commerce_commission_rules
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_seller_orders_touch_updated_at on public.commerce_seller_orders;
create trigger commerce_seller_orders_touch_updated_at
before update on public.commerce_seller_orders
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_settlement_statements_touch_updated_at on public.commerce_settlement_statements;
create trigger commerce_settlement_statements_touch_updated_at
before update on public.commerce_settlement_statements
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists commerce_payout_requests_touch_updated_at on public.commerce_payout_requests;
create trigger commerce_payout_requests_touch_updated_at
before update on public.commerce_payout_requests
for each row execute function public.commerce_touch_updated_at();

-- All seller, order-splitting and financial data is server-only.
do $$
declare
    table_name text;
begin
    foreach table_name in array array[
        'commerce_sellers',
        'commerce_seller_memberships',
        'commerce_seller_verification_cases',
        'commerce_product_offers',
        'commerce_commission_rules',
        'commerce_seller_orders',
        'commerce_financial_transactions',
        'commerce_financial_entries',
        'commerce_settlement_statements',
        'commerce_settlement_statement_entries',
        'commerce_payout_requests',
        'commerce_seller_audit_events',
        'commerce_cart_items',
        'commerce_order_items'
    ] loop
        execute format('alter table public.%I enable row level security', table_name);
        execute format('alter table public.%I force row level security', table_name);
        execute format('revoke all on table public.%I from public, anon, authenticated', table_name);
        execute format('grant all on table public.%I to service_role', table_name);
    end loop;
end;
$$;

grant usage, select on all sequences in schema public to service_role;

comment on table public.commerce_sellers is
'Verified seller organisations. Seller status and verification state gate offer publication and settlement eligibility.';
comment on table public.commerce_product_offers is
'Seller-owned offer layer over the canonical GARHY product catalogue. Public offer publication is mediated by server functions.';
comment on table public.commerce_seller_orders is
'Seller-specific fulfilment suborders grouped under a customer-facing marketplace order.';
comment on table public.commerce_financial_transactions is
'Immutable marketplace financial journal headers. Posted transactions require balanced double-entry lines.';
comment on table public.commerce_financial_entries is
'Immutable debit/credit ledger lines for seller payable, platform commission, PSP clearing, refunds, reserves and COD reconciliation.';
comment on table public.commerce_settlement_statements is
'Period-based seller financial statements. Totals must be derived from posted ledger entries.';
comment on table public.commerce_payout_requests is
'PSP payout instructions and reconciliation references only; no raw bank credentials or payment secrets are stored.';

commit;
