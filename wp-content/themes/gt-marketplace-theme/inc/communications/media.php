<?php
/**
 * GT Marketplace communications module.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Assemble a verified embedded media asset from immutable production shards.
 *
 * @param string $asset Asset identifier.
 * @param string $mime  MIME type.
 */
function gt_marketplace_communications_media_data_uri( string $asset, string $mime ): string {
    static $cache = array();

    $allowed_assets = array( 'panther', 'office', 'intro' );

    if ( ! in_array( $asset, $allowed_assets, true ) ) {
        return '';
    }

    if ( isset( $cache[ $asset ] ) ) {
        return $cache[ $asset ];
    }

    $directory = get_theme_file_path( 'assets/media/embedded/' . $asset );
    $parts     = glob( trailingslashit( $directory ) . '*.asset' );

    if ( false === $parts || array() === $parts ) {
        return '';
    }

    sort( $parts, SORT_STRING );
    $encoded = '';

    foreach ( $parts as $part ) {
        $chunk = file_get_contents( $part );

        if ( false === $chunk ) {
            return '';
        }

        $encoded .= trim( $chunk );
    }

    if ( '' === $encoded || false === base64_decode( $encoded, true ) ) {
        return '';
    }

    $cache[ $asset ] = 'data:' . $mime . ';base64,' . $encoded;

    return $cache[ $asset ];
}

/**
 * Enqueue communications assets and inject verified media data URIs.
 */
function gt_marketplace_communications_assets(): void {
    $theme   = wp_get_theme();
    $version = (string) $theme->get( 'Version' );

    wp_enqueue_style(
        'gt-marketplace-communications',
        get_theme_file_uri( 'assets/css/communications.css' ),
        array( 'gt-marketplace-theme' ),
        $version
    );

    $office  = gt_marketplace_communications_media_data_uri( 'office', 'image/webp' );
    $panther = gt_marketplace_communications_media_data_uri( 'panther', 'image/webp' );

    if ( '' !== $office && '' !== $panther ) {
        $inline_style = ':root{--gt-communications-office:url(' . wp_json_encode( $office ) . ');'
            . '--gt-communications-panther:url(' . wp_json_encode( $panther ) . ');}';

        wp_add_inline_style( 'gt-marketplace-communications', $inline_style );
    }

    wp_enqueue_script(
        'gt-marketplace-communications',
        get_theme_file_uri( 'assets/js/communications.js' ),
        array(),
        $version,
        true
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_communications_assets', 30 );
