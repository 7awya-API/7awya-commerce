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
    v_existing integration.webhook_events%rowtype;
    v_project_key text := btrim(p_project_key);
    v_idempotency_key text := btrim(p_idempotency_key);
    v_event_type text := btrim(p_event_type);
    v_entity_type text := nullif(btrim(p_entity_type), '');
    v_entity_id text := nullif(btrim(p_entity_id), '');
begin
    if v_project_key is null
       or v_project_key !~ '^[a-z0-9][a-z0-9-]{1,62}$' then
        raise exception 'invalid project key';
    end if;

    if v_idempotency_key is null
       or v_idempotency_key !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{7,199}$' then
        raise exception 'invalid idempotency key';
    end if;

    if v_event_type is null
       or v_event_type !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$' then
        raise exception 'invalid event type';
    end if;

    if v_entity_type is not null and (
        length(v_entity_type) > 120
        or v_entity_type !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$'
    ) then
        raise exception 'invalid entity type';
    end if;

    if v_entity_id is not null and length(v_entity_id) > 200 then
        raise exception 'invalid entity id';
    end if;

    if not p_signature_verified then
        raise exception 'signature verification is required';
    end if;

    if p_payload is null or jsonb_typeof(p_payload) <> 'object' then
        raise exception 'payload must be a JSON object';
    end if;

    if pg_column_size(p_payload) > 262144 then
        raise exception 'payload is too large';
    end if;

    if p_occurred_at is not null and p_occurred_at > now() + interval '5 minutes' then
        raise exception 'occurred_at is in the future';
    end if;

    select id
      into v_project_id
      from integration.projects
     where project_key = v_project_key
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
        v_idempotency_key,
        'woocommerce',
        v_event_type,
        v_entity_type,
        v_entity_id,
        p_occurred_at,
        p_payload,
        true
    )
    on conflict (project_id, idempotency_key) do nothing
    returning id into v_event_id;

    if v_event_id is null then
        select *
          into v_existing
          from integration.webhook_events
         where project_id = v_project_id
           and idempotency_key = v_idempotency_key;

        if v_existing.id is null then
            raise exception 'idempotent event could not be resolved';
        end if;

        if v_existing.source is distinct from 'woocommerce'
           or v_existing.event_type is distinct from v_event_type
           or v_existing.entity_type is distinct from v_entity_type
           or v_existing.entity_id is distinct from v_entity_id
           or v_existing.occurred_at is distinct from p_occurred_at
           or v_existing.payload is distinct from p_payload
           or v_existing.signature_verified is distinct from true then
            raise exception 'idempotency key reuse with different event data';
        end if;

        return v_existing.id;
    end if;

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
        coalesce(v_entity_type, 'event'),
        v_entity_id,
        v_idempotency_key,
        jsonb_build_object('event_type', v_event_type, 'event_id', v_event_id)
    );

    return v_event_id;
end;
$function$;

revoke all on function public.gt_marketplace_ingest_webhook(
    text, text, text, text, text, timestamptz, jsonb, boolean
) from public, anon, authenticated;

grant execute on function public.gt_marketplace_ingest_webhook(
    text, text, text, text, text, timestamptz, jsonb, boolean
) to service_role;

commit;
