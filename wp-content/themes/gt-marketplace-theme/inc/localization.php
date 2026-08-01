<?php
/**
 * Localization and bidirectional presentation helpers.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Add stable direction and locale classes without changing WordPress locale ownership.
 *
 * @param string[] $classes Existing body classes.
 * @return string[]
 */
function gt_marketplace_locale_body_classes( array $classes ): array {
    $classes[] = is_rtl() ? 'gt-direction-rtl' : 'gt-direction-ltr';
    $classes[] = 'gt-locale-' . sanitize_html_class( strtolower( str_replace( '_', '-', determine_locale() ) ) );

    return array_values( array_unique( $classes ) );
}
add_filter( 'body_class', 'gt_marketplace_locale_body_classes' );

/**
 * Expose non-sensitive presentation context to theme scripts.
 *
 * @return array{locale:string,direction:string,isRtl:bool}
 */
function gt_marketplace_public_locale_context(): array {
    return array(
        'locale'    => determine_locale(),
        'direction' => is_rtl() ? 'rtl' : 'ltr',
        'isRtl'     => is_rtl(),
    );
}
