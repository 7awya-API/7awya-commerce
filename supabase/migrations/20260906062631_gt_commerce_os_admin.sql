-- GT COMMERCE OS / Phase 12 administration foundation.
-- Browser roles intentionally receive no direct table access; authenticated
-- administration flows through server functions after commerce_admins checks.

create table if not exists public.commerce_admins (
    user_id uuid primary key references auth.users(id) on delete cascade,
    role text not null default 'admin' check (role in ('owner','admin','editor')),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.store_visual_slots (
    slot_key text primary key check (slot_key ~ '^[a-z0-9]+(?:[._-][a-z0-9]+)*$'),
    label_ar text not null,
    label_en text not null,
    slot_type text not null check (slot_type in ('background','hero','card','banner','section')),
    draft_value jsonb not null default '{}'::jsonb check (jsonb_typeof(draft_value) = 'object'),
    published_value jsonb not null default '{}'::jsonb check (jsonb_typeof(published_value) = 'object'),
    updated_by uuid null references auth.users(id) on delete set null,
    published_by uuid null references auth.users(id) on delete set null,
    updated_at timestamptz not null default now(),
    published_at timestamptz null
);

create table if not exists public.store_announcements (
    id uuid primary key default gen_random_uuid(),
    text_ar text not null default '',
    text_en text not null default '',
    link_url text null,
    background text not null default '#101114',
    foreground text not null default '#ffffff',
    speed smallint not null default 28 check (speed between 8 and 120),
    direction text not null default 'auto' check (direction in ('auto','ltr','rtl')),
    priority integer not null default 0,
    status text not null default 'draft' check (status in ('draft','published','archived')),
    starts_at timestamptz null,
    ends_at timestamptz null,
    updated_by uuid null references auth.users(id) on delete set null,
    published_by uuid null references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    published_at timestamptz null,
    check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.store_media_assets (
    id uuid primary key default gen_random_uuid(),
    storage_bucket text not null default 'store-media',
    storage_path text not null unique,
    public_url text not null,
    original_filename text not null,
    mime_type text not null check (mime_type in ('image/webp','image/png','image/jpeg','image/avif')),
    byte_size bigint not null check (byte_size > 0 and byte_size <= 12582912),
    width integer null check (width is null or width > 0),
    height integer null check (height is null or height > 0),
    kind text not null default 'other' check (kind in ('product','background','hero','banner','card','category','other')),
    alt_ar text not null default '',
    alt_en text not null default '',
    tags text[] not null default '{}'::text[],
    metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
    status text not null default 'ready' check (status in ('draft','ready','archived')),
    created_by uuid null references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.commerce_admins enable row level security;
alter table public.store_visual_slots enable row level security;
alter table public.store_announcements enable row level security;
alter table public.store_media_assets enable row level security;

revoke all on table public.commerce_admins from anon, authenticated;
revoke all on table public.store_visual_slots from anon, authenticated;
revoke all on table public.store_announcements from anon, authenticated;
revoke all on table public.store_media_assets from anon, authenticated;

drop trigger if exists commerce_admins_touch_updated_at on public.commerce_admins;
create trigger commerce_admins_touch_updated_at
before update on public.commerce_admins
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists store_visual_slots_touch_updated_at on public.store_visual_slots;
create trigger store_visual_slots_touch_updated_at
before update on public.store_visual_slots
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists store_announcements_touch_updated_at on public.store_announcements;
create trigger store_announcements_touch_updated_at
before update on public.store_announcements
for each row execute function public.commerce_touch_updated_at();

drop trigger if exists store_media_assets_touch_updated_at on public.store_media_assets;
create trigger store_media_assets_touch_updated_at
before update on public.store_media_assets
for each row execute function public.commerce_touch_updated_at();

create index if not exists store_announcements_publish_idx
on public.store_announcements (status, priority desc, starts_at, ends_at);

create index if not exists store_media_assets_kind_created_idx
on public.store_media_assets (kind, created_at desc);

insert into public.store_visual_slots (slot_key, label_ar, label_en, slot_type)
values
  ('home.background', 'خلفية الصفحة الرئيسية', 'Home background', 'background'),
  ('home.hero', 'صورة الهيرو الرئيسية', 'Home hero image', 'hero'),
  ('product.card.background', 'خلفية بطاقة المنتج', 'Product card background', 'card'),
  ('category.card.background', 'خلفية بطاقة التصنيف', 'Category card background', 'card'),
  ('promo.banner.background', 'خلفية بانر العروض', 'Promotion banner background', 'banner'),
  ('footer.background', 'خلفية تذييل المتجر', 'Footer background', 'background')
on conflict (slot_key) do nothing;
