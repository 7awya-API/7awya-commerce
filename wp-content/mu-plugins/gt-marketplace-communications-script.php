<?php
/**
 * Replace the branch communications runtime with its lint-safe implementation.
 *
 * @package GT_Marketplace
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Replace the provisional communications script after the theme registers assets.
 */
function gt_marketplace_mu_communications_script(): void {
    if ( ! wp_script_is( 'gt-marketplace-communications', 'enqueued' ) ) {
        return;
    }

    $version = (string) wp_get_theme()->get( 'Version' );

    wp_dequeue_script( 'gt-marketplace-communications' );
    wp_deregister_script( 'gt-marketplace-communications' );
    wp_enqueue_script(
        'gt-marketplace-communications',
        get_theme_file_uri( 'assets/js/communications-fixed.js' ),
        array(),
        $version,
        true
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_mu_communications_script', 31 );
