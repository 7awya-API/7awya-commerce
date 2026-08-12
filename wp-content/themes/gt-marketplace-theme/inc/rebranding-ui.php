<?php
/**
 * Rebranding record presentation refinements.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Keep the permanent corporate record unobstructed on small screens.
 */
function gt_marketplace_rebranding_record_assets(): void {
    if ( ! gt_marketplace_live_is_rebranding_request() ) {
        return;
    }

    $theme = wp_get_theme();

    wp_enqueue_style(
        'gt-marketplace-rebranding-record',
        get_theme_file_uri( 'assets/css/rebranding-record.css' ),
        array( 'gt-marketplace-live-cutover' ),
        (string) $theme->get( 'Version' )
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_rebranding_record_assets', 30 );
