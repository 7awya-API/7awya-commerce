-- Production security hardening applied to the Mostafa-Amira Supabase rollback anchor.
-- The temporary seed policy allowed anonymous INSERT of one predictable public asset.
-- Keep the bucket itself intact while removing the anonymous object-write path.

drop policy if exists "temp_seed_bank_transfer_og" on storage.objects;
