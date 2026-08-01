<?php
/**
 * Homepage and merchandising presentation.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return a trusted inline icon from the homepage icon set.
 *
 * @param string $name Icon name.
 * @return string
 */
function gt_marketplace_homepage_icon( string $name ): string {
    // phpcs:disable WordPress.Arrays.MultipleStatementAlignment.DoubleArrowNotAligned -- SVG keys intentionally remain compact.
    $icons = array(
        'arrow' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
        'bag' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M5 8.5h14l-1 11H6Z"></path><path d="M9 9V7a3 3 0 0 1 6 0v2"></path></svg>',
        'catalog' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"></rect><rect x="14" y="4" width="6" height="6" rx="1"></rect><rect x="4" y="14" width="6" height="6" rx="1"></rect><rect x="14" y="14" width="6" height="6" rx="1"></rect></svg>',
        'chevron' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg>',
        'globe' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><circle cx="12" cy="12" r="8.5"></circle><path d="M3.8 12h16.4M12 3.5c2.1 2.3 3.2 5.2 3.2 8.5S14.1 18.2 12 20.5M12 3.5C9.9 5.8 8.8 8.7 8.8 12s1.1 6.2 3.2 8.5"></path></svg>',
        'grid' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"></path></svg>',
        'price' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m4.5 12 7.5-7.5h6.5v6.5L11 18.5Z"></path><circle cx="15.5" cy="7.5" r="1"></circle></svg>',
        'refresh' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M19 7V3.5M19 3.5h-3.5M19 3.5A8.5 8.5 0 1 0 20.2 14"></path></svg>',
        'shield' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12 3.5 19 6v5.5c0 4.2-2.6 7.6-7 9-4.4-1.4-7-4.8-7-9V6Z"></path><path d="m8.8 12 2.1 2.1 4.5-4.5"></path></svg>',
        'spark' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5ZM18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"></path></svg>',
        'star' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 3.8 2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.6-5 2.6 1-5.6-4.1-4 5.6-.8Z"></path></svg>',
    );
    // phpcs:enable WordPress.Arrays.MultipleStatementAlignment.DoubleArrowNotAligned

    return $icons[ $name ] ?? '';
}

/**
 * Return homepage URLs with safe WordPress fallbacks.
 *
 * @return array{home:string,shop:string,cart:string,account:string}
 */
function gt_marketplace_homepage_urls(): array {
    if ( function_exists( 'gt_marketplace_navigation_urls' ) ) {
        return gt_marketplace_navigation_urls();
    }

    return array(
        'home'    => home_url( '/' ),
        'shop'    => home_url( '/' ),
        'cart'    => home_url( '/cart/' ),
        'account' => wp_login_url(),
    );
}

/**
 * Return owner-editable homepage hero content.
 *
 * @return array<string,string>
 */
function gt_marketplace_homepage_hero(): array {
    $urls = gt_marketplace_homepage_urls();

    $hero = apply_filters(
        'gt_marketplace_homepage_hero',
        array(
            'eyebrow'         => __( 'تجربة تجارة إلكترونية إقليمية', 'gt-marketplace-theme' ),
            'title'           => __( 'اكتشف كل ما تحتاجه في سوق واحد', 'gt-marketplace-theme' ),
            'description'     => __( 'تصفح أقسامًا منظمة ومنتجات متجددة ضمن تجربة سريعة وواضحة تدعم العربية والإنجليزية.', 'gt-marketplace-theme' ),
            'primary_label'   => __( 'ابدأ التسوق', 'gt-marketplace-theme' ),
            'primary_url'     => $urls['shop'],
            'secondary_label' => __( 'استكشف الأقسام', 'gt-marketplace-theme' ),
            'secondary_url'   => '#gt-home-categories',
        )
    );

    if ( ! is_array( $hero ) ) {
        return array();
    }

    return array_map( 'strval', $hero );
}

/**
 * Return a bounded list of top-level WooCommerce categories.
 *
 * @return array{state:string,items:array<int,array{id:int,name:string,url:string,count:int,image:string,initial:string}>}
 */
function gt_marketplace_homepage_categories(): array {
    if ( ! taxonomy_exists( 'product_cat' ) ) {
        return array(
            'state' => 'unavailable',
            'items' => array(),
        );
    }

    $terms = get_terms(
        array(
            'taxonomy'   => 'product_cat',
            'hide_empty' => true,
            'number'     => 10,
            'parent'     => 0,
            'orderby'    => 'menu_order',
            'order'      => 'ASC',
        )
    );

    if ( is_wp_error( $terms ) ) {
        return array(
            'state' => 'error',
            'items' => array(),
        );
    }

    if ( ! is_array( $terms ) || array() === $terms ) {
        return array(
            'state' => 'empty',
            'items' => array(),
        );
    }

    $items = array();

    foreach ( $terms as $term ) {
        if ( ! $term instanceof WP_Term ) {
            continue;
        }

        $term_url = get_term_link( $term );
        if ( is_wp_error( $term_url ) ) {
            continue;
        }

        $thumbnail_id = (int) get_term_meta( $term->term_id, 'thumbnail_id', true );
        $image        = '';

        if ( $thumbnail_id > 0 ) {
            $image = wp_get_attachment_image(
                $thumbnail_id,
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
            'id'      => (int) $term->term_id,
            'name'    => (string) $term->name,
            'url'     => (string) $term_url,
            'count'   => max( 0, (int) $term->count ),
            'image'   => (string) $image,
            'initial' => (string) $initial,
        );
    }

    return array(
        'state' => array() === $items ? 'empty' : 'ready',
        'items' => $items,
    );
}

/**
 * Query a bounded WooCommerce product collection.
 *
 * @param array<string,mixed> $query Query arguments.
 * @return array{state:string,items:array<int,object>}
 */
function gt_marketplace_homepage_products( array $query ): array {
    if ( ! function_exists( 'wc_get_products' ) ) {
        return array(
            'state' => 'unavailable',
            'items' => array(),
        );
    }

    $defaults = array(
        'status'  => 'publish',
        'limit'   => 8,
        'return'  => 'objects',
        'orderby' => 'date',
        'order'   => 'DESC',
    );

    try {
        $products = wc_get_products( array_merge( $defaults, $query ) );
    } catch ( \Throwable $exception ) {
        /**
         * Fires when a homepage product query cannot be completed.
         *
         * @param \Throwable          $exception Query exception.
         * @param array<string,mixed> $query Query arguments.
         */
        do_action( 'gt_marketplace_homepage_product_query_error', $exception, $query );

        return array(
            'state' => 'error',
            'items' => array(),
        );
    }

    if ( ! is_array( $products ) ) {
        return array(
            'state' => 'error',
            'items' => array(),
        );
    }

    $visible_products = array_values(
        array_filter(
            $products,
            static function ( $product ): bool {
                return is_object( $product )
                    && method_exists( $product, 'is_visible' )
                    && $product->is_visible();
            }
        )
    );

    return array(
        'state' => array() === $visible_products ? 'empty' : 'ready',
        'items' => $visible_products,
    );
}

/**
 * Return homepage merchandising section definitions.
 *
 * @return array<int,array<string,mixed>>
 */
function gt_marketplace_homepage_product_sections(): array {
    $urls = gt_marketplace_homepage_urls();

    return array(
        array(
            'id'          => 'deals',
            'eyebrow'     => __( 'عروض متجددة', 'gt-marketplace-theme' ),
            'title'       => __( 'عروض اليوم', 'gt-marketplace-theme' ),
            'description' => __( 'منتجات مخفضة منشورة مباشرة من كتالوج WooCommerce.', 'gt-marketplace-theme' ),
            'view_label'  => __( 'عرض كل العروض', 'gt-marketplace-theme' ),
            'view_url'    => $urls['shop'],
            'query'       => array(
                'on_sale' => true,
                'orderby' => 'date',
            ),
            'countdown'   => true,
        ),
        array(
            'id'          => 'best-sellers',
            'eyebrow'     => __( 'اختيارات المتسوقين', 'gt-marketplace-theme' ),
            'title'       => __( 'الأكثر مبيعًا', 'gt-marketplace-theme' ),
            'description' => __( 'ترتيب ديناميكي يعتمد على بيانات المبيعات داخل WooCommerce.', 'gt-marketplace-theme' ),
            'view_label'  => __( 'تصفح المنتجات', 'gt-marketplace-theme' ),
            'view_url'    => $urls['shop'],
            'query'       => array(
                'orderby' => 'popularity',
            ),
            'countdown'   => false,
        ),
        array(
            'id'          => 'new-arrivals',
            'eyebrow'     => __( 'أضيف حديثًا', 'gt-marketplace-theme' ),
            'title'       => __( 'وصل حديثًا', 'gt-marketplace-theme' ),
            'description' => __( 'أحدث المنتجات المنشورة في الكتالوج، مرتبة حسب تاريخ الإضافة.', 'gt-marketplace-theme' ),
            'view_label'  => __( 'مشاهدة الجديد', 'gt-marketplace-theme' ),
            'view_url'    => add_query_arg( 'orderby', 'date', $urls['shop'] ),
            'query'       => array(
                'orderby' => 'date',
            ),
            'countdown'   => false,
        ),
    );
}

/**
 * Calculate a safe percentage discount for a WooCommerce product.
 *
 * @param object $product WooCommerce product object.
 */
function gt_marketplace_homepage_discount_percentage( object $product ): int {
    if ( ! method_exists( $product, 'is_on_sale' ) || ! $product->is_on_sale() ) {
        return 0;
    }

    $regular_price = 0.0;
    $sale_price    = 0.0;

    if ( method_exists( $product, 'is_type' ) && $product->is_type( 'variable' ) ) {
        if (
            method_exists( $product, 'get_variation_regular_price' )
            && method_exists( $product, 'get_variation_sale_price' )
        ) {
            $regular_price = (float) $product->get_variation_regular_price( 'min', true );
            $sale_price    = (float) $product->get_variation_sale_price( 'min', true );
        }
    } elseif (
        method_exists( $product, 'get_regular_price' )
        && method_exists( $product, 'get_sale_price' )
    ) {
        $regular_price = (float) $product->get_regular_price();
        $sale_price    = (float) $product->get_sale_price();
    }

    if ( $regular_price <= 0 || $sale_price <= 0 || $sale_price >= $regular_price ) {
        return 0;
    }

    return min( 99, max( 1, (int) round( ( 1 - ( $sale_price / $regular_price ) ) * 100 ) ) );
}

/**
 * Return product category metadata for a card.
 *
 * @param object $product WooCommerce product object.
 */
function gt_marketplace_homepage_product_meta( object $product ): string {
    if ( ! method_exists( $product, 'get_category_ids' ) ) {
        return '';
    }

    $category_ids = $product->get_category_ids();
    if ( ! is_array( $category_ids ) || array() === $category_ids ) {
        return '';
    }

    $term = get_term( (int) $category_ids[0], 'product_cat' );
    if ( ! $term instanceof WP_Term ) {
        return '';
    }

    return (string) $term->name;
}

/**
 * Render a shared homepage state panel.
 *
 * @param string $state State type.
 * @param string $title State title.
 * @param string $message State message.
 * @param string $action_url Optional action URL.
 * @param string $action_label Optional action label.
 */
function gt_marketplace_homepage_render_state(
    string $state,
    string $title,
    string $message,
    string $action_url = '',
    string $action_label = ''
): string {
    ob_start();
    ?>
    <div class="gt-home-state gt-home-state--<?php echo esc_attr( $state ); ?>" role="status">
        <span class="gt-home-state__icon"><?php echo gt_marketplace_homepage_icon( 'catalog' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
        <div>
            <strong><?php echo esc_html( $title ); ?></strong>
            <p><?php echo esc_html( $message ); ?></p>
        </div>
        <?php if ( '' !== $action_url && '' !== $action_label ) : ?>
            <a class="gt-home-state__action" href="<?php echo esc_url( $action_url ); ?>"><?php echo esc_html( $action_label ); ?></a>
        <?php endif; ?>
    </div>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render one category card.
 *
 * @param array{id:int,name:string,url:string,count:int,image:string,initial:string} $category Category data.
 */
function gt_marketplace_homepage_render_category( array $category ): string {
    ob_start();
    ?>
    <a class="gt-category-card" href="<?php echo esc_url( $category['url'] ); ?>">
        <span class="gt-category-card__media<?php echo '' !== $category['image'] ? ' is-loading' : ''; ?>" data-gt-media-loading>
            <?php if ( '' !== $category['image'] ) : ?>
                <?php echo wp_kses_post( $category['image'] ); ?>
            <?php else : ?>
                <span class="gt-category-card__fallback" aria-hidden="true"><?php echo esc_html( $category['initial'] ); ?></span>
            <?php endif; ?>
        </span>
        <span class="gt-category-card__name"><?php echo esc_html( $category['name'] ); ?></span>
        <span class="gt-category-card__count">
            <?php
            /* translators: %d: Number of products in a category. */
            echo esc_html( sprintf( __( '%d منتج', 'gt-marketplace-theme' ), $category['count'] ) );
            ?>
        </span>
    </a>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render a WooCommerce product card.
 *
 * @param object $product WooCommerce product object.
 */
function gt_marketplace_homepage_render_product_card( object $product ): string {
    if (
        ! method_exists( $product, 'get_id' )
        || ! method_exists( $product, 'get_name' )
        || ! method_exists( $product, 'get_permalink' )
    ) {
        return '';
    }

    $product_id     = (int) $product->get_id();
    $product_name   = (string) $product->get_name();
    $product_url    = (string) $product->get_permalink();
    $product_meta   = gt_marketplace_homepage_product_meta( $product );
    $discount       = gt_marketplace_homepage_discount_percentage( $product );
    $price_html     = method_exists( $product, 'get_price_html' ) ? (string) $product->get_price_html() : '';
    $rating_count   = method_exists( $product, 'get_rating_count' ) ? (int) $product->get_rating_count() : 0;
    $average_rating = method_exists( $product, 'get_average_rating' ) ? (float) $product->get_average_rating() : 0.0;
    $rating_label   = '';
    $image_html     = '';

    if ( $rating_count > 0 ) {
        /* translators: 1: Average product rating, 2: Number of product reviews. */
        $rating_label = sprintf(
            __( 'التقييم %1$s من 5 بناءً على %2$d مراجعة', 'gt-marketplace-theme' ),
            number_format_i18n( $average_rating, 1 ),
            $rating_count
        );
    }

    if ( method_exists( $product, 'get_image' ) ) {
        $image_html = (string) $product->get_image(
            'woocommerce_thumbnail',
            array(
                'loading'  => 'lazy',
                'decoding' => 'async',
                'alt'      => $product_name,
            )
        );
    }

    $is_purchasable = method_exists( $product, 'is_purchasable' ) && $product->is_purchasable();
    $is_in_stock    = method_exists( $product, 'is_in_stock' ) && $product->is_in_stock();
    $supports_ajax  = method_exists( $product, 'supports' ) && $product->supports( 'ajax_add_to_cart' );
    $button_url     = $product_url;
    $button_label   = __( 'عرض التفاصيل', 'gt-marketplace-theme' );
    $button_classes = 'gt-product-card__button';

    if ( $is_purchasable && $is_in_stock && method_exists( $product, 'add_to_cart_url' ) ) {
        $button_url   = (string) $product->add_to_cart_url();
        $button_label = method_exists( $product, 'add_to_cart_text' )
            ? (string) $product->add_to_cart_text()
            : __( 'أضف إلى السلة', 'gt-marketplace-theme' );

        if ( $supports_ajax ) {
            $button_classes .= ' add_to_cart_button ajax_add_to_cart';
        }
    }

    $product_type = method_exists( $product, 'get_type' ) ? sanitize_html_class( (string) $product->get_type() ) : 'simple';
    $button_classes .= ' product_type_' . $product_type;

    ob_start();
    ?>
    <article class="gt-product-card" data-product-id="<?php echo esc_attr( (string) $product_id ); ?>">
        <a class="gt-product-card__media is-loading" href="<?php echo esc_url( $product_url ); ?>" data-gt-media-loading tabindex="-1" aria-hidden="true">
            <?php if ( '' !== $image_html ) : ?>
                <?php echo wp_kses_post( $image_html ); ?>
            <?php else : ?>
                <span class="gt-product-card__image-fallback"><?php echo gt_marketplace_homepage_icon( 'bag' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
            <?php endif; ?>
            <?php if ( $discount > 0 ) : ?>
                <span class="gt-product-card__discount" dir="ltr">-<?php echo esc_html( (string) $discount ); ?>%</span>
            <?php endif; ?>
        </a>

        <div class="gt-product-card__content">
            <?php if ( '' !== $product_meta ) : ?>
                <span class="gt-product-card__meta"><?php echo esc_html( $product_meta ); ?></span>
            <?php endif; ?>

            <h3 class="gt-product-card__title">
                <a href="<?php echo esc_url( $product_url ); ?>"><?php echo esc_html( $product_name ); ?></a>
            </h3>

            <div class="gt-product-card__rating-row">
                <?php if ( $rating_count > 0 ) : ?>
                    <span class="gt-product-card__rating" aria-label="<?php echo esc_attr( $rating_label ); ?>">
                        <?php echo gt_marketplace_homepage_icon( 'star' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                        <span dir="ltr"><?php echo esc_html( number_format_i18n( $average_rating, 1 ) ); ?></span>
                    </span>
                <?php else : ?>
                    <span class="gt-product-card__rating-empty"><?php esc_html_e( 'منتج جديد', 'gt-marketplace-theme' ); ?></span>
                <?php endif; ?>

                <?php if ( ! $is_in_stock ) : ?>
                    <span class="gt-product-card__stock"><?php esc_html_e( 'غير متوفر حاليًا', 'gt-marketplace-theme' ); ?></span>
                <?php endif; ?>
            </div>

            <div class="gt-product-card__price"><?php echo wp_kses_post( $price_html ); ?></div>

            <a
                class="<?php echo esc_attr( $button_classes ); ?>"
                href="<?php echo esc_url( $button_url ); ?>"
                data-quantity="1"
                data-product_id="<?php echo esc_attr( (string) $product_id ); ?>"
                data-product_sku="<?php echo esc_attr( method_exists( $product, 'get_sku' ) ? (string) $product->get_sku() : '' ); ?>"
                rel="nofollow"
            >
                <span><?php echo esc_html( $button_label ); ?></span>
                <?php echo gt_marketplace_homepage_icon( $is_purchasable && $is_in_stock ? 'bag' : 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </a>
        </div>
    </article>
    <?php

    return (string) ob_get_clean();
}

/**
 * Return the next daily merchandising refresh timestamp.
 */
function gt_marketplace_homepage_deal_end(): int {
    $timezone = wp_timezone();
    $now      = new \DateTimeImmutable( 'now', $timezone );
    $end      = $now->modify( 'tomorrow' )->setTime( 0, 0, 0 );

    /**
     * Filter the homepage daily-deal refresh timestamp.
     *
     * @param int $timestamp Unix timestamp.
     */
    return (int) apply_filters( 'gt_marketplace_homepage_deal_end', $end->getTimestamp() );
}

/**
 * Render one merchandising product section.
 *
 * @param array<string,mixed> $section Section definition.
 */
function gt_marketplace_homepage_render_product_section( array $section ): string {
    $section_id = isset( $section['id'] ) ? sanitize_html_class( (string) $section['id'] ) : 'products';
    $products   = gt_marketplace_homepage_products(
        isset( $section['query'] ) && is_array( $section['query'] ) ? $section['query'] : array()
    );
    $urls       = gt_marketplace_homepage_urls();

    ob_start();
    ?>
    <section class="gt-home-section gt-product-section" id="gt-home-<?php echo esc_attr( $section_id ); ?>" aria-labelledby="gt-home-<?php echo esc_attr( $section_id ); ?>-title">
        <div class="gt-container">
            <div class="gt-section-heading">
                <div class="gt-section-heading__copy">
                    <span class="gt-section-heading__eyebrow"><?php echo esc_html( (string) ( $section['eyebrow'] ?? '' ) ); ?></span>
                    <h2 id="gt-home-<?php echo esc_attr( $section_id ); ?>-title"><?php echo esc_html( (string) ( $section['title'] ?? '' ) ); ?></h2>
                    <p><?php echo esc_html( (string) ( $section['description'] ?? '' ) ); ?></p>
                </div>

                <div class="gt-section-heading__actions">
                    <?php if ( ! empty( $section['countdown'] ) ) : ?>
                        <div
                            class="gt-deal-countdown"
                            data-gt-countdown
                            data-end="<?php echo esc_attr( wp_date( DATE_ATOM, gt_marketplace_homepage_deal_end() ) ); ?>"
                            data-expired-label="<?php esc_attr_e( 'يتجدد الآن', 'gt-marketplace-theme' ); ?>"
                            aria-live="polite"
                        >
                            <span class="gt-deal-countdown__label"><?php esc_html_e( 'يتجدد العرض اليومي خلال', 'gt-marketplace-theme' ); ?></span>
                            <span class="gt-deal-countdown__time" dir="ltr" data-gt-countdown-value>--:--:--</span>
                        </div>
                    <?php endif; ?>

                    <a class="gt-section-link" href="<?php echo esc_url( (string) ( $section['view_url'] ?? $urls['shop'] ) ); ?>">
                        <span><?php echo esc_html( (string) ( $section['view_label'] ?? __( 'عرض الكل', 'gt-marketplace-theme' ) ) ); ?></span>
                        <?php echo gt_marketplace_homepage_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    </a>
                </div>
            </div>

            <?php if ( 'ready' === $products['state'] ) : ?>
                <div class="gt-product-rail-shell" data-gt-product-rail-shell>
                    <button class="gt-rail-control gt-rail-control--previous" type="button" data-gt-rail-action="previous" aria-label="<?php esc_attr_e( 'المنتجات السابقة', 'gt-marketplace-theme' ); ?>">
                        <?php echo gt_marketplace_homepage_icon( 'chevron' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    </button>

                    <div class="gt-product-rail" data-gt-product-rail tabindex="0" aria-label="<?php echo esc_attr( (string) ( $section['title'] ?? '' ) ); ?>">
                        <?php foreach ( $products['items'] as $product ) : ?>
                            <?php echo gt_marketplace_homepage_render_product_card( $product ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                        <?php endforeach; ?>
                    </div>

                    <button class="gt-rail-control gt-rail-control--next" type="button" data-gt-rail-action="next" aria-label="<?php esc_attr_e( 'المزيد من المنتجات', 'gt-marketplace-theme' ); ?>">
                        <?php echo gt_marketplace_homepage_icon( 'chevron' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    </button>
                </div>
            <?php elseif ( 'empty' === $products['state'] ) : ?>
                <?php
                echo gt_marketplace_homepage_render_state(
                    'empty',
                    __( 'لا توجد منتجات في هذا القسم بعد', 'gt-marketplace-theme' ),
                    __( 'سيظهر هذا القسم تلقائيًا عند نشر منتجات مطابقة داخل WooCommerce.', 'gt-marketplace-theme' ),
                    $urls['shop'],
                    __( 'فتح المتجر', 'gt-marketplace-theme' )
                ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
                ?>
            <?php elseif ( 'unavailable' === $products['state'] ) : ?>
                <?php
                echo gt_marketplace_homepage_render_state(
                    'unavailable',
                    __( 'الكتالوج غير متصل حاليًا', 'gt-marketplace-theme' ),
                    __( 'يتطلب عرض المنتجات تفعيل WooCommerce وإكمال إعداد الكتالوج.', 'gt-marketplace-theme' )
                ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
                ?>
            <?php else : ?>
                <?php
                echo gt_marketplace_homepage_render_state(
                    'error',
                    __( 'تعذر تحميل المنتجات', 'gt-marketplace-theme' ),
                    __( 'حدث خطأ غير متوقع أثناء قراءة الكتالوج. لم يتم عرض بيانات غير مكتملة.', 'gt-marketplace-theme' ),
                    $urls['shop'],
                    __( 'فتح المتجر', 'gt-marketplace-theme' )
                ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
                ?>
            <?php endif; ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render the homepage category discovery section.
 */
function gt_marketplace_homepage_render_categories(): string {
    $categories = gt_marketplace_homepage_categories();
    $urls       = gt_marketplace_homepage_urls();

    ob_start();
    ?>
    <section class="gt-home-section gt-category-section" id="gt-home-categories" aria-labelledby="gt-home-categories-title">
        <div class="gt-container">
            <div class="gt-section-heading">
                <div class="gt-section-heading__copy">
                    <span class="gt-section-heading__eyebrow"><?php esc_html_e( 'وصول سريع', 'gt-marketplace-theme' ); ?></span>
                    <h2 id="gt-home-categories-title"><?php esc_html_e( 'تسوق حسب القسم', 'gt-marketplace-theme' ); ?></h2>
                    <p><?php esc_html_e( 'تُبنى هذه القائمة تلقائيًا من أقسام المنتجات المنشورة في WooCommerce.', 'gt-marketplace-theme' ); ?></p>
                </div>
                <a class="gt-section-link" href="<?php echo esc_url( $urls['shop'] ); ?>">
                    <span><?php esc_html_e( 'كل الأقسام', 'gt-marketplace-theme' ); ?></span>
                    <?php echo gt_marketplace_homepage_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                </a>
            </div>

            <?php if ( 'ready' === $categories['state'] ) : ?>
                <div class="gt-category-grid">
                    <?php foreach ( $categories['items'] as $category ) : ?>
                        <?php echo gt_marketplace_homepage_render_category( $category ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    <?php endforeach; ?>
                </div>
            <?php elseif ( 'empty' === $categories['state'] ) : ?>
                <?php
                echo gt_marketplace_homepage_render_state(
                    'empty',
                    __( 'لم تُنشر أقسام بعد', 'gt-marketplace-theme' ),
                    __( 'ستظهر بطاقات الأقسام هنا تلقائيًا بمجرد إضافة أقسام ومنتجات منشورة.', 'gt-marketplace-theme' ),
                    $urls['shop'],
                    __( 'فتح المتجر', 'gt-marketplace-theme' )
                ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
                ?>
            <?php elseif ( 'unavailable' === $categories['state'] ) : ?>
                <?php
                echo gt_marketplace_homepage_render_state(
                    'unavailable',
                    __( 'الأقسام غير متاحة حاليًا', 'gt-marketplace-theme' ),
                    __( 'سيتم تفعيل اكتشاف الأقسام بعد تشغيل كتالوج WooCommerce.', 'gt-marketplace-theme' )
                ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
                ?>
            <?php else : ?>
                <?php
                echo gt_marketplace_homepage_render_state(
                    'error',
                    __( 'تعذر تحميل الأقسام', 'gt-marketplace-theme' ),
                    __( 'لم يتم عرض بيانات أقسام غير مكتملة. أعد المحاولة بعد التحقق من الكتالوج.', 'gt-marketplace-theme' )
                ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
                ?>
            <?php endif; ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render the homepage value strip without making unavailable operational claims.
 */
function gt_marketplace_homepage_render_value_strip(): string {
    $items = array(
        array(
            'icon'  => 'shield',
            'title' => __( 'تصميم يضع الأمان أولًا', 'gt-marketplace-theme' ),
            'copy'  => __( 'واجهات واضحة ومسارات قابلة للتدقيق والتوسع.', 'gt-marketplace-theme' ),
        ),
        array(
            'icon'  => 'price',
            'title' => __( 'أسعار وحالات واضحة', 'gt-marketplace-theme' ),
            'copy'  => __( 'المعلومات المعروضة تأتي من مصدر التجارة الأساسي.', 'gt-marketplace-theme' ),
        ),
        array(
            'icon'  => 'globe',
            'title' => __( 'العربية والإنجليزية', 'gt-marketplace-theme' ),
            'copy'  => __( 'تجربة متجاوبة تدعم RTL وLTR من البداية.', 'gt-marketplace-theme' ),
        ),
        array(
            'icon'  => 'refresh',
            'title' => __( 'كتالوج متجدد', 'gt-marketplace-theme' ),
            'copy'  => __( 'الأقسام والمنتجات تتحدث من WooCommerce تلقائيًا.', 'gt-marketplace-theme' ),
        ),
    );

    ob_start();
    ?>
    <section class="gt-home-value-strip" aria-label="<?php esc_attr_e( 'مزايا تجربة GT Marketplace', 'gt-marketplace-theme' ); ?>">
        <div class="gt-container gt-home-value-strip__grid">
            <?php foreach ( $items as $item ) : ?>
                <div class="gt-value-item">
                    <span class="gt-value-item__icon"><?php echo gt_marketplace_homepage_icon( $item['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                    <div>
                        <strong><?php echo esc_html( $item['title'] ); ?></strong>
                        <p><?php echo esc_html( $item['copy'] ); ?></p>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </section>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render the complete homepage merchandising foundation.
 */
function gt_marketplace_render_homepage(): string {
    $hero = gt_marketplace_homepage_hero();

    ob_start();
    ?>
    <div class="gt-homepage" data-gt-homepage>
        <section class="gt-home-hero" aria-labelledby="gt-home-hero-title">
            <div class="gt-container gt-home-hero__layout">
                <div class="gt-home-hero__content">
                    <span class="gt-home-hero__eyebrow"><?php echo esc_html( (string) ( $hero['eyebrow'] ?? '' ) ); ?></span>
                    <h1 id="gt-home-hero-title"><?php echo esc_html( (string) ( $hero['title'] ?? '' ) ); ?></h1>
                    <p><?php echo esc_html( (string) ( $hero['description'] ?? '' ) ); ?></p>

                    <div class="gt-home-hero__actions">
                        <a class="gt-home-button gt-home-button--primary" href="<?php echo esc_url( (string) ( $hero['primary_url'] ?? '#' ) ); ?>">
                            <span><?php echo esc_html( (string) ( $hero['primary_label'] ?? '' ) ); ?></span>
                            <?php echo gt_marketplace_homepage_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                        </a>
                        <a class="gt-home-button gt-home-button--secondary" href="<?php echo esc_url( (string) ( $hero['secondary_url'] ?? '#gt-home-categories' ) ); ?>">
                            <span><?php echo esc_html( (string) ( $hero['secondary_label'] ?? '' ) ); ?></span>
                            <?php echo gt_marketplace_homepage_icon( 'grid' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                        </a>
                    </div>

                    <dl class="gt-home-hero__facts">
                        <div>
                            <dt><?php esc_html_e( 'اللغات', 'gt-marketplace-theme' ); ?></dt>
                            <dd><?php esc_html_e( 'العربية · English', 'gt-marketplace-theme' ); ?></dd>
                        </div>
                        <div>
                            <dt><?php esc_html_e( 'البيانات التجارية', 'gt-marketplace-theme' ); ?></dt>
                            <dd>WooCommerce</dd>
                        </div>
                        <div>
                            <dt><?php esc_html_e( 'الحالة', 'gt-marketplace-theme' ); ?></dt>
                            <dd><?php esc_html_e( 'تطوير نشط', 'gt-marketplace-theme' ); ?></dd>
                        </div>
                    </dl>
                </div>

                <div class="gt-home-hero__visual" aria-hidden="true">
                    <span class="gt-home-orbit gt-home-orbit--one"></span>
                    <span class="gt-home-orbit gt-home-orbit--two"></span>
                    <div class="gt-home-visual-card gt-home-visual-card--primary">
                        <span class="gt-home-visual-card__icon"><?php echo gt_marketplace_homepage_icon( 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                        <span><?php esc_html_e( 'اكتشاف منظم', 'gt-marketplace-theme' ); ?></span>
                        <strong><?php esc_html_e( 'أقسام ومنتجات متجددة', 'gt-marketplace-theme' ); ?></strong>
                    </div>
                    <div class="gt-home-visual-card gt-home-visual-card--secondary">
                        <span class="gt-home-visual-card__icon"><?php echo gt_marketplace_homepage_icon( 'globe' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                        <span><?php esc_html_e( 'تجربة ثنائية اللغة', 'gt-marketplace-theme' ); ?></span>
                        <strong>RTL + LTR</strong>
                    </div>
                    <div class="gt-home-visual-product">
                        <span class="gt-home-visual-product__media"><?php echo gt_marketplace_homepage_icon( 'bag' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                        <span class="gt-home-visual-product__line"></span>
                        <span class="gt-home-visual-product__line gt-home-visual-product__line--short"></span>
                        <span class="gt-home-visual-product__price"></span>
                    </div>
                </div>
            </div>
        </section>

        <?php echo gt_marketplace_homepage_render_value_strip(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php echo gt_marketplace_homepage_render_categories(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>

        <?php foreach ( gt_marketplace_homepage_product_sections() as $section ) : ?>
            <?php echo gt_marketplace_homepage_render_product_section( $section ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
        <?php endforeach; ?>

        <section class="gt-home-cta" aria-labelledby="gt-home-cta-title">
            <div class="gt-container gt-home-cta__inner">
                <div>
                    <span class="gt-home-cta__eyebrow"><?php esc_html_e( 'GARHY TECH', 'gt-marketplace-theme' ); ?></span>
                    <h2 id="gt-home-cta-title"><?php esc_html_e( 'نبني أساسًا قابلًا للتوسع قبل إضافة التعقيد', 'gt-marketplace-theme' ); ?></h2>
                    <p><?php esc_html_e( 'تعتمد الصفحة الرئيسية على بيانات WooCommerce الحقيقية، وتبقى جاهزة لطبقات التخصيص والبائعين والأسواق في المراحل اللاحقة.', 'gt-marketplace-theme' ); ?></p>
                </div>
                <a class="gt-home-button gt-home-button--light" href="<?php echo esc_url( gt_marketplace_homepage_urls()['shop'] ); ?>">
                    <span><?php esc_html_e( 'استكشف المتجر', 'gt-marketplace-theme' ); ?></span>
                    <?php echo gt_marketplace_homepage_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                </a>
            </div>
        </section>
    </div>
    <?php

    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_homepage', 'gt_marketplace_render_homepage' );
