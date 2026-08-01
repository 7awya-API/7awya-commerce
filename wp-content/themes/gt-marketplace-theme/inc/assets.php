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

    wp_enqueue_style(
        'gt-marketplace-navigation',
        get_theme_file_uri( 'assets/css/navigation.css' ),
        array( 'gt-marketplace-theme' ),
        $version
    );

    if ( is_rtl() ) {
        wp_enqueue_style(
            'gt-marketplace-theme-rtl',
            get_theme_file_uri( 'assets/css/rtl.css' ),
            array( 'gt-marketplace-theme', 'gt-marketplace-navigation' ),
            $version
        );
    }

    wp_register_script(
        'gt-marketplace-storefront',
        get_theme_file_uri( 'assets/js/storefront.js' ),
        array(),
        $version,
        true
    );

    wp_add_inline_script(
        'gt-marketplace-storefront',
        'window.GT_MARKETPLACE_CONTEXT = ' . wp_json_encode( gt_marketplace_public_locale_context() ) . ';',
        'before'
    );

    wp_enqueue_script( 'gt-marketplace-storefront' );

    wp_enqueue_script(
        'gt-marketplace-navigation',
        get_theme_file_uri( 'assets/js/navigation.js' ),
        array( 'gt-marketplace-storefront' ),
        $version,
        true
    );

    if ( class_exists( 'WooCommerce' ) ) {
        wp_enqueue_style(
            'gt-marketplace-woocommerce',
            get_theme_file_uri( 'assets/css/woocommerce.css' ),
            array( 'gt-marketplace-theme', 'gt-marketplace-navigation' ),
            $version
        );
    }
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_theme_assets' );
