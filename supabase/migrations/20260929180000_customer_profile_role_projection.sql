-- Extend the existing Auth-backed profile projection; commerce_admins remains the
-- trusted role authority. The role below is read-only to customers.
alter table public.customer_profiles
  add column if not exists avatar_url text,
  add column if not exists role text not null default 'user';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.customer_profiles'::regclass
      and conname = 'customer_profiles_role_check'
  ) then
    alter table public.customer_profiles
      add constraint customer_profiles_role_check
      check (role in ('user', 'admin', 'super_admin'));
  end if;
end;
$$;

-- Owner is the existing highest-privilege commerce role; editor remains an
-- existing active administrator until a separately reviewed permission split.
update public.customer_profiles p
set role = case
  when a.is_active and a.role = 'owner' then 'super_admin'
  when a.is_active and a.role in ('admin', 'editor') then 'admin'
  else 'user'
end
from public.commerce_admins a
where p.user_id = a.user_id
  and p.role is distinct from case
    when a.is_active and a.role = 'owner' then 'super_admin'
    when a.is_active and a.role in ('admin', 'editor') then 'admin'
    else 'user'
  end;

create or replace function public.sync_customer_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null then return new; end if;

  insert into public.customer_profiles
    (user_id, email, full_name, avatar_url, locale, role, created_at, updated_at)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    nullif(coalesce(new.raw_user_meta_data ->> 'avatar_url',
                    new.raw_user_meta_data ->> 'picture', ''), ''),
    case when coalesce(new.raw_user_meta_data ->> 'locale', 'ar') = 'en' then 'en' else 'ar' end,
    coalesce((select case when a.is_active and a.role = 'owner' then 'super_admin'
      when a.is_active and a.role in ('admin', 'editor') then 'admin' else 'user' end
      from public.commerce_admins a where a.user_id = new.id), 'user'),
    coalesce(new.created_at, now()),
    now()
  )
  on conflict (user_id) do update
    set email = excluded.email,
        full_name = case when excluded.full_name <> '' then excluded.full_name
                         else public.customer_profiles.full_name end,
        avatar_url = coalesce(excluded.avatar_url, public.customer_profiles.avatar_url),
        locale = excluded.locale,
        role = excluded.role,
        updated_at = now();
  return new;
end;
$$;

revoke all on function public.sync_customer_profile_from_auth() from public, anon, authenticated;
grant execute on function public.sync_customer_profile_from_auth() to service_role;

create or replace function public.sync_customer_profile_role_from_commerce_admins()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user uuid;
  projected_role text;
begin
  if tg_op = 'UPDATE' and old.user_id is distinct from new.user_id then
    update public.customer_profiles set role = 'user', updated_at = now()
    where user_id = old.user_id and role <> 'user';
  end if;
  target_user := case when tg_op = 'DELETE' then old.user_id else new.user_id end;
  projected_role := case
    when tg_op = 'DELETE' then 'user'
    when new.is_active and new.role = 'owner' then 'super_admin'
    when new.is_active and new.role in ('admin', 'editor') then 'admin'
    else 'user'
  end;
  update public.customer_profiles
  set role = projected_role, updated_at = now()
  where user_id = target_user and role is distinct from projected_role;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

revoke all on function public.sync_customer_profile_role_from_commerce_admins()
  from public, anon, authenticated;
grant execute on function public.sync_customer_profile_role_from_commerce_admins() to service_role;

create or replace trigger on_commerce_admin_profile_role
  after insert or update of user_id, role, is_active or delete on public.commerce_admins
  for each row execute function public.sync_customer_profile_role_from_commerce_admins();

-- RLS already limits rows to auth.uid(); column privileges also block changes
-- to identity, email, role, timestamps and any future sensitive columns.
revoke update on public.customer_profiles from authenticated;
grant update (full_name, locale, avatar_url) on public.customer_profiles to authenticated;
