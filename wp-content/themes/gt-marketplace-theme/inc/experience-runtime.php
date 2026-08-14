<?php
/**
 * Runtime-safe GT Marketplace experience wiring.
 *
 * Keeps the approved identity active even when the binary intro video is not yet
 * present in the repository, and provides a single final path for the optimized
 * owner-supplied 9-second MP4.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Resolve the approved intro video without inventing an external host.
 *
 * Priority:
 * 1. exact local optimized release asset;
 * 2. explicit HTTPS runtime URL supplied by production configuration.
 */
function gt_marketplace_intro_video_url(): string {
    $relative = 'assets/media/experience/gt-intro-9s-muted.mp4';
    $path     = get_theme_file_path( $relative );

    if ( is_readable( $path ) && 0 < filesize( $path ) ) {
        return get_theme_file_uri( $relative );
    }

    $configured = defined( 'GT_MARKETPLACE_INTRO_VIDEO_URL' )
        ? (string) GT_MARKETPLACE_INTRO_VIDEO_URL
        : (string) getenv( 'GT_MARKETPLACE_INTRO_VIDEO_URL' );
    $configured = trim( $configured );

    if ( '' === $configured || ! wp_http_validate_url( $configured ) ) {
        return '';
    }

    $parts = wp_parse_url( $configured );
    if ( ! is_array( $parts ) || 'https' !== strtolower( (string) ( $parts['scheme'] ?? '' ) ) ) {
        return '';
    }

    return esc_url_raw( $configured );
}

/**
 * Replace the earlier provisional renderer with the release-safe renderer.
 */
function gt_marketplace_render_experience_layers_runtime(): void {
    if ( is_admin() ) {
        return;
    }

    $identity_url = function_exists( 'gt_marketplace_experience_media_url' )
        ? gt_marketplace_experience_media_url( 'identity-2026-08' )
        : '';
    $poster_url   = function_exists( 'gt_marketplace_experience_media_url' )
        ? gt_marketplace_experience_media_url( 'poster-2026-08' )
        : '';
    $video_url    = gt_marketplace_intro_video_url();
    ?>
    <?php if ( is_front_page() && '' !== $video_url ) : ?>
        <div class="gt-entry-intro" data-gt-entry-intro hidden aria-hidden="true">
            <div class="gt-entry-intro__stage">
                <video
                    class="gt-entry-intro__video"
                    data-gt-entry-video
                    muted
                    autoplay
                    playsinline
                    preload="metadata"
                    <?php if ( '' !== $poster_url ) : ?>poster="<?php echo esc_url( $poster_url ); ?>"<?php endif; ?>
                    aria-label="<?php echo esc_attr__( 'GT Marketplace opening animation', 'gt-marketplace-theme' ); ?>"
                >
                    <source src="<?php echo esc_url( $video_url ); ?>" type="video/mp4">
                </video>

                <?php if ( '' !== $identity_url ) : ?>
                    <div class="gt-entry-intro__brand" aria-hidden="true">
                        <img src="<?php echo esc_url( $identity_url ); ?>" alt="" width="192" height="192" decoding="async">
                    </div>
                <?php endif; ?>

                <button class="gt-entry-intro__skip" type="button" data-gt-entry-skip>
                    <?php echo esc_html__( 'تخطي', 'gt-marketplace-theme' ); ?>
                </button>
            </div>
        </div>
    <?php endif; ?>

    <?php if ( '' !== $identity_url ) : ?>
        <div class="gt-page-transition" data-gt-page-transition hidden aria-hidden="true">
            <div class="gt-page-transition__mark" aria-hidden="true">
                <img src="<?php echo esc_url( $identity_url ); ?>" alt="" width="192" height="192" decoding="async">
                <span class="gt-page-transition__sheen"></span>
            </div>
        </div>
    <?php endif; ?>
    <?php
}

remove_action( 'wp_footer', 'gt_marketplace_render_experience_layers', 4 );
add_action( 'wp_footer', 'gt_marketplace_render_experience_layers_runtime', 4 );

/**
 * Replace any configured legacy WordPress site icon URL with the approved identity.
 *
 * @param string $url Existing site icon URL.
 */
function gt_marketplace_experience_site_icon_url( string $url ): string {
    if ( ! function_exists( 'gt_marketplace_experience_media_url' ) ) {
        return $url;
    }

    $identity = gt_marketplace_experience_media_url( 'identity-2026-08' );
    return '' !== $identity ? $identity : $url;
}
add_filter( 'get_site_icon_url', 'gt_marketplace_experience_site_icon_url', 99 );
