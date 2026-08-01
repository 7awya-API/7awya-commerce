<?php
/**
 * Theme setup.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Register theme supports.
 */
function gt_marketplace_theme_setup(): void {
    load_theme_textdomain( 'gt-marketplace-theme', get_template_directory() . '/languages' );

    add_theme_support( 'title-tag' );
    add_theme_support( 'automatic-feed-links' );
    add_theme_support( 'responsive-embeds' );
    add_theme_support( 'wp-block-styles' );
    add_theme_support( 'editor-styles' );
    add_theme_support( 'align-wide' );
    add_theme_support( 'woocommerce' );
    add_theme_support(
        'html5',
        array(
            'caption',
            'comment-form',
            'comment-list',
            'gallery',
            'navigation-widgets',
            'search-form',
            'script',
            'style',
        )
    );
    add_theme_support(
        'custom-logo',
        array(
            'height'               => 256,
            'width'                => 256,
            'flex-height'          => true,
            'flex-width'           => true,
            'unlink-homepage-logo' => false,
        )
    );

    add_editor_style( 'assets/css/base.css' );

    if ( is_rtl() ) {
        add_editor_style( 'assets/css/rtl.css' );
    }
}
add_action( 'after_setup_theme', 'gt_marketplace_theme_setup' );
