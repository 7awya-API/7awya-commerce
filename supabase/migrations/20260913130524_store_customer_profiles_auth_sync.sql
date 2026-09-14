-- GARHY Store customer profile projection from Supabase Auth.
-- Mirrors the migration already applied to GARHY Platform production.

create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  locale text not null default 'ar',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_profiles_email_length check (char_length(email) between 3 and 254),
  constraint customer_profiles_full_name_length check (char_length(full_name) <= 100),
  constraint customer_profiles_locale_check check (locale in ('ar', 'en'))
);

alter table public.customer_profiles enable row level security;

grant select, update on public.customer_profiles to authenticated;
grant all on public.customer_profiles to service_role;

create or replace function public.sync_customer_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.email is null then
    return new;
  end if;

  insert into public.customer_profiles (user_id, email, full_name, locale, created_at, updated_at)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when coalesce(new.raw_user_meta_data ->> 'locale', 'ar') = 'en' then 'en' else 'ar' end,
    coalesce(new.created_at, now()),
    now()
  )
  on conflict (user_id) do update
    set email = excluded.email,
        full_name = case
          when excluded.full_name <> '' then excluded.full_name
          else public.customer_profiles.full_name
        end,
        locale = excluded.locale,
        updated_at = now();

  return new;
end;
$$;

revoke all on function public.sync_customer_profile_from_auth() from public, anon, authenticated;
grant execute on function public.sync_customer_profile_from_auth() to service_role;

drop trigger if exists on_auth_user_customer_profile on auth.users;
create trigger on_auth_user_customer_profile
after insert or update of email, raw_user_meta_data on auth.users
for each row execute function public.sync_customer_profile_from_auth();

insert into public.customer_profiles (user_id, email, full_name, locale, created_at, updated_at)
select
  u.id,
  lower(u.email),
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  case when coalesce(u.raw_user_meta_data ->> 'locale', 'ar') = 'en' then 'en' else 'ar' end,
  coalesce(u.created_at, now()),
  now()
from auth.users u
where u.email is not null
on conflict (user_id) do update
set email = excluded.email,
    full_name = case
      when excluded.full_name <> '' then excluded.full_name
      else public.customer_profiles.full_name
    end,
    locale = excluded.locale,
    updated_at = now();

drop policy if exists customer_profiles_select_own on public.customer_profiles;
create policy customer_profiles_select_own
on public.customer_profiles
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists customer_profiles_update_own on public.customer_profiles;
create policy customer_profiles_update_own
on public.customer_profiles
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
