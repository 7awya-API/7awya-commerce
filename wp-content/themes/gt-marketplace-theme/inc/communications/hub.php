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
 * Render the communications hub.
 *
 * @param array<string,mixed> $attributes Shortcode attributes.
 */
function gt_marketplace_render_communications_hub( array $attributes = array() ): string {
    $attributes = shortcode_atts(
        array(
            'compact' => 'false',
        ),
        $attributes,
        'gt_marketplace_contact_hub'
    );
    $compact    = 'true' === strtolower( (string) $attributes['compact'] );
    $routes     = gt_marketplace_communications_email_routes();
    $heading_id = wp_unique_id( 'gt-communications-title-' );
    $route_icons = array(
        'hello@garhy.ai'    => 'mail',
        'business@garhy.ai' => 'business',
        'support@garhy.ai'  => 'support',
        'security@garhy.ai' => 'security',
    );

    if ( $compact ) {
        $compact_routes = array( 'hello@garhy.ai', 'business@garhy.ai', 'support@garhy.ai', 'security@garhy.ai' );
        $routes         = array_values(
            array_filter(
                $routes,
                static function ( array $route ) use ( $compact_routes ): bool {
                    return in_array( $route['email'], $compact_routes, true );
                }
            )
        );
    }

    ob_start();
    ?>
    <section class="gt-communications-hub<?php echo $compact ? ' gt-communications-hub--compact' : ''; ?>" aria-labelledby="<?php echo esc_attr( $heading_id ); ?>">
        <div class="gt-communications-hub__media" aria-hidden="true"></div>
        <div class="gt-container gt-communications-hub__inner">
            <div class="gt-communications-hub__heading">
                <span class="gt-communications-hub__eyebrow">GARHY TECH · GT Marketplace</span>
                <h2 id="<?php echo esc_attr( $heading_id ); ?>">تواصل مع القسم الصحيح مباشرة</h2>
                <p>قنوات منظمة للأعمال والدعم والمالية والثقة والأمان، مع تحويل كل رسالة إلى الفريق المختص.</p>
                <?php echo gt_marketplace_communications_render_socials(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </div>

            <div class="gt-communications-routes" role="list">
                <?php foreach ( $routes as $route ) : ?>
                    <?php
                    $label_parts = array_map( 'trim', explode( '·', (string) $route['label'], 2 ) );
                    $label_ar    = $label_parts[0] ?? (string) $route['label'];
                    $label_en    = $label_parts[1] ?? '';
                    $icon_name   = $route_icons[ $route['email'] ] ?? 'mail';
                    ?>
                    <article class="gt-communications-route" role="listitem">
                        <div class="gt-communications-route__copy">
                            <h3 class="gt-communications-route__title">
                                <span class="gt-communications-route__title-ar" dir="rtl"><?php echo esc_html( $label_ar ); ?></span>
                                <?php if ( '' !== $label_en ) : ?>
                                    <span class="gt-communications-route__title-separator" aria-hidden="true">·</span>
                                    <span class="gt-communications-route__title-en" dir="ltr"><?php echo esc_html( $label_en ); ?></span>
                                <?php endif; ?>
                            </h3>
                            <p><?php echo esc_html( $route['description'] ); ?></p>
                        </div>
                        <a
                            class="gt-communications-route__action"
                            href="<?php echo esc_url( 'mailto:' . $route['email'] ); ?>"
                            aria-label="<?php echo esc_attr( 'إرسال بريد إلى ' . $route['label'] . ' عبر ' . $route['email'] ); ?>"
                            title="<?php echo esc_attr( $route['email'] ); ?>"
                        >
                            <?php echo gt_marketplace_communications_icon( $icon_name ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                        </a>
                    </article>
                <?php endforeach; ?>
            </div>

            <?php if ( ! $compact ) : ?>
                <p class="gt-communications-hub__system-note">
                    <strong>System mail:</strong>
                    <?php echo esc_html( implode( ' و ', gt_marketplace_communications_outbound_identities() ) ); ?>
                    مخصّصان للإرسال الآلي فقط ولا يستقبلان طلبات الدعم.
                </p>
            <?php endif; ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_contact_hub', 'gt_marketplace_render_communications_hub' );
