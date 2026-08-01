<?php
/**
 * HMAC signer for Supabase webhook requests.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Integrations\Supabase;

use InvalidArgumentException;

final class WebhookSigner {
    public function sign( string $timestamp, string $body, string $secret ): string {
        if ( strlen( $secret ) < 32 ) {
            throw new InvalidArgumentException( 'Webhook secret must contain at least 32 characters.' );
        }

        return 'sha256=' . hash_hmac( 'sha256', $timestamp . '.' . $body, $secret );
    }
}
