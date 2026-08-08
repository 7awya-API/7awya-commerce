<?php
/**
 * Homepage section composition.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Insert HTML before the first controlled marker in homepage markup.
 *
 * @param string $html Existing homepage markup.
 * @param string $marker Controlled theme marker.
 * @param string $addition Markup to insert.
 */
function gt_marketplace_homepage_insert_before(
    string $html,
    string $marker,
    string $addition
): string {
    if ( '' === $addition ) {
        return $html;
    }

    $position = strpos( $html, $marker );
    if ( false === $position ) {
        $closing_position = strrpos( $html, '</div>' );
        if ( false === $closing_position ) {
            return $html . $addition;
        }

        return substr( $html, 0, $closing_position )
            . $addition
            . substr( $html, $closing_position );
    }

    return substr( $html, 0, $position )
        . $addition
        . substr( $html, $position );
}

/**
 * Render the complete Phase 04 homepage composition.
 */
function gt_marketplace_render_homepage_foundation(): string {
    $homepage = gt_marketplace_render_homepage();
    $homepage = gt_marketplace_homepage_insert_before(
        $homepage,
        '<section class="gt-home-section gt-product-section" id="gt-home-deals"',
        gt_marketplace_homepage_render_promotions()
            . gt_marketplace_homepage_render_editorial_content()
    );
    $homepage = gt_marketplace_homepage_insert_before(
        $homepage,
        '<section class="gt-home-section gt-product-section" id="gt-home-best-sellers"',
        gt_marketplace_homepage_render_featured_section()
    );
    $homepage = gt_marketplace_homepage_insert_before(
        $homepage,
        '<section class="gt-home-cta"',
        gt_marketplace_homepage_render_discovery()
    );

    return gt_marketplace_homepage_render_development_notice() . $homepage;
}
add_shortcode(
    'gt_marketplace_homepage_foundation',
    'gt_marketplace_render_homepage_foundation'
);
