<?php
/**
 * GT Marketplace commerce UX enhancements.
 *
 * Keeps WooCommerce as the source of truth while adding touch-first discovery,
 * seamless brand motion, and real product-gallery interaction.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Enqueue a tiny global brand correction layer and keep the heavier discovery
 * enhancements restricted to the homepage where those components exist.
 */
function gt_marketplace_commerce_ux_assets(): void {
    if ( is_admin() ) {
        return;
    }

    $theme   = wp_get_theme();
    $version = (string) $theme->get( 'Version' );

    wp_enqueue_style(
        'gt-marketplace-brand-overrides',
        get_theme_file_uri( 'assets/css/brand-overrides.css' ),
        array( 'gt-marketplace-theme' ),
        $version
    );

    if ( ! is_front_page() ) {
        return;
    }

    wp_enqueue_style(
        'gt-marketplace-commerce-ux',
        get_theme_file_uri( 'assets/css/marketplace-ux.css' ),
        array( 'gt-marketplace-brand-overrides' ),
        $version
    );

    wp_enqueue_script(
        'gt-marketplace-commerce-ux',
        get_theme_file_uri( 'assets/js/marketplace-ux.js' ),
        array(),
        $version,
        true
    );

    wp_localize_script(
        'gt-marketplace-commerce-ux',
        'gtMarketplaceUx',
        array(
            'storeApiProducts' => esc_url_raw( rest_url( 'wc/store/v1/products' ) ),
            'locale'           => determine_locale(),
            'labels'           => array(
                'image'      => __( 'صورة المنتج', 'gt-marketplace-theme' ),
                'category'   => __( 'القسم', 'gt-marketplace-theme' ),
                'discount'   => __( 'خصم', 'gt-marketplace-theme' ),
                'inStock'    => __( 'متوفر', 'gt-marketplace-theme' ),
                'outOfStock' => __( 'غير متوفر حاليًا', 'gt-marketplace-theme' ),
            ),
        )
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_commerce_ux_assets', 48 );
