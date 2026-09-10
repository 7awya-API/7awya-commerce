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
    public const APPROVED_HOST   = 'zuvcvsrmrhgybgwkuvfo.supabase.co';
    public const APPROVED_PATH   = '/functions/v1/gt-marketplace-ingest';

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

        if ( strlen( $secret ) < 32 || strlen( $secret ) > 512 ) {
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
            && self::APPROVED_HOST === $host
            && self::APPROVED_PATH === $path
            && ! isset( $parts['user'] )
            && ! isset( $parts['pass'] )
            && ! isset( $parts['port'] )
            && ! isset( $parts['query'] )
            && ! isset( $parts['fragment'] );
    }
}
