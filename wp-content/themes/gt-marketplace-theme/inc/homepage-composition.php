<?php
/**
 * Reference-driven homepage module composition.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Render the modular GT Marketplace homepage from real WooCommerce/CMS data.
 */
function gt_marketplace_render_homepage_foundation(): string {
    $sections = array();
    foreach ( gt_marketplace_homepage_product_sections() as $section ) {
        if ( isset( $section['id'] ) ) {
            $sections[ (string) $section['id'] ] = $section;
        }
    }

    ob_start();
    ?>
    <div class="gt-homepage gt-reference-home" data-gt-homepage>
        <?php echo gt_marketplace_reference_render_hero(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php echo gt_marketplace_homepage_render_categories(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>

        <?php if ( isset( $sections['deals'] ) ) : ?>
            <?php echo gt_marketplace_homepage_render_product_section( $sections['deals'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php endif; ?>

        <?php echo gt_marketplace_homepage_render_promotions(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php echo gt_marketplace_reference_render_brand_rail(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>

        <?php if ( isset( $sections['best-sellers'] ) ) : ?>
            <?php echo gt_marketplace_homepage_render_product_section( $sections['best-sellers'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php endif; ?>

        <?php echo gt_marketplace_homepage_render_featured_section(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>

        <?php if ( isset( $sections['new-arrivals'] ) ) : ?>
            <?php echo gt_marketplace_homepage_render_product_section( $sections['new-arrivals'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php endif; ?>

        <?php echo gt_marketplace_reference_render_optional_product_modules(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php echo gt_marketplace_reference_render_recently_viewed(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php echo gt_marketplace_homepage_render_editorial_content(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
    </div>
    <?php

    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_homepage_foundation', 'gt_marketplace_render_homepage_foundation' );
