<?php
/**
 * Package-backed entry video and route-transition runtime.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

remove_action( 'wp_footer', 'gt_marketplace_render_experience_layers', 4 );

/**
 * Resolve a reference-media URL with an existing verified experience asset as fallback.
 */
function gt_marketplace_reference_experience_url( string $key, string $legacy = '' ): string {
    if ( function_exists( 'gt_marketplace_reference_asset_url' ) ) {
        $url = gt_marketplace_reference_asset_url( $key );
        if ( '' !== $url ) {
            return $url;
        }
    }

    if ( '' === $legacy || ! function_exists( 'gt_marketplace_experience_media_url' ) ) {
        return '';
    }

    if ( 'intro-2026-08' === $legacy ) {
        if ( ! function_exists( 'gt_marketplace_experience_intro_bytes' ) || '' === gt_marketplace_experience_intro_bytes() ) {
            return '';
        }
    } elseif ( function_exists( 'gt_marketplace_experience_small_asset' ) && null === gt_marketplace_experience_small_asset( $legacy ) ) {
        return '';
    }

    return gt_marketplace_experience_media_url( $legacy );
}

/**
 * Prefer the supplied package identity for the storefront lockup when present.
 *
 * @param string $html Existing custom logo HTML.
 */
function gt_marketplace_reference_custom_logo( string $html ): string {
    if ( is_admin() ) {
        return $html;
    }

    $url = gt_marketplace_reference_experience_url( 'wordmark_light' );
    if ( '' === $url ) {
        return $html;
    }

    return sprintf(
        '<a href="%1$s" class="custom-logo-link gt-no-mirror" rel="home" aria-label="%2$s"><img src="%3$s" class="custom-logo gt-no-mirror" width="1200" height="1200" alt="GT Marketplace" decoding="async"></a>',
        esc_url( home_url( '/' ) ),
        esc_attr__( 'GT Marketplace home', 'gt-marketplace-theme' ),
        esc_url( $url )
    );
}
add_filter( 'get_custom_logo', 'gt_marketplace_reference_custom_logo', 40 );

/**
 * Publish the package app icon when available.
 */
function gt_marketplace_reference_head_identity(): void {
    $icon = gt_marketplace_reference_experience_url( 'app_icon' );
    if ( '' === $icon ) {
        return;
    }
    ?>
    <link rel="icon" type="image/webp" href="<?php echo esc_url( $icon ); ?>" sizes="512x512">
    <link rel="apple-touch-icon" href="<?php echo esc_url( $icon ); ?>">
    <?php
}
add_action( 'wp_head', 'gt_marketplace_reference_head_identity', 4 );

/**
 * Render the owner-supplied intro and the route watermark overlay.
 */
function gt_marketplace_render_reference_experience_layers(): void {
    if ( is_admin() ) {
        return;
    }

    $poster         = gt_marketplace_reference_experience_url( 'intro_poster', 'poster-2026-08' );
    $mobile         = gt_marketplace_reference_experience_url( 'intro_mobile' );
    $web            = gt_marketplace_reference_experience_url( 'intro_web' );
    $legacy         = gt_marketplace_reference_experience_url( '', 'intro-2026-08' );
    $watermark      = gt_marketplace_reference_experience_url( 'watermark', 'identity-2026-08' );
    $identity       = gt_marketplace_reference_experience_url( 'wordmark_dark', 'identity-2026-08' );
    $video_fallback = '' !== $mobile ? $mobile : ( '' !== $web ? $web : $legacy );
    ?>
    <?php if ( is_front_page() && '' !== $video_fallback ) : ?>
        <div class="gt-entry-intro gt-entry-intro--reference" data-gt-entry-intro hidden aria-hidden="true">
            <div class="gt-entry-intro__backdrop" aria-hidden="true">
                <video class="gt-entry-intro__ambient" data-gt-entry-ambient muted playsinline preload="none" tabindex="-1">
                    <?php if ( '' !== $web ) : ?>
                        <source src="<?php echo esc_url( $web ); ?>" type="video/mp4">
                    <?php endif; ?>
                    <?php if ( '' === $web && '' !== $legacy ) : ?>
                        <source src="<?php echo esc_url( $legacy ); ?>" type="video/mp4">
                    <?php endif; ?>
                </video>
            </div>
            <div class="gt-entry-intro__stage">
                <video
                    class="gt-entry-intro__video"
                    data-gt-entry-video
                    muted
                    playsinline
                    preload="metadata"
                    <?php if ( '' !== $poster ) : ?>
                        poster="<?php echo esc_url( $poster ); ?>"
                    <?php endif; ?>
                    aria-label="<?php echo esc_attr__( 'GT Marketplace opening animation', 'gt-marketplace-theme' ); ?>"
                >
                    <?php if ( '' !== $mobile ) : ?>
                        <source media="(max-width: 767px)" src="<?php echo esc_url( $mobile ); ?>" type="video/mp4">
                    <?php endif; ?>
                    <?php if ( '' !== $web ) : ?>
                        <source src="<?php echo esc_url( $web ); ?>" type="video/mp4">
                    <?php endif; ?>
                    <?php if ( '' === $web && '' !== $legacy ) : ?>
                        <source src="<?php echo esc_url( $legacy ); ?>" type="video/mp4">
                    <?php endif; ?>
                </video>

                <?php if ( '' !== $identity ) : ?>
                    <div class="gt-entry-intro__brand" aria-hidden="true">
                        <img src="<?php echo esc_url( $identity ); ?>" alt="" width="256" height="256" decoding="async">
                    </div>
                <?php endif; ?>

                <button class="gt-entry-intro__skip" type="button" data-gt-entry-skip hidden>
                    <?php echo esc_html__( 'تخطي', 'gt-marketplace-theme' ); ?>
                </button>
            </div>
        </div>
    <?php endif; ?>

    <?php if ( '' !== $watermark ) : ?>
        <div class="gt-page-transition gt-page-transition--reference" data-gt-page-transition hidden aria-hidden="true">
            <div class="gt-page-transition__mark" aria-hidden="true">
                <img src="<?php echo esc_url( $watermark ); ?>" alt="" width="256" height="256" decoding="async">
            </div>
        </div>
    <?php endif; ?>
    <?php
}
add_action( 'wp_footer', 'gt_marketplace_render_reference_experience_layers', 4 );
