-- Index nullable administrative actor references used for lifecycle joins and
-- delete/update constraint checks. Partial indexes keep the empty bootstrap
-- state compact while satisfying the canonical database performance contract.

create index if not exists store_visual_slots_updated_by_idx
on public.store_visual_slots (updated_by)
where updated_by is not null;

create index if not exists store_visual_slots_published_by_idx
on public.store_visual_slots (published_by)
where published_by is not null;

create index if not exists store_announcements_updated_by_idx
on public.store_announcements (updated_by)
where updated_by is not null;

create index if not exists store_announcements_published_by_idx
on public.store_announcements (published_by)
where published_by is not null;

create index if not exists store_media_assets_created_by_idx
on public.store_media_assets (created_by)
where created_by is not null;
