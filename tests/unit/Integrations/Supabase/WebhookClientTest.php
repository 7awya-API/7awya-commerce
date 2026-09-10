<?php
/**
 * Supabase webhook integration tests.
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

    if ( ! function_exists( '__' ) ) {
        function __( string $text, string $domain = 'default' ): string {
            unset( $domain );
            return $text;
        }
    }

    if ( ! function_exists( 'wp_parse_url' ) ) {
        /**
         * @return array<string, int|string>|false
         */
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
         * @param array<string, mixed> $arguments Request arguments.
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
        /**
         * @param array<string, mixed> $response HTTP response.
         */
        function wp_remote_retrieve_response_code( array $response ): int {
            return (int) ( $response['response']['code'] ?? 0 );
        }
    }

    if ( ! function_exists( 'wp_remote_retrieve_header' ) ) {
        /**
         * @param array<string, mixed> $response HTTP response.
         */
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
        /**
         * @param array<string, mixed> $response HTTP response.
         */
        function wp_remote_retrieve_body( array $response ): string {
            return (string) ( $response['body'] ?? '' );
        }
    }

    if ( ! defined( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL' ) ) {
        define(
            'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL',
            'https://zuvcvsrmrhgybgwkuvfo.supabase.co/functions/v1/gt-marketplace-ingest'
        );
    }

    if ( ! defined( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET' ) ) {
        define( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET', str_repeat( 's', 64 ) );
    }

    if ( ! defined( 'GT_MARKETPLACE_CORE_VERSION' ) ) {
        define( 'GT_MARKETPLACE_CORE_VERSION', '0.1.0-test' );
    }
}

namespace GarhyTech\Marketplace\Tests\Integrations\Supabase {
    use GarhyTech\Marketplace\Integrations\Supabase\Configuration;
    use GarhyTech\Marketplace\Integrations\Supabase\WebhookClient;
    use GarhyTech\Marketplace\Integrations\Supabase\WebhookSigner;
    use InvalidArgumentException;
    use PHPUnit\Framework\TestCase;
    use WP_Error;

    final class WebhookClientTest extends TestCase {
        protected function tearDown(): void {
            unset( $GLOBALS['gt_marketplace_test_remote_post'] );
        }

        public function testSignerProducesTheExpectedHmacEnvelope(): void {
            $timestamp = '1785687200';
            $body      = '{"event_type":"order.updated"}';
            $secret    = str_repeat( 's', 64 );
            $expected  = 'sha256=' . hash_hmac(
                'sha256',
                $timestamp . '.' . $body,
                $secret
            );

            self::assertSame(
                $expected,
                ( new WebhookSigner() )->sign( $timestamp, $body, $secret )
            );
        }

        public function testSignerRejectsAnInvalidTimestamp(): void {
            $this->expectException( InvalidArgumentException::class );

            ( new WebhookSigner() )->sign(
                'not-a-timestamp',
                '{}',
                str_repeat( 's', 64 )
            );
        }

        public function testClientRejectsAShortIdempotencyKeyBeforeTransport(): void {
            $client = $this->client();
            $result = $client->send(
                array( 'event_type' => 'order.updated' ),
                'short'
            );

            self::assertInstanceOf( WP_Error::class, $result );
            self::assertSame(
                'gt_supabase_invalid_idempotency_key',
                $result->get_error_code()
            );
        }

        public function testClientRejectsANonObjectPayloadBeforeTransport(): void {
            $client = $this->client();
            $result = $client->send(
                array(
                    'event_type' => 'order.updated',
                    'payload'    => 'not-an-array',
                ),
                'order-20260802-0001'
            );

            self::assertInstanceOf( WP_Error::class, $result );
            self::assertSame( 'gt_supabase_invalid_payload', $result->get_error_code() );
        }

        public function testClientSendsAValidSignedEvent(): void {
            $capturedUrl       = '';
            $capturedArguments = array();
            $GLOBALS['gt_marketplace_test_remote_post'] = static function (
                string $url,
                array $arguments
            ) use ( &$capturedUrl, &$capturedArguments ): array {
                $capturedUrl       = $url;
                $capturedArguments = $arguments;

                return array(
                    'response' => array( 'code' => 202 ),
                    'headers'  => array( 'x-request-id' => 'request-1' ),
                    'body'     => json_encode(
                        array(
                            'accepted' => true,
                            'event_id' => '00000000-0000-4000-8000-000000000002',
                        ),
                        JSON_THROW_ON_ERROR
                    ),
                );
            };

            $result = $this->client()->send(
                array(
                    'event_type'  => 'order.updated',
                    'entity_type' => 'order',
                    'entity_id'   => 1001,
                    'occurred_at' => '2026-08-01T12:00:00Z',
                    'payload'     => array( 'status' => 'processing' ),
                ),
                'order-20260802-0001'
            );

            self::assertIsArray( $result );
            self::assertTrue( $result['accepted'] );
            self::assertSame(
                'https://zuvcvsrmrhgybgwkuvfo.supabase.co/functions/v1/gt-marketplace-ingest',
                $capturedUrl
            );
            self::assertSame( 0, $capturedArguments['redirection'] );
            self::assertTrue( $capturedArguments['sslverify'] );
            self::assertSame(
                'application/json',
                $capturedArguments['headers']['Content-Type']
            );

            $timestamp = $capturedArguments['headers']['X-GT-Timestamp'];
            $body      = $capturedArguments['body'];
            $signature = $capturedArguments['headers']['X-GT-Signature'];
            $expected  = ( new WebhookSigner() )->sign(
                $timestamp,
                $body,
                str_repeat( 's', 64 )
            );

            self::assertMatchesRegularExpression( '/^\d{10}$/', $timestamp );
            self::assertSame( $expected, $signature );
            self::assertLessThanOrEqual( 262144, strlen( $body ) );
        }

        public function testClientMapsIdempotencyConflictToANonRetryableError(): void {
            $GLOBALS['gt_marketplace_test_remote_post'] = static fn (): array => array(
                'response' => array( 'code' => 409 ),
                'headers'  => array( 'x-request-id' => 'request-conflict' ),
                'body'     => '{"error":"idempotency_conflict"}',
            );

            $result = $this->client()->send(
                array( 'event_type' => 'order.updated' ),
                'order-20260802-0001'
            );

            self::assertInstanceOf( WP_Error::class, $result );
            self::assertSame(
                'gt_supabase_idempotency_conflict',
                $result->get_error_code()
            );
            self::assertFalse( $result->get_error_data()['retryable'] );
        }

        private function client(): WebhookClient {
            return new WebhookClient(
                new Configuration(),
                new WebhookSigner()
            );
        }
    }
}
