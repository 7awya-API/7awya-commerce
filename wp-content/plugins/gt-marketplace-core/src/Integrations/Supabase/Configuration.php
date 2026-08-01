<?php
/**
 * Supabase integration configuration.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Integrations\Supabase;

final class Configuration {
    public const URL_CONSTANT    = 'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL';
    public const SECRET_CONSTANT = 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET';

    public function endpoint(): string {
        if ( ! defined( self::URL_CONSTANT ) ) {
            return '';
        }

        return trim( (string) constant( self::URL_CONSTANT ) );
    }

    public function secret(): string {
        if ( ! defined( self::SECRET_CONSTANT ) ) {
            return '';
        }

        return (string) constant( self::SECRET_CONSTANT );
    }

    public function isConfigured(): bool {
        $endpoint = $this->endpoint();
        $secret   = $this->secret();

        if ( strlen( $secret ) < 32 ) {
            return false;
        }

        $parts = wp_parse_url( $endpoint );
        if ( ! is_array( $parts ) ) {
            return false;
        }

        $scheme = strtolower( (string) ( $parts['scheme'] ?? '' ) );
        $host   = strtolower( (string) ( $parts['host'] ?? '' ) );
        $path   = rtrim( (string) ( $parts['path'] ?? '' ), '/' );

        return 'https' === $scheme
            && str_ends_with( $host, '.supabase.co' )
            && '/functions/v1/gt-marketplace-ingest' === $path;
    }
}
