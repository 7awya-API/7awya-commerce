<?php
/**
 * Correct taxonomy-backed catalog controls for the GT reference PLP.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return real brand terms, preserving the stored taxonomy slug rather than deriving it from the label.
 *
 * @return array<int,array{name:string,slug:string,count:int,url:string}>
 */
function gt_marketplace_reference_brand_terms( int $limit = 10 ): array {
    $taxonomy = function_exists( 'gt_marketplace_reference_brand_taxonomy' )
        ? gt_marketplace_reference_brand_taxonomy()
        : '';

    if ( '' === $taxonomy ) {
        return array();
    }

    $terms = get_terms(
        array(
            'taxonomy'   => $taxonomy,
            'hide_empty' => true,
            'number'     => max( 1, min( 20, $limit ) ),
            'orderby'    => 'count',
            'order'      => 'DESC',
        )
    );

    if ( is_wp_error( $terms ) || ! is_array( $terms ) ) {
        return array();
    }

    $items = array();
    foreach ( $terms as $term ) {
        if ( ! $term instanceof WP_Term ) {
            continue;
        }
        $url = get_term_link( $term );
        if ( is_wp_error( $url ) ) {
            continue;
        }
        $items[] = array(
            'name'  => (string) $term->name,
            'slug'  => (string) $term->slug,
            'count' => (int) $term->count,
            'url'   => (string) $url,
        );
    }

    return $items;
}

// Replace the initial filter renderer so brand filtering uses the authoritative term slug.
remove_action( 'woocommerce_before_shop_loop', 'gt_marketplace_reference_render_catalog_filters', 5 );

/**
 * Render reference PLP controls using only queryable WooCommerce fields and real taxonomy terms.
 */
function gt_marketplace_reference_render_catalog_filters_v2(): void {
    if ( ! function_exists( 'gt_marketplace_reference_is_catalog_context' ) || ! gt_marketplace_reference_is_catalog_context() ) {
        return;
    }

    $brands = gt_marketplace_reference_brand_terms( 10 );
    $selected_brand = isset( $_GET['gt_brand'] ) ? sanitize_title( wp_unslash( $_GET['gt_brand'] ) ) : '';
    $brand_label = '';
    foreach ( $brands as $brand ) {
        if ( $brand['slug'] === $selected_brand ) {
            $brand_label = $brand['name'];
            break;
        }
    }

    $min_price = isset( $_GET['min_price'] ) ? max( 0, (float) wc_format_decimal( wp_unslash( $_GET['min_price'] ) ) ) : '';
    $max_price = isset( $_GET['max_price'] ) ? max( 0, (float) wc_format_decimal( wp_unslash( $_GET['max_price'] ) ) ) : '';
    $rating = isset( $_GET['rating_filter'] ) ? max( 0, min( 5, absint( $_GET['rating_filter'] ) ) ) : 0;
    $sale = isset( $_GET['gt_sale'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_sale'] ) );
    $featured = isset( $_GET['gt_featured'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['gt_featured'] ) );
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
            <?php if ( $sale || $featured || 0 < $rating || '' !== $selected_brand || '' !== $min_price || '' !== $max_price ) : ?>
                <a class="gt-filter-clear" href="<?php echo esc_url( gt_marketplace_reference_clear_filter_url() ); ?>"><?php esc_html_e( 'مسح الكل', 'gt-marketplace-theme' ); ?></a>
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

                <fieldset>
                    <legend><?php esc_html_e( 'الحالة', 'gt-marketplace-theme' ); ?></legend>
                    <label><input type="checkbox" name="gt_sale" value="1" <?php checked( $sale ); ?>><?php esc_html_e( 'عروض فقط', 'gt-marketplace-theme' ); ?></label>
                    <label><input type="checkbox" name="gt_featured" value="1" <?php checked( $featured ); ?>><?php esc_html_e( 'منتجات مميزة', 'gt-marketplace-theme' ); ?></label>
                </fieldset>

                <div class="gt-plp-filter-actions">
                    <button type="submit"><?php esc_html_e( 'تطبيق', 'gt-marketplace-theme' ); ?></button>
                    <a href="<?php echo esc_url( gt_marketplace_reference_clear_filter_url() ); ?>"><?php esc_html_e( 'مسح', 'gt-marketplace-theme' ); ?></a>
                </div>
            </form>
        </aside>
    </div>
    <?php
}
add_action( 'woocommerce_before_shop_loop', 'gt_marketplace_reference_render_catalog_filters_v2', 5 );
