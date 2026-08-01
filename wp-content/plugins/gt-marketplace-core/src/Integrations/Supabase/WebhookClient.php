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

        if ( 1 !== preg_match( '/^[A-Za-z0-9._:-]{1,200}$/', $idempotencyKey ) ) {
            return new WP_Error(
                'gt_supabase_invalid_idempotency_key',
                __( 'The Supabase idempotency key is invalid.', 'gt-marketplace-core' )
            );
        }

        $eventType = isset( $event['event_type'] ) && is_string( $event['event_type'] )
            ? trim( $event['event_type'] )
            : '';

        if ( 1 !== preg_match( '/^[a-z0-9][a-z0-9._-]{0,119}$/', $eventType ) ) {
            return new WP_Error(
                'gt_supabase_invalid_event_type',
                __( 'The Supabase event type is invalid.', 'gt-marketplace-core' )
            );
        }

        $entityType = isset( $event['entity_type'] ) && is_string( $event['entity_type'] )
            ? trim( $event['entity_type'] )
            : null;
        $entityId = isset( $event['entity_id'] ) && is_scalar( $event['entity_id'] )
            ? trim( (string) $event['entity_id'] )
            : null;
        $occurredAt = isset( $event['occurred_at'] ) && is_string( $event['occurred_at'] )
            ? $event['occurred_at']
            : gmdate( DATE_ATOM );
        $payload = isset( $event['payload'] ) && is_array( $event['payload'] )
            ? $event['payload']
            : array();

        $body = wp_json_encode(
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

        $timestamp = (string) time();

        try {
            $signature = $this->signer->sign(
                $timestamp,
                $body,
                $this->configuration->secret()
            );
        } catch ( InvalidArgumentException $exception ) {
            return new WP_Error(
                'gt_supabase_signing_failed',
                __( 'The Supabase request could not be signed.', 'gt-marketplace-core' )
            );
        }

        $response = wp_safe_remote_post(
            $this->configuration->endpoint(),
            array(
                'timeout'     => 8,
                'redirection' => 0,
                'blocking'    => true,
                'sslverify'   => true,
                'headers'     => array(
                    'Content-Type'         => 'application/json',
                    'User-Agent'           => 'GT-Marketplace-Core/0.1.0; https://garhy.ai',
                    'X-GT-Timestamp'       => $timestamp,
                    'X-GT-Idempotency-Key' => $idempotencyKey,
                    'X-GT-Signature'       => $signature,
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

        if ( 202 !== $statusCode ) {
            return new WP_Error(
                'gt_supabase_request_rejected',
                __( 'The Supabase integration rejected the event.', 'gt-marketplace-core' ),
                array(
                    'status'     => $statusCode,
                    'request_id' => $requestId,
                )
            );
        }

        return is_array( $decoded )
            ? $decoded
            : array(
                'accepted'   => true,
                'request_id' => $requestId,
            );
    }
}
