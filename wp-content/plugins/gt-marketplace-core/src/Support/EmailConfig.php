<?php
/**
 * Transactional email configuration.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Support;

final class EmailConfig {
    /**
     * Get the Cloudflare email Worker send endpoint.
     */
    public static function apiUrl(): string {
        $value = self::readSecretValue( 'GT_MARKETPLACE_EMAIL_API_URL' );

        return is_string( $value ) ? trim( $value ) : '';
    }

    /**
     * Get the API bearer secret used by the WordPress-to-Worker channel.
     */
    public static function apiSecret(): string {
        $value = self::readSecretValue( 'GT_MARKETPLACE_EMAIL_API_SECRET' );

        return is_string( $value ) ? trim( $value ) : '';
    }

    /**
     * Determine whether the email service has a safe runtime configuration.
     */
    public static function isConfigured(): bool {
        $url = self::apiUrl();

        if ( '' === $url || '' === self::apiSecret() ) {
            return false;
        }

        if ( 0 !== strpos( strtolower( $url ), 'https://' ) ) {
            return false;
        }

        return false !== wp_http_validate_url( $url );
    }

    /**
     * Whether verified email should be required before authentication.
     */
    public static function requireEmailVerification(): bool {
        if ( defined( 'GT_MARKETPLACE_REQUIRE_EMAIL_VERIFICATION' ) ) {
            return true === constant( 'GT_MARKETPLACE_REQUIRE_EMAIL_VERIFICATION' );
        }

        $value = getenv( 'GT_MARKETPLACE_REQUIRE_EMAIL_VERIFICATION' );

        return is_string( $value ) && in_array( strtolower( trim( $value ) ), array( '1', 'true', 'yes', 'on' ), true );
    }

    /**
     * Read a runtime-only value from wp-config.php or the process environment.
     *
     * @return mixed
     */
    private static function readSecretValue( string $name ) {
        if ( defined( $name ) ) {
            return constant( $name );
        }

        return getenv( $name );
    }
}
