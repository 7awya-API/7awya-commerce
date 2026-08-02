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
 * Load the immutable embedded-media manifest.
 *
 * @return array<string,mixed>
 */
function gt_marketplace_communications_media_manifest(): array {
    static $manifest = null;

    if ( is_array( $manifest ) ) {
        return $manifest;
    }

    $manifest_path = get_theme_file_path( 'assets/media/embedded/manifest.json' );
    // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
    $contents = file_get_contents( $manifest_path );

    if ( false === $contents ) {
        $manifest = array();
        return $manifest;
    }

    try {
        $decoded = json_decode( $contents, true, 512, JSON_THROW_ON_ERROR );
    } catch ( JsonException ) {
        $manifest = array();
        return $manifest;
    }

    $manifest = is_array( $decoded ) ? $decoded : array();

    return $manifest;
}

/**
 * Confirm that decoded bytes match the declared media type.
 */
function gt_marketplace_communications_media_matches_mime( string $bytes, string $mime ): bool {
    if ( 'image/webp' === $mime ) {
        return strlen( $bytes ) >= 12
            && 'RIFF' === substr( $bytes, 0, 4 )
            && 'WEBP' === substr( $bytes, 8, 4 );
    }

    if ( 'video/mp4' === $mime ) {
        return strlen( $bytes ) >= 12 && 'ftyp' === substr( $bytes, 4, 4 );
    }

    return false;
}

/**
 * Assemble a verified embedded media asset from immutable production shards.
 *
 * @param string $asset Asset identifier.
 * @param string $mime  MIME type.
 */
function gt_marketplace_communications_media_data_uri( string $asset, string $mime ): string {
    static $cache = array();

    $cache_key = $asset . ':' . $mime;

    if ( array_key_exists( $cache_key, $cache ) ) {
        return $cache[ $cache_key ];
    }

    $cache[ $cache_key ] = '';
    $manifest            = gt_marketplace_communications_media_manifest();
    $metadata            = $manifest[ $asset ] ?? null;

    if (
        ! is_array( $metadata )
        || ! isset( $metadata['mime'], $metadata['bytes'], $metadata['sha256'], $metadata['parts'] )
        || $mime !== $metadata['mime']
        || ! is_int( $metadata['bytes'] )
        || ! is_int( $metadata['parts'] )
        || ! is_string( $metadata['sha256'] )
        || 1 > $metadata['bytes']
        || 1 > $metadata['parts']
        || 1 !== preg_match( '/\A[a-f0-9]{64}\z/', $metadata['sha256'] )
    ) {
        return '';
    }

    $directory = get_theme_file_path( 'assets/media/embedded/' . $asset );
    $parts     = glob( trailingslashit( $directory ) . '*.asset' );

    if ( false === $parts || count( $parts ) !== $metadata['parts'] ) {
        return '';
    }

    sort( $parts, SORT_STRING );
    $encoded = '';

    foreach ( $parts as $index => $part ) {
        if ( sprintf( '%03d.asset', $index ) !== basename( $part ) ) {
            return '';
        }

        // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
        $chunk = file_get_contents( $part );

        if ( false === $chunk ) {
            return '';
        }

        $normalized_chunk = preg_replace( '/\s+/', '', $chunk );

        if ( null === $normalized_chunk ) {
            return '';
        }

        $encoded .= $normalized_chunk;
    }

    $decoded = base64_decode( $encoded, true );

    if (
        false === $decoded
        || strlen( $decoded ) !== $metadata['bytes']
        || ! hash_equals( $metadata['sha256'], hash( 'sha256', $decoded ) )
        || ! gt_marketplace_communications_media_matches_mime( $decoded, $mime )
    ) {
        return '';
    }

    $cache[ $cache_key ] = 'data:' . $mime . ';base64,' . $encoded;

    return $cache[ $cache_key ];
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

    $media_variables = array();
    $office         = gt_marketplace_communications_media_data_uri( 'office', 'image/webp' );
    $panther        = gt_marketplace_communications_media_data_uri( 'panther', 'image/webp' );

    if ( '' !== $office ) {
        $media_variables[] = '--gt-communications-office:url(' . wp_json_encode( $office ) . ')';
    }

    if ( '' !== $panther ) {
        $media_variables[] = '--gt-communications-panther:url(' . wp_json_encode( $panther ) . ')';
    }

    if ( array() !== $media_variables ) {
        wp_add_inline_style(
            'gt-marketplace-communications',
            ':root{' . implode( ';', $media_variables ) . ';}'
        );
    }

    if ( is_front_page() ) {
        wp_enqueue_script(
            'gt-marketplace-communications',
            get_theme_file_uri( 'assets/js/communications.js' ),
            array(),
            $version,
            true
        );
    }
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_communications_assets', 30 );
