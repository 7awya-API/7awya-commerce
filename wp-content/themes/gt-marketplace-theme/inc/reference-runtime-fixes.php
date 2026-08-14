<?php
/**
 * Runtime hardening for the reference commerce layer.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// The WordPress post_class filter accepts string or array for its second argument.
remove_filter( 'post_class', 'gt_marketplace_reference_product_post_classes', 20 );

/**
 * Add the GT commerce-card hook without constraining WordPress' mixed css_class argument.
 *
 * @param array<int,string> $classes Existing classes.
 * @param mixed             $css_class Additional class input from WordPress.
 * @param int               $product_id Post ID.
 * @return array<int,string>
 */
function gt_marketplace_reference_safe_product_post_classes( array $classes, $css_class, int $product_id ): array {
    unset( $css_class );
    if ( 'product' === get_post_type( $product_id ) ) {
        $classes[] = 'gt-commerce-card';
    }
    return array_values( array_unique( $classes ) );
}
add_filter( 'post_class', 'gt_marketplace_reference_safe_product_post_classes', 20, 3 );

/**
 * Filter a shop archive to the customer's locally stored wishlist IDs when explicitly requested.
 * This does not create a second product store; WooCommerce still resolves visibility and product data.
 *
 * @param WC_Query $query WooCommerce product query.
 */
function gt_marketplace_reference_apply_wishlist_archive( $query ): void {
    if ( is_admin() || ! function_exists( 'gt_marketplace_reference_is_catalog_context' ) || ! gt_marketplace_reference_is_catalog_context() ) {
        return;
    }

    $raw = isset( $_GET['gt_wishlist'] ) ? sanitize_text_field( wp_unslash( $_GET['gt_wishlist'] ) ) : '';
    if ( '' === $raw ) {
        return;
    }

    $ids = array_values(
        array_filter(
            array_map( 'absint', explode( ',', $raw ) )
        )
    );
    $ids = array_slice( array_values( array_unique( $ids ) ), 0, 100 );
    $query->set( 'post__in', array() === $ids ? array( 0 ) : $ids );
    $query->set( 'orderby', 'post__in' );
}
add_action( 'woocommerce_product_query', 'gt_marketplace_reference_apply_wishlist_archive', 30 );

/**
 * Add an active wishlist chip when the archive is opened from the header wishlist control.
 */
function gt_marketplace_reference_wishlist_archive_notice(): void {
    if ( empty( $_GET['gt_wishlist'] ) || ! function_exists( 'gt_marketplace_reference_is_catalog_context' ) || ! gt_marketplace_reference_is_catalog_context() ) {
        return;
    }
    ?>
    <div class="gt-wishlist-archive-note" role="status">
        <strong><?php esc_html_e( 'المفضلة', 'gt-marketplace-theme' ); ?></strong>
        <span><?php esc_html_e( 'تظهر هنا المنتجات المحفوظة على هذا الجهاز والمتاحة حاليًا في WooCommerce.', 'gt-marketplace-theme' ); ?></span>
        <a href="<?php echo esc_url( remove_query_arg( 'gt_wishlist' ) ); ?>"><?php esc_html_e( 'عرض كل المنتجات', 'gt-marketplace-theme' ); ?></a>
    </div>
    <?php
}
add_action( 'woocommerce_before_shop_loop', 'gt_marketplace_reference_wishlist_archive_notice', 4 );
