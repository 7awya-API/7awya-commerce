<?php
/**
 * Supabase webhook signer tests.
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Tests;

use GarhyTech\Marketplace\Integrations\Supabase\WebhookSigner;
use InvalidArgumentException;
use PHPUnit\Framework\TestCase;

final class WebhookSignerTest extends TestCase {
    public function test_signs_expected_hmac_message(): void {
        $signer = new WebhookSigner();

        self::assertSame(
            'sha256=3484fefcd7e1cfef85c786a5a503c7cdded595ffa4ab055cf4c69eca50c2f272',
            $signer->sign(
                '1700000000',
                '{"event_type":"order.updated"}',
                '0123456789abcdef0123456789abcdef'
            )
        );
    }

    public function test_rejects_short_secret(): void {
        $this->expectException( InvalidArgumentException::class );

        ( new WebhookSigner() )->sign( '1700000000', '{}', 'short' );
    }
}
