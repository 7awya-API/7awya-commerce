<?php
/**
 * Plugin Name: GT Marketplace E2E Fixtures
 * Description: Deterministic local catalog fixtures for GT Marketplace browser tests.
 * Version: 0.1.0
 * Requires PHP: 8.2
 *
 * @package GT_Marketplace_E2E_Fixtures
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Register test-only taxonomies used by homepage discovery tests.
 */
function gt_marketplace_e2e_register_taxonomies(): void {
    register_taxonomy(
        'product_brand',
        array( 'product' ),
        array(
            'label'        => 'E2E Brands',
            'public'       => true,
            'show_ui'      => false,
            'show_in_rest' => false,
            'rewrite'      => false,
        )
    );

    register_taxonomy(
        'product_vendor',
        array( 'product' ),
        array(
            'label'        => 'E2E Vendors',
            'public'       => true,
            'show_ui'      => false,
            'show_in_rest' => false,
            'rewrite'      => false,
        )
    );
}
add_action( 'init', 'gt_marketplace_e2e_register_taxonomies', 5 );

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
    return;
}

/**
 * Manage deterministic test fixtures.
 */
final class GT_Marketplace_E2E_Fixtures_Command {
    private const FIXTURE_META_KEY = '_gt_marketplace_e2e_fixture';

    /**
     * Remove fixture products, media, terms, comments, and theme settings.
     */
    public function reset(): void {
        $this->reset_fixtures();
        WP_CLI::success( 'GT Marketplace E2E fixtures reset.' );
    }

    /**
     * Recreate the complete deterministic homepage catalog.
     */
    public function seed(): void {
        if ( ! class_exists( 'WooCommerce' ) || ! class_exists( 'WC_Product_Simple' ) ) {
            WP_CLI::error( 'WooCommerce must be active before seeding fixtures.' );
        }

        $this->reset_fixtures();

        $categories = array(
            'gaming'     => $this->create_term( 'product_cat', 'Gaming', 'gt-e2e-gaming' ),
            'technology' => $this->create_term( 'product_cat', 'Technology', 'gt-e2e-technology' ),
            'home'       => $this->create_term( 'product_cat', 'Home', 'gt-e2e-home' ),
        );
        $brands = array(
            'gt-labs'  => $this->create_term( 'product_brand', 'GT Labs', 'gt-e2e-gt-labs' ),
            'nova'     => $this->create_term( 'product_brand', 'Nova', 'gt-e2e-nova' ),
        );
        $vendors = array(
            'garhy-direct' => $this->create_term( 'product_vendor', 'GARHY Direct', 'gt-e2e-garhy-direct' ),
            'tech-hub'     => $this->create_term( 'product_vendor', 'Tech Hub', 'gt-e2e-tech-hub' ),
        );

        $headset_image = $this->create_svg_attachment(
            'GT Gaming Headset',
            'gt-e2e-gaming-headset.svg',
            '#151515',
            '#d6b15e',
            'HEADSET'
        );
        $watch_image = $this->create_svg_attachment(
            'GT Smart Watch',
            'gt-e2e-smart-watch.svg',
            '#f7f2e7',
            '#9a7224',
            'WATCH'
        );
        $laptop_image = $this->create_svg_attachment(
            'GT Performance Laptop',
            'gt-e2e-performance-laptop.svg',
            '#222222',
            '#f5f5f5',
            'LAPTOP'
        );
        $speaker_image = $this->create_svg_attachment(
            'GT Home Speaker',
            'gt-e2e-home-speaker.svg',
            '#d6b15e',
            '#151515',
            'SPEAKER'
        );

        $headset_id = $this->create_simple_product(
            array(
                'name'          => 'GT Gaming Headset',
                'slug'          => 'gt-e2e-gaming-headset',
                'category_id'   => $categories['gaming'],
                'image_id'      => $headset_image,
                'regular_price' => '49.90',
                'sale_price'    => '34.90',
                'stock'         => 25,
                'featured'      => true,
                'total_sales'   => 45,
                'brand_id'      => $brands['gt-labs'],
                'vendor_id'     => $vendors['garhy-direct'],
            )
        );
        $this->create_review( $headset_id, 5, 'Excellent deterministic test product.' );

        $this->create_simple_product(
            array(
                'name'          => 'GT Smart Watch',
                'slug'          => 'gt-e2e-smart-watch',
                'category_id'   => $categories['technology'],
                'image_id'      => $watch_image,
                'regular_price' => '79.90',
                'sale_price'    => '',
                'stock'         => 12,
                'featured'      => true,
                'total_sales'   => 30,
                'brand_id'      => $brands['nova'],
                'vendor_id'     => $vendors['tech-hub'],
            )
        );

        $this->create_variable_product(
            array(
                'name'        => 'GT Performance Laptop',
                'slug'        => 'gt-e2e-performance-laptop',
                'category_id' => $categories['technology'],
                'image_id'    => $laptop_image,
                'brand_id'    => $brands['gt-labs'],
                'vendor_id'   => $vendors['garhy-direct'],
            )
        );

        $this->create_simple_product(
            array(
                'name'          => 'GT Home Speaker',
                'slug'          => 'gt-e2e-home-speaker',
                'category_id'   => $categories['home'],
                'image_id'      => $speaker_image,
                'regular_price' => '29.90',
                'sale_price'    => '',
                'stock'         => 0,
                'featured'      => false,
                'total_sales'   => 5,
                'brand_id'      => $brands['nova'],
                'vendor_id'     => $vendors['tech-hub'],
            )
        );

        set_theme_mod( 'gt_marketplace_home_promotion_1_sponsored', true );
        set_theme_mod( 'gt_marketplace_home_development_notice_enabled', true );
        update_option( 'woocommerce_currency', 'OMR' );
        update_option( 'woocommerce_price_num_decimals', 3 );

        if ( function_exists( 'wc_update_product_lookup_tables' ) ) {
            wc_update_product_lookup_tables();
        }

        WP_CLI::success( 'GT Marketplace E2E fixtures seeded.' );
    }

    /**
     * Delete all records created by this fixture plugin.
     */
    private function reset_fixtures(): void {
        $post_ids = get_posts(
            array(
                'post_type'      => array( 'product', 'product_variation', 'attachment' ),
                'post_status'    => 'any',
                'posts_per_page' => -1,
                'fields'         => 'ids',
                'meta_key'       => self::FIXTURE_META_KEY,
                'meta_value'     => '1',
            )
        );

        foreach ( $post_ids as $post_id ) {
            wp_delete_post( (int) $post_id, true );
        }

        $comments = get_comments(
            array(
                'status'   => 'all',
                'meta_key' => self::FIXTURE_META_KEY,
                'number'   => 0,
            )
        );

        foreach ( $comments as $comment ) {
            wp_delete_comment( $comment->comment_ID, true );
        }

        foreach (
            array(
                'product_cat'    => array( 'gt-e2e-gaming', 'gt-e2e-technology', 'gt-e2e-home' ),
                'product_brand'  => array( 'gt-e2e-gt-labs', 'gt-e2e-nova' ),
                'product_vendor' => array( 'gt-e2e-garhy-direct', 'gt-e2e-tech-hub' ),
            ) as $taxonomy => $slugs
        ) {
            if ( ! taxonomy_exists( $taxonomy ) ) {
                continue;
            }

            foreach ( $slugs as $slug ) {
                $term = get_term_by( 'slug', $slug, $taxonomy );
                if ( $term instanceof WP_Term ) {
                    wp_delete_term( $term->term_id, $taxonomy );
                }
            }
        }

        remove_theme_mod( 'gt_marketplace_home_promotion_1_sponsored' );
        remove_theme_mod( 'gt_marketplace_home_development_notice_enabled' );

        if ( function_exists( 'wc_delete_product_transients' ) ) {
            wc_delete_product_transients();
        }
    }

    /**
     * Create or resolve a fixture taxonomy term.
     */
    private function create_term( string $taxonomy, string $name, string $slug ): int {
        $existing = get_term_by( 'slug', $slug, $taxonomy );
        if ( $existing instanceof WP_Term ) {
            return (int) $existing->term_id;
        }

        $result = wp_insert_term(
            $name,
            $taxonomy,
            array(
                'slug' => $slug,
            )
        );

        if ( is_wp_error( $result ) ) {
            WP_CLI::error( $result->get_error_message() );
        }

        return (int) $result['term_id'];
    }

    /**
     * Create a deterministic local SVG attachment.
     */
    private function create_svg_attachment(
        string $title,
        string $filename,
        string $background,
        string $foreground,
        string $label
    ): int {
        $uploads = wp_upload_dir();
        if ( ! empty( $uploads['error'] ) ) {
            WP_CLI::error( (string) $uploads['error'] );
        }

        $path = trailingslashit( (string) $uploads['path'] ) . $filename;
        $svg  = sprintf(
            '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 960 720" role="img" aria-label="%1$s"><rect width="960" height="720" rx="48" fill="%2$s"/><circle cx="480" cy="310" r="180" fill="none" stroke="%3$s" stroke-width="28"/><path d="M330 480h300" stroke="%3$s" stroke-width="28" stroke-linecap="round"/><text x="480" y="640" text-anchor="middle" fill="%3$s" font-family="Arial,sans-serif" font-size="56" font-weight="700">%4$s</text></svg>',
            esc_attr( $title ),
            esc_attr( $background ),
            esc_attr( $foreground ),
            esc_html( $label )
        );

        $written = file_put_contents( $path, $svg );
        if ( false === $written ) {
            WP_CLI::error( 'Unable to write fixture media.' );
        }

        $relative_path = trailingslashit( (string) $uploads['subdir'] ) . $filename;
        $attachment_id = wp_insert_attachment(
            array(
                'post_title'     => $title,
                'post_status'    => 'inherit',
                'post_mime_type' => 'image/svg+xml',
                'guid'           => trailingslashit( (string) $uploads['url'] ) . $filename,
            ),
            $path
        );

        if ( is_wp_error( $attachment_id ) ) {
            WP_CLI::error( $attachment_id->get_error_message() );
        }

        update_post_meta( $attachment_id, '_wp_attached_file', ltrim( $relative_path, '/' ) );
        update_post_meta( $attachment_id, self::FIXTURE_META_KEY, '1' );
        wp_update_attachment_metadata(
            $attachment_id,
            array(
                'width'  => 960,
                'height' => 720,
                'file'   => ltrim( $relative_path, '/' ),
                'sizes'  => array(),
            )
        );

        return (int) $attachment_id;
    }

    /**
     * Create a simple product from normalized fixture data.
     *
     * @param array<string,mixed> $data Product data.
     */
    private function create_simple_product( array $data ): int {
        $product = new WC_Product_Simple();
        $product->set_name( (string) $data['name'] );
        $product->set_slug( (string) $data['slug'] );
        $product->set_status( 'publish' );
        $product->set_catalog_visibility( 'visible' );
        $product->set_regular_price( (string) $data['regular_price'] );
        $product->set_sale_price( (string) $data['sale_price'] );
        $product->set_manage_stock( true );
        $product->set_stock_quantity( (int) $data['stock'] );
        $product->set_stock_status( (int) $data['stock'] > 0 ? 'instock' : 'outofstock' );
        $product->set_featured( (bool) $data['featured'] );
        $product->set_category_ids( array( (int) $data['category_id'] ) );
        $product->set_image_id( (int) $data['image_id'] );
        $product_id = $product->save();

        update_post_meta( $product_id, self::FIXTURE_META_KEY, '1' );
        update_post_meta( $product_id, 'total_sales', (int) $data['total_sales'] );
        wp_set_object_terms( $product_id, array( (int) $data['brand_id'] ), 'product_brand' );
        wp_set_object_terms( $product_id, array( (int) $data['vendor_id'] ), 'product_vendor' );

        return (int) $product_id;
    }

    /**
     * Create a variable product with two deterministic variations.
     *
     * @param array<string,mixed> $data Product data.
     */
    private function create_variable_product( array $data ): int {
        $attribute = new WC_Product_Attribute();
        $attribute->set_id( 0 );
        $attribute->set_name( 'Storage' );
        $attribute->set_options( array( '512 GB', '1 TB' ) );
        $attribute->set_position( 0 );
        $attribute->set_visible( true );
        $attribute->set_variation( true );

        $product = new WC_Product_Variable();
        $product->set_name( (string) $data['name'] );
        $product->set_slug( (string) $data['slug'] );
        $product->set_status( 'publish' );
        $product->set_catalog_visibility( 'visible' );
        $product->set_category_ids( array( (int) $data['category_id'] ) );
        $product->set_image_id( (int) $data['image_id'] );
        $product->set_featured( true );
        $product->set_attributes( array( $attribute ) );
        $product_id = $product->save();

        update_post_meta( $product_id, self::FIXTURE_META_KEY, '1' );
        update_post_meta( $product_id, 'total_sales', 20 );
        wp_set_object_terms( $product_id, array( (int) $data['brand_id'] ), 'product_brand' );
        wp_set_object_terms( $product_id, array( (int) $data['vendor_id'] ), 'product_vendor' );

        foreach (
            array(
                array(
                    'storage'       => '512 GB',
                    'regular_price' => '699.000',
                    'sale_price'    => '649.000',
                ),
                array(
                    'storage'       => '1 TB',
                    'regular_price' => '799.000',
                    'sale_price'    => '749.000',
                ),
            ) as $variation_data
        ) {
            $variation = new WC_Product_Variation();
            $variation->set_parent_id( $product_id );
            $variation->set_status( 'publish' );
            $variation->set_attributes(
                array(
                    'storage' => $variation_data['storage'],
                )
            );
            $variation->set_regular_price( $variation_data['regular_price'] );
            $variation->set_sale_price( $variation_data['sale_price'] );
            $variation->set_manage_stock( true );
            $variation->set_stock_quantity( 8 );
            $variation->set_stock_status( 'instock' );
            $variation_id = $variation->save();
            update_post_meta( $variation_id, self::FIXTURE_META_KEY, '1' );
        }

        WC_Product_Variable::sync( $product_id );
        wc_delete_product_transients( $product_id );

        return (int) $product_id;
    }

    /**
     * Create a deterministic approved WooCommerce review.
     */
    private function create_review( int $product_id, int $rating, string $content ): void {
        $comment_id = wp_insert_comment(
            array(
                'comment_post_ID'      => $product_id,
                'comment_author'       => 'GT E2E Reviewer',
                'comment_author_email' => 'e2e@example.test',
                'comment_content'      => $content,
                'comment_type'         => 'review',
                'comment_approved'     => 1,
                'user_id'              => 0,
            )
        );

        if ( false === $comment_id ) {
            WP_CLI::error( 'Unable to create product review fixture.' );
        }

        update_comment_meta( $comment_id, 'rating', max( 1, min( 5, $rating ) ) );
        update_comment_meta( $comment_id, self::FIXTURE_META_KEY, '1' );

        if ( class_exists( 'WC_Comments' ) ) {
            WC_Comments::clear_transients( $product_id );
        }
    }
}

WP_CLI::add_command(
    'gt-marketplace fixtures',
    GT_Marketplace_E2E_Fixtures_Command::class
);
