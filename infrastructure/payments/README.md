# GARHY Payments Extraction

This directory is the non-production migration source for separating the bank-transfer receipt backend from the historical `Mostafa-Amira-Wedding` Supabase project.

## Safety contract

- Do not delete or modify the current Wedding Supabase banking resources during bootstrap.
- Do not change the `bank-transfer-card` production endpoint until the new backend passes parity QA.
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` to browser code, Vercel public variables, Git, logs, or client bundles.
- Keep the receipt bucket private.
- Keep Edge Function JWT verification enabled.
- Browser clients receive only a publishable/anon key; the Edge Function uses the service role internally.
- Rollback is always the current Wedding Supabase endpoint until cutover is explicitly approved.

## Source production snapshot

- Supabase project: `Mostafa-Amira-Wedding`
- Project ref: `zuvcvsrmrhgybgwkuvfo`
- Edge Function: `submit-bank-transfer`, version 3, `verify_jwt=true`
- Private bucket: `bank-transfer-receipts`
- Bucket size limit: 10 MiB
- Allowed receipt MIME types: JPEG, PNG, WEBP, PDF
- Rate limit: 5 accepted claims per 15-minute client window
- Direct table access: no `anon` or `authenticated` grants
- Application access path: Edge Function -> service-role REST/RPC -> database/storage

At extraction time there were no bank-transfer submissions or receipt objects to copy, so the migration can remain schema-first. Re-check counts immediately before any production cutover.

## Files

- `supabase/bootstrap.sql` reproduces tables, checks, indexes, triggers, RLS, grants, rate limiting, and the private bucket.
- `supabase/functions/submit-bank-transfer/index.ts` is the reviewed production Edge Function source snapshot.

## Planned target

Dedicated Supabase project: `GARHY-Payments`.

Recommended region: choose deliberately when creating the project; do not silently inherit a region from another workload. The existing receipt backend is in `eu-central-1`, while GT Marketplace is in `eu-west-3`.

## Bootstrap sequence

1. Create the dedicated Supabase project after organization and cost are explicitly confirmed.
2. Apply `supabase/bootstrap.sql` as a migration.
3. Run Supabase security and performance advisors.
4. Deploy `submit-bank-transfer` with JWT verification enabled.
5. Obtain the new project URL and publishable key only.
6. Test CORS preflight from the approved Vercel origins.
7. Test rejected origin, wrong method, wrong content type, missing JWT, invalid file signature, oversized receipt, invalid destination, third-party rejection, and rate limiting.
8. Submit a synthetic QA receipt, verify private storage + database event creation, then remove the QA record/object.
9. Re-check that the historical backend still contains no production submissions or objects.
10. Update the `bank-transfer-card` endpoint/key in a Preview deployment first.
11. Run browser/mobile parity QA.
12. Cut over Production only after explicit approval.
13. Observe the new backend before retiring the old banking resources.

## Rollback

Before cutover, record:

- old function URL,
- old publishable/anon key reference,
- old Edge Function version/hash,
- new project ref,
- new Edge Function version/hash,
- Vercel deployment ID.

Rollback consists of restoring the previous endpoint/key and redeploying the last known-good Vercel deployment. Do not delete the historical backend until the observation period is complete.
