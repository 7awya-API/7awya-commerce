begin;

create or replace function public.gt_marketplace_ingest_webhook(
    p_project_key text,
    p_idempotency_key text,
    p_event_type text,
    p_entity_type text default null,
    p_entity_id text default null,
    p_occurred_at timestamptz default null,
    p_payload jsonb default '{}'::jsonb,
    p_signature_verified boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, integration
as $function$
declare
    v_project_id uuid;
    v_event_id uuid;
begin
    if p_project_key is null or length(btrim(p_project_key)) = 0 then
        raise exception 'project_key is required';
    end if;

    if p_idempotency_key is null
        or length(btrim(p_idempotency_key)) = 0
        or length(p_idempotency_key) > 200 then
        raise exception 'invalid idempotency key';
    end if;

    if p_event_type is null
        or length(btrim(p_event_type)) = 0
        or length(p_event_type) > 120 then
        raise exception 'invalid event type';
    end if;

    if not p_signature_verified then
        raise exception 'signature verification is required';
    end if;

    if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
        raise exception 'payload must be a JSON object';
    end if;

    select id
      into v_project_id
      from integration.projects
     where project_key = p_project_key
       and integration_status in ('prepared', 'active');

    if v_project_id is null then
        raise exception 'unknown or inactive project';
    end if;

    insert into integration.webhook_events (
        project_id,
        idempotency_key,
        source,
        event_type,
        entity_type,
        entity_id,
        occurred_at,
        payload,
        signature_verified
    ) values (
        v_project_id,
        p_idempotency_key,
        'woocommerce',
        p_event_type,
        nullif(btrim(p_entity_type), ''),
        nullif(btrim(p_entity_id), ''),
        p_occurred_at,
        p_payload,
        true
    )
    on conflict (project_id, idempotency_key)
    do update set idempotency_key = excluded.idempotency_key
    returning id into v_event_id;

    insert into integration.audit_log (
        project_id,
        actor_type,
        action,
        object_type,
        object_id,
        request_id,
        metadata
    ) values (
        v_project_id,
        'edge_function',
        'webhook_received',
        coalesce(nullif(btrim(p_entity_type), ''), 'event'),
        nullif(btrim(p_entity_id), ''),
        p_idempotency_key,
        jsonb_build_object('event_type', p_event_type, 'event_id', v_event_id)
    );

    return v_event_id;
end;
$function$;

comment on function public.gt_marketplace_ingest_webhook(
    text,
    text,
    text,
    text,
    text,
    timestamptz,
    jsonb,
    boolean
) is
'Backend-only RPC used by the HMAC-authenticated GT Marketplace Edge Function. Not callable by browser roles.';

revoke all on function public.gt_marketplace_ingest_webhook(
    text,
    text,
    text,
    text,
    text,
    timestamptz,
    jsonb,
    boolean
) from public, anon, authenticated;

grant execute on function public.gt_marketplace_ingest_webhook(
    text,
    text,
    text,
    text,
    text,
    timestamptz,
    jsonb,
    boolean
) to service_role;

commit;
