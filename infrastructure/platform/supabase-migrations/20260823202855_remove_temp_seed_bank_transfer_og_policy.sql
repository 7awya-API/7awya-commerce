-- Production hardening record for the GARHY Invite Supabase rollback anchor.
-- Applied migration version: 20260823202855
-- Purpose: remove the temporary anonymous INSERT path for the predictable
-- public OG asset while preserving the bucket and all existing data.

drop policy if exists "temp_seed_bank_transfer_og" on storage.objects;
