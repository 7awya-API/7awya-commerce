<?php
/**
 * Load GT Marketplace communications media overrides while the isolated branch is reviewed.
 *
 * @package GT_Marketplace
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Enqueue the theme-owned communications media stylesheet after its base stylesheet.
 */
function gt_marketplace_mu_communications_media_assets(): void {
    if ( ! wp_style_is( 'gt-marketplace-communications', 'enqueued' ) ) {
        return;
    }

    wp_enqueue_style(
        'gt-marketplace-communications-media',
        get_theme_file_uri( 'assets/css/communications-media.css' ),
        array( 'gt-marketplace-communications' ),
        (string) wp_get_theme()->get( 'Version' )
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_mu_communications_media_assets', 31 );
