<?php
/**
 * GT Marketplace reference commerce UI and WooCommerce presentation adapters.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return normalized brand discovery data from a supported WooCommerce taxonomy.
 *
 * @return array<int,array{name:string,url:string,count:int,image:string,initial:string}>
 */
function gt_marketplace_reference_brands( int $limit = 10 ): array {
    if ( ! function_exists( 'gt_marketplace_homepage_brands' ) ) {
        return array();
    }

    $collection = gt_marketplace_homepage_brands();
    if ( 'ready' !== ( $collection['state'] ?? '' ) || ! is_array( $collection['items'] ?? null ) ) {
        return array();
    }

    return array_slice( $collection['items'], 0, max( 1, min( 12, $limit ) ) );
}

/**
 * Return truthful featured destinations used by the mega menu.
 *
 * @return array<int,array{label:string,url:string,tone:string}>
 */
function gt_marketplace_reference_featured_destinations(): array {
    $shop = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
    if ( ! is_string( $shop ) || '' === $shop ) {
        $shop = home_url( '/' );
    }

    $items = array(
        array(
			'label' => __( 'وصل حديثًا', 'gt-marketplace-theme' ),
			'url' => add_query_arg( 'orderby', 'date', $shop ),
			'tone' => 'new',
		),
        array(
			'label' => __( 'الأكثر مبيعًا', 'gt-marketplace-theme' ),
			'url' => add_query_arg( 'orderby', 'popularity', $shop ),
			'tone' => 'popular',
		),
        array(
			'label' => __( 'العروض', 'gt-marketplace-theme' ),
			'url' => add_query_arg( 'gt_sale', '1', $shop ),
			'tone' => 'deal',
		),
        array(
			'label' => __( 'منتجات مميزة', 'gt-marketplace-theme' ),
			'url' => add_query_arg( 'gt_featured', '1', $shop ),
			'tone' => 'featured',
		),
    );

    /**
     * Add verified commercial destinations, such as fast-delivery collections.
     *
     * @param array<int,array{label:string,url:string,tone:string}> $items Existing destinations.
     */
    $filtered = apply_filters( 'gt_marketplace_reference_featured_destinations', $items );
    return is_array( $filtered ) ? array_values( $filtered ) : $items;
}

/**
 * Return safe client configuration for search, mega menu and product interactions.
 *
 * @return array<string,mixed>
 */
function gt_marketplace_reference_client_config(): array {
    $categories = function_exists( 'gt_marketplace_navigation_categories' )
        ? gt_marketplace_navigation_categories()
        : array();
    $brands = gt_marketplace_reference_brands( 10 );

    return array(
        'storeApiProducts' => esc_url_raw( rest_url( 'wc/store/v1/products' ) ),
        'locale' => determine_locale(),
        'currency' => function_exists( 'get_woocommerce_currency' ) ? get_woocommerce_currency() : '',
        'categories' => array_map(
            static fn ( array $item ): array => array(
                'name' => (string) $item['name'],
                'url' => (string) $item['url'],
            ),
            is_array( $categories ) ? $categories : array()
        ),
        'brands' => array_map(
            static fn ( array $item ): array => array(
                'name' => (string) $item['name'],
                'url' => (string) $item['url'],
            ),
            $brands
        ),
        'featured' => gt_marketplace_reference_featured_destinations(),
        'labels' => array(
            'products' => __( 'المنتجات', 'gt-marketplace-theme' ),
            'categories' => __( 'الأقسام', 'gt-marketplace-theme' ),
            'brands' => __( 'العلامات التجارية', 'gt-marketplace-theme' ),
            'recent' => __( 'عمليات البحث الأخيرة', 'gt-marketplace-theme' ),
            'noSuggestions' => __( 'اكتب للبحث في المنتجات والأقسام والعلامات التجارية.', 'gt-marketplace-theme' ),
            'wishlistAdd' => __( 'أضف إلى المفضلة', 'gt-marketplace-theme' ),
            'wishlistRemove' => __( 'إزالة من المفضلة', 'gt-marketplace-theme' ),
            'filters' => __( 'الفلاتر', 'gt-marketplace-theme' ),
        ),
    );
}

/**
 * Render the reference dark-brand hero.
 */
function gt_marketplace_reference_render_hero(): string {
    $urls = function_exists( 'gt_marketplace_homepage_urls' ) ? gt_marketplace_homepage_urls() : array( 'shop' => home_url( '/' ) );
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
                <span class="gt-reference-hero__eyebrow">GARHY TECH · GT Marketplace</span>
                <h1 id="gt-reference-hero-title"><?php esc_html_e( 'اكتشف التقنية بطريقة أسرع وأوضح', 'gt-marketplace-theme' ); ?></h1>
                <p><?php esc_html_e( 'تسوق من كتالوج GT Marketplace عبر أقسام منظمة، بحث مركزي، وعروض ومنتجات تتحدث مباشرة من WooCommerce.', 'gt-marketplace-theme' ); ?></p>
                <div class="gt-reference-hero__actions">
                    <a class="gt-reference-button gt-reference-button--deal" href="<?php echo esc_url( (string) ( $urls['shop'] ?? home_url( '/' ) ) ); ?>"><?php esc_html_e( 'تسوق الآن', 'gt-marketplace-theme' ); ?></a>
                    <a class="gt-reference-button gt-reference-button--ghost" href="#gt-home-categories"><?php esc_html_e( 'استكشف الأقسام', 'gt-marketplace-theme' ); ?></a>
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
 * Render a compact featured-brand rail from real taxonomy terms.
 */
function gt_marketplace_reference_render_brand_rail(): string {
    $brands = gt_marketplace_reference_brands( 12 );
    if ( array() === $brands ) {
        return '';
    }

    ob_start();
    ?>
    <section class="gt-reference-module gt-reference-brands" aria-labelledby="gt-reference-brands-title">
        <div class="gt-container">
            <div class="gt-reference-heading">
                <div><span><?php esc_html_e( 'اكتشف حسب العلامة', 'gt-marketplace-theme' ); ?></span><h2 id="gt-reference-brands-title"><?php esc_html_e( 'علامات تجارية مميزة', 'gt-marketplace-theme' ); ?></h2></div>
            </div>
            <div class="gt-reference-brand-rail" data-gt-native-rail>
                <?php foreach ( $brands as $brand ) : ?>
                    <a class="gt-reference-brand-card" href="<?php echo esc_url( $brand['url'] ); ?>">
                        <?php
                        if ( '' !== $brand['image'] ) :
							?>
                            <?php echo wp_kses_post( $brand['image'] ); ?>
                            <?php
else :
	?>
                            <span aria-hidden="true"><?php echo esc_html( $brand['initial'] ); ?></span><?php endif; ?>
                        <strong><?php echo esc_html( $brand['name'] ); ?></strong>
                    </a>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php
    return (string) ob_get_clean();
}

/**
 * Render optional product modules only when an integration provides real product IDs.
 */
function gt_marketplace_reference_render_optional_product_modules(): string {
    $definitions = array(
        'trending' => array(
			'filter' => 'gt_marketplace_trending_product_ids',
			'eyebrow' => __( 'يتحرك الآن', 'gt-marketplace-theme' ),
			'title' => __( 'رائج الآن', 'gt-marketplace-theme' ),
		),
        'recommended' => array(
			'filter' => 'gt_marketplace_recommended_product_ids',
			'eyebrow' => __( 'اختيارات لك', 'gt-marketplace-theme' ),
			'title' => __( 'منتجات مقترحة', 'gt-marketplace-theme' ),
		),
        'fast-delivery' => array(
			'filter' => 'gt_marketplace_fast_delivery_product_ids',
			'eyebrow' => __( 'وصول أسرع', 'gt-marketplace-theme' ),
			'title' => __( 'توصيل سريع', 'gt-marketplace-theme' ),
		),
    );
    $html = '';

    foreach ( $definitions as $id => $definition ) {
        $ids = apply_filters( $definition['filter'], array() );
        if ( ! is_array( $ids ) ) {
            continue;
        }
        $ids = array_values( array_filter( array_map( 'absint', $ids ) ) );
        if ( array() === $ids ) {
            continue;
        }
        $html .= gt_marketplace_homepage_render_product_section(
            array(
                'id' => $id,
                'eyebrow' => $definition['eyebrow'],
                'title' => $definition['title'],
                'description' => '',
                'view_label' => __( 'عرض الكل', 'gt-marketplace-theme' ),
                'view_url' => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ),
                'query' => array(
					'include' => array_slice( $ids, 0, 16 ),
					'orderby' => 'include',
				),
                'countdown' => false,
            )
        );
    }

    return $html;
}

/**
 * Render a client-hydrated recently-viewed rail without inventing history.
 */
function gt_marketplace_reference_render_recently_viewed(): string {
    return '<section class="gt-reference-module gt-reference-recent" data-gt-recently-viewed hidden aria-labelledby="gt-reference-recent-title"><div class="gt-container"><div class="gt-reference-heading"><div><span>'
        . esc_html__( 'تابع من حيث توقفت', 'gt-marketplace-theme' )
        . '</span><h2 id="gt-reference-recent-title">'
        . esc_html__( 'شوهد مؤخرًا', 'gt-marketplace-theme' )
        . '</h2></div></div><div class="gt-reference-product-rail" data-gt-recently-viewed-rail></div></div></section>';
}

/**
 * Render the reference contact/brand strip when its package asset is present.
 */
function gt_marketplace_reference_render_footer_brand(): string {
    $image = function_exists( 'gt_marketplace_reference_image' )
        ? gt_marketplace_reference_image( 'contact', '', 'gt-reference-footer-brand__image' )
        : '';
    if ( '' === $image ) {
        return '';
    }

    ob_start();
    ?>
    <section class="gt-reference-footer-brand" aria-label="GT Marketplace">
        <div class="gt-container gt-reference-footer-brand__inner">
            <div class="gt-reference-footer-brand__media" aria-hidden="true"><?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
            <div class="gt-reference-footer-brand__copy">
                <span>GARHY TECH</span>
                <strong>GT Marketplace</strong>
                <p><?php esc_html_e( 'الدعم والأعمال والأمن عبر قنوات GT الرسمية.', 'gt-marketplace-theme' ); ?></p>
            </div>
        </div>
    </section>
    <?php
    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_reference_footer_brand', 'gt_marketplace_reference_render_footer_brand' );

/**
 * Detect catalog/listing contexts that should receive the unified PLP controls.
 */
function gt_marketplace_reference_is_catalog_context(): bool {
    if ( ! class_exists( 'WooCommerce' ) ) {
        return false;
    }

    return is_shop()
        || is_product_taxonomy()
        || ( is_search() && 'product' === get_query_var( 'post_type' ) );
}

/**
 * Return the supported brand taxonomy name, if one exists.
 */
function gt_marketplace_reference_brand_taxonomy(): string {
    foreach ( array( 'product_brand', 'pa_brand', 'pwb-brand', 'yith_product_brand' ) as $taxonomy ) {
        if ( taxonomy_exists( $taxonomy ) ) {
            return $taxonomy;
        }
    }
    return '';
}

/**
 * Apply only explicit, backend-backed listing filters.
 *
 * @param WC_Query $query WooCommerce product query.
 */
function gt_marketplace_reference_apply_catalog_filters( $query ): void {
    if ( is_admin() || ! gt_marketplace_reference_is_catalog_context() ) {
        return;
    }

    $brand = isset( $_GET['gt_brand'] ) ? sanitize_title( wp_unslash( $_GET['gt_brand'] ) ) : '';
    if ( '' !== $brand ) {
        $taxonomy = gt_marketplace_reference_brand_taxonomy();
        if ( '' !== $taxonomy ) {
            $tax_query   = (array) $query->get( 'tax_query' );
            $tax_query[] = array(
				'taxonomy' => $taxonomy,
				'field' => 'slug',
				'terms' => array( $brand ),
			);
            $query->set( 'tax_query', $tax_query );
        }
    }

    if ( isset( $_GET['gt_sale'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_sale'] ) ) && function_exists( 'wc_get_product_ids_on_sale' ) ) {
        $sale_ids = array_map( 'absint', wc_get_product_ids_on_sale() );
        $query->set( 'post__in', array() === $sale_ids ? array( 0 ) : $sale_ids );
    }

    if ( isset( $_GET['gt_featured'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_featured'] ) ) ) {
        $tax_query   = (array) $query->get( 'tax_query' );
        $tax_query[] = array(
			'taxonomy' => 'product_visibility',
			'field' => 'name',
			'terms' => array( 'featured' ),
		);
        $query->set( 'tax_query', $tax_query );
    }
}
add_action( 'woocommerce_product_query', 'gt_marketplace_reference_apply_catalog_filters', 20 );

/**
 * Build a filter-clean URL for the current archive.
 */
function gt_marketplace_reference_clear_filter_url(): string {
    $keys = array( 'gt_brand', 'gt_sale', 'gt_featured', 'min_price', 'max_price', 'rating_filter', 'paged' );
    return remove_query_arg( $keys );
}

/**
 * Render quick filters + desktop sidebar/mobile sheet for PLP/search.
 */
function gt_marketplace_reference_render_catalog_filters(): void {
    if ( ! gt_marketplace_reference_is_catalog_context() ) {
        return;
    }

    $brands = gt_marketplace_reference_brands( 8 );
    $selected_brand = isset( $_GET['gt_brand'] ) ? sanitize_title( wp_unslash( $_GET['gt_brand'] ) ) : '';
    $min_price = isset( $_GET['min_price'] ) ? wc_format_localized_price( wp_unslash( $_GET['min_price'] ) ) : '';
    $max_price = isset( $_GET['max_price'] ) ? wc_format_localized_price( wp_unslash( $_GET['max_price'] ) ) : '';
    $rating = isset( $_GET['rating_filter'] ) ? absint( $_GET['rating_filter'] ) : 0;
    $sale = isset( $_GET['gt_sale'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_sale'] ) );
    $featured = isset( $_GET['gt_featured'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_featured'] ) );
    ?>
    <div class="gt-plp-controls" data-gt-plp-controls>
        <div class="gt-plp-quick" aria-label="<?php esc_attr_e( 'فلاتر سريعة', 'gt-marketplace-theme' ); ?>">
            <button class="gt-plp-filter-trigger" type="button" data-gt-filter-open aria-controls="gt-plp-filter-panel" aria-expanded="false"><?php esc_html_e( 'الفلاتر', 'gt-marketplace-theme' ); ?></button>
            <a class="gt-filter-chip<?php echo $sale ? ' is-active' : ''; ?>" href="<?php echo esc_url( $sale ? remove_query_arg( 'gt_sale' ) : add_query_arg( 'gt_sale', '1' ) ); ?>"><?php esc_html_e( 'العروض', 'gt-marketplace-theme' ); ?></a>
            <a class="gt-filter-chip<?php echo $featured ? ' is-active' : ''; ?>" href="<?php echo esc_url( $featured ? remove_query_arg( 'gt_featured' ) : add_query_arg( 'gt_featured', '1' ) ); ?>"><?php esc_html_e( 'مميز', 'gt-marketplace-theme' ); ?></a>
            <?php
            if ( 0 < $rating ) :
				?>
                <?php

                /* translators: %d: minimum star rating shown by the active catalog filter. */

                $rating_label = sprintf( __( '%d★ فأكثر', 'gt-marketplace-theme' ), $rating );

                ?>

                <span class="gt-filter-chip is-active"><?php echo esc_html( $rating_label ); ?></span><?php endif; ?>
            <?php
            if ( '' !== $selected_brand ) :
				?>
                <span class="gt-filter-chip is-active"><?php echo esc_html( $selected_brand ); ?></span><?php endif; ?>
            <?php if ( $sale || $featured || 0 < $rating || '' !== $selected_brand || '' !== $min_price || '' !== $max_price ) : ?>
                <a class="gt-filter-clear" href="<?php echo esc_url( gt_marketplace_reference_clear_filter_url() ); ?>"><?php esc_html_e( 'مسح الكل', 'gt-marketplace-theme' ); ?></a>
            <?php endif; ?>
        </div>

        <aside id="gt-plp-filter-panel" class="gt-plp-filter-panel" data-gt-filter-panel aria-label="<?php esc_attr_e( 'فلاتر المنتجات', 'gt-marketplace-theme' ); ?>">
            <div class="gt-plp-filter-panel__header"><strong><?php esc_html_e( 'تصفية النتائج', 'gt-marketplace-theme' ); ?></strong><button type="button" data-gt-filter-close aria-label="<?php esc_attr_e( 'إغلاق الفلاتر', 'gt-marketplace-theme' ); ?>">×</button></div>
            <form method="get" class="gt-plp-filter-form">
                <?php
                if ( is_search() ) :
					?>
                    <input type="hidden" name="s" value="<?php echo esc_attr( get_search_query() ); ?>"><input type="hidden" name="post_type" value="product"><?php endif; ?>
                <?php
                if ( isset( $_GET['orderby'] ) ) :
					?>
                    <input type="hidden" name="orderby" value="<?php echo esc_attr( sanitize_text_field( wp_unslash( $_GET['orderby'] ) ) ); ?>"><?php endif; ?>

                <?php if ( array() !== $brands ) : ?>
                    <fieldset><legend><?php esc_html_e( 'العلامة التجارية', 'gt-marketplace-theme' ); ?></legend>
                    <label><input type="radio" name="gt_brand" value="" <?php checked( '', $selected_brand ); ?>><?php esc_html_e( 'الكل', 'gt-marketplace-theme' ); ?></label>
                    <?php
                    foreach ( $brands as $brand ) :
						$slug = sanitize_title( $brand['name'] );
						?>
                        <label><input type="radio" name="gt_brand" value="<?php echo esc_attr( $slug ); ?>" <?php checked( $slug, $selected_brand ); ?>><?php echo esc_html( $brand['name'] ); ?></label>
                    <?php endforeach; ?></fieldset>
                <?php endif; ?>

                <fieldset><legend><?php esc_html_e( 'السعر', 'gt-marketplace-theme' ); ?></legend><div class="gt-price-fields"><label><span><?php esc_html_e( 'من', 'gt-marketplace-theme' ); ?></span><input type="number" min="0" step="0.01" name="min_price" value="<?php echo esc_attr( $min_price ); ?>"></label><label><span><?php esc_html_e( 'إلى', 'gt-marketplace-theme' ); ?></span><input type="number" min="0" step="0.01" name="max_price" value="<?php echo esc_attr( $max_price ); ?>"></label></div></fieldset>
                <fieldset><legend><?php esc_html_e( 'التقييم', 'gt-marketplace-theme' ); ?></legend><select name="rating_filter"><option value="0"><?php esc_html_e( 'كل التقييمات', 'gt-marketplace-theme' ); ?></option>
                <?php
                foreach ( array( 4, 3, 2 ) as $stars ) :
					?>
                    <?php

                    /* translators: %d: minimum star rating shown in a catalog filter option. */

                    $stars_label = sprintf( __( '%d★ فأكثر', 'gt-marketplace-theme' ), $stars );

                    ?>

                    <option value="<?php echo esc_attr( (string) $stars ); ?>" <?php selected( $rating, $stars ); ?>><?php echo esc_html( $stars_label ); ?></option><?php endforeach; ?></select></fieldset>
                <fieldset><legend><?php esc_html_e( 'الحالة', 'gt-marketplace-theme' ); ?></legend><label><input type="checkbox" name="gt_sale" value="1" <?php checked( $sale ); ?>><?php esc_html_e( 'عروض فقط', 'gt-marketplace-theme' ); ?></label><label><input type="checkbox" name="gt_featured" value="1" <?php checked( $featured ); ?>><?php esc_html_e( 'منتجات مميزة', 'gt-marketplace-theme' ); ?></label></fieldset>
                <div class="gt-plp-filter-actions"><button type="submit"><?php esc_html_e( 'تطبيق', 'gt-marketplace-theme' ); ?></button><a href="<?php echo esc_url( gt_marketplace_reference_clear_filter_url() ); ?>"><?php esc_html_e( 'مسح', 'gt-marketplace-theme' ); ?></a></div>
            </form>
        </aside>
    </div>
    <?php
}
add_action( 'woocommerce_before_shop_loop', 'gt_marketplace_reference_render_catalog_filters', 5 );

/**
 * Add stable product-card classes/data hooks to WooCommerce loop items.
 *
 * @param array<int,string> $classes Existing classes.
 * @param array<int,string> $additional_classes Additional classes.
 * @param int               $product_id Product ID.
 * @return array<int,string>
 */
function gt_marketplace_reference_product_post_classes( array $classes, array $additional_classes, int $product_id ): array {
    unset( $additional_classes );
    if ( 'product' === get_post_type( $product_id ) ) {
        $classes[] = 'gt-commerce-card';
    }
    return array_values( array_unique( $classes ) );
}
add_filter( 'post_class', 'gt_marketplace_reference_product_post_classes', 20, 3 );

/**
 * Render brand/category metadata above a WooCommerce loop title.
 */
function gt_marketplace_reference_loop_brand(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) ) {
        return;
    }

    $brand = '';
    $taxonomy = gt_marketplace_reference_brand_taxonomy();
    if ( '' !== $taxonomy ) {
        $terms = get_the_terms( $product->get_id(), $taxonomy );
        if ( is_array( $terms ) && isset( $terms[0] ) && $terms[0] instanceof WP_Term ) {
            $brand = (string) $terms[0]->name;
        }
    }
    if ( '' === $brand ) {
        $categories = $product->get_category_ids();
        if ( is_array( $categories ) && isset( $categories[0] ) ) {
            $term = get_term( (int) $categories[0], 'product_cat' );
            if ( $term instanceof WP_Term ) {
                $brand = (string) $term->name;
            }
        }
    }
    if ( '' !== $brand ) {
        echo '<span class="gt-commerce-card__brand">' . esc_html( $brand ) . '</span>';
    }
}
add_action( 'woocommerce_shop_loop_item_title', 'gt_marketplace_reference_loop_brand', 5 );

/**
 * Replace the generic sale label with the real computed discount where possible.
 *
 * @param string     $html Existing sale flash.
 * @param WP_Post    $post Product post.
 * @param WC_Product $product Product.
 */
function gt_marketplace_reference_sale_flash( string $html, $post, $product ): string {
    if ( ! is_a( $product, 'WC_Product' ) || ! $product->is_on_sale() ) {
        return $html;
    }
    $discount = function_exists( 'gt_marketplace_homepage_discount_percentage' )
        ? gt_marketplace_homepage_discount_percentage( $product )
        : 0;
    if ( 0 >= $discount ) {
        return $html;
    }
    return '<span class="onsale gt-sale-badge" dir="ltr">-' . esc_html( (string) $discount ) . '%</span>';
}
add_filter( 'woocommerce_sale_flash', 'gt_marketplace_reference_sale_flash', 20, 3 );

/**
 * Render only verified product signals supplied by product data/integrations.
 */
function gt_marketplace_reference_loop_signals(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) ) {
        return;
    }
    $signals = array();
    foreach ( array( '_gt_delivery_label', '_gt_promotion_label', '_gt_stock_label' ) as $key ) {
        $value = trim( (string) $product->get_meta( $key, true ) );
        if ( '' !== $value ) {
            $signals[] = $value;
        }
    }
    /** @var array<int,string> $signals */
    $signals = apply_filters( 'gt_marketplace_product_card_signals', $signals, $product );
    $signals = array_values( array_filter( array_map( 'sanitize_text_field', is_array( $signals ) ? $signals : array() ) ) );
    if ( array() === $signals ) {
        return;
    }
    echo '<div class="gt-commerce-card__signals">';
    foreach ( array_slice( $signals, 0, 2 ) as $signal ) {
        echo '<span>' . esc_html( $signal ) . '</span>';
    }
    echo '</div>';
}
add_action( 'woocommerce_after_shop_loop_item_title', 'gt_marketplace_reference_loop_signals', 12 );

/**
 * Render a client-side wishlist control without changing WooCommerce product/cart state.
 */
function gt_marketplace_reference_loop_wishlist(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) ) {
        return;
    }
    ?>
    <button class="gt-wishlist-toggle" type="button" data-gt-wishlist-toggle data-product-id="<?php echo esc_attr( (string) $product->get_id() ); ?>" aria-pressed="false" aria-label="<?php esc_attr_e( 'أضف إلى المفضلة', 'gt-marketplace-theme' ); ?>">
        <?php echo function_exists( 'gt_marketplace_navigation_icon' ) ? gt_marketplace_navigation_icon( 'heart' ) : '♡'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
    </button>
    <?php
}
add_action( 'woocommerce_after_shop_loop_item', 'gt_marketplace_reference_loop_wishlist', 6 );

/**
 * Add product/category context above the PDP title.
 */
function gt_marketplace_reference_single_context(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) ) {
        return;
    }
    $parts = array();
    $taxonomy = gt_marketplace_reference_brand_taxonomy();
    if ( '' !== $taxonomy ) {
        $terms = get_the_terms( $product->get_id(), $taxonomy );
        if ( is_array( $terms ) && isset( $terms[0] ) && $terms[0] instanceof WP_Term ) {
            $parts[] = $terms[0]->name;
        }
    }
    $categories = wp_get_post_terms( $product->get_id(), 'product_cat', array( 'fields' => 'names' ) );
    if ( is_array( $categories ) && isset( $categories[0] ) ) {
        $parts[] = (string) $categories[0];
    }
    $parts = array_values( array_unique( array_filter( array_map( 'sanitize_text_field', $parts ) ) ) );
    if ( array() !== $parts ) {
        echo '<div class="gt-pdp-context">' . esc_html( implode( ' / ', $parts ) ) . '</div>';
    }
}
add_action( 'woocommerce_single_product_summary', 'gt_marketplace_reference_single_context', 4 );

/**
 * Render delivery/trust information only when backed by product/integration data.
 */
function gt_marketplace_reference_single_trust(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) ) {
        return;
    }
    $items = array();
    $map = array(
        '_gt_delivery_label' => __( 'التوصيل', 'gt-marketplace-theme' ),
        '_gt_warranty_label' => __( 'الضمان', 'gt-marketplace-theme' ),
        '_gt_returns_label' => __( 'الإرجاع', 'gt-marketplace-theme' ),
    );
    foreach ( $map as $key => $label ) {
        $value = trim( (string) $product->get_meta( $key, true ) );
        if ( '' !== $value ) {
            $items[] = array(
				'label' => $label,
				'value' => $value,
			);
        }
    }
    /** @var array<int,array{label:string,value:string}> $items */
    $items = apply_filters( 'gt_marketplace_pdp_trust_items', $items, $product );
    if ( ! is_array( $items ) || array() === $items ) {
        return;
    }
    echo '<div class="gt-pdp-trust">';
    foreach ( $items as $item ) {
        if ( ! is_array( $item ) || empty( $item['label'] ) || empty( $item['value'] ) ) {
            continue;
        }
        echo '<div><span>' . esc_html( (string) $item['label'] ) . '</span><strong>' . esc_html( (string) $item['value'] ) . '</strong></div>';
    }
    echo '</div>';
}
add_action( 'woocommerce_single_product_summary', 'gt_marketplace_reference_single_trust', 32 );

/**
 * Render a direct Buy Now action for simple purchasable products only.
 */
function gt_marketplace_reference_buy_now(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) || ! $product->is_type( 'simple' ) || ! $product->is_purchasable() || ! $product->is_in_stock() ) {
        return;
    }
    ?>
    <form class="gt-buy-now" method="post">
        <?php wp_nonce_field( 'gt_buy_now_' . $product->get_id(), 'gt_buy_now_nonce' ); ?>
        <input type="hidden" name="gt_buy_now_product" value="<?php echo esc_attr( (string) $product->get_id() ); ?>">
        <button type="submit" class="gt-buy-now__button"><?php esc_html_e( 'اشتر الآن', 'gt-marketplace-theme' ); ?></button>
    </form>
    <?php
}
add_action( 'woocommerce_single_product_summary', 'gt_marketplace_reference_buy_now', 31 );

/**
 * Handle the simple-product Buy Now action without bypassing WooCommerce validation.
 */
function gt_marketplace_reference_handle_buy_now(): void {
    if ( empty( $_POST['gt_buy_now_product'] ) || empty( $_POST['gt_buy_now_nonce'] ) || ! function_exists( 'WC' ) || ! WC()->cart ) {
        return;
    }
    $product_id = absint( $_POST['gt_buy_now_product'] );
    $nonce = sanitize_text_field( wp_unslash( $_POST['gt_buy_now_nonce'] ) );
    if ( ! wp_verify_nonce( $nonce, 'gt_buy_now_' . $product_id ) ) {
        return;
    }
    $product = wc_get_product( $product_id );
    if ( ! $product || ! $product->is_type( 'simple' ) || ! $product->is_purchasable() || ! $product->is_in_stock() ) {
        return;
    }
    $added = WC()->cart->add_to_cart( $product_id, 1 );
    if ( false !== $added ) {
        wp_safe_redirect( wc_get_checkout_url() );
        exit;
    }
}
add_action( 'template_redirect', 'gt_marketplace_reference_handle_buy_now', 20 );

/**
 * Render Frequently Bought Together from actual WooCommerce cross-sells.
 */
function gt_marketplace_reference_render_fbt(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) ) {
        return;
    }
    $ids = array_values( array_filter( array_map( 'absint', $product->get_cross_sell_ids() ) ) );
    if ( array() === $ids ) {
        return;
    }
    $products = array();
    foreach ( array_slice( $ids, 0, 3 ) as $id ) {
        $item = wc_get_product( $id );
        if ( $item && $item->is_visible() && $item->is_purchasable() && $item->is_in_stock() ) {
            $products[] = $item;
        }
    }
    if ( array() === $products ) {
        return;
    }
    $base_price = (float) wc_get_price_to_display( $product );
    ?>
    <section class="gt-fbt" aria-labelledby="gt-fbt-title">
        <h2 id="gt-fbt-title"><?php esc_html_e( 'يُشترى معه غالبًا', 'gt-marketplace-theme' ); ?></h2>
        <form method="post" data-gt-fbt-form>
            <?php wp_nonce_field( 'gt_fbt_' . $product->get_id(), 'gt_fbt_nonce' ); ?>
            <input type="hidden" name="gt_fbt_base" value="<?php echo esc_attr( (string) $product->get_id() ); ?>">
            <div class="gt-fbt__items">
                <div class="gt-fbt__item is-base"><span>
                <?php
                echo wp_kses_post(
                    $product->get_image(
                        'woocommerce_thumbnail',
                        array(
							'loading' => 'lazy',
							'decoding' => 'async',
                        )
                    )
                );
				?>
                                                        </span><strong><?php echo esc_html( $product->get_name() ); ?></strong><span><?php echo wp_kses_post( wc_price( $base_price ) ); ?></span></div>
                <?php
                foreach ( $products as $item ) :
					$price = (float) wc_get_price_to_display( $item );
					?>
                    <label class="gt-fbt__item"><input type="checkbox" name="gt_fbt_products[]" value="<?php echo esc_attr( (string) $item->get_id() ); ?>" data-price="<?php echo esc_attr( (string) $price ); ?>" checked><span>
                    <?php
                    echo wp_kses_post(
                        $item->get_image(
                            'woocommerce_thumbnail',
                            array(
								'loading' => 'lazy',
								'decoding' => 'async',
                            )
                        )
                    );
					?>
                                                                                                        </span><strong><?php echo esc_html( $item->get_name() ); ?></strong><span><?php echo wp_kses_post( $item->get_price_html() ); ?></span></label>
                <?php endforeach; ?>
            </div>
            <div class="gt-fbt__summary" data-base-price="<?php echo esc_attr( (string) $base_price ); ?>"><span><?php esc_html_e( 'الإجمالي', 'gt-marketplace-theme' ); ?></span><strong data-gt-fbt-total><?php echo wp_kses_post( wc_price( $base_price + array_sum( array_map( static fn ( $item ): float => (float) wc_get_price_to_display( $item ), $products ) ) ) ); ?></strong><button type="submit" name="gt_fbt_add" value="1"><?php esc_html_e( 'أضف المحدد إلى السلة', 'gt-marketplace-theme' ); ?></button></div>
        </form>
    </section>
    <?php
}
add_action( 'woocommerce_after_single_product_summary', 'gt_marketplace_reference_render_fbt', 12 );

/**
 * Add selected FBT products using normal WooCommerce cart APIs.
 */
function gt_marketplace_reference_handle_fbt(): void {
    if ( empty( $_POST['gt_fbt_add'] ) || empty( $_POST['gt_fbt_base'] ) || empty( $_POST['gt_fbt_nonce'] ) || ! function_exists( 'WC' ) || ! WC()->cart ) {
        return;
    }
    $base = absint( $_POST['gt_fbt_base'] );
    $nonce = sanitize_text_field( wp_unslash( $_POST['gt_fbt_nonce'] ) );
    if ( ! wp_verify_nonce( $nonce, 'gt_fbt_' . $base ) ) {
        return;
    }
    $ids = array( $base );
    if ( isset( $_POST['gt_fbt_products'] ) && is_array( $_POST['gt_fbt_products'] ) ) {
        $ids = array_merge( $ids, array_map( 'absint', wp_unslash( $_POST['gt_fbt_products'] ) ) );
    }
    foreach ( array_values( array_unique( array_filter( $ids ) ) ) as $id ) {
        $item = wc_get_product( $id );
        if ( $item && $item->is_type( 'simple' ) && $item->is_purchasable() && $item->is_in_stock() ) {
            WC()->cart->add_to_cart( $id, 1 );
        }
    }
    wp_safe_redirect( wc_get_cart_url() );
    exit;
}
add_action( 'template_redirect', 'gt_marketplace_reference_handle_fbt', 21 );

/**
 * Render seller trust only when a marketplace integration supplies verified data.
 */
function gt_marketplace_reference_render_seller_trust(): void {
    global $product;
    if ( ! $product || ! is_a( $product, 'WC_Product' ) ) {
        return;
    }
    $data = apply_filters( 'gt_marketplace_seller_trust', array(), $product );
    if ( ! is_array( $data ) || empty( $data['name'] ) ) {
        return;
    }
    echo '<section class="gt-seller-trust"><span>' . esc_html__( 'البائع', 'gt-marketplace-theme' ) . '</span><strong>' . esc_html( (string) $data['name'] ) . '</strong>';
    foreach ( array( 'rating', 'partner_since', 'performance' ) as $key ) {
        if ( ! empty( $data[ $key ] ) ) {
            echo '<small>' . esc_html( (string) $data[ $key ] ) . '</small>';
        }
    }
    echo '</section>';
}
add_action( 'woocommerce_single_product_summary', 'gt_marketplace_reference_render_seller_trust', 38 );

/**
 * Add the recently-viewed shell below PDP recommendations.
 */
function gt_marketplace_reference_single_recently_viewed(): void {
    echo gt_marketplace_reference_render_recently_viewed(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}
add_action( 'woocommerce_after_single_product_summary', 'gt_marketplace_reference_single_recently_viewed', 25 );
