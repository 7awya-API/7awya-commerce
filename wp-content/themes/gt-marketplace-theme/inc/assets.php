<?php
/**
 * Frontend assets.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Enqueue theme assets.
 */
function gt_marketplace_theme_assets(): void {
    $theme   = wp_get_theme();
    $version = (string) $theme->get( 'Version' );

    wp_enqueue_style(
        'gt-marketplace-theme',
        get_theme_file_uri( 'assets/css/base.css' ),
        array(),
        $version
    );

    if ( class_exists( 'WooCommerce' ) ) {
        wp_enqueue_style(
            'gt-marketplace-woocommerce',
            get_theme_file_uri( 'assets/css/woocommerce.css' ),
            array( 'gt-marketplace-theme' ),
            $version
        );
    }
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_theme_assets' );
