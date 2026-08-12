<?php
/**
 * Production-facing brand bridge and public rebranding record.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return whether the current request targets the permanent public rebranding record.
 */
function gt_marketplace_live_is_rebranding_request(): bool {
    $request_uri = isset( $_SERVER['REQUEST_URI'] )
        ? sanitize_text_field( wp_unslash( (string) $_SERVER['REQUEST_URI'] ) )
        : '';
    $path = wp_parse_url( $request_uri, PHP_URL_PATH );

    if ( ! is_string( $path ) ) {
        return false;
    }

    return '/rebranding/ma-store-to-garhy-tech' === untrailingslashit( $path );
}

/**
 * Apply the production homepage message after editable theme-mod values.
 *
 * @param array<string,string> $hero Existing hero values.
 * @return array<string,string>
 */
function gt_marketplace_live_homepage_hero( array $hero ): array {
    $urls = gt_marketplace_homepage_urls();

    return array_merge(
        $hero,
        array(
            'eyebrow'         => 'GARHY TECH · GT MARKETPLACE',
            'title'           => __( 'متجر واحد. تجربة أكثر احترافية.', 'gt-marketplace-theme' ),
            'description'     => __( 'واجهة تجارة إلكترونية واضحة وسريعة تُدار عبر WordPress وتعتمد على WooCommerce للمنتجات والأسعار والسلة والطلبات. أضف محتوى الكتالوج من لوحة الإدارة وسيظهر تلقائيًا داخل الواجهة.', 'gt-marketplace-theme' ),
            'primary_label'   => __( 'استعرض المتجر', 'gt-marketplace-theme' ),
            'primary_url'     => $urls['shop'],
            'secondary_label' => __( 'تصفح الأقسام', 'gt-marketplace-theme' ),
            'secondary_url'   => '#gt-home-categories',
        )
    );
}
add_filter( 'gt_marketplace_homepage_hero', 'gt_marketplace_live_homepage_hero', 50 );

/**
 * Do not show development-state messaging on the production-facing theme.
 */
function gt_marketplace_live_disable_development_notice(): bool {
    return false;
}
add_filter(
    'theme_mod_gt_marketplace_home_development_notice_enabled',
    'gt_marketplace_live_disable_development_notice',
    50
);

/**
 * Keep the global announcement factual and commerce-oriented.
 */
function gt_marketplace_live_announcement_message(): string {
    return __( 'GARHY TECH · GT Marketplace — تجربة تجارة إلكترونية موحّدة عبر WordPress وWooCommerce.', 'gt-marketplace-theme' );
}
add_filter(
    'gt_marketplace_announcement_message',
    'gt_marketplace_live_announcement_message',
    50
);

/**
 * Render a restrained public-facing corporate platform section inspired by the
 * existing GARHY TECH command-center information architecture.
 */
function gt_marketplace_live_platform_section(): string {
    ob_start();
    ?>
    <section class="gt-live-platform" aria-labelledby="gt-live-platform-title">
        <div class="gt-container">
            <div class="gt-live-platform__heading">
                <span class="gt-live-platform__eyebrow">GARHY TECH PLATFORM</span>
                <h2 id="gt-live-platform-title"><?php esc_html_e( 'متجر إلكتروني واضح داخل منظومة GARHY TECH.', 'gt-marketplace-theme' ); ?></h2>
                <p><?php esc_html_e( 'يحافظ القالب على وضوح الواجهة المؤسسية الحالية، لكن يضع التسوق والكتالوج أولًا. تبقى الإدارة والمحتوى داخل WordPress، بينما تظل بيانات التجارة الحقيقية من مسؤولية WooCommerce.', 'gt-marketplace-theme' ); ?></p>
            </div>

            <div class="gt-live-platform__grid">
                <article class="gt-live-platform__card gt-live-platform__card--featured">
                    <span class="gt-live-platform__status"><?php esc_html_e( 'الواجهة النشطة', 'gt-marketplace-theme' ); ?></span>
                    <strong>GT Marketplace</strong>
                    <p><?php esc_html_e( 'واجهة المتجر والكتالوج تحت هوية GARHY TECH.', 'gt-marketplace-theme' ); ?></p>
                </article>
                <article class="gt-live-platform__card">
                    <span class="gt-live-platform__label">COMMERCE</span>
                    <strong>WooCommerce</strong>
                    <p><?php esc_html_e( 'المصدر الأساسي للمنتجات والأسعار والمخزون والسلة والطلبات.', 'gt-marketplace-theme' ); ?></p>
                </article>
                <article class="gt-live-platform__card">
                    <span class="gt-live-platform__label">CMS</span>
                    <strong>WordPress</strong>
                    <p><?php esc_html_e( 'إدارة المحتوى والصفحات والهوية من لوحة تحكم واحدة.', 'gt-marketplace-theme' ); ?></p>
                </article>
                <article class="gt-live-platform__card">
                    <span class="gt-live-platform__label">EXPERIENCE</span>
                    <strong>RTL + LTR</strong>
                    <p><?php esc_html_e( 'واجهة مهيأة للجوال وتدعم العربية والإنجليزية دون فصل تجربة المتجر.', 'gt-marketplace-theme' ); ?></p>
                </article>
            </div>

            <p class="gt-live-platform__direction"><?php esc_html_e( 'تم تصميم البنية بحيث تستطيع منتجات GARHY TECH المستقبلية استخدام نفس اللغة البصرية دون تحويل واجهة المتجر إلى لوحة إدارة.', 'gt-marketplace-theme' ); ?></p>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Insert the platform section into the composed homepage shortcode output.
 *
 * @param string                      $output Shortcode output.
 * @param string                      $tag Shortcode tag.
 * @param array<string,mixed>|string $attr Shortcode attributes.
 * @param array<int|string,mixed>     $regex_match Regex match data.
 */
function gt_marketplace_live_inject_platform_section(
    string $output,
    string $tag,
    $attr,
    array $regex_match
): string {
    unset( $attr, $regex_match );

    if ( 'gt_marketplace_homepage_foundation' !== $tag ) {
        return $output;
    }

    $addition = gt_marketplace_live_platform_section();
    $marker   = '<section class="gt-home-cta"';
    $position = strpos( $output, $marker );

    if ( false === $position ) {
        return $output . $addition;
    }

    return substr( $output, 0, $position )
        . $addition
        . substr( $output, $position );
}
add_filter( 'do_shortcode_tag', 'gt_marketplace_live_inject_platform_section', 50, 4 );

/**
 * Enqueue the cutover layer after the established theme assets.
 */
function gt_marketplace_live_assets(): void {
    $theme        = wp_get_theme();
    $version      = (string) $theme->get( 'Version' );
    $dependencies = array( 'gt-marketplace-theme', 'gt-marketplace-navigation' );

    if ( is_front_page() ) {
        $dependencies[] = 'gt-marketplace-homepage';
        $dependencies[] = 'gt-marketplace-homepage-discovery';
    }

    wp_enqueue_style(
        'gt-marketplace-live-cutover',
        get_theme_file_uri( 'assets/css/live-cutover.css' ),
        $dependencies,
        $version
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_live_assets', 20 );

/**
 * Render the crawlable corporate record link across the public site.
 */
function gt_marketplace_live_rebranding_record_link(): void {
    if ( is_admin() || gt_marketplace_live_is_rebranding_request() ) {
        return;
    }
    ?>
    <aside class="gt-corporate-record-bar" aria-label="<?php esc_attr_e( 'السجل المؤسسي', 'gt-marketplace-theme' ); ?>">
        <a href="<?php echo esc_url( home_url( '/rebranding/ma-store-to-garhy-tech' ) ); ?>">
            <span class="gt-corporate-record-bar__dot" aria-hidden="true"></span>
            <span>Official Rebranding Announcement</span>
        </a>
    </aside>
    <?php
}
add_action( 'wp_footer', 'gt_marketplace_live_rebranding_record_link', 5 );

/**
 * Use the required permanent title on the rebranding record route.
 */
function gt_marketplace_live_rebranding_document_title( string $title ): string {
    if ( ! gt_marketplace_live_is_rebranding_request() ) {
        return $title;
    }

    return 'M&A Store to GARHY TECH | Official Rebranding Announcement';
}
add_filter( 'pre_get_document_title', 'gt_marketplace_live_rebranding_document_title', 999 );

/**
 * Print the permanent rebranding page metadata.
 */
function gt_marketplace_live_rebranding_head(): void {
    if ( ! gt_marketplace_live_is_rebranding_request() ) {
        return;
    }

    $canonical      = 'https://www.garhy.ai/rebranding/ma-store-to-garhy-tech';
    $title          = 'M&A Store → GARHY TECH | Official Rebranding';
    $meta_title     = 'M&A Store to GARHY TECH | Official Rebranding Announcement';
    $description    = 'Official announcement confirming the brand transition and rebranding of M&A Store to GARHY TECH. Official website: garhy.ai.';
    $og_description = 'Official brand transition announcement from M&A Store to GARHY TECH.';
    $schema         = array(
        '@context' => 'https://schema.org',
        '@graph'   => array(
            array(
                '@type'         => 'Organization',
                '@id'           => 'https://www.garhy.ai/#organization',
                'name'          => 'GARHY TECH',
                'alternateName' => 'M&A Store',
                'url'           => 'https://www.garhy.ai',
            ),
            array(
                '@type'       => 'WebPage',
                '@id'         => $canonical . '#webpage',
                'url'         => $canonical,
                'name'        => $meta_title,
                'description' => $description,
                'publisher'   => array(
                    '@id' => 'https://www.garhy.ai/#organization',
                ),
            ),
        ),
    );
    ?>
    <meta name="description" content="<?php echo esc_attr( $description ); ?>">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="<?php echo esc_url( $canonical ); ?>">
    <meta property="og:type" content="website">
    <meta property="og:title" content="<?php echo esc_attr( $title ); ?>">
    <meta property="og:description" content="<?php echo esc_attr( $og_description ); ?>">
    <meta property="og:url" content="<?php echo esc_url( $canonical ); ?>">
    <script type="application/ld+json"><?php echo wp_json_encode( $schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></script>
    <?php
}
add_action( 'wp_head', 'gt_marketplace_live_rebranding_head', 2 );

/**
 * Render the permanent rebranding record without requiring a manually-created WP page.
 */
function gt_marketplace_live_render_rebranding_record(): void {
    if ( ! gt_marketplace_live_is_rebranding_request() ) {
        return;
    }

    global $wp_query;

    if ( $wp_query instanceof WP_Query ) {
        $wp_query->is_404  = false;
        $wp_query->is_page = true;
    }

    status_header( 200 );
    remove_action( 'wp_head', 'rel_canonical' );
    remove_action( 'wp_head', 'wp_robots' );

    $site_url = 'https://www.garhy.ai';
    ?>
    <!doctype html>
    <html <?php language_attributes(); ?>>
    <head>
        <meta charset="<?php bloginfo( 'charset' ); ?>">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <?php wp_head(); ?>
    </head>
    <body <?php body_class( 'gt-rebranding-record-page' ); ?>>
        <?php wp_body_open(); ?>
        <?php echo do_shortcode( '[gt_marketplace_global_header]' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>

        <main id="gt-main-content" class="gt-rebranding-record">
            <div class="gt-rebranding-record__shell">
                <header class="gt-rebranding-record__hero">
                    <span class="gt-rebranding-record__eyebrow">OFFICIAL BRAND ANNOUNCEMENT</span>
                    <h1>M&amp;A Store is becoming GARHY TECH</h1>
                    <p class="gt-rebranding-record__subtitle">Official Brand Rebranding Notice</p>
                    <div class="gt-rebranding-record__transition" aria-label="Brand transition">M&amp;A Store <span aria-hidden="true">→</span> GARHY TECH</div>
                </header>

                <section class="gt-rebranding-record__section" aria-labelledby="gt-rebranding-en-title">
                    <h2 id="gt-rebranding-en-title">Official Brand Rebranding Notice</h2>
                    <p>Effective August 2026, M&amp;A Store is transitioning to the GARHY TECH brand as part of an official rebranding and brand identity consolidation.</p>
                    <p>The previous name “M&amp;A Store” and the new name “GARHY TECH” refer to the same digital business presence during this transition.</p>
                    <p>This change reflects the adoption of the GARHY TECH identity across our official digital channels and website.</p>
                    <p>Our official web presence is: <a href="<?php echo esc_url( $site_url ); ?>"><?php echo esc_html( $site_url ); ?></a></p>

                    <dl class="gt-rebranding-record__facts">
                        <div><dt>Previous Name</dt><dd>M&amp;A Store</dd></div>
                        <div><dt>New Brand Name</dt><dd>GARHY TECH</dd></div>
                        <div><dt>Change Type</dt><dd>Brand Rebranding / Brand Name Transition</dd></div>
                        <div><dt>Official Domain</dt><dd>garhy.ai</dd></div>
                        <div><dt>Announcement Date</dt><dd>9 August 2026</dd></div>
                    </dl>

                    <p class="gt-rebranding-record__statement">This page serves as the official public record of the brand transition from M&amp;A Store to GARHY TECH.</p>
                </section>

                <section class="gt-rebranding-record__section gt-rebranding-record__section--arabic" dir="rtl" lang="ar" aria-labelledby="gt-rebranding-ar-title">
                    <h2 id="gt-rebranding-ar-title">إعلان رسمي عن إعادة تسمية العلامة التجارية</h2>
                    <p>اعتبارًا من أغسطس 2026، يتم الانتقال من اسم M&amp;A Store إلى العلامة التجارية GARHY TECH ضمن عملية رسمية لإعادة تسمية وتوحيد الهوية التجارية.</p>
                    <p>يمثل الاسمان M&amp;A Store وGARHY TECH نفس الحضور الرقمي خلال مرحلة الانتقال.</p>
                    <dl class="gt-rebranding-record__facts">
                        <div><dt>الاسم السابق</dt><dd>M&amp;A Store</dd></div>
                        <div><dt>الاسم الجديد</dt><dd>GARHY TECH</dd></div>
                        <div><dt>نوع التغيير</dt><dd>إعادة تسمية العلامة التجارية / Brand Rebranding</dd></div>
                        <div><dt>الموقع الرسمي</dt><dd><a href="<?php echo esc_url( $site_url ); ?>"><?php echo esc_html( $site_url ); ?></a></dd></div>
                        <div><dt>تاريخ الإعلان</dt><dd>9 أغسطس 2026</dd></div>
                    </dl>
                </section>

                <aside class="gt-rebranding-record__verification" aria-label="Brand transition verification">
                    <span>VERIFICATION</span>
                    <dl>
                        <div><dt>Previous Brand</dt><dd>M&amp;A Store</dd></div>
                        <div><dt>New Brand</dt><dd>GARHY TECH</dd></div>
                        <div><dt>Official Website</dt><dd>garhy.ai</dd></div>
                        <div><dt>Status</dt><dd>Official Rebranding</dd></div>
                        <div><dt>Effective</dt><dd>August 2026</dd></div>
                    </dl>
                </aside>
            </div>
        </main>

        <?php echo do_shortcode( '[gt_marketplace_global_footer]' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php wp_footer(); ?>
    </body>
    </html>
    <?php
    exit;
}
add_action( 'template_redirect', 'gt_marketplace_live_render_rebranding_record', 0 );
