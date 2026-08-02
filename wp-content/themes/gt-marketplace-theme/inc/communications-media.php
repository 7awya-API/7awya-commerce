<?php
/**
 * Communications media asset loading.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Load verified communications media overrides after the main module stylesheet.
 */
function gt_marketplace_communications_media_assets(): void {
    if ( ! wp_style_is( 'gt-marketplace-communications', 'enqueued' ) ) {
        return;
    }

    $theme   = wp_get_theme();
    $version = (string) $theme->get( 'Version' );

    wp_enqueue_style(
        'gt-marketplace-communications-media',
        get_theme_file_uri( 'assets/css/communications-media.css' ),
        array( 'gt-marketplace-communications' ),
        $version
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_communications_media_assets', 31 );
