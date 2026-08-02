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
        if ( 1 !== preg_match( '/^\d{10}$/', $timestamp ) ) {
            throw new InvalidArgumentException( 'Webhook timestamp must be a ten-digit Unix timestamp.' );
        }

        if ( strlen( $secret ) < 32 || strlen( $secret ) > 512 ) {
            throw new InvalidArgumentException( 'Webhook secret length is invalid.' );
        }

        if ( strlen( $body ) > 262144 ) {
            throw new InvalidArgumentException( 'Webhook body exceeds the maximum signed size.' );
        }

        return 'sha256=' . hash_hmac( 'sha256', $timestamp . '.' . $body, $secret );
    }
}
