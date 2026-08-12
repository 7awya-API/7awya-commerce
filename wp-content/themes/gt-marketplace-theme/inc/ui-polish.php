<?php
/**
 * Premium UI polish, motion rails, and storefront presentation refinements.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Keep the default WooCommerce category out of public discovery surfaces.
 *
 * @param WP_Term_Query $query Term query instance.
 */
function gt_marketplace_ui_polish_exclude_default_category( WP_Term_Query $query ): void {
    if ( is_admin() ) {
        return;
    }

    $taxonomies = $query->query_vars['taxonomy'] ?? array();
    $taxonomies = is_array( $taxonomies ) ? $taxonomies : array( (string) $taxonomies );

    if ( ! in_array( 'product_cat', $taxonomies, true ) ) {
        return;
    }

    $default_category = (int) get_option( 'default_product_cat', 0 );
    if ( $default_category <= 0 ) {
        return;
    }

    $exclude   = $query->query_vars['exclude'] ?? array();
    $exclude   = is_array( $exclude ) ? array_map( 'intval', $exclude ) : array( (int) $exclude );
    $exclude[] = $default_category;

    $query->query_vars['exclude'] = array_values( array_unique( array_filter( $exclude ) ) );
}
add_action( 'pre_get_terms', 'gt_marketplace_ui_polish_exclude_default_category' );

/**
 * Return motion-rail labels. Brand names are presented as discovery cues only;
 * the strip does not imply stock, authorization, partnership, or availability.
 *
 * @return array{brands:array<int,string>,categories:array<int,string>}
 */
function gt_marketplace_ui_polish_rail_items(): array {
    $brands = array(
        'Apple',
        'Samsung',
        'Sony',
        'NVIDIA',
        'AMD',
        'Intel',
        'ASUS',
        'MSI',
        'Lenovo',
        'HP',
        'Logitech',
        'Razer',
        'PlayStation',
        'Xbox',
    );

    $categories = array();
    if ( function_exists( 'gt_marketplace_navigation_categories' ) ) {
        foreach ( gt_marketplace_navigation_categories() as $category ) {
            if ( ! empty( $category['name'] ) ) {
                $categories[] = (string) $category['name'];
            }
        }
    }

    if ( count( $categories ) < 6 ) {
        $categories = array_merge(
            $categories,
            array(
                __( 'الهواتف', 'gt-marketplace-theme' ),
                __( 'اللابتوبات', 'gt-marketplace-theme' ),
                __( 'الألعاب', 'gt-marketplace-theme' ),
                'PC Components',
                __( 'الشاشات', 'gt-marketplace-theme' ),
                __( 'الإكسسوارات', 'gt-marketplace-theme' ),
                __( 'التخزين', 'gt-marketplace-theme' ),
                __( 'الصوتيات', 'gt-marketplace-theme' ),
                __( 'الشبكات', 'gt-marketplace-theme' ),
                __( 'الأجهزة الذكية', 'gt-marketplace-theme' ),
            )
        );
    }

    return array(
        'brands'     => array_values( array_unique( $brands ) ),
        'categories' => array_values( array_unique( $categories ) ),
    );
}

/**
 * Render one seamless, accessible motion rail.
 *
 * @param array<int,string> $items Item labels.
 * @param string            $label Accessible label.
 * @param string            $variant Visual variant.
 */
function gt_marketplace_ui_polish_render_rail( array $items, string $label, string $variant ): string {
    if ( array() === $items ) {
        return '';
    }

    ob_start();
    ?>
    <div class="gt-motion-rail gt-motion-rail--<?php echo esc_attr( $variant ); ?>" aria-label="<?php echo esc_attr( $label ); ?>">
        <div class="gt-motion-rail__viewport">
            <div class="gt-motion-rail__track">
                <div class="gt-motion-rail__group">
                    <?php foreach ( $items as $item ) : ?>
                        <span class="gt-motion-rail__item" dir="auto"><?php echo esc_html( $item ); ?></span>
                    <?php endforeach; ?>
                </div>
                <div class="gt-motion-rail__group" aria-hidden="true">
                    <?php foreach ( $items as $item ) : ?>
                        <span class="gt-motion-rail__item" dir="auto"><?php echo esc_html( $item ); ?></span>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>
    </div>
    <?php

    return (string) ob_get_clean();
}

/**
 * Append premium discovery rails after the global header shortcode.
 *
 * @param string                      $output Shortcode output.
 * @param string                      $tag Shortcode tag.
 * @param array<string,mixed>|string $attr Shortcode attributes.
 * @param array<int|string,mixed>     $regex_match Regex match data.
 */
function gt_marketplace_ui_polish_inject_header_rails(
    string $output,
    string $tag,
    $attr,
    array $regex_match
): string {
    unset( $attr, $regex_match );

    if ( 'gt_marketplace_global_header' !== $tag ) {
        return $output;
    }

    $items = gt_marketplace_ui_polish_rail_items();

    return $output
        . '<div class="gt-motion-rails" data-gt-motion-rails>'
        . gt_marketplace_ui_polish_render_rail(
            $items['brands'],
            __( 'علامات وتقنيات عالمية', 'gt-marketplace-theme' ),
            'brands'
        )
        . gt_marketplace_ui_polish_render_rail(
            $items['categories'],
            __( 'أقسام وتقنيات للتصفح', 'gt-marketplace-theme' ),
            'categories'
        )
        . '</div>';
}
add_filter( 'do_shortcode_tag', 'gt_marketplace_ui_polish_inject_header_rails', 70, 4 );

/**
 * Enqueue premium typefaces and the final UI polish layer.
 */
function gt_marketplace_ui_polish_assets(): void {
    $theme   = wp_get_theme();
    $version = (string) $theme->get( 'Version' );

    wp_enqueue_style(
        'gt-marketplace-fonts',
        'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap',
        array(),
        null
    );

    wp_enqueue_style(
        'gt-marketplace-ui-polish',
        get_theme_file_uri( 'assets/css/ui-polish.css' ),
        array( 'gt-marketplace-fonts', 'gt-marketplace-live-cutover' ),
        $version
    );

    wp_enqueue_style(
        'gt-marketplace-ui-polish-fixes',
        get_theme_file_uri( 'assets/css/ui-polish-fixes.css' ),
        array( 'gt-marketplace-ui-polish' ),
        $version
    );

    wp_enqueue_style(
        'gt-marketplace-communications-wpautop-fix',
        get_theme_file_uri( 'assets/css/communications-wpautop-fix.css' ),
        array( 'gt-marketplace-ui-polish-fixes' ),
        $version
    );

    wp_enqueue_script(
        'gt-marketplace-ui-polish',
        get_theme_file_uri( 'assets/js/ui-polish.js' ),
        array( 'gt-marketplace-navigation' ),
        $version,
        true
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_ui_polish_assets', 40 );

/**
 * Add a stable body class for QA and future cutover checks.
 *
 * @param array<int,string> $classes Existing body classes.
 * @return array<int,string>
 */
function gt_marketplace_ui_polish_body_class( array $classes ): array {
    $classes[] = 'gt-ui-polish-v1';
    return array_values( array_unique( $classes ) );
}
add_filter( 'body_class', 'gt_marketplace_ui_polish_body_class' );
