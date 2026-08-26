-- GARHY Payments standalone Supabase bootstrap
-- Source snapshot: Mostafa-Amira-Wedding (zuvcvsrmrhgybgwkuvfo), 2026-08-27
-- Purpose: reproduce the existing bank-transfer receipt backend in a dedicated project.
-- This file is additive. It does not remove or mutate the current production backend.

begin;

create table if not exists public.bank_transfer_submissions (
  id uuid primary key default gen_random_uuid(),
  public_reference uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  payer_name text not null,
  sender_account_name text not null,
  sender_bank text,
  contact_phone text not null,
  payment_method text not null,
  destination_currency text not null,
  destination_reference text not null,
  amount numeric(14,2) not null,
  transfer_date timestamptz,
  transfer_reference text,
  receipt_object_path text not null,
  receipt_original_name text,
  receipt_mime_type text,
  receipt_size_bytes bigint,
  is_third_party boolean not null default false,
  terms_accepted boolean not null,
  terms_version text not null default '2026-08-22-v1',
  status text not null default 'pending',
  rejection_code text,
  rejection_reason text,
  review_note text,
  reviewed_at timestamptz,
  reviewed_by text,
  source text not null default 'web',

  constraint bank_transfer_submissions_payer_name_check
    check (char_length(trim(both from payer_name)) between 2 and 120),
  constraint bank_transfer_submissions_sender_account_name_check
    check (char_length(trim(both from sender_account_name)) between 2 and 120),
  constraint bank_transfer_contact_phone_not_blank
    check (length(btrim(contact_phone)) >= 8),
  constraint bank_transfer_submissions_payment_method_check
    check (payment_method in ('bank_transfer', 'instapay')),
  constraint bank_transfer_submissions_destination_currency_check
    check (destination_currency in ('EGP', 'EUR')),
  constraint bank_transfer_submissions_destination_reference_check
    check (destination_reference in ('egp_iban', 'eur_iban', 'instapay')),
  constraint bank_transfer_destination_matches_method
    check (
      (payment_method = 'instapay' and destination_reference = 'instapay' and destination_currency = 'EGP')
      or
      (payment_method = 'bank_transfer' and destination_reference in ('egp_iban', 'eur_iban'))
    ),
  constraint bank_transfer_submissions_amount_check
    check (amount > 0),
  constraint bank_transfer_submissions_receipt_mime_type_check
    check (
      receipt_mime_type is null
      or receipt_mime_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')
    ),
  constraint bank_transfer_submissions_receipt_size_bytes_check
    check (
      receipt_size_bytes is null
      or (receipt_size_bytes > 0 and receipt_size_bytes <= 10485760)
    ),
  constraint bank_transfer_terms_must_be_accepted
    check (terms_accepted = true),
  constraint bank_transfer_submissions_status_check
    check (status in ('pending', 'approved', 'rejected')),
  constraint bank_transfer_submissions_source_check
    check (source in ('web', 'admin', 'api'))
);

create table if not exists public.bank_transfer_submission_events (
  id bigint generated always as identity primary key,
  submission_id uuid not null references public.bank_transfer_submissions(id) on delete cascade,
  created_at timestamptz not null default now(),
  event_type text not null,
  old_status text,
  new_status text,
  note text,
  constraint bank_transfer_submission_events_event_type_check
    check (event_type in ('submitted', 'status_changed', 'review_note_updated'))
);

create table if not exists public.bank_transfer_request_limits (
  client_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint bank_transfer_request_limits_request_count_check
    check (request_count >= 0)
);

create index if not exists bank_transfer_submissions_created_at_idx
  on public.bank_transfer_submissions (created_at desc);

-- Retained for exact production parity even though the UNIQUE constraint on
-- public_reference already provides a covering unique btree index.
create index if not exists bank_transfer_submissions_public_reference_idx
  on public.bank_transfer_submissions (public_reference);

create index if not exists bank_transfer_submissions_status_idx
  on public.bank_transfer_submissions (status, created_at desc);

create index if not exists bank_transfer_submission_events_submission_idx
  on public.bank_transfer_submission_events (submission_id, created_at desc);

create index if not exists bank_transfer_request_limits_updated_at_idx
  on public.bank_transfer_request_limits (updated_at);

create or replace function public.bank_transfer_touch_updated_at()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
begin
  new.updated_at := now();
  return new;
end;
$function$;

create or replace function public.bank_transfer_enforce_rules()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
begin
  if new.is_third_party then
    new.status := 'rejected';
    new.rejection_code := 'third_party_transfer';
    new.rejection_reason := 'Third-party transfers are not accepted. The transfer must be sent from an account or wallet belonging to the payer named in this submission.';
    new.reviewed_at := coalesce(new.reviewed_at, now());
  elsif new.status = 'pending' then
    new.rejection_code := null;
    new.rejection_reason := null;
    new.reviewed_at := null;
    new.reviewed_by := null;
  end if;
  return new;
end;
$function$;

create or replace function public.bank_transfer_log_submission_event()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
begin
  if tg_op = 'INSERT' then
    insert into public.bank_transfer_submission_events (submission_id, event_type, new_status)
    values (new.id, 'submitted', new.status);
  elsif old.status is distinct from new.status then
    insert into public.bank_transfer_submission_events (submission_id, event_type, old_status, new_status, note)
    values (new.id, 'status_changed', old.status, new.status, new.review_note);
  elsif old.review_note is distinct from new.review_note then
    insert into public.bank_transfer_submission_events (submission_id, event_type, old_status, new_status, note)
    values (new.id, 'review_note_updated', old.status, new.status, new.review_note);
  end if;
  return new;
end;
$function$;

create or replace function public.bank_transfer_claim_upload(p_client_hash text)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_now timestamptz := now();
  v_count integer;
begin
  if p_client_hash is null or char_length(p_client_hash) < 16 or char_length(p_client_hash) > 128 then
    return false;
  end if;

  insert into public.bank_transfer_request_limits(client_hash, window_started_at, request_count, updated_at)
  values (p_client_hash, v_now, 1, v_now)
  on conflict (client_hash) do update
    set window_started_at = case
          when public.bank_transfer_request_limits.window_started_at < v_now - interval '15 minutes' then v_now
          else public.bank_transfer_request_limits.window_started_at
        end,
        request_count = case
          when public.bank_transfer_request_limits.window_started_at < v_now - interval '15 minutes' then 1
          else public.bank_transfer_request_limits.request_count + 1
        end,
        updated_at = v_now
  returning request_count into v_count;

  return v_count <= 5;
end;
$function$;

drop trigger if exists bank_transfer_enforce_rules_trg on public.bank_transfer_submissions;
create trigger bank_transfer_enforce_rules_trg
before insert or update on public.bank_transfer_submissions
for each row execute function public.bank_transfer_enforce_rules();

drop trigger if exists bank_transfer_log_submission_event_trg on public.bank_transfer_submissions;
create trigger bank_transfer_log_submission_event_trg
after insert or update on public.bank_transfer_submissions
for each row execute function public.bank_transfer_log_submission_event();

drop trigger if exists bank_transfer_touch_updated_at_trg on public.bank_transfer_submissions;
create trigger bank_transfer_touch_updated_at_trg
before update on public.bank_transfer_submissions
for each row execute function public.bank_transfer_touch_updated_at();

alter table public.bank_transfer_submissions enable row level security;
alter table public.bank_transfer_submission_events enable row level security;
alter table public.bank_transfer_request_limits enable row level security;

-- The browser has no direct table access. The Edge Function uses service_role.
revoke all on table public.bank_transfer_submissions from anon, authenticated;
revoke all on table public.bank_transfer_submission_events from anon, authenticated;
revoke all on table public.bank_transfer_request_limits from anon, authenticated;
grant all on table public.bank_transfer_submissions to service_role;
grant all on table public.bank_transfer_submission_events to service_role;
grant all on table public.bank_transfer_request_limits to service_role;

-- Tighten the identity sequence beyond the historical project while preserving
-- the service-role execution path used by the event trigger.
revoke all on sequence public.bank_transfer_submission_events_id_seq from anon, authenticated;
grant usage, select, update on sequence public.bank_transfer_submission_events_id_seq to service_role;

revoke all on function public.bank_transfer_claim_upload(text) from public, anon, authenticated;
revoke all on function public.bank_transfer_enforce_rules() from public, anon, authenticated;
revoke all on function public.bank_transfer_log_submission_event() from public, anon, authenticated;
revoke all on function public.bank_transfer_touch_updated_at() from public, anon, authenticated;
grant execute on function public.bank_transfer_claim_upload(text) to service_role;
grant execute on function public.bank_transfer_enforce_rules() to service_role;
grant execute on function public.bank_transfer_log_submission_event() to service_role;
grant execute on function public.bank_transfer_touch_updated_at() to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bank-transfer-receipts',
  'bank-transfer-receipts',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']::text[]
)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

commit;
