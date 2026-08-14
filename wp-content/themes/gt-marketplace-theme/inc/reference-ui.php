<?php
/**
 * Reference UI asset loader.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Enqueue the final reference-driven presentation and interaction layer.
 */
function gt_marketplace_reference_ui_assets(): void {
    if ( is_admin() ) {
        return;
    }

    $theme   = wp_get_theme();
    $version = (string) $theme->get( 'Version' );

    wp_enqueue_style(
        'gt-marketplace-reference-ui',
        get_theme_file_uri( 'assets/css/reference-ui.css' ),
        array( 'gt-marketplace-theme', 'gt-marketplace-navigation', 'gt-marketplace-experience' ),
        $version
    );

    wp_enqueue_script(
        'gt-marketplace-reference-ui',
        get_theme_file_uri( 'assets/js/reference-ui.js' ),
        array( 'gt-marketplace-navigation', 'gt-marketplace-experience' ),
        $version,
        true
    );

    $config = function_exists( 'gt_marketplace_reference_client_config' )
        ? gt_marketplace_reference_client_config()
        : array();

    if ( function_exists( 'is_product' ) && is_product() ) {
        $config['currentProductId'] = get_the_ID();
    }

    wp_add_inline_script(
        'gt-marketplace-reference-ui',
        'window.GT_REFERENCE_UI=' . wp_json_encode( $config ) . ';',
        'before'
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_reference_ui_assets', 70 );
