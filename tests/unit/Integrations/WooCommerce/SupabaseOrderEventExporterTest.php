<?php
/**
 * WooCommerce to Supabase order exporter tests.
 */

declare(strict_types=1);

namespace {
    if ( ! class_exists( 'WP_Error' ) ) {
        final class WP_Error {
            public function __construct(
                private readonly string $code = '',
                private readonly string $message = '',
                private readonly mixed $data = null
            ) {
            }

            public function get_error_code(): string {
                return $this->code;
            }

            public function get_error_message(): string {
                return $this->message;
            }

            public function get_error_data(): mixed {
                return $this->data;
            }
        }
    }

    if ( ! class_exists( 'WC_Order' ) ) {
        class WC_Order {
            public function __construct(
                private readonly int $id = 1001,
                private readonly string $status = 'processing'
            ) {
            }

            public function get_id(): int {
                return $this->id;
            }

            public function get_status(): string {
                return $this->status;
            }

            public function get_currency(): string {
                return 'OMR';
            }

            public function get_total(): string {
                return '12.340';
            }

            public function get_item_count(): int {
                return 2;
            }

            public function get_created_via(): string {
                return 'checkout';
            }

            public function get_date_created(): DateTimeImmutable {
                return new DateTimeImmutable( '2026-08-02T12:00:00Z' );
            }

            public function get_date_modified(): DateTimeImmutable {
                return new DateTimeImmutable( '2026-08-02T12:01:00Z' );
            }
        }
    }

    if ( ! function_exists( '__' ) ) {
        function __( string $text, string $domain = 'default' ): string {
            unset( $domain );
            return $text;
        }
    }

    if ( ! function_exists( 'wp_parse_url' ) ) {
        /** @return array<string, int|string>|false */
        function wp_parse_url( string $url ): array|false {
            return parse_url( $url );
        }
    }

    if ( ! function_exists( 'wp_json_encode' ) ) {
        function wp_json_encode( mixed $value, int $flags = 0 ): string|false {
            return json_encode( $value, $flags );
        }
    }

    if ( ! function_exists( 'is_wp_error' ) ) {
        function is_wp_error( mixed $value ): bool {
            return $value instanceof WP_Error;
        }
    }

    if ( ! function_exists( 'wp_safe_remote_post' ) ) {
        /**
         * @param array<string, mixed> $arguments
         * @return array<string, mixed>|WP_Error
         */
        function wp_safe_remote_post( string $url, array $arguments ): array|WP_Error {
            $callback = $GLOBALS['gt_marketplace_test_remote_post'] ?? null;

            if ( ! is_callable( $callback ) ) {
                return new WP_Error( 'missing_test_transport', 'Missing test transport.' );
            }

            return $callback( $url, $arguments );
        }
    }

    if ( ! function_exists( 'wp_remote_retrieve_response_code' ) ) {
        /** @param array<string, mixed> $response */
        function wp_remote_retrieve_response_code( array $response ): int {
            return (int) ( $response['response']['code'] ?? 0 );
        }
    }

    if ( ! function_exists( 'wp_remote_retrieve_header' ) ) {
        /** @param array<string, mixed> $response */
        function wp_remote_retrieve_header( array $response, string $header ): string {
            $headers = is_array( $response['headers'] ?? null ) ? $response['headers'] : array();

            foreach ( $headers as $name => $value ) {
                if ( strtolower( (string) $name ) === strtolower( $header ) ) {
                    return (string) $value;
                }
            }

            return '';
        }
    }

    if ( ! function_exists( 'wp_remote_retrieve_body' ) ) {
        /** @param array<string, mixed> $response */
        function wp_remote_retrieve_body( array $response ): string {
            return (string) ( $response['body'] ?? '' );
        }
    }

    if ( ! function_exists( 'add_action' ) ) {
        function add_action(
            string $hook,
            callable|array|string $callback,
            int $priority = 10,
            int $acceptedArgs = 1
        ): bool {
            $GLOBALS['gt_marketplace_registered_actions'][] = array(
                $hook,
                $callback,
                $priority,
                $acceptedArgs,
            );
            return true;
        }
    }

    if ( ! function_exists( 'add_filter' ) ) {
        function add_filter(
            string $hook,
            callable|array|string $callback,
            int $priority = 10,
            int $acceptedArgs = 1
        ): bool {
            unset( $hook, $callback, $priority, $acceptedArgs );
            return true;
        }
    }

    if ( ! function_exists( 'do_action' ) ) {
        function do_action( string $hook, mixed ...$arguments ): void {
            $GLOBALS['gt_marketplace_emitted_actions'][] = array( $hook, $arguments );
        }
    }

    if ( ! function_exists( 'sanitize_key' ) ) {
        function sanitize_key( string $key ): string {
            return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( $key ) ) ?? '';
        }
    }

    if ( ! function_exists( 'wc_format_decimal' ) ) {
        function wc_format_decimal( string|float|int $number, int $precision = 2 ): string {
            return number_format( (float) $number, $precision, '.', '' );
        }
    }

    if ( ! function_exists( 'wc_get_order' ) ) {
        function wc_get_order( int $orderId ): WC_Order|false {
            return $orderId > 0 ? new WC_Order( $orderId ) : false;
        }
    }

    if ( ! function_exists( 'as_schedule_single_action' ) ) {
        /** @param array<int, mixed> $arguments */
        function as_schedule_single_action(
            int $timestamp,
            string $hook,
            array $arguments = array(),
            string $group = '',
            bool $unique = false,
            int $priority = 10
        ): int {
            $GLOBALS['gt_marketplace_scheduled_actions'][] = array(
                'timestamp' => $timestamp,
                'hook'      => $hook,
                'arguments' => $arguments,
                'group'     => $group,
                'unique'    => $unique,
                'priority'  => $priority,
            );
            return count( $GLOBALS['gt_marketplace_scheduled_actions'] );
        }
    }

    if ( ! function_exists( 'wp_next_scheduled' ) ) {
        /** @param array<int, mixed> $arguments */
        function wp_next_scheduled( string $hook, array $arguments = array() ): int|false {
            unset( $hook, $arguments );
            return false;
        }
    }

    if ( ! function_exists( 'wp_schedule_single_event' ) ) {
        /** @param array<int, mixed> $arguments */
        function wp_schedule_single_event(
            int $timestamp,
            string $hook,
            array $arguments = array(),
            bool $wpError = false
        ): bool|WP_Error {
            unset( $timestamp, $hook, $arguments, $wpError );
            return true;
        }
    }

    if ( ! defined( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL' ) ) {
        define(
            'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL',
            'https://mtbnoqqfhpplpgzzgnth.supabase.co/functions/v1/gt-marketplace-ingest'
        );
    }

    if ( ! defined( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET' ) ) {
        define( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET', str_repeat( 's', 64 ) );
    }

    if ( ! defined( 'GT_MARKETPLACE_SUPABASE_EXPORT_ENABLED' ) ) {
        define( 'GT_MARKETPLACE_SUPABASE_EXPORT_ENABLED', true );
    }

    if ( ! defined( 'GT_MARKETPLACE_CORE_VERSION' ) ) {
        define( 'GT_MARKETPLACE_CORE_VERSION', '0.1.0-test' );
    }
}

namespace GarhyTech\Marketplace\Tests\Integrations\WooCommerce {
    use GarhyTech\Marketplace\Integrations\Supabase\SupabaseIntegrationService;
    use GarhyTech\Marketplace\Integrations\WooCommerce\SupabaseOrderEventExporter;
    use PHPUnit\Framework\TestCase;
    use WC_Order;

    final class SupabaseOrderEventExporterTest extends TestCase {
        protected function setUp(): void {
            $GLOBALS['gt_marketplace_scheduled_actions'] = array();
            $GLOBALS['gt_marketplace_emitted_actions']   = array();
            $GLOBALS['gt_marketplace_registered_actions'] = array();
            unset( $GLOBALS['gt_marketplace_test_remote_post'] );
        }

        protected function tearDown(): void {
            unset( $GLOBALS['gt_marketplace_test_remote_post'] );
        }

        public function testCreatedOrderQueuesAPrivacyMinimizedUniqueEvent(): void {
            $exporter = $this->exporter();
            $exporter->queueCreated( 1001, new WC_Order( 1001 ) );

            self::assertCount( 1, $GLOBALS['gt_marketplace_scheduled_actions'] );
            $scheduled = $GLOBALS['gt_marketplace_scheduled_actions'][0];
            $event     = $scheduled['arguments'][0];
            $key       = $scheduled['arguments'][1];

            self::assertSame( SupabaseOrderEventExporter::PROCESS_HOOK, $scheduled['hook'] );
            self::assertTrue( $scheduled['unique'] );
            self::assertMatchesRegularExpression( '/^woo-order-1001-[a-f0-9]{40}$/', $key );
            self::assertSame( 'order.created', $event['event_type'] );
            self::assertSame( '12.34', $event['payload']['total'] );
            self::assertArrayNotHasKey( 'email', $event['payload'] );
            self::assertArrayNotHasKey( 'address', $event['payload'] );
            self::assertArrayNotHasKey( 'order_key', $event['payload'] );
        }

        public function testRetryableFailureSchedulesTheNextAttempt(): void {
            $GLOBALS['gt_marketplace_test_remote_post'] = static function (): array {
                return array(
                    'response' => array( 'code' => 503 ),
                    'headers'  => array( 'x-request-id' => 'request-retry' ),
                    'body'     => '{"error":"temporary"}',
                );
            };

            $event = array(
                'event_type'  => 'order.updated',
                'entity_type' => 'order',
                'entity_id'   => '1001',
                'occurred_at' => '2026-08-02T12:00:00Z',
                'payload'     => array( 'status' => 'processing' ),
            );

            $this->exporter()->process( $event, 'woo-order-1001-retryable000000000000000000000000', 0 );

            self::assertCount( 1, $GLOBALS['gt_marketplace_scheduled_actions'] );
            $scheduled = $GLOBALS['gt_marketplace_scheduled_actions'][0];
            self::assertSame( 1, $scheduled['arguments'][2] );
            self::assertGreaterThanOrEqual( time() + 59, $scheduled['timestamp'] );
        }

        public function testIdempotencyConflictIsNotRetried(): void {
            $GLOBALS['gt_marketplace_test_remote_post'] = static function (): array {
                return array(
                    'response' => array( 'code' => 409 ),
                    'headers'  => array( 'x-request-id' => 'request-conflict' ),
                    'body'     => '{"error":"idempotency_conflict"}',
                );
            };

            $event = array(
                'event_type'  => 'order.updated',
                'entity_type' => 'order',
                'entity_id'   => '1001',
                'occurred_at' => '2026-08-02T12:00:00Z',
                'payload'     => array( 'status' => 'processing' ),
            );

            $this->exporter()->process( $event, 'woo-order-1001-conflict0000000000000000000000000', 0 );

            self::assertCount( 0, $GLOBALS['gt_marketplace_scheduled_actions'] );
        }

        private function exporter(): SupabaseOrderEventExporter {
            $integration = new SupabaseIntegrationService();
            $integration->register();

            return new SupabaseOrderEventExporter( $integration );
        }
    }
}
