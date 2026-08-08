<?php
/**
 * Privacy-minimized WooCommerce order event export to Supabase.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Integrations\WooCommerce;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use GarhyTech\Marketplace\Integrations\Supabase\SupabaseIntegrationService;
use WC_Order;
use WP_Error;

final class SupabaseOrderEventExporter implements ServiceInterface {
    public const ENABLE_CONSTANT = 'GT_MARKETPLACE_SUPABASE_EXPORT_ENABLED';
    public const PROCESS_HOOK    = 'gt_marketplace_supabase_process_order_event';
    private const GROUP          = 'gt-marketplace-supabase';
    private const RETRY_DELAYS   = array( 60, 300, 900, 3600, 10800 );

    public function __construct(
        private readonly SupabaseIntegrationService $integration
    ) {
    }

    public function register(): void {
        add_action(
            self::PROCESS_HOOK,
            array( $this, 'process' ),
            10,
            3
        );
        add_action(
            'woocommerce_new_order',
            array( $this, 'queueCreated' ),
            20,
            2
        );
        add_action(
            'woocommerce_order_status_changed',
            array( $this, 'queueStatusChanged' ),
            20,
            4
        );
    }

    public function isEnabled(): bool {
        return defined( self::ENABLE_CONSTANT )
            && true === constant( self::ENABLE_CONSTANT )
            && $this->integration->isConfigured();
    }

    /**
     * Queue a minimal order-created event after WooCommerce commits the order.
     *
     * @param int        $orderId Order identifier.
     * @param mixed|null $order   Optional WooCommerce order object.
     */
    public function queueCreated( int $orderId, mixed $order = null ): void {
        if ( ! $this->isEnabled() ) {
            return;
        }

        $resolvedOrder = $order instanceof WC_Order ? $order : wc_get_order( $orderId );

        if ( ! $resolvedOrder instanceof WC_Order ) {
            return;
        }

        $this->queue(
            $this->eventForOrder(
                $resolvedOrder,
                'order.created',
                array()
            )
        );
    }

    /**
     * Queue a minimal status-change event without customer or address data.
     */
    public function queueStatusChanged(
        int $orderId,
        string $fromStatus,
        string $toStatus,
        WC_Order $order
    ): void {
        unset( $orderId );

        if ( ! $this->isEnabled() ) {
            return;
        }

        $this->queue(
            $this->eventForOrder(
                $order,
                'order.status_changed',
                array(
                    'previous_status' => sanitize_key( $fromStatus ),
                    'new_status'      => sanitize_key( $toStatus ),
                )
            )
        );
    }

    /**
     * Process an Action Scheduler or WP-Cron queue item.
     *
     * @param array<string, mixed> $event Event envelope.
     */
    public function process(
        array $event,
        string $idempotencyKey,
        int $attempt = 0
    ): void {
        if ( ! $this->isEnabled() ) {
            do_action(
                'gt_marketplace_supabase_export_skipped',
                'integration_disabled',
                $idempotencyKey
            );
            return;
        }

        $result = $this->integration->dispatch( $event, $idempotencyKey );

        if ( ! $result instanceof WP_Error ) {
            return;
        }

        $data      = $result->get_error_data();
        $retryable = is_array( $data ) && true === ( $data['retryable'] ?? false );

        if ( ! $retryable || ! isset( self::RETRY_DELAYS[ $attempt ] ) ) {
            do_action(
                'gt_marketplace_supabase_export_exhausted',
                $result->get_error_code(),
                $idempotencyKey,
                $attempt
            );
            return;
        }

        $delay = self::RETRY_DELAYS[ $attempt ];
        $this->schedule( $event, $idempotencyKey, $attempt + 1, $delay );

        do_action(
            'gt_marketplace_supabase_export_retry_scheduled',
            $result->get_error_code(),
            $idempotencyKey,
            $attempt + 1,
            $delay
        );
    }

    /**
     * Build a privacy-minimized event. No name, email, phone, IP, address,
     * order key, payment token, or line-item title is exported.
     *
     * @param array<string, scalar> $additionalPayload Additional safe fields.
     * @return array<string, mixed>
     */
    private function eventForOrder(
        WC_Order $order,
        string $eventType,
        array $additionalPayload
    ): array {
        $modifiedDate = $order->get_date_modified();
        $date         = null !== $modifiedDate ? $modifiedDate : $order->get_date_created();
        $time         = null !== $date ? $date->getTimestamp() : time();

        return array(
            'event_type'  => $eventType,
            'entity_type' => 'order',
            'entity_id'   => (string) $order->get_id(),
            'occurred_at' => gmdate( DATE_ATOM, $time ),
            'payload'     => array_merge(
                array(
                    'status'       => sanitize_key( $order->get_status() ),
                    'currency'     => strtoupper( $order->get_currency() ),
                    'total'        => wc_format_decimal( $order->get_total(), 2 ),
                    'item_count'   => $order->get_item_count(),
                    'created_via'  => sanitize_key( $order->get_created_via() ),
                    'date_created' => null !== $order->get_date_created()
                        ? gmdate( DATE_ATOM, $order->get_date_created()->getTimestamp() )
                        : null,
                ),
                $additionalPayload
            ),
        );
    }

    /**
     * Queue a new event with a deterministic payload-derived idempotency key.
     *
     * @param array<string, mixed> $event Event envelope.
     */
    private function queue( array $event ): void {
        $encoded = wp_json_encode(
            $event,
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
        );

        if ( false === $encoded ) {
            return;
        }

        $entityId          = (string) ( $event['entity_id'] ?? 'unknown' );
        $normalizedEntityId = preg_replace( '/[^A-Za-z0-9._:-]/', '-', $entityId );
        $safeEntityId       = is_string( $normalizedEntityId ) && '' !== $normalizedEntityId
            ? $normalizedEntityId
            : 'unknown';
        $idempotencyKey     = sprintf(
            'woo-order-%s-%s',
            $safeEntityId,
            substr( hash( 'sha256', $encoded ), 0, 40 )
        );

        $this->schedule( $event, $idempotencyKey, 0, 0 );
    }

    /**
     * Schedule through Action Scheduler when available, with WP-Cron fallback.
     *
     * @param array<string, mixed> $event Event envelope.
     */
    private function schedule(
        array $event,
        string $idempotencyKey,
        int $attempt,
        int $delay
    ): void {
        $arguments = array( $event, $idempotencyKey, $attempt );

        if ( function_exists( 'as_schedule_single_action' ) ) {
            as_schedule_single_action(
                time() + $delay,
                self::PROCESS_HOOK,
                $arguments,
                self::GROUP,
                true,
                10
            );
            return;
        }

        $timestamp = time() + max( 1, $delay );

        if ( false === wp_next_scheduled( self::PROCESS_HOOK, $arguments ) ) {
            wp_schedule_single_event(
                $timestamp,
                self::PROCESS_HOOK,
                $arguments,
                true
            );
        }
    }
}
