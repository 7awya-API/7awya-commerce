<?php
/**
 * Brand communications, public contact routing, and first-visit media.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return public contact routes grouped by operational responsibility.
 *
 * @return array<int,array{group:string,label:string,description:string,email:string}>
 */
function gt_marketplace_communications_email_routes(): array {
    return array(
        array(
            'group'       => 'executive',
            'label'       => 'مكتب المؤسس · Founder Office',
            'description' => 'الشؤون التنفيذية والمستثمرون والمراسلات الاستراتيجية العليا.',
            'email'       => 'founder@garhy.ai',
        ),
        array(
            'group'       => 'general',
            'label'       => 'التواصل العام · General Enquiries',
            'description' => 'نقطة الاتصال الأولى والاستفسارات العامة.',
            'email'       => 'hello@garhy.ai',
        ),
        array(
            'group'       => 'commercial',
            'label'       => 'الأعمال · Business',
            'description' => 'الخدمات المؤسسية والعروض والفرص التجارية.',
            'email'       => 'business@garhy.ai',
        ),
        array(
            'group'       => 'commercial',
            'label'       => 'الشراكات · Partnerships',
            'description' => 'الشراكات الاستراتيجية والتكاملات والتعاون المؤسسي.',
            'email'       => 'partnerships@garhy.ai',
        ),
        array(
            'group'       => 'finance',
            'label'       => 'المالية · Finance',
            'description' => 'الفواتير والمدفوعات والمطابقات والحسابات.',
            'email'       => 'finance@garhy.ai',
        ),
        array(
            'group'       => 'support',
            'label'       => 'الدعم · Support',
            'description' => 'دعم العملاء والمساعدة التقنية ومتابعة الطلبات.',
            'email'       => 'support@garhy.ai',
        ),
        array(
            'group'       => 'people',
            'label'       => 'الوظائف · Careers',
            'description' => 'فرص العمل وطلبات التوظيف وشؤون المواهب.',
            'email'       => 'careers@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الأمن السيبراني · Security',
            'description' => 'الإفصاح المسؤول عن الثغرات والحوادث الأمنية.',
            'email'       => 'security@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الخصوصية · Privacy',
            'description' => 'طلبات الخصوصية وحقوق أصحاب البيانات.',
            'email'       => 'privacy@garhy.ai',
        ),
        array(
            'group'       => 'governance',
            'label'       => 'الشؤون القانونية · Legal',
            'description' => 'الإشعارات القانونية والعقود والمراسلات الرسمية.',
            'email'       => 'legal@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الإبلاغ عن إساءة · Abuse',
            'description' => 'الاحتيال والانتحال وإساءة الاستخدام والمحتوى المحظور.',
            'email'       => 'abuse@garhy.ai',
        ),
    );
}

/**
 * Return non-public outbound sender identities.
 *
 * @return array<int,string>
 */
function gt_marketplace_communications_outbound_identities(): array {
    return array(
        'notifications@garhy.ai',
        'noreply@garhy.ai',
    );
}

/**
 * Return official public channels without printing their raw destinations.
 *
 * @return array<int,array{icon:string,label:string,url:string}>
 */
function gt_marketplace_communications_social_channels(): array {
    return array(
        array(
            'icon'  => 'whatsapp',
            'label' => 'WhatsApp',
            'url'   => 'https://wa.me/201222339088',
        ),
        array(
            'icon'  => 'instagram',
            'label' => 'Instagram · GARHY TECH',
            'url'   => 'https://www.instagram.com/garhy.tech?igsh=MTlham43M250YjlsZw==',
        ),
        array(
            'icon'  => 'facebook',
            'label' => 'Facebook · GARHY TECH Business',
            'url'   => 'https://www.facebook.com/share/1Bce6dWwpU/',
        ),
        array(
            'icon'  => 'founder',
            'label' => 'Facebook · Founder',
            'url'   => 'https://www.facebook.com/share/19Lp5QAsRZ/',
        ),
        array(
            'icon'  => 'threads',
            'label' => 'Threads · GARHY TECH',
            'url'   => 'https://www.threads.com/@garhy.tech',
        ),
    );
}

/**
 * Return a trusted inline icon.
 *
 * @param string $name Icon identifier.
 */
function gt_marketplace_communications_icon( string $name ): string {
    $icons = array(
        'mail'      => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2"></rect><path d="m5 7 7 5.5L19 7"></path></svg>',
        'whatsapp'  => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7Z"></path><path d="M8.3 8.1c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.9c.1.3 0 .5-.2.7l-.6.7c-.2.2-.1.5 0 .7.7 1.2 1.6 2.1 2.8 2.7.2.1.5.2.7 0l.8-1c.2-.2.4-.3.7-.2l1.9.9c.3.1.4.3.4.5 0 .5-.2 1.5-.8 2-.6.5-1.4.8-2.3.6-1.3-.3-3.2-1.1-5.1-2.9-1.5-1.4-2.5-3.2-2.8-4.4-.3-1 .1-1.7.5-2.1Z"></path></svg>',
        'instagram' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.4" cy="6.8" r=".8" class="is-filled"></circle></svg>',
        'facebook'  => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M14.2 20v-7h2.5l.4-3h-2.9V8.1c0-.9.3-1.5 1.5-1.5h1.6V4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4V10H8.5v3h2.6v7Z" class="is-filled"></path></svg>',
        'founder'   => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><circle cx="12" cy="8" r="3.25"></circle><path d="M5.5 19c.8-3.4 3-5.3 6.5-5.3s5.7 1.9 6.5 5.3"></path><path d="M18 4.5h2.5M19.25 3.25V5.8"></path></svg>',
        'threads'   => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12.2 3.5c4.6 0 7.4 2.6 7.4 7.4 0 5.4-2.8 9.6-7.5 9.6-3.8 0-6.7-2.2-6.7-5.5 0-3 2.3-4.8 5.8-4.8 2.3 0 4.2.7 5.4 1.9"></path><path d="M17.8 8.7c-.7-2-2.4-3.1-5-3.1-2.8 0-4.7 1.4-4.7 3.6 0 1.9 1.5 3.1 3.8 3.1 2.7 0 4.6 1.1 4.6 3.1 0 1.8-1.6 3-3.9 3-2.1 0-3.7-1-3.7-2.6 0-1.4 1.2-2.3 3-2.3 2.1 0 3.8-.7 4.9-2"></path></svg>',
        'close'     => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"></path></svg>',
        'volume'    => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10Z"></path><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"></path></svg>',
        'mute'      => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10Z"></path><path d="m17 9 4 6M21 9l-4 6"></path></svg>',
        'arrow'     => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    );

    return $icons[ $name ] ?? '';
}

/**
 * Enqueue communications assets.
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

    wp_enqueue_script(
        'gt-marketplace-communications',
        get_theme_file_uri( 'assets/js/communications.js' ),
        array(),
        $version,
        true
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_communications_assets', 30 );

/**
 * Render social channels as icon-only destinations.
 */
function gt_marketplace_communications_render_socials(): string {
    ob_start();
    ?>
    <nav class="gt-communications-socials" aria-label="قنوات GARHY TECH الرسمية · Official GARHY TECH channels">
        <?php foreach ( gt_marketplace_communications_social_channels() as $channel ) : ?>
            <a
                class="gt-communications-social"
                href="<?php echo esc_url( $channel['url'] ); ?>"
                target="_blank"
                rel="noopener noreferrer external nofollow"
                aria-label="<?php echo esc_attr( $channel['label'] ); ?>"
                title="<?php echo esc_attr( $channel['label'] ); ?>"
            >
                <?php echo gt_marketplace_communications_icon( $channel['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </a>
        <?php endforeach; ?>
    </nav>
    <?php

    return (string) ob_get_clean();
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
    $compact = 'true' === strtolower( (string) $attributes['compact'] );
    $routes  = gt_marketplace_communications_email_routes();

    if ( $compact ) {
        $routes = array_values(
            array_filter(
                $routes,
                static function ( array $route ): bool {
                    return in_array( $route['email'], array( 'hello@garhy.ai', 'business@garhy.ai', 'support@garhy.ai', 'security@garhy.ai' ), true );
                }
            )
        );
    }

    ob_start();
    ?>
    <section class="gt-communications-hub<?php echo $compact ? ' gt-communications-hub--compact' : ''; ?>" aria-labelledby="gt-communications-title">
        <div class="gt-communications-hub__media" aria-hidden="true"></div>
        <div class="gt-container gt-communications-hub__inner">
            <div class="gt-communications-hub__heading">
                <span class="gt-communications-hub__eyebrow">GARHY TECH · GT Marketplace</span>
                <h2 id="gt-communications-title">تواصل مع القسم الصحيح مباشرة</h2>
                <p>قنوات منظمة للأعمال والدعم والمالية والثقة والأمان، مع تحويل كل رسالة إلى الفريق المختص.</p>
                <?php echo gt_marketplace_communications_render_socials(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </div>

            <div class="gt-communications-routes" role="list">
                <?php foreach ( $routes as $route ) : ?>
                    <article class="gt-communications-route" role="listitem">
                        <div class="gt-communications-route__copy">
                            <h3><?php echo esc_html( $route['label'] ); ?></h3>
                            <p><?php echo esc_html( $route['description'] ); ?></p>
                        </div>
                        <a
                            class="gt-communications-route__action"
                            href="<?php echo esc_url( 'mailto:' . $route['email'] ); ?>"
                            aria-label="<?php echo esc_attr( 'إرسال بريد إلى ' . $route['label'] . ' عبر ' . $route['email'] ); ?>"
                            title="<?php echo esc_attr( $route['email'] ); ?>"
                        >
                            <?php echo gt_marketplace_communications_icon( 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                        </a>
                    </article>
                <?php endforeach; ?>
            </div>

            <?php if ( ! $compact ) : ?>
                <p class="gt-communications-hub__system-note">
                    <strong>System mail:</strong>
                    notifications@garhy.ai و noreply@garhy.ai مخصّصان للإرسال الآلي فقط ولا يستقبلان طلبات الدعم.
                </p>
            <?php endif; ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_contact_hub', 'gt_marketplace_render_communications_hub' );

/**
 * Render the first-visit intro film. The source is assigned by JavaScript only
 * when the local first-visit check permits playback.
 */
function gt_marketplace_render_first_visit_intro(): void {
    if ( is_admin() || wp_doing_ajax() ) {
        return;
    }

    $video_url = get_theme_file_uri( 'assets/media/garhy-tech-first-visit-intro.mp4' );
    ?>
    <div class="gt-first-visit-intro" data-gt-first-visit-intro data-storage-key="gtMarketplaceIntro:v1" hidden>
        <div class="gt-first-visit-intro__backdrop"></div>
        <section class="gt-first-visit-intro__dialog" role="dialog" aria-modal="true" aria-labelledby="gt-first-visit-intro-title">
            <video
                class="gt-first-visit-intro__video"
                data-gt-intro-video
                data-src="<?php echo esc_url( $video_url ); ?>"
                playsinline
                muted
                preload="none"
            ></video>
            <div class="gt-first-visit-intro__shade"></div>
            <div class="gt-first-visit-intro__content">
                <span>GARHY TECH</span>
                <h2 id="gt-first-visit-intro-title">Technology · Trust · Trade</h2>
                <p>مرحبًا بك في منظومة رقمية تُبنى باحتراف للأعمال والتجارة والتقنية.</p>
            </div>
            <div class="gt-first-visit-intro__controls">
                <button type="button" class="gt-first-visit-intro__control" data-gt-intro-sound aria-label="تشغيل صوت الفيديو" aria-pressed="false">
                    <span data-gt-intro-sound-icon><?php echo gt_marketplace_communications_icon( 'mute' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                    <span class="gt-first-visit-intro__control-label">الصوت</span>
                </button>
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
