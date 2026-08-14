<?php
/**
 * Owner-supplied GT Marketplace reference-media contract.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return the immutable reference-media manifest supplied with the implementation package.
 *
 * @return array<string,array{path:string,mime:string,bytes:int,sha256:string,width:int,height:int}>
 */
function gt_marketplace_reference_media_manifest(): array {
    return array(
        'storefront'     => array(
            'path'   => 'assets/media/reference/brand/gt-storefront-960.webp',
            'mime'   => 'image/webp',
            'bytes'  => 113626,
            'sha256' => 'c2e1c07b6a447f2f7504a0057adc670a6b0344a6a83086d109108e008ba647ca',
            'width'  => 960,
            'height' => 960,
        ),
        'bot'            => array(
            'path'   => 'assets/media/reference/brand/gt-bot-384.webp',
            'mime'   => 'image/webp',
            'bytes'  => 28612,
            'sha256' => '9e86550947a616ebdb33510b7b2a2322caca1b3bf310c7cc6c47068510ac00f2',
            'width'  => 384,
            'height' => 384,
        ),
        'bot_float'      => array(
            'path'   => 'assets/media/reference/brand/gt-bot-float-192.webp',
            'mime'   => 'image/webp',
            'bytes'  => 10074,
            'sha256' => 'b67369cbd6d0d41e12376d4a8eede2c7de5f00f80b101b481478a3edd9e40bdf',
            'width'  => 192,
            'height' => 192,
        ),
        'wallpaper'      => array(
            'path'   => 'assets/media/reference/brand/gt-wallpaper-portrait-768.webp',
            'mime'   => 'image/webp',
            'bytes'  => 26400,
            'sha256' => '3b657efbd1a04234f6114a1f373ed71fd100ad10db4617748c6098a00031711e',
            'width'  => 768,
            'height' => 1365,
        ),
        'rewards'        => array(
            'path'   => 'assets/media/reference/brand/gt-rewards-512.webp',
            'mime'   => 'image/webp',
            'bytes'  => 46002,
            'sha256' => '9b7ec930e60eadffa1b6059b1df1419613fafa150ed9abe1ea7685dd175a2c75',
            'width'  => 512,
            'height' => 512,
        ),
        'support'        => array(
            'path'   => 'assets/media/reference/brand/gt-support-512.webp',
            'mime'   => 'image/webp',
            'bytes'  => 46484,
            'sha256' => '65a98dbe256bffa469b08951de8bba558f45a55592356a15d85aaf2b390cc928',
            'width'  => 512,
            'height' => 512,
        ),
        'wordmark_light' => array(
            'path'   => 'assets/media/reference/brand/gt-wordmark-light-1200.webp',
            'mime'   => 'image/webp',
            'bytes'  => 29138,
            'sha256' => 'bd732fd4b6232b9752437ec06e30eab12b528b4683f92e095a652ca44cacfb61',
            'width'  => 1200,
            'height' => 1200,
        ),
        'app_icon'       => array(
            'path'   => 'assets/media/reference/brand/gt-app-icon-512.webp',
            'mime'   => 'image/webp',
            'bytes'  => 25854,
            'sha256' => '239088c2d45711d6295de0fed722998f23804bd20e824290cd218219ee831e96',
            'width'  => 512,
            'height' => 512,
        ),
        'watermark'      => array(
            'path'   => 'assets/media/reference/gt-route-watermark-256.webp',
            'mime'   => 'image/webp',
            'bytes'  => 7334,
            'sha256' => '7eaa8557b35333e9138c8893adeeb59b65414de3ea871ec66c62b0034a7a7a97',
            'width'  => 256,
            'height' => 256,
        ),
        'wordmark_dark'  => array(
            'path'   => 'assets/media/reference/brand/gt-wordmark-dark-1200.webp',
            'mime'   => 'image/webp',
            'bytes'  => 45552,
            'sha256' => 'f67307e13721aff6d4596b2e0a524d5e79060471f300e068797dee94833dd7d1',
            'width'  => 1200,
            'height' => 1200,
        ),
        'founder'        => array(
            'path'   => 'assets/media/reference/brand/gt-founder-story-960.webp',
            'mime'   => 'image/webp',
            'bytes'  => 114590,
            'sha256' => 'a170a2757b1d380fb2ede8042e426ef1e674f0bbd10c51d3cbad390f04997979',
            'width'  => 960,
            'height' => 1281,
        ),
        'contact'        => array(
            'path'   => 'assets/media/reference/brand/gt-contact-banner-1600.webp',
            'mime'   => 'image/webp',
            'bytes'  => 78960,
            'sha256' => '28a2cd02357ddd8e21587dc2ccf48eb8f02bbe02ca180121355073b9216aae25',
            'width'  => 1536,
            'height' => 864,
        ),
        'intro_web'      => array(
            'path'   => 'assets/media/reference/video/gt-intro-web.mp4',
            'mime'   => 'video/mp4',
            'bytes'  => 1759798,
            'sha256' => '8c426d84a4995799382c3c074a839f9d4d8b6e0f301434b9765dd9021bb4d57d',
            'width'  => 720,
            'height' => 1280,
        ),
        'intro_mobile'   => array(
            'path'   => 'assets/media/reference/video/gt-intro-mobile.mp4',
            'mime'   => 'video/mp4',
            'bytes'  => 1021339,
            'sha256' => '809ac6d3654fe32cdf86412b0d6e9d18cd5cd0d5f3cb267dceb5bdde9ec0f0a4',
            'width'  => 540,
            'height' => 960,
        ),
        'intro_poster'   => array(
            'path'   => 'assets/media/reference/video/gt-intro-poster.webp',
            'mime'   => 'image/webp',
            'bytes'  => 33182,
            'sha256' => '792fd66e6f3560088f50a9d670cb9ec04030285709380fa8cc1746b6bbb07f78',
            'width'  => 720,
            'height' => 1280,
        ),
    );
}

/**
 * Validate exact bytes against the supplied package manifest.
 *
 * @param string                                      $bytes      Raw bytes.
 * @param array{bytes:int,sha256:string,mime:string} $definition Asset definition.
 */
function gt_marketplace_reference_bytes_valid( string $bytes, array $definition ): bool {
    if ( strlen( $bytes ) !== (int) $definition['bytes'] ) {
        return false;
    }
    if ( ! hash_equals( (string) $definition['sha256'], hash( 'sha256', $bytes ) ) ) {
        return false;
    }

    if ( 'image/webp' === $definition['mime'] ) {
        return strlen( $bytes ) >= 12 && 'RIFF' === substr( $bytes, 0, 4 ) && 'WEBP' === substr( $bytes, 8, 4 );
    }
    if ( 'video/mp4' === $definition['mime'] ) {
        return strlen( $bytes ) >= 12 && 'ftyp' === substr( $bytes, 4, 4 );
    }

    return true;
}

/**
 * Read an exact direct asset from disk only when it matches the owner package.
 */
function gt_marketplace_reference_direct_bytes( string $key ): string {
    $manifest = gt_marketplace_reference_media_manifest();
    if ( ! isset( $manifest[ $key ] ) ) {
        return '';
    }
    $path = get_theme_file_path( $manifest[ $key ]['path'] );
    if ( ! is_file( $path ) || ! is_readable( $path ) ) {
        return '';
    }
    // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
    $bytes = file_get_contents( $path );
    if ( ! is_string( $bytes ) || ! gt_marketplace_reference_bytes_valid( $bytes, $manifest[ $key ] ) ) {
        return '';
    }
    return $bytes;
}

/**
 * Assemble a Base64-sharded package asset and verify the exact reconstructed bytes.
 */
function gt_marketplace_reference_sharded_bytes( string $key ): string {
    static $cache = array();
    if ( isset( $cache[ $key ] ) ) {
        return $cache[ $key ];
    }

    $manifest = gt_marketplace_reference_media_manifest();
    if ( ! isset( $manifest[ $key ] ) ) {
        return '';
    }

    $directory = get_theme_file_path( 'assets/media/reference/shards/' . sanitize_file_name( $key ) );
    if ( ! is_dir( $directory ) ) {
        return '';
    }
    $parts = glob( trailingslashit( $directory ) . '*.asset' );
    if ( false === $parts || array() === $parts ) {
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
        if ( ! is_string( $chunk ) ) {
            return '';
        }
        $encoded .= (string) preg_replace( '/\s+/', '', $chunk );
    }
    $decoded = base64_decode( $encoded, true );
    if ( ! is_string( $decoded ) || ! gt_marketplace_reference_bytes_valid( $decoded, $manifest[ $key ] ) ) {
        return '';
    }
    $cache[ $key ] = $decoded;
    return $decoded;
}

/**
 * Return exact bytes from either the direct binary or verified sharded representation.
 */
function gt_marketplace_reference_asset_bytes( string $key ): string {
    $direct = gt_marketplace_reference_direct_bytes( $key );
    return '' !== $direct ? $direct : gt_marketplace_reference_sharded_bytes( $key );
}

/**
 * Return a package asset URL only when the exact expected bytes are available.
 */
function gt_marketplace_reference_asset_url( string $key ): string {
    $manifest = gt_marketplace_reference_media_manifest();
    if ( ! isset( $manifest[ $key ] ) ) {
        return '';
    }

    if ( '' !== gt_marketplace_reference_direct_bytes( $key ) ) {
        return get_theme_file_uri( $manifest[ $key ]['path'] );
    }
    if ( '' !== gt_marketplace_reference_sharded_bytes( $key ) ) {
        return add_query_arg( 'gt_ref_media', rawurlencode( $key ), home_url( '/' ) );
    }
    return '';
}

/**
 * Stream verified sharded reference media through a cacheable first-party endpoint.
 */
function gt_marketplace_reference_stream_asset(): void {
    $key = isset( $_GET['gt_ref_media'] ) ? sanitize_key( wp_unslash( $_GET['gt_ref_media'] ) ) : '';
    if ( '' === $key ) {
        return;
    }

    $manifest = gt_marketplace_reference_media_manifest();
    if ( ! isset( $manifest[ $key ] ) ) {
        return;
    }
    $bytes = gt_marketplace_reference_asset_bytes( $key );
    if ( '' === $bytes ) {
        status_header( 404 );
        exit;
    }

    $definition = $manifest[ $key ];
    $total      = strlen( $bytes );
    $start      = 0;
    $end        = $total - 1;
    $status     = 200;
    $range      = isset( $_SERVER['HTTP_RANGE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_RANGE'] ) ) : '';

    if ( '' !== $range && 1 === preg_match( '/\Abytes=(\d*)-(\d*)\z/', $range, $matches ) ) {
        if ( '' !== $matches[1] ) {
            $start = min( (int) $matches[1], $end );
        }
        if ( '' !== $matches[2] ) {
            $end = min( (int) $matches[2], $end );
        }
        if ( $end < $start ) {
            status_header( 416 );
            header( 'Content-Range: bytes */' . (string) $total );
            exit;
        }
        $status = 206;
    }

    $length = $end - $start + 1;
    status_header( $status );
    header( 'Content-Type: ' . $definition['mime'] );
    header( 'X-Content-Type-Options: nosniff' );
    header( 'Cache-Control: public, max-age=31536000, immutable' );
    header( 'ETag: "' . $definition['sha256'] . '"' );
    header( 'Accept-Ranges: bytes' );
    header( 'Content-Length: ' . (string) $length );
    if ( 206 === $status ) {
        header( sprintf( 'Content-Range: bytes %d-%d/%d', $start, $end, $total ) );
    }
    echo substr( $bytes, $start, $length ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
    exit;
}
add_action( 'template_redirect', 'gt_marketplace_reference_stream_asset', -20 );

/**
 * Return image markup with intrinsic dimensions to prevent CLS.
 */
function gt_marketplace_reference_image(
    string $key,
    string $alt = '',
    string $class_name = '',
    string $loading = 'lazy'
): string {
    $manifest = gt_marketplace_reference_media_manifest();
    $url      = gt_marketplace_reference_asset_url( $key );
    if ( '' === $url || ! isset( $manifest[ $key ] ) ) {
        return '';
    }

    return sprintf(
        '<img src="%1$s" width="%2$d" height="%3$d" alt="%4$s" class="%5$s gt-no-mirror" loading="%6$s" decoding="async">',
        esc_url( $url ),
        (int) $manifest[ $key ]['width'],
        (int) $manifest[ $key ]['height'],
        esc_attr( $alt ),
        esc_attr( $class_name ),
        esc_attr( in_array( $loading, array( 'lazy', 'eager' ), true ) ? $loading : 'lazy' )
    );
}
