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

    wp_enqueue_style(
        'gt-marketplace-experience',
        get_theme_file_uri( 'assets/css/experience.css' ),
        array( 'gt-marketplace-theme', 'gt-marketplace-navigation' ),
        $version
    );

    wp_enqueue_style(
        'gt-marketplace-search-refresh',
        get_theme_file_uri( 'assets/css/search-refresh.css' ),
        array( 'gt-marketplace-navigation', 'gt-marketplace-experience' ),
        $version
    );

    if ( is_front_page() ) {
        wp_enqueue_style(
            'gt-marketplace-homepage',
            get_theme_file_uri( 'assets/css/homepage.css' ),
            array( 'gt-marketplace-theme', 'gt-marketplace-navigation', 'gt-marketplace-search-refresh' ),
            $version
        );

        wp_enqueue_style(
            'gt-marketplace-homepage-discovery',
            get_theme_file_uri( 'assets/css/homepage-discovery.css' ),
            array( 'gt-marketplace-homepage' ),
            $version
        );
    }

    if ( is_rtl() ) {
        $rtl_dependencies = array( 'gt-marketplace-theme', 'gt-marketplace-navigation', 'gt-marketplace-experience', 'gt-marketplace-search-refresh' );

        if ( is_front_page() ) {
            $rtl_dependencies[] = 'gt-marketplace-homepage';
            $rtl_dependencies[] = 'gt-marketplace-homepage-discovery';
        }

        wp_enqueue_style(
            'gt-marketplace-theme-rtl',
            get_theme_file_uri( 'assets/css/rtl.css' ),
            $rtl_dependencies,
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

    wp_enqueue_script(
        'gt-marketplace-experience',
        get_theme_file_uri( 'assets/js/experience.js' ),
        array( 'gt-marketplace-navigation' ),
        $version,
        true
    );

    wp_enqueue_script(
        'gt-marketplace-search-refresh',
        get_theme_file_uri( 'assets/js/search-refresh.js' ),
        array( 'gt-marketplace-navigation' ),
        $version,
        true
    );

    if ( is_front_page() ) {
        wp_enqueue_script(
            'gt-marketplace-homepage',
            get_theme_file_uri( 'assets/js/homepage.js' ),
            array( 'gt-marketplace-storefront', 'gt-marketplace-navigation', 'gt-marketplace-search-refresh' ),
            $version,
            true
        );

        wp_enqueue_script(
            'gt-marketplace-homepage-discovery',
            get_theme_file_uri( 'assets/js/homepage-discovery.js' ),
            array( 'gt-marketplace-homepage' ),
            $version,
            true
        );
    }

    if ( class_exists( 'WooCommerce' ) ) {
        $woocommerce_dependencies = array( 'gt-marketplace-theme', 'gt-marketplace-navigation', 'gt-marketplace-experience', 'gt-marketplace-search-refresh' );

        if ( is_front_page() ) {
            $woocommerce_dependencies[] = 'gt-marketplace-homepage';
            $woocommerce_dependencies[] = 'gt-marketplace-homepage-discovery';

            $ajax_url = class_exists( 'WC_AJAX' )
                ? WC_AJAX::get_endpoint( 'add_to_cart' )
                : add_query_arg( 'wc-ajax', 'add_to_cart', home_url( '/' ) );
            $cart_url = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' );

            wp_add_inline_script(
                'gt-marketplace-homepage',
                'window.GT_HOMEPAGE_COMMERCE = ' . wp_json_encode(
                    array(
                        'ajaxUrl'       => $ajax_url,
                        'cartUrl'       => $cart_url,
                        'viewCartLabel' => __( 'View cart', 'woocommerce' ),
                    )
                ) . ';',
                'before'
            );

            if ( wp_script_is( 'wc-add-to-cart', 'registered' ) ) {
                wp_enqueue_script( 'wc-add-to-cart' );
            }

            if ( wp_script_is( 'wc-cart-fragments', 'registered' ) ) {
                wp_enqueue_script( 'wc-cart-fragments' );
            }
        }

        wp_enqueue_style(
            'gt-marketplace-woocommerce',
            get_theme_file_uri( 'assets/css/woocommerce.css' ),
            $woocommerce_dependencies,
            $version
        );
    }
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_theme_assets' );
