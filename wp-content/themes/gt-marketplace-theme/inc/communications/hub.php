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
        'finance@garhy.ai'       => 'business',
        'founder@garhy.ai'       => 'founder',
        'abuse@garhy.ai'         => 'security',
        'careers@garhy.ai'       => 'business',
        'noreply@garhy.ai'       => 'mail',
        'privacy@garhy.ai'       => 'security',
        'support@garhy.ai'       => 'support',
        'security@garhy.ai'      => 'security',
        'business@garhy.ai'      => 'business',
        'legal@garhy.ai'         => 'mail',
        'partnerships@garhy.ai'  => 'business',
        'notifications@garhy.ai' => 'mail',
    );

    ob_start();
    ?>
    <section class="gt-communications-hub<?php echo $compact ? ' gt-communications-hub--compact' : ''; ?>" aria-labelledby="<?php echo esc_attr( $heading_id ); ?>">
        <div class="gt-communications-hub__media" aria-hidden="true"></div>
        <div class="gt-container gt-communications-hub__inner">
            <div class="gt-communications-hub__heading">
                <span class="gt-communications-hub__eyebrow">GARHY TECH · GT Marketplace</span>
                <h2 id="<?php echo esc_attr( $heading_id ); ?>">تواصل مع القسم الصحيح مباشرة</h2>
                <p>قنوات رسمية منظمة للدعم والأعمال والمالية والخصوصية والأمن، مع وصول مباشر إلى الفريق المختص.</p>
                <?php echo gt_marketplace_communications_render_socials(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </div>

            <div class="gt-communications-routes" role="list">
                <article class="gt-communications-route" role="listitem">
                    <div class="gt-communications-route__copy">
                        <h3 class="gt-communications-route__title">
                            <span class="gt-communications-route__title-ar" dir="rtl">واتساب الرسمي</span>
                            <span class="gt-communications-route__title-separator" aria-hidden="true">·</span>
                            <span class="gt-communications-route__title-en" dir="ltr">Official WhatsApp</span>
                        </h3>
                        <p dir="ltr">+20 122 233 9088</p>
                    </div>
                    <a
                        class="gt-communications-route__action"
                        href="https://wa.me/201222339088"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="فتح واتساب GARHY TECH على +20 122 233 9088"
                        title="WhatsApp · +20 122 233 9088"
                    >
                        <?php echo gt_marketplace_communications_icon( 'whatsapp' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    </a>
                </article>

                <article class="gt-communications-route" role="listitem">
                    <div class="gt-communications-route__copy">
                        <h3 class="gt-communications-route__title">
                            <span class="gt-communications-route__title-ar" dir="rtl">الهاتف الرسمي</span>
                            <span class="gt-communications-route__title-separator" aria-hidden="true">·</span>
                            <span class="gt-communications-route__title-en" dir="ltr">Official Phone</span>
                        </h3>
                        <p dir="ltr">+20 122 233 9088</p>
                    </div>
                    <a
                        class="gt-communications-route__action"
                        href="tel:+201222339088"
                        aria-label="الاتصال بـ GARHY TECH على +20 122 233 9088"
                        title="Phone · +20 122 233 9088"
                    >
                        <?php echo gt_marketplace_communications_icon( 'phone' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    </a>
                </article>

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
                            <small dir="ltr"><?php echo esc_html( $route['email'] ); ?></small>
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

            <p class="gt-communications-hub__system-note">
                <strong>System mail:</strong>
                <?php echo esc_html( implode( ' و ', gt_marketplace_communications_outbound_identities() ) ); ?>
                مخصّصان أساسًا للإرسال الآلي؛ استخدم support@garhy.ai للحصول على دعم بشري.
            </p>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_contact_hub', 'gt_marketplace_render_communications_hub' );
