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
        'storefront' => array(
            'path' => 'assets/media/reference/brand/gt-storefront-960.webp',
            'mime' => 'image/webp', 'bytes' => 113626, 'sha256' => 'c2e1c07b6a447f2f7504a0057adc670a6b0344a6a83086d109108e008ba647ca', 'width' => 960, 'height' => 960,
        ),
        'bot' => array(
            'path' => 'assets/media/reference/brand/gt-bot-384.webp',
            'mime' => 'image/webp', 'bytes' => 28612, 'sha256' => '9e86550947a616ebdb33510b7b2a2322caca1b3bf310c7cc6c47068510ac00f2', 'width' => 384, 'height' => 384,
        ),
        'bot_float' => array(
            'path' => 'assets/media/reference/brand/gt-bot-float-192.webp',
            'mime' => 'image/webp', 'bytes' => 10074, 'sha256' => 'b67369cbd6d0d41e12376d4a8eede2c7de5f00f80b101b481478a3edd9e40bdf', 'width' => 192, 'height' => 192,
        ),
        'wallpaper' => array(
            'path' => 'assets/media/reference/brand/gt-wallpaper-portrait-768.webp',
            'mime' => 'image/webp', 'bytes' => 26400, 'sha256' => '3b657efbd1a04234f6114a1f373ed71fd100ad10db4617748c6098a00031711e', 'width' => 768, 'height' => 1365,
        ),
        'rewards' => array(
            'path' => 'assets/media/reference/brand/gt-rewards-512.webp',
            'mime' => 'image/webp', 'bytes' => 46002, 'sha256' => '9b7ec930e60eadffa1b6059b1df1419613fafa150ed9abe1ea7685dd175a2c75', 'width' => 512, 'height' => 512,
        ),
        'support' => array(
            'path' => 'assets/media/reference/brand/gt-support-512.webp',
            'mime' => 'image/webp', 'bytes' => 46484, 'sha256' => '65a98dbe256bffa469b08951de8bba558f45a55592356a15d85aaf2b390cc928', 'width' => 512, 'height' => 512,
        ),
        'wordmark_light' => array(
            'path' => 'assets/media/reference/brand/gt-wordmark-light-1200.webp',
            'mime' => 'image/webp', 'bytes' => 29138, 'sha256' => 'bd732fd4b6232b9752437ec06e30eab12b528b4683f92e095a652ca44cacfb61', 'width' => 1200, 'height' => 1200,
        ),
        'app_icon' => array(
            'path' => 'assets/media/reference/brand/gt-app-icon-512.webp',
            'mime' => 'image/webp', 'bytes' => 25854, 'sha256' => '239088c2d45711d6295de0fed722998f23804bd20e824290cd218219ee831e96', 'width' => 512, 'height' => 512,
        ),
        'watermark' => array(
            'path' => 'assets/media/reference/gt-route-watermark-256.webp',
            'mime' => 'image/webp', 'bytes' => 7334, 'sha256' => '7eaa8557b35333e9138c8893adeeb59b65414de3ea871ec66c62b0034a7a7a97', 'width' => 256, 'height' => 256,
        ),
        'wordmark_dark' => array(
            'path' => 'assets/media/reference/brand/gt-wordmark-dark-1200.webp',
            'mime' => 'image/webp', 'bytes' => 45552, 'sha256' => 'f67307e13721aff6d4596b2e0a524d5e79060471f300e068797dee94833dd7d1', 'width' => 1200, 'height' => 1200,
        ),
        'founder' => array(
            'path' => 'assets/media/reference/brand/gt-founder-story-960.webp',
            'mime' => 'image/webp', 'bytes' => 114590, 'sha256' => 'a170a2757b1d380fb2ede8042e426ef1e674f0bbd10c51d3cbad390f04997979', 'width' => 960, 'height' => 1281,
        ),
        'contact' => array(
            'path' => 'assets/media/reference/brand/gt-contact-banner-1600.webp',
            'mime' => 'image/webp', 'bytes' => 78960, 'sha256' => '28a2cd02357ddd8e21587dc2ccf48eb8f02bbe02ca180121355073b9216aae25', 'width' => 1536, 'height' => 864,
        ),
        'intro_web' => array(
            'path' => 'assets/media/reference/video/gt-intro-web.mp4',
            'mime' => 'video/mp4', 'bytes' => 1759798, 'sha256' => '8c426d84a4995799382c3c074a839f9d4d8b6e0f301434b9765dd9021bb4d57d', 'width' => 720, 'height' => 1280,
        ),
        'intro_mobile' => array(
            'path' => 'assets/media/reference/video/gt-intro-mobile.mp4',
            'mime' => 'video/mp4', 'bytes' => 1021339, 'sha256' => '809ac6d3654fe32cdf86412b0d6e9d18cd5cd0d5f3cb267dceb5bdde9ec0f0a4', 'width' => 540, 'height' => 960,
        ),
        'intro_poster' => array(
            'path' => 'assets/media/reference/video/gt-intro-poster.webp',
            'mime' => 'image/webp', 'bytes' => 36636, 'sha256' => '792fd66e6f3560088f50a9d670cb9ec04030285709380fa8cc1746b6bbb07f78', 'width' => 720, 'height' => 1280,
        ),
    );
}

/**
 * Return a package asset URL only when that exact file is present.
 */
function gt_marketplace_reference_asset_url( string $key ): string {
    $manifest = gt_marketplace_reference_media_manifest();
    if ( ! isset( $manifest[ $key ] ) ) {
        return '';
    }

    $path = $manifest[ $key ]['path'];
    if ( ! is_file( get_theme_file_path( $path ) ) ) {
        return '';
    }

    return get_theme_file_uri( $path );
}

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
