-- Additive control-plane state only. No catalog/customer/order data is changed.
begin;
create table if not exists public.commerce_request_limits (
  scope text not null check (scope in ('hana-guest','hana-member','hana-global')),
  subject_hash text not null check (subject_hash ~ '^[0-9a-f]{64}$'),
  request_count integer not null check (request_count > 0),
  expires_at timestamptz not null,
  primary key (scope, subject_hash)
);
create index if not exists commerce_request_limits_expiry_idx
  on public.commerce_request_limits(expires_at);
alter table public.commerce_request_limits enable row level security;
alter table public.commerce_request_limits force row level security;
revoke all on public.commerce_request_limits from public, anon, authenticated;
grant select, insert, update, delete on public.commerce_request_limits to service_role;

create or replace function public.garhy_hana_take_request(
  p_scope text, p_subject_hash text, p_limit integer, p_window_seconds integer
) returns boolean language plpgsql set search_path = '' as $$
declare
  v_now timestamptz := clock_timestamp();
  v_count integer;
begin
  if p_scope not in ('hana-guest','hana-member','hana-global')
    or p_subject_hash !~ '^[0-9a-f]{64}$'
    or p_limit not between 1 and 1000
    or p_window_seconds not between 1 and 3600 then
    raise exception 'invalid rate-limit parameters';
  end if;
  -- Bound anonymous cardinality. Only expired operational counters are pruned.
  if not exists (select 1 from public.commerce_request_limits
      where scope=p_scope and subject_hash=p_subject_hash) then
    perform pg_advisory_xact_lock(730093001);
    delete from public.commerce_request_limits where expires_at <= v_now;
    if (select count(*) from public.commerce_request_limits) >= 50000 then
      return false;
    end if;
  end if;
  insert into public.commerce_request_limits as counters
    (scope,subject_hash,request_count,expires_at)
  values (p_scope,p_subject_hash,1,v_now + make_interval(secs => p_window_seconds))
  on conflict (scope,subject_hash) do update
    set request_count=case when counters.expires_at <= v_now then 1
      else least(counters.request_count+1,p_limit+1) end,
      expires_at=case when counters.expires_at <= v_now
        then v_now + make_interval(secs => p_window_seconds) else counters.expires_at end
  returning request_count into v_count;
  return v_count <= p_limit;
end;
$$;
revoke all on function public.garhy_hana_take_request(text,text,integer,integer)
  from public, anon, authenticated;
grant execute on function public.garhy_hana_take_request(text,text,integer,integer)
  to service_role;
commit;
