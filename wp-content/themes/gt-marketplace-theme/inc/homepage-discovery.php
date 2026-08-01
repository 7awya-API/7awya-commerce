<?php
/**
 * Homepage editorial, promotional, brand, and vendor foundations.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Apply CMS-controlled hero values to the homepage presentation.
 *
 * @param array<string,string> $hero Existing hero content.
 * @return array<string,string>
 */
function gt_marketplace_homepage_filter_hero( array $hero ): array {
    $primary_url = (string) get_theme_mod(
        'gt_marketplace_home_hero_primary_url',
        ''
    );
    $secondary_url = (string) get_theme_mod(
        'gt_marketplace_home_hero_secondary_url',
        '#gt-home-categories'
    );

    if ( '' !== $primary_url ) {
        $hero['primary_url'] = $primary_url;
    }

    $hero['secondary_url'] = '' !== $secondary_url
        ? $secondary_url
        : '#gt-home-categories';
    $hero['eyebrow'] = (string) get_theme_mod(
        'gt_marketplace_home_hero_eyebrow',
        $hero['eyebrow'] ?? ''
    );
    $hero['title'] = (string) get_theme_mod(
        'gt_marketplace_home_hero_title',
        $hero['title'] ?? ''
    );
    $hero['description'] = (string) get_theme_mod(
        'gt_marketplace_home_hero_description',
        $hero['description'] ?? ''
    );
    $hero['primary_label'] = (string) get_theme_mod(
        'gt_marketplace_home_hero_primary_label',
        $hero['primary_label'] ?? ''
    );
    $hero['secondary_label'] = (string) get_theme_mod(
        'gt_marketplace_home_hero_secondary_label',
        $hero['secondary_label'] ?? ''
    );

    return $hero;
}
add_filter( 'gt_marketplace_homepage_hero', 'gt_marketplace_homepage_filter_hero' );

/**
 * Return a bounded term collection from the first available taxonomy.
 *
 * @param array<int,string> $taxonomies Candidate taxonomy names.
 * @param int               $limit Maximum number of terms.
 * @return array{state:string,taxonomy:string,items:array<int,array{name:string,url:string,count:int,image:string,initial:string}>}
 */
function gt_marketplace_homepage_taxonomy_collection( array $taxonomies, int $limit = 8 ): array {
    $taxonomy = '';

    foreach ( $taxonomies as $candidate ) {
        if ( taxonomy_exists( $candidate ) ) {
            $taxonomy = $candidate;
            break;
        }
    }

    if ( '' === $taxonomy ) {
        return array(
            'state'    => 'unavailable',
            'taxonomy' => '',
            'items'    => array(),
        );
    }

    $terms = get_terms(
        array(
            'taxonomy'   => $taxonomy,
            'hide_empty' => true,
            'number'     => max( 1, min( 12, $limit ) ),
            'orderby'    => 'count',
            'order'      => 'DESC',
        )
    );

    if ( is_wp_error( $terms ) ) {
        return array(
            'state'    => 'error',
            'taxonomy' => $taxonomy,
            'items'    => array(),
        );
    }

    $items = array();

    if ( is_array( $terms ) ) {
        foreach ( $terms as $term ) {
            if ( ! $term instanceof WP_Term ) {
                continue;
            }

            $term_url = get_term_link( $term );
            if ( is_wp_error( $term_url ) ) {
                continue;
            }

            $image_id = 0;
            foreach ( array( 'thumbnail_id', 'image_id', 'brand_image_id' ) as $meta_key ) {
                $candidate_image_id = (int) get_term_meta( $term->term_id, $meta_key, true );
                if ( $candidate_image_id > 0 ) {
                    $image_id = $candidate_image_id;
                    break;
                }
            }

            $image = '';
            if ( $image_id > 0 ) {
                $image = wp_get_attachment_image(
                    $image_id,
                    'woocommerce_thumbnail',
                    false,
                    array(
                        'loading'  => 'lazy',
                        'decoding' => 'async',
                        'alt'      => $term->name,
                    )
                );
            }

            $initial = function_exists( 'mb_substr' )
                ? mb_substr( $term->name, 0, 1 )
                : substr( $term->name, 0, 1 );

            $items[] = array(
                'name'    => (string) $term->name,
                'url'     => (string) $term_url,
                'count'   => max( 0, (int) $term->count ),
                'image'   => (string) $image,
                'initial' => (string) $initial,
            );
        }
    }

    return array(
        'state'    => array() === $items ? 'empty' : 'ready',
        'taxonomy' => $taxonomy,
        'items'    => $items,
    );
}

/**
 * Return homepage brand discovery data.
 *
 * @return array{state:string,taxonomy:string,items:array<int,array{name:string,url:string,count:int,image:string,initial:string}>}
 */
function gt_marketplace_homepage_brands(): array {
    return gt_marketplace_homepage_taxonomy_collection(
        array( 'product_brand', 'pa_brand', 'pwb-brand', 'yith_product_brand' ),
        8
    );
}

/**
 * Return homepage vendor discovery data.
 *
 * @return array{state:string,taxonomy:string,items:array<int,array{name:string,url:string,count:int,image:string,initial:string}>}
 */
function gt_marketplace_homepage_vendors(): array {
    $collection = gt_marketplace_homepage_taxonomy_collection(
        array( 'wcpv_product_vendors', 'product_vendor', 'vendor' ),
        8
    );

    /**
     * Filter normalized vendor cards before homepage rendering.
     *
     * Integrations may provide approved vendor records when they do not use a taxonomy.
     * Each item should contain name, url, count, image, and initial keys.
     *
     * @param array<int,array{name:string,url:string,count:int,image:string,initial:string}> $items Vendor cards.
     * @param string $taxonomy Resolved taxonomy or an empty string.
     */
    $filtered_items = apply_filters(
        'gt_marketplace_homepage_vendors',
        $collection['items'],
        $collection['taxonomy']
    );

    if ( ! is_array( $filtered_items ) ) {
        return $collection;
    }

    $normalized = array();
    foreach ( $filtered_items as $item ) {
        if ( ! is_array( $item ) || empty( $item['name'] ) || empty( $item['url'] ) ) {
            continue;
        }

        $name    = (string) $item['name'];
        $initial = isset( $item['initial'] ) ? (string) $item['initial'] : '';

        if ( '' === $initial ) {
            $initial = function_exists( 'mb_substr' )
                ? mb_substr( $name, 0, 1 )
                : substr( $name, 0, 1 );
        }

        $normalized[] = array(
            'name'    => $name,
            'url'     => (string) $item['url'],
            'count'   => isset( $item['count'] ) ? max( 0, (int) $item['count'] ) : 0,
            'image'   => isset( $item['image'] ) ? (string) $item['image'] : '',
            'initial' => $initial,
        );
    }

    if ( array() !== $normalized ) {
        $collection['state'] = 'ready';
        $collection['items'] = $normalized;
    }

    return $collection;
}

/**
 * Return CMS-editable promotional cards.
 *
 * @return array<int,array{title:string,description:string,label:string,url:string,sponsored:bool,tone:string}>
 */
function gt_marketplace_homepage_promotions(): array {
    $urls       = gt_marketplace_homepage_urls();
    $promotions = array();

    for ( $index = 1; $index <= 2; $index++ ) {
        $enabled = (bool) get_theme_mod(
            'gt_marketplace_home_promotion_' . $index . '_enabled',
            true
        );

        if ( ! $enabled ) {
            continue;
        }

        $is_first    = 1 === $index;
        $default_url = $is_first ? $urls['shop'] : '#gt-home-categories';
        $url         = (string) get_theme_mod(
            'gt_marketplace_home_promotion_' . $index . '_url',
            ''
        );

        if ( '' === $url ) {
            $url = $default_url;
        }

        $promotions[] = array(
            'title'       => (string) get_theme_mod(
                'gt_marketplace_home_promotion_' . $index . '_title',
                $is_first
                    ? __( 'اكتشف عروض اليوم', 'gt-marketplace-theme' )
                    : __( 'ابدأ من القسم المناسب', 'gt-marketplace-theme' )
            ),
            'description' => (string) get_theme_mod(
                'gt_marketplace_home_promotion_' . $index . '_description',
                $is_first
                    ? __( 'تظهر المنتجات المخفضة تلقائيًا من كتالوج WooCommerce.', 'gt-marketplace-theme' )
                    : __( 'انتقل مباشرة إلى الأقسام المنشورة وابحث ضمن كتالوج منظم.', 'gt-marketplace-theme' )
            ),
            'label'       => (string) get_theme_mod(
                'gt_marketplace_home_promotion_' . $index . '_label',
                $is_first
                    ? __( 'مشاهدة العروض', 'gt-marketplace-theme' )
                    : __( 'استكشاف الأقسام', 'gt-marketplace-theme' )
            ),
            'url'         => $url,
            'sponsored'   => (bool) get_theme_mod(
                'gt_marketplace_home_promotion_' . $index . '_sponsored',
                false
            ),
            'tone'        => $is_first ? 'dark' : 'gold',
        );
    }

    /**
     * Filter homepage promotional cards.
     *
     * Sponsored cards must set sponsored=true so the interface labels them clearly.
     *
     * @param array<int,array<string,mixed>> $promotions Promotional cards.
     */
    $filtered = apply_filters( 'gt_marketplace_homepage_promotions', $promotions );

    return is_array( $filtered ) ? array_values( $filtered ) : array();
}

/**
 * Return editor-managed content from the assigned static front page.
 */
function gt_marketplace_homepage_editorial_content(): string {
    $page_id = get_queried_object_id();
    if ( $page_id <= 0 || 'page' !== get_post_type( $page_id ) ) {
        return '';
    }

    $content = (string) get_post_field( 'post_content', $page_id );
    if ( '' === trim( $content ) || has_shortcode( $content, 'gt_marketplace_homepage' ) ) {
        return '';
    }

    return (string) apply_filters( 'the_content', $content );
}

/**
 * Render the optional development notice.
 */
function gt_marketplace_homepage_render_development_notice(): string {
    $enabled = (bool) get_theme_mod(
        'gt_marketplace_home_development_notice_enabled',
        true
    );

    if ( ! $enabled ) {
        return '';
    }

    $message = (string) get_theme_mod(
        'gt_marketplace_home_development_notice',
        __( 'GT Marketplace قيد التطوير النشط. قد تتغير الأقسام والوظائف قبل الإطلاق التجاري.', 'gt-marketplace-theme' )
    );

    if ( '' === trim( $message ) ) {
        return '';
    }

    ob_start();
    ?>
    <div class="gt-development-notice" data-gt-development-notice role="status">
        <div class="gt-container gt-development-notice__inner">
            <span class="gt-development-notice__icon"><?php echo gt_marketplace_homepage_icon( 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
            <p><?php echo esc_html( $message ); ?></p>
            <button class="gt-development-notice__dismiss" type="button" data-gt-development-notice-dismiss aria-label="<?php esc_attr_e( 'إغلاق تنبيه التطوير', 'gt-marketplace-theme' ); ?>">
                <?php echo gt_marketplace_navigation_icon( 'close' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </button>
        </div>
    </div>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render CMS-editable promotional cards with explicit sponsorship labels.
 */
function gt_marketplace_homepage_render_promotions(): string {
    $promotions = gt_marketplace_homepage_promotions();
    if ( array() === $promotions ) {
        return '';
    }

    ob_start();
    ?>
    <section class="gt-home-promotions" aria-label="<?php esc_attr_e( 'مساحات ترويجية', 'gt-marketplace-theme' ); ?>">
        <div class="gt-container gt-home-promotions__grid">
            <?php foreach ( $promotions as $index => $promotion ) : ?>
                <?php
                if ( ! is_array( $promotion ) ) {
                    continue;
                }

                $tone = isset( $promotion['tone'] )
                    ? sanitize_html_class( (string) $promotion['tone'] )
                    : ( 0 === $index ? 'dark' : 'gold' );
                ?>
                <article class="gt-promotion-card gt-promotion-card--<?php echo esc_attr( $tone ); ?>">
                    <div class="gt-promotion-card__content">
                        <?php if ( ! empty( $promotion['sponsored'] ) ) : ?>
                            <span class="gt-promotion-card__sponsored"><?php esc_html_e( 'محتوى برعاية', 'gt-marketplace-theme' ); ?></span>
                        <?php else : ?>
                            <span class="gt-promotion-card__eyebrow"><?php esc_html_e( 'من GT Marketplace', 'gt-marketplace-theme' ); ?></span>
                        <?php endif; ?>
                        <h2><?php echo esc_html( (string) ( $promotion['title'] ?? '' ) ); ?></h2>
                        <p><?php echo esc_html( (string) ( $promotion['description'] ?? '' ) ); ?></p>
                        <a href="<?php echo esc_url( (string) ( $promotion['url'] ?? '#' ) ); ?>">
                            <span><?php echo esc_html( (string) ( $promotion['label'] ?? __( 'اكتشف المزيد', 'gt-marketplace-theme' ) ) ); ?></span>
                            <?php echo gt_marketplace_homepage_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                        </a>
                    </div>
                    <span class="gt-promotion-card__art" aria-hidden="true">
                        <?php echo gt_marketplace_homepage_icon( 0 === $index ? 'price' : 'catalog' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    </span>
                </article>
            <?php endforeach; ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render editor-managed block content from a static front page.
 */
function gt_marketplace_homepage_render_editorial_content(): string {
    $content = gt_marketplace_homepage_editorial_content();
    if ( '' === trim( $content ) ) {
        return '';
    }

    ob_start();
    ?>
    <section class="gt-home-editorial" aria-label="<?php esc_attr_e( 'محتوى الصفحة الرئيسية', 'gt-marketplace-theme' ); ?>">
        <div class="gt-container gt-home-editorial__content">
            <?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Filtered through the_content. ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render one brand or vendor discovery card.
 *
 * @param array{name:string,url:string,count:int,image:string,initial:string} $item Term data.
 */
function gt_marketplace_homepage_render_discovery_card( array $item ): string {
    ob_start();
    ?>
    <a class="gt-discovery-card" href="<?php echo esc_url( $item['url'] ); ?>">
        <span class="gt-discovery-card__media<?php echo '' !== $item['image'] ? ' is-loading' : ''; ?>" data-gt-media-loading>
            <?php if ( '' !== $item['image'] ) : ?>
                <?php echo wp_kses_post( $item['image'] ); ?>
            <?php else : ?>
                <span class="gt-discovery-card__fallback" aria-hidden="true"><?php echo esc_html( $item['initial'] ); ?></span>
            <?php endif; ?>
        </span>
        <span class="gt-discovery-card__name"><?php echo esc_html( $item['name'] ); ?></span>
        <?php if ( $item['count'] > 0 ) : ?>
            <span class="gt-discovery-card__count">
                <?php
                /* translators: %d: Number of products associated with a brand or vendor. */
                echo esc_html( sprintf( __( '%d منتج', 'gt-marketplace-theme' ), $item['count'] ) );
                ?>
            </span>
        <?php endif; ?>
    </a>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render one taxonomy-backed discovery column.
 *
 * @param string $kind Collection kind: brands or vendors.
 * @param array{state:string,taxonomy:string,items:array<int,array{name:string,url:string,count:int,image:string,initial:string}>} $collection Discovery collection.
 */
function gt_marketplace_homepage_render_discovery_column(
    string $kind,
    array $collection
): string {
    $is_brand = 'brands' === $kind;
    $title    = $is_brand
        ? __( 'العلامات التجارية', 'gt-marketplace-theme' )
        : __( 'البائعون', 'gt-marketplace-theme' );
    $copy     = $is_brand
        ? __( 'تظهر العلامات المنشورة من تصنيف العلامات التجاري المتصل بكتالوج WooCommerce.', 'gt-marketplace-theme' )
        : __( 'تظهر ملفات البائعين المعتمدة عندما يربط محرك البائعين سجلاته بالواجهة.', 'gt-marketplace-theme' );

    ob_start();
    ?>
    <section class="gt-discovery-column" aria-labelledby="gt-home-<?php echo esc_attr( $kind ); ?>-title">
        <div class="gt-discovery-column__heading">
            <span><?php echo gt_marketplace_homepage_icon( $is_brand ? 'star' : 'bag' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
            <div>
                <h2 id="gt-home-<?php echo esc_attr( $kind ); ?>-title"><?php echo esc_html( $title ); ?></h2>
                <p><?php echo esc_html( $copy ); ?></p>
            </div>
        </div>

        <?php if ( 'ready' === $collection['state'] ) : ?>
            <div class="gt-discovery-grid">
                <?php foreach ( $collection['items'] as $item ) : ?>
                    <?php echo gt_marketplace_homepage_render_discovery_card( $item ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                <?php endforeach; ?>
            </div>
        <?php elseif ( 'error' === $collection['state'] ) : ?>
            <?php
            echo gt_marketplace_homepage_render_state(
                'error',
                $is_brand
                    ? __( 'تعذر تحميل العلامات التجارية', 'gt-marketplace-theme' )
                    : __( 'تعذر تحميل البائعين', 'gt-marketplace-theme' ),
                __( 'لم يتم عرض سجلات غير مكتملة من مصدر الاكتشاف.', 'gt-marketplace-theme' )
            ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
            ?>
        <?php else : ?>
            <?php
            echo gt_marketplace_homepage_render_state(
                'unavailable',
                $is_brand
                    ? __( 'لم يُربط تصنيف العلامات التجارية بعد', 'gt-marketplace-theme' )
                    : __( 'محرك البائعين غير متصل بعد', 'gt-marketplace-theme' ),
                $is_brand
                    ? __( 'ستظهر العلامات تلقائيًا بعد تفعيل تصنيف مدعوم ونشر منتجات مرتبطة به.', 'gt-marketplace-theme' )
                    : __( 'لن تعرض الواجهة بائعين افتراضيين. ستظهر السجلات المعتمدة بعد بناء طبقة البائعين.', 'gt-marketplace-theme' )
            ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
            ?>
        <?php endif; ?>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render brand and vendor discovery foundations.
 */
function gt_marketplace_homepage_render_discovery(): string {
    $brands  = gt_marketplace_homepage_brands();
    $vendors = gt_marketplace_homepage_vendors();

    ob_start();
    ?>
    <section class="gt-home-section gt-home-discovery" aria-label="<?php esc_attr_e( 'اكتشاف العلامات والبائعين', 'gt-marketplace-theme' ); ?>">
        <div class="gt-container gt-home-discovery__grid">
            <?php echo gt_marketplace_homepage_render_discovery_column( 'brands', $brands ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            <?php echo gt_marketplace_homepage_render_discovery_column( 'vendors', $vendors ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render the non-personalized featured-product collection.
 */
function gt_marketplace_homepage_render_featured_section(): string {
    return gt_marketplace_homepage_render_product_section(
        array(
            'id'          => 'featured',
            'eyebrow'     => __( 'مختارات GT', 'gt-marketplace-theme' ),
            'title'       => __( 'منتجات مختارة', 'gt-marketplace-theme' ),
            'description' => __( 'منتجات يحددها فريق الكتالوج كعناصر مميزة داخل WooCommerce، دون تخصيص سلوكي.', 'gt-marketplace-theme' ),
            'view_label'  => __( 'عرض المنتجات المميزة', 'gt-marketplace-theme' ),
            'view_url'    => gt_marketplace_homepage_urls()['shop'],
            'query'       => array(
                'featured' => true,
                'orderby'  => 'date',
            ),
            'countdown'   => false,
        )
    );
}
