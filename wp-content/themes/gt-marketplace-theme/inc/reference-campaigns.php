<?php
/**
 * Data-driven hero and campaign presentation for the GT reference storefront.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Render the primary hero from existing CMS/theme data rather than hard-coded merchandising copy.
 */
function gt_marketplace_reference_render_hero_v2(): string {
    $hero = function_exists( 'gt_marketplace_homepage_hero' ) ? gt_marketplace_homepage_hero() : array();
    if ( ! is_array( $hero ) ) {
        $hero = array();
    }

    $eyebrow = trim( (string) ( $hero['eyebrow'] ?? 'GARHY TECH · GT Marketplace' ) );
    $title = trim( (string) ( $hero['title'] ?? get_bloginfo( 'name' ) ) );
    $description = trim( (string) ( $hero['description'] ?? get_bloginfo( 'description' ) ) );
    $primary_url = (string) ( $hero['primary_url'] ?? ( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ) ) );
    $primary_label = trim( (string) ( $hero['primary_label'] ?? __( 'تسوق الآن', 'gt-marketplace-theme' ) ) );
    $secondary_url = (string) ( $hero['secondary_url'] ?? '#gt-home-categories' );
    $secondary_label = trim( (string) ( $hero['secondary_label'] ?? __( 'استكشف الأقسام', 'gt-marketplace-theme' ) ) );

    $visual = function_exists( 'gt_marketplace_reference_image' )
        ? gt_marketplace_reference_image( 'wordmark_dark', '', 'gt-reference-hero__art', 'eager' )
        : '';
    if ( '' === $visual && function_exists( 'gt_marketplace_reference_image' ) ) {
        $visual = gt_marketplace_reference_image( 'storefront', '', 'gt-reference-hero__art', 'eager' );
    }

    ob_start();
    ?>
    <section class="gt-reference-hero" aria-labelledby="gt-reference-hero-title">
        <div class="gt-container gt-reference-hero__inner">
            <div class="gt-reference-hero__copy">
                <?php if ( '' !== $eyebrow ) : ?>
                    <span class="gt-reference-hero__eyebrow"><?php echo esc_html( $eyebrow ); ?></span>
                <?php endif; ?>
                <h1 id="gt-reference-hero-title"><?php echo esc_html( $title ); ?></h1>
                <?php if ( '' !== $description ) : ?>
                    <p><?php echo esc_html( $description ); ?></p>
                <?php endif; ?>
                <div class="gt-reference-hero__actions">
                    <?php if ( '' !== $primary_url && '' !== $primary_label ) : ?>
                        <a class="gt-reference-button gt-reference-button--deal" href="<?php echo esc_url( $primary_url ); ?>"><?php echo esc_html( $primary_label ); ?></a>
                    <?php endif; ?>
                    <?php if ( '' !== $secondary_url && '' !== $secondary_label ) : ?>
                        <a class="gt-reference-button gt-reference-button--ghost" href="<?php echo esc_url( $secondary_url ); ?>"><?php echo esc_html( $secondary_label ); ?></a>
                    <?php endif; ?>
                </div>
            </div>
            <?php if ( '' !== $visual ) : ?>
                <div class="gt-reference-hero__visual" aria-hidden="true"><?php echo $visual; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
            <?php endif; ?>
        </div>
    </section>
    <?php
    return (string) ob_get_clean();
}

/**
 * Return campaign cards supplied by CMS/integration code.
 * No default campaigns are fabricated.
 *
 * @return array<int,array{title:string,description:string,image:string,url:string,label:string,tone:string}>
 */
function gt_marketplace_reference_campaigns(): array {
    /**
     * Supply verified campaign cards.
     *
     * @param array<int,array<string,string>> $campaigns Campaign data.
     */
    $campaigns = apply_filters( 'gt_marketplace_campaigns', array() );
    if ( ! is_array( $campaigns ) ) {
        return array();
    }

    $output = array();
    foreach ( array_slice( $campaigns, 0, 10 ) as $campaign ) {
        if ( ! is_array( $campaign ) ) {
            continue;
        }
        $title = sanitize_text_field( (string) ( $campaign['title'] ?? '' ) );
        $url = esc_url_raw( (string) ( $campaign['url'] ?? '' ) );
        if ( '' === $title || '' === $url ) {
            continue;
        }
        $output[] = array(
            'title' => $title,
            'description' => sanitize_text_field( (string) ( $campaign['description'] ?? '' ) ),
            'image' => esc_url_raw( (string) ( $campaign['image'] ?? '' ) ),
            'url' => $url,
            'label' => sanitize_text_field( (string) ( $campaign['label'] ?? __( 'اكتشف', 'gt-marketplace-theme' ) ) ),
            'tone' => sanitize_html_class( (string) ( $campaign['tone'] ?? 'dark' ) ),
        );
    }
    return $output;
}

/**
 * Render campaigns as a native snap carousel when real campaigns exist.
 */
function gt_marketplace_reference_render_campaigns(): string {
    $campaigns = gt_marketplace_reference_campaigns();
    if ( array() === $campaigns ) {
        return '';
    }

    ob_start();
    ?>
    <section class="gt-reference-module gt-campaigns" aria-labelledby="gt-campaigns-title">
        <div class="gt-container">
            <div class="gt-reference-heading"><div><span><?php esc_html_e( 'حملات GT', 'gt-marketplace-theme' ); ?></span><h2 id="gt-campaigns-title"><?php esc_html_e( 'اكتشف ما يناسبك الآن', 'gt-marketplace-theme' ); ?></h2></div></div>
            <div class="gt-campaign-rail" data-gt-native-rail>
                <?php foreach ( $campaigns as $campaign ) : ?>
                    <a class="gt-campaign-card gt-campaign-card--<?php echo esc_attr( $campaign['tone'] ); ?>" href="<?php echo esc_url( $campaign['url'] ); ?>">
                        <?php if ( '' !== $campaign['image'] ) : ?>
                            <img src="<?php echo esc_url( $campaign['image'] ); ?>" alt="" loading="lazy" decoding="async">
                        <?php endif; ?>
                        <span class="gt-campaign-card__shade" aria-hidden="true"></span>
                        <span class="gt-campaign-card__copy">
                            <strong><?php echo esc_html( $campaign['title'] ); ?></strong>
                            <?php if ( '' !== $campaign['description'] ) : ?>
                                <small><?php echo esc_html( $campaign['description'] ); ?></small>
                            <?php endif; ?>
                            <em><?php echo esc_html( $campaign['label'] ); ?></em>
                        </span>
                    </a>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php
    return (string) ob_get_clean();
}
