<?php
/**
 * WooCommerce presentation integration.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Add a stable body class when WooCommerce is available.
 *
 * @param array<int, string> $classes Existing body classes.
 * @return array<int, string>
 */
function gt_marketplace_theme_woocommerce_body_class( array $classes ): array {
    if ( class_exists( 'WooCommerce' ) ) {
        $classes[] = 'gt-has-woocommerce';
    }

    return $classes;
}
add_filter( 'body_class', 'gt_marketplace_theme_woocommerce_body_class' );
