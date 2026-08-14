<?php
/**
 * Backend-backed attribute filters for the GT reference catalog.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return global WooCommerce attributes that can truthfully be exposed as filters.
 *
 * @return array<int,array{taxonomy:string,label:string,param:string,terms:array<int,array{slug:string,name:string,count:int}>}>
 */
function gt_marketplace_reference_filter_attributes( int $limit = 6 ): array {
    if ( ! function_exists( 'wc_get_attribute_taxonomies' ) || ! function_exists( 'wc_attribute_taxonomy_name' ) ) {
        return array();
    }

    $attributes = wc_get_attribute_taxonomies();
    if ( ! is_array( $attributes ) ) {
        return array();
    }

    $output = array();
    foreach ( $attributes as $attribute ) {
        if ( count( $output ) >= max( 1, min( 8, $limit ) ) ) {
            break;
        }

        $name = isset( $attribute->attribute_name ) ? sanitize_title( (string) $attribute->attribute_name ) : '';
        if ( '' === $name ) {
            continue;
        }

        $taxonomy = wc_attribute_taxonomy_name( $name );
        if ( ! taxonomy_exists( $taxonomy ) ) {
            continue;
        }

        $terms = get_terms(
            array(
                'taxonomy'   => $taxonomy,
                'hide_empty' => true,
                'number'     => 12,
                'orderby'    => 'count',
                'order'      => 'DESC',
            )
        );
        if ( is_wp_error( $terms ) || ! is_array( $terms ) || array() === $terms ) {
            continue;
        }

        $term_items = array();
        foreach ( $terms as $term ) {
            if ( ! $term instanceof WP_Term ) {
                continue;
            }
            $term_items[] = array(
                'slug'  => (string) $term->slug,
                'name'  => (string) $term->name,
                'count' => max( 0, (int) $term->count ),
            );
        }
        if ( array() === $term_items ) {
            continue;
        }

        $label = isset( $attribute->attribute_label ) && '' !== trim( (string) $attribute->attribute_label )
            ? (string) $attribute->attribute_label
            : $name;

        $output[] = array(
            'taxonomy' => $taxonomy,
            'label'    => sanitize_text_field( $label ),
            'param'    => 'gt_attr_' . $taxonomy,
            'terms'    => $term_items,
        );
    }

    return $output;
}

/**
 * Read selected slugs for one GT attribute filter.
 *
 * @return array<int,string>
 */
function gt_marketplace_reference_selected_attribute_values( string $param ): array {
    if ( ! isset( $_GET[ $param ] ) ) {
        return array();
    }

    $raw    = wp_unslash( $_GET[ $param ] );
    $values = is_array( $raw ) ? $raw : explode( ',', (string) $raw );

    return array_slice(
        array_values(
            array_unique(
                array_filter(
                    array_map( 'sanitize_title', $values )
                )
            )
        ),
        0,
        20
    );
}

/**
 * Apply only real taxonomy terms selected by the customer.
 *
 * @param WC_Query $query WooCommerce catalog query.
 */
function gt_marketplace_reference_apply_attribute_filters( $query ): void {
    if ( is_admin() || ! function_exists( 'gt_marketplace_reference_is_catalog_context' ) || ! gt_marketplace_reference_is_catalog_context() ) {
        return;
    }

    $tax_query = (array) $query->get( 'tax_query' );
    foreach ( gt_marketplace_reference_filter_attributes() as $attribute ) {
        $selected = gt_marketplace_reference_selected_attribute_values( $attribute['param'] );
        if ( array() === $selected ) {
            continue;
        }
        $tax_query[] = array(
            'taxonomy' => $attribute['taxonomy'],
            'field'    => 'slug',
            'terms'    => $selected,
            'operator' => 'IN',
        );
    }
    $query->set( 'tax_query', $tax_query );
}
add_action( 'woocommerce_product_query', 'gt_marketplace_reference_apply_attribute_filters', 35 );

/**
 * Clear all GT reference filters while retaining the current catalog destination.
 */
function gt_marketplace_reference_filters_v3_clear_url(): string {
    $keys = array( 'gt_brand', 'gt_sale', 'gt_featured', 'min_price', 'max_price', 'rating_filter', 'paged' );
    foreach ( gt_marketplace_reference_filter_attributes() as $attribute ) {
        $keys[] = $attribute['param'];
    }
    return remove_query_arg( $keys );
}

/**
 * Render WooCommerce-backed catalog filters, including queryable global attributes.
 */
function gt_marketplace_reference_render_catalog_filters_v3(): void {
    if ( ! function_exists( 'gt_marketplace_reference_is_catalog_context' ) || ! gt_marketplace_reference_is_catalog_context() ) {
        return;
    }

    $brands            = function_exists( 'gt_marketplace_reference_brand_terms' ) ? gt_marketplace_reference_brand_terms( 10 ) : array();
    $attributes        = gt_marketplace_reference_filter_attributes();
    $selected_brand    = isset( $_GET['gt_brand'] ) ? sanitize_title( wp_unslash( $_GET['gt_brand'] ) ) : '';
    $brand_label       = '';
    $active_attributes = array();

    foreach ( $brands as $brand ) {
        if ( $brand['slug'] === $selected_brand ) {
            $brand_label = $brand['name'];
            break;
        }
    }

    $min_price = isset( $_GET['min_price'] ) ? max( 0, (float) wc_format_decimal( wp_unslash( $_GET['min_price'] ) ) ) : '';
    $max_price = isset( $_GET['max_price'] ) ? max( 0, (float) wc_format_decimal( wp_unslash( $_GET['max_price'] ) ) ) : '';
    $rating    = isset( $_GET['rating_filter'] ) ? max( 0, min( 5, absint( $_GET['rating_filter'] ) ) ) : 0;
    $sale      = isset( $_GET['gt_sale'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_sale'] ) );
    $featured  = isset( $_GET['gt_featured'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_featured'] ) );

    foreach ( $attributes as $attribute ) {
        $selected = gt_marketplace_reference_selected_attribute_values( $attribute['param'] );
        if ( array() === $selected ) {
            continue;
        }
        $labels = array();
        foreach ( $attribute['terms'] as $term ) {
            if ( in_array( $term['slug'], $selected, true ) ) {
                $labels[] = $term['name'];
            }
        }
        if ( array() !== $labels ) {
            $active_attributes[] = $attribute['label'] . ': ' . implode( '، ', $labels );
        }
    }

    $has_price  = '' !== $min_price || '' !== $max_price;
    $has_active = $sale || $featured || 0 < $rating || '' !== $selected_brand || $has_price || array() !== $active_attributes;
    ?>
    <div class="gt-plp-controls" data-gt-plp-controls>
        <div class="gt-plp-quick" aria-label="<?php esc_attr_e( 'فلاتر سريعة', 'gt-marketplace-theme' ); ?>">
            <button class="gt-plp-filter-trigger" type="button" data-gt-filter-open aria-controls="gt-plp-filter-panel" aria-expanded="false"><?php esc_html_e( 'الفلاتر', 'gt-marketplace-theme' ); ?></button>
            <a class="gt-filter-chip<?php echo $sale ? ' is-active' : ''; ?>" href="<?php echo esc_url( $sale ? remove_query_arg( 'gt_sale' ) : add_query_arg( 'gt_sale', '1' ) ); ?>"><?php esc_html_e( 'العروض', 'gt-marketplace-theme' ); ?></a>
            <a class="gt-filter-chip<?php echo $featured ? ' is-active' : ''; ?>" href="<?php echo esc_url( $featured ? remove_query_arg( 'gt_featured' ) : add_query_arg( 'gt_featured', '1' ) ); ?>"><?php esc_html_e( 'مميز', 'gt-marketplace-theme' ); ?></a>
            <?php if ( 0 < $rating ) : ?>
                <?php /* translators: %d: minimum product star rating. */ ?>
                <span class="gt-filter-chip is-active"><?php echo esc_html( sprintf( __( '%d★ فأكثر', 'gt-marketplace-theme' ), $rating ) ); ?></span>
            <?php endif; ?>
            <?php if ( '' !== $brand_label ) : ?>
                <span class="gt-filter-chip is-active"><?php echo esc_html( $brand_label ); ?></span>
            <?php endif; ?>
            <?php if ( $has_price ) : ?>
                <?php /* translators: 1: minimum product price, 2: maximum product price. */ ?>
                <span class="gt-filter-chip is-active"><?php echo esc_html( sprintf( __( 'السعر %1$s – %2$s', 'gt-marketplace-theme' ), '' === $min_price ? '0' : (string) $min_price, '' === $max_price ? '∞' : (string) $max_price ) ); ?></span>
            <?php endif; ?>
            <?php foreach ( $active_attributes as $active_attribute ) : ?>
                <span class="gt-filter-chip is-active"><?php echo esc_html( $active_attribute ); ?></span>
            <?php endforeach; ?>
            <?php if ( $has_active ) : ?>
                <a class="gt-filter-clear" href="<?php echo esc_url( gt_marketplace_reference_filters_v3_clear_url() ); ?>"><?php esc_html_e( 'مسح الكل', 'gt-marketplace-theme' ); ?></a>
            <?php endif; ?>
        </div>

        <aside id="gt-plp-filter-panel" class="gt-plp-filter-panel" data-gt-filter-panel aria-label="<?php esc_attr_e( 'فلاتر المنتجات', 'gt-marketplace-theme' ); ?>">
            <div class="gt-plp-filter-panel__header">
                <strong><?php esc_html_e( 'تصفية النتائج', 'gt-marketplace-theme' ); ?></strong>
                <button type="button" data-gt-filter-close aria-label="<?php esc_attr_e( 'إغلاق الفلاتر', 'gt-marketplace-theme' ); ?>">×</button>
            </div>
            <form method="get" class="gt-plp-filter-form">
                <?php if ( is_search() ) : ?>
                    <input type="hidden" name="s" value="<?php echo esc_attr( get_search_query() ); ?>">
                    <input type="hidden" name="post_type" value="product">
                <?php endif; ?>
                <?php if ( isset( $_GET['orderby'] ) ) : ?>
                    <input type="hidden" name="orderby" value="<?php echo esc_attr( sanitize_text_field( wp_unslash( $_GET['orderby'] ) ) ); ?>">
                <?php endif; ?>
                <?php if ( isset( $_GET['gt_wishlist'] ) ) : ?>
                    <input type="hidden" name="gt_wishlist" value="<?php echo esc_attr( sanitize_text_field( wp_unslash( $_GET['gt_wishlist'] ) ) ); ?>">
                <?php endif; ?>

                <?php if ( array() !== $brands ) : ?>
                    <fieldset>
                        <legend><?php esc_html_e( 'العلامة التجارية', 'gt-marketplace-theme' ); ?></legend>
                        <label><input type="radio" name="gt_brand" value="" <?php checked( '', $selected_brand ); ?>><?php esc_html_e( 'الكل', 'gt-marketplace-theme' ); ?></label>
                        <?php foreach ( $brands as $brand ) : ?>
                            <label>
                                <input type="radio" name="gt_brand" value="<?php echo esc_attr( $brand['slug'] ); ?>" <?php checked( $brand['slug'], $selected_brand ); ?>>
                                <span><?php echo esc_html( $brand['name'] ); ?></span>
                            </label>
                        <?php endforeach; ?>
                    </fieldset>
                <?php endif; ?>

                <fieldset>
                    <legend><?php esc_html_e( 'السعر', 'gt-marketplace-theme' ); ?></legend>
                    <div class="gt-price-fields">
                        <label><span><?php esc_html_e( 'من', 'gt-marketplace-theme' ); ?></span><input type="number" min="0" step="0.01" name="min_price" value="<?php echo esc_attr( '' === $min_price ? '' : (string) $min_price ); ?>"></label>
                        <label><span><?php esc_html_e( 'إلى', 'gt-marketplace-theme' ); ?></span><input type="number" min="0" step="0.01" name="max_price" value="<?php echo esc_attr( '' === $max_price ? '' : (string) $max_price ); ?>"></label>
                    </div>
                </fieldset>

                <fieldset>
                    <legend><?php esc_html_e( 'التقييم', 'gt-marketplace-theme' ); ?></legend>
                    <select name="rating_filter">
                        <option value="0"><?php esc_html_e( 'كل التقييمات', 'gt-marketplace-theme' ); ?></option>
                        <?php foreach ( array( 4, 3, 2 ) as $stars ) : ?>
                            <?php /* translators: %d: minimum product star rating. */ ?>
                            <option value="<?php echo esc_attr( (string) $stars ); ?>" <?php selected( $rating, $stars ); ?>><?php echo esc_html( sprintf( __( '%d★ فأكثر', 'gt-marketplace-theme' ), $stars ) ); ?></option>
                        <?php endforeach; ?>
                    </select>
                </fieldset>

                <?php foreach ( $attributes as $attribute ) : ?>
                    <?php $selected = gt_marketplace_reference_selected_attribute_values( $attribute['param'] ); ?>
                    <fieldset class="gt-plp-attribute-filter">
                        <legend><?php echo esc_html( $attribute['label'] ); ?></legend>
                        <?php foreach ( $attribute['terms'] as $term ) : ?>
                            <label>
                                <input type="checkbox" name="<?php echo esc_attr( $attribute['param'] ); ?>[]" value="<?php echo esc_attr( $term['slug'] ); ?>" <?php checked( in_array( $term['slug'], $selected, true ) ); ?>>
                                <span><?php echo esc_html( $term['name'] ); ?></span>
                                <small><?php echo esc_html( (string) $term['count'] ); ?></small>
                            </label>
                        <?php endforeach; ?>
                    </fieldset>
                <?php endforeach; ?>

                <fieldset>
                    <legend><?php esc_html_e( 'الحالة', 'gt-marketplace-theme' ); ?></legend>
                    <label><input type="checkbox" name="gt_sale" value="1" <?php checked( $sale ); ?>><?php esc_html_e( 'عروض فقط', 'gt-marketplace-theme' ); ?></label>
                    <label><input type="checkbox" name="gt_featured" value="1" <?php checked( $featured ); ?>><?php esc_html_e( 'منتجات مميزة', 'gt-marketplace-theme' ); ?></label>
                </fieldset>

                <div class="gt-plp-filter-actions">
                    <button type="submit"><?php esc_html_e( 'تطبيق', 'gt-marketplace-theme' ); ?></button>
                    <a href="<?php echo esc_url( gt_marketplace_reference_filters_v3_clear_url() ); ?>"><?php esc_html_e( 'مسح', 'gt-marketplace-theme' ); ?></a>
                </div>
            </form>
        </aside>
    </div>
    <?php
}

if ( function_exists( 'gt_marketplace_reference_render_catalog_filters_v2' ) ) {
    remove_action( 'woocommerce_before_shop_loop', 'gt_marketplace_reference_render_catalog_filters_v2', 5 );
}
remove_action( 'woocommerce_before_shop_loop', 'gt_marketplace_reference_render_catalog_filters', 5 );
add_action( 'woocommerce_before_shop_loop', 'gt_marketplace_reference_render_catalog_filters_v3', 5 );
