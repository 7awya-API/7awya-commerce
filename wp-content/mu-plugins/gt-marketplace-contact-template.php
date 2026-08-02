<?php
/**
 * Contact-template presentation guards for GT Marketplace.
 *
 * @package GT_Marketplace
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Avoid rendering the compact footer contact hub on the dedicated full contact template.
 *
 * @param string               $output Shortcode output.
 * @param string               $tag Shortcode tag.
 * @param array<string, mixed> $attributes Shortcode attributes.
 * @return string
 */
function gt_marketplace_contact_template_shortcode_guard(
    string $output,
    string $tag,
    array $attributes
): string {
    if ( 'gt_marketplace_contact_hub' !== $tag ) {
        return $output;
    }

    $template_slug = get_page_template_slug();
    $is_contact    = 'page-contact' === $template_slug || 'page-contact.html' === $template_slug;
    $is_compact    = isset( $attributes['compact'] ) && 'true' === strtolower( (string) $attributes['compact'] );

    return $is_contact && $is_compact ? '' : $output;
}
add_filter( 'do_shortcode_tag', 'gt_marketplace_contact_template_shortcode_guard', 10, 3 );
