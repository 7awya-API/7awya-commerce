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
 * Render the first-visit intro film from verified embedded media.
 */
function gt_marketplace_render_first_visit_intro(): void {
    if (
        is_admin()
        || wp_doing_ajax()
        || ! is_front_page()
        || is_feed()
        || is_embed()
    ) {
        return;
    }

    $video_data_uri = gt_marketplace_communications_media_data_uri( 'intro', 'video/mp4' );

    if ( '' === $video_data_uri ) {
        return;
    }
    ?>
    <div class="gt-first-visit-intro" data-gt-first-visit-intro data-storage-key="gtMarketplaceIntro:v2" hidden>
        <div class="gt-first-visit-intro__backdrop" aria-hidden="true"></div>
        <section class="gt-first-visit-intro__dialog" role="dialog" aria-modal="true" aria-labelledby="gt-first-visit-intro-title" aria-describedby="gt-first-visit-intro-description">
            <video
                class="gt-first-visit-intro__video"
                data-gt-intro-video
                data-src="<?php echo esc_attr( $video_data_uri ); ?>"
                playsinline
                muted
                preload="none"
            ></video>
            <div class="gt-first-visit-intro__shade" aria-hidden="true"></div>
            <div class="gt-first-visit-intro__content">
                <span>GARHY TECH</span>
                <h2 id="gt-first-visit-intro-title">Technology · Trust · Trade</h2>
                <p id="gt-first-visit-intro-description">مرحبًا بك في منظومة رقمية تُبنى باحتراف للأعمال والتجارة والتقنية.</p>
            </div>
            <div class="gt-first-visit-intro__controls">
                <button type="button" class="gt-first-visit-intro__skip" data-gt-intro-skip>
                    <span>الدخول إلى المنصة</span>
                    <?php echo gt_marketplace_communications_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                </button>
            </div>
        </section>
    </div>
    <?php
}
add_action( 'wp_footer', 'gt_marketplace_render_first_visit_intro', 5 );
