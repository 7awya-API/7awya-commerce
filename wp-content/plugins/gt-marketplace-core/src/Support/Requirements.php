<?php
/**
 * Runtime requirement checks.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Support;

final class Requirements {
    public const MINIMUM_PHP       = '8.2';
    public const MINIMUM_WORDPRESS = '6.6';

    public static function isPhpSupported( string $version ): bool {
        return version_compare( $version, self::MINIMUM_PHP, '>=' );
    }

    public static function isWordPressSupported( string $version ): bool {
        return version_compare( $version, self::MINIMUM_WORDPRESS, '>=' );
    }

    public static function isWooCommerceAvailable(): bool {
        return class_exists( 'WooCommerce' );
    }
}
