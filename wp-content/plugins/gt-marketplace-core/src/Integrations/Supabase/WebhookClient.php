<?php
/**
 * Server-side Supabase webhook client.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Integrations\Supabase;

use InvalidArgumentException;
use WP_Error;

final class WebhookClient {
    private const MAX_BODY_BYTES         = 262144;
    private const MAX_CLOCK_SKEW_SECONDS = 300;

    public function __construct(
        private readonly Configuration $configuration,
        private readonly WebhookSigner $signer
    ) {
    }

    /**
     * Send one signed, idempotent event to the backend-only Edge Function.
     *
     * @param array<string, mixed> $event Event envelope.
     * @return array<string, mixed>|WP_Error
     */
    public function send( array $event, string $idempotencyKey ): array|WP_Error {
        if ( ! $this->configuration->isConfigured() ) {
            return new WP_Error(
                'gt_supabase_not_configured',
                __( 'The GT Marketplace Supabase integration is not configured.', 'gt-marketplace-core' )
            );
        }

        if ( 1 !== preg_match( '/^[A-Za-z0-9][A-Za-z0-9._:-]{7,199}$/', $idempotencyKey ) ) {
            return new WP_Error(
                'gt_supabase_invalid_idempotency_key',
                __( 'The Supabase idempotency key is invalid.', 'gt-marketplace-core' )
            );
        }

        $eventType = isset( $event['event_type'] ) && is_string( $event['event_type'] )
            ? trim( $event['event_type'] )
            : '';

        if ( 1 !== preg_match( '/^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/', $eventType ) ) {
            return new WP_Error(
                'gt_supabase_invalid_event_type',
                __( 'The Supabase event type is invalid.', 'gt-marketplace-core' )
            );
        }

        $entityType = $this->optionalString( $event, 'entity_type' );
        if ( $entityType instanceof WP_Error ) {
            return $entityType;
        }

        if (
            null !== $entityType
            && 1 !== preg_match( '/^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/', $entityType )
        ) {
            return new WP_Error(
                'gt_supabase_invalid_entity_type',
                __( 'The Supabase entity type is invalid.', 'gt-marketplace-core' )
            );
        }

        $entityId = $this->entityId( $event );
        if ( $entityId instanceof WP_Error ) {
            return $entityId;
        }

        $occurredAt = $this->occurredAt( $event );
        if ( $occurredAt instanceof WP_Error ) {
            return $occurredAt;
        }

        if ( isset( $event['payload'] ) && ! is_array( $event['payload'] ) ) {
            return new WP_Error(
                'gt_supabase_invalid_payload',
                __( 'The Supabase event payload must be an object-compatible array.', 'gt-marketplace-core' )
            );
        }

        $payload = isset( $event['payload'] ) ? $event['payload'] : array();
        $body    = wp_json_encode(
            array(
                'event_type'  => $eventType,
                'entity_type' => $entityType,
                'entity_id'   => $entityId,
                'occurred_at' => $occurredAt,
                'payload'     => (object) $payload,
            ),
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
        );

        if ( false === $body ) {
            return new WP_Error(
                'gt_supabase_json_encode_failed',
                __( 'The Supabase event payload could not be encoded.', 'gt-marketplace-core' )
            );
        }

        if ( strlen( $body ) > self::MAX_BODY_BYTES ) {
            return new WP_Error(
                'gt_supabase_payload_too_large',
                __( 'The Supabase event payload exceeds the maximum allowed size.', 'gt-marketplace-core' )
            );
        }

        $timestamp = (string) time();

        try {
            $signature = $this->signer->sign(
                $timestamp,
                $body,
                $this->configuration->secret()
            );
        } catch ( InvalidArgumentException ) {
            return new WP_Error(
                'gt_supabase_signing_failed',
                __( 'The Supabase request could not be signed.', 'gt-marketplace-core' )
            );
        }

        $version  = defined( 'GT_MARKETPLACE_CORE_VERSION' )
            ? (string) constant( 'GT_MARKETPLACE_CORE_VERSION' )
            : '0.1.0';
        $response = wp_safe_remote_post(
            $this->configuration->endpoint(),
            array(
                'timeout'     => 8,
                'redirection' => 0,
                'blocking'    => true,
                'sslverify'   => true,
                'headers'     => array(
                    'Accept'                 => 'application/json',
                    'Content-Type'           => 'application/json',
                    'User-Agent'             => 'GT-Marketplace-Core/' . $version . '; https://garhy.ai',
                    'X-GT-Timestamp'         => $timestamp,
                    'X-GT-Idempotency-Key'   => $idempotencyKey,
                    'X-GT-Signature'         => $signature,
                ),
                'body'        => $body,
                'data_format' => 'body',
            )
        );

        if ( is_wp_error( $response ) ) {
            return $response;
        }

        $statusCode = wp_remote_retrieve_response_code( $response );
        $requestId  = (string) wp_remote_retrieve_header( $response, 'x-request-id' );
        $decoded    = json_decode( wp_remote_retrieve_body( $response ), true );

        if ( 409 === $statusCode ) {
            return new WP_Error(
                'gt_supabase_idempotency_conflict',
                __( 'The Supabase integration rejected reused idempotency data.', 'gt-marketplace-core' ),
                array(
                    'status'     => $statusCode,
                    'request_id' => $requestId,
                    'retryable'  => false,
                )
            );
        }

        if ( 202 !== $statusCode ) {
            return new WP_Error(
                'gt_supabase_request_rejected',
                __( 'The Supabase integration rejected the event.', 'gt-marketplace-core' ),
                array(
                    'status'     => $statusCode,
                    'request_id' => $requestId,
                    'retryable'  => 429 === $statusCode || $statusCode >= 500,
                )
            );
        }

        if (
            ! is_array( $decoded )
            || true !== ( $decoded['accepted'] ?? false )
            || ! is_string( $decoded['event_id'] ?? null )
        ) {
            return new WP_Error(
                'gt_supabase_invalid_response',
                __( 'The Supabase integration returned an invalid response.', 'gt-marketplace-core' ),
                array(
                    'status'     => $statusCode,
                    'request_id' => $requestId,
                    'retryable'  => true,
                )
            );
        }

        return $decoded;
    }

    /**
     * Read an optional string field without silently accepting another type.
     *
     * @param array<string, mixed> $event Event envelope.
     * @return string|null|WP_Error
     */
    private function optionalString( array $event, string $key ): string|null|WP_Error {
        if ( ! array_key_exists( $key, $event ) || null === $event[ $key ] ) {
            return null;
        }

        if ( ! is_string( $event[ $key ] ) ) {
            return new WP_Error(
                'gt_supabase_invalid_' . $key,
                __( 'The Supabase event contains an invalid string field.', 'gt-marketplace-core' )
            );
        }

        $value = trim( $event[ $key ] );

        return '' === $value ? null : $value;
    }

    /**
     * Normalize and validate an optional entity identifier.
     *
     * @param array<string, mixed> $event Event envelope.
     * @return string|null|WP_Error
     */
    private function entityId( array $event ): string|null|WP_Error {
        if ( ! array_key_exists( 'entity_id', $event ) || null === $event['entity_id'] ) {
            return null;
        }

        if ( ! is_string( $event['entity_id'] ) && ! is_int( $event['entity_id'] ) ) {
            return new WP_Error(
                'gt_supabase_invalid_entity_id',
                __( 'The Supabase entity identifier is invalid.', 'gt-marketplace-core' )
            );
        }

        $entityId = trim( (string) $event['entity_id'] );

        if ( strlen( $entityId ) > 200 ) {
            return new WP_Error(
                'gt_supabase_invalid_entity_id',
                __( 'The Supabase entity identifier is invalid.', 'gt-marketplace-core' )
            );
        }

        return '' === $entityId ? null : $entityId;
    }

    /**
     * Normalize an event timestamp and reject invalid future timestamps.
     *
     * @param array<string, mixed> $event Event envelope.
     * @return string|WP_Error
     */
    private function occurredAt( array $event ): string|WP_Error {
        if ( ! array_key_exists( 'occurred_at', $event ) || null === $event['occurred_at'] ) {
            return gmdate( DATE_ATOM );
        }

        if ( ! is_string( $event['occurred_at'] ) ) {
            return new WP_Error(
                'gt_supabase_invalid_occurred_at',
                __( 'The Supabase event timestamp is invalid.', 'gt-marketplace-core' )
            );
        }

        $occurredAt = strtotime( $event['occurred_at'] );

        if (
            false === $occurredAt
            || $occurredAt > time() + self::MAX_CLOCK_SKEW_SECONDS
        ) {
            return new WP_Error(
                'gt_supabase_invalid_occurred_at',
                __( 'The Supabase event timestamp is invalid.', 'gt-marketplace-core' )
            );
        }

        return gmdate( DATE_ATOM, $occurredAt );
    }
}
