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

    wp_enqueue_style(
        'gt-marketplace-reference-commerce-layout',
        get_theme_file_uri( 'assets/css/reference-commerce-layout.css' ),
        array( 'gt-marketplace-reference-ui' ),
        $version
    );

    wp_enqueue_style(
        'gt-marketplace-reference-commerce-interactions',
        get_theme_file_uri( 'assets/css/reference-commerce-interactions.css' ),
        array( 'gt-marketplace-reference-commerce-layout' ),
        $version
    );

    $polish_path    = get_theme_file_path( 'assets/css/reference-marketplace-polish.css' );
    $polish_version = is_file( $polish_path ) ? (string) filemtime( $polish_path ) : $version;

    wp_enqueue_style(
        'gt-marketplace-reference-marketplace-polish',
        get_theme_file_uri( 'assets/css/reference-marketplace-polish.css' ),
        array( 'gt-marketplace-reference-commerce-interactions' ),
        $polish_version
    );

    $polish_fixes_path    = get_theme_file_path( 'assets/css/reference-marketplace-polish-fixes.css' );
    $polish_fixes_version = is_file( $polish_fixes_path ) ? (string) filemtime( $polish_fixes_path ) : $version;

    wp_enqueue_style(
        'gt-marketplace-reference-marketplace-polish-fixes',
        get_theme_file_uri( 'assets/css/reference-marketplace-polish-fixes.css' ),
        array( 'gt-marketplace-reference-marketplace-polish' ),
        $polish_fixes_version
    );

    wp_enqueue_script(
        'gt-marketplace-reference-ui',
        get_theme_file_uri( 'assets/js/reference-ui.js' ),
        array( 'gt-marketplace-navigation', 'gt-marketplace-experience' ),
        $version,
        true
    );

    wp_enqueue_script(
        'gt-marketplace-reference-ui-fixes',
        get_theme_file_uri( 'assets/js/reference-ui-fixes.js' ),
        array( 'gt-marketplace-reference-ui' ),
        $version,
        true
    );

    wp_enqueue_script(
        'gt-marketplace-reference-search-popular',
        get_theme_file_uri( 'assets/js/reference-search-popular.js' ),
        array( 'gt-marketplace-reference-ui' ),
        $version,
        true
    );

    wp_enqueue_script(
        'gt-marketplace-reference-commerce-interactions',
        get_theme_file_uri( 'assets/js/reference-commerce-interactions.js' ),
        array( 'gt-marketplace-reference-ui-fixes', 'gt-marketplace-reference-search-popular' ),
        $version,
        true
    );

    $config = function_exists( 'gt_marketplace_reference_client_config' )
        ? gt_marketplace_reference_client_config()
        : array();

    $shop_url = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
    $config['shopUrl'] = is_string( $shop_url ) && '' !== $shop_url ? $shop_url : home_url( '/' );

    if ( function_exists( 'gt_marketplace_reference_asset_url' ) ) {
        $config['botImage'] = gt_marketplace_reference_asset_url( 'bot' );
        $config['botFloat'] = gt_marketplace_reference_asset_url( 'bot_float' );
    }

    if ( function_exists( 'gt_marketplace_navigation_categories' ) ) {
        $config['navigationTree'] = gt_marketplace_navigation_categories();
    }

    if ( function_exists( 'is_product' ) && is_product() ) {
        $config['currentProductId'] = get_the_ID();
    }

    /**
     * Allow integrations to supply verified popular-search strings without fabricating trends.
     *
     * @param array<int,string> $popular_searches Popular searches from an authoritative source.
     */
    $popular_searches = apply_filters( 'gt_marketplace_popular_searches', array() );
    if ( is_array( $popular_searches ) ) {
        $config['popularSearches'] = array_slice(
            array_values(
                array_filter(
                    array_map( 'sanitize_text_field', $popular_searches )
                )
            ),
            0,
            8
        );
    }

    $config['labels'] = array_merge(
        isset( $config['labels'] ) && is_array( $config['labels'] ) ? $config['labels'] : array(),
        array(
            'back'         => __( 'رجوع', 'gt-marketplace-theme' ),
            'viewAll'      => __( 'عرض الكل', 'gt-marketplace-theme' ),
            'openCategory' => __( 'فتح القسم', 'gt-marketplace-theme' ),
            'previous'     => __( 'السابق', 'gt-marketplace-theme' ),
            'next'         => __( 'التالي', 'gt-marketplace-theme' ),
        )
    );

    wp_add_inline_script(
        'gt-marketplace-reference-ui',
        'window.GT_REFERENCE_UI=' . wp_json_encode( $config ) . ';',
        'before'
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_reference_ui_assets', 70 );
