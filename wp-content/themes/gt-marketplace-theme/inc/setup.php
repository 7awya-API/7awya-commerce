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
    add_editor_style( 'assets/css/base.css' );
}
add_action( 'after_setup_theme', 'gt_marketplace_theme_setup' );
