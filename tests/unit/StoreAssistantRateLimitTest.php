<?php
/**
 * GT BOT rate-limit concurrency tests.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Api {
    const DAY_IN_SECONDS  = 86400;
    const HOUR_IN_SECONDS = 3600;

    final class StoreAssistantRateLimitTestState {
        public static int $user_id = 42;

        /** @var array<string,mixed> */
        public static array $transients = array();

        /** @var array<string,mixed> */
        public static array $options = array();

        public static function reset(): void {
            self::$user_id    = 42;
            self::$transients = array();
            self::$options    = array();
        }
    }

    function get_current_user_id(): int {
        return StoreAssistantRateLimitTestState::$user_id;
    }

    function wp_date( string $format ): string {
        return 'Ymd' === $format ? '20260819' : '';
    }

    function get_transient( string $key ): mixed {
        return StoreAssistantRateLimitTestState::$transients[ $key ] ?? false;
    }

    function set_transient( string $key, mixed $value, int $expiration ): bool {
        unset( $expiration );
        StoreAssistantRateLimitTestState::$transients[ $key ] = $value;
        return true;
    }

    function add_option( string $option, mixed $value = '', string $deprecated = '', mixed $autoload = null ): bool {
        unset( $deprecated, $autoload );
        if ( array_key_exists( $option, StoreAssistantRateLimitTestState::$options ) ) {
            return false;
        }

        StoreAssistantRateLimitTestState::$options[ $option ] = $value;
        return true;
    }

    function get_option( string $option, mixed $default = false ): mixed {
        return StoreAssistantRateLimitTestState::$options[ $option ] ?? $default;
    }

    function delete_option( string $option ): bool {
        if ( ! array_key_exists( $option, StoreAssistantRateLimitTestState::$options ) ) {
            return false;
        }

        unset( StoreAssistantRateLimitTestState::$options[ $option ] );
        return true;
    }
}

namespace GarhyTech\Marketplace\Tests {
    use GarhyTech\Marketplace\Api\StoreAssistantController;
    use GarhyTech\Marketplace\Api\StoreAssistantRateLimitTestState;
    use PHPUnit\Framework\TestCase;
    use ReflectionMethod;

    final class StoreAssistantRateLimitTest extends TestCase {
        protected function setUp(): void {
            parent::setUp();
            StoreAssistantRateLimitTestState::reset();
        }

        public function test_message_limit_stops_after_six_requests(): void {
            for ( $attempt = 0; 6 > $attempt; ++$attempt ) {
                self::assertTrue( $this->consumeMessageRateLimit() );
            }

            self::assertFalse( $this->consumeMessageRateLimit() );
            self::assertSame( 6, StoreAssistantRateLimitTestState::$transients['gt_bot_msg_b_42'] );
            self::assertSame( 6, StoreAssistantRateLimitTestState::$transients['gt_bot_msg_d_42_20260819'] );
        }

        public function test_message_counter_fails_closed_when_lock_is_held(): void {
            $lock_key = $this->lockKey( 'messages:42' );
            StoreAssistantRateLimitTestState::$options[ $lock_key ] = (string) time();

            self::assertFalse( $this->consumeMessageRateLimit() );
            self::assertArrayNotHasKey( 'gt_bot_msg_b_42', StoreAssistantRateLimitTestState::$transients );
            self::assertArrayHasKey( $lock_key, StoreAssistantRateLimitTestState::$options );
        }

        public function test_stale_message_lock_is_recovered_and_released(): void {
            $lock_key = $this->lockKey( 'messages:42' );
            StoreAssistantRateLimitTestState::$options[ $lock_key ] = (string) ( time() - 30 );

            self::assertTrue( $this->consumeMessageRateLimit() );
            self::assertSame( 1, StoreAssistantRateLimitTestState::$transients['gt_bot_msg_b_42'] );
            self::assertArrayNotHasKey( $lock_key, StoreAssistantRateLimitTestState::$options );
        }

        public function test_ai_quota_is_user_limited_and_globally_serialized(): void {
            for ( $attempt = 0; 3 > $attempt; ++$attempt ) {
                self::assertTrue( $this->consumeAiQuota() );
            }

            self::assertFalse( $this->consumeAiQuota() );
            self::assertSame( 3, StoreAssistantRateLimitTestState::$transients['gt_bot_ai_u_42_20260819'] );
            self::assertSame( 3, StoreAssistantRateLimitTestState::$transients['gt_bot_ai_g_20260819'] );

            StoreAssistantRateLimitTestState::reset();
            $lock_key = $this->lockKey( 'ai:20260819' );
            StoreAssistantRateLimitTestState::$options[ $lock_key ] = (string) time();

            self::assertFalse( $this->consumeAiQuota() );
            self::assertSame( array(), StoreAssistantRateLimitTestState::$transients );
        }

        private function consumeMessageRateLimit(): bool {
            return (bool) $this->invokePrivate( 'consumeMessageRateLimit' );
        }

        private function consumeAiQuota(): bool {
            return (bool) $this->invokePrivate( 'consumeAiQuota' );
        }

        private function invokePrivate( string $method_name ): mixed {
            $method = new ReflectionMethod( StoreAssistantController::class, $method_name );
            return $method->invoke( new StoreAssistantController() );
        }

        private function lockKey( string $scope ): string {
            return 'gt_bot_counter_lock_' . substr( hash( 'sha256', $scope ), 0, 32 );
        }
    }
}
