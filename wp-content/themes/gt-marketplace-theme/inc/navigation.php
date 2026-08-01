<?php
/**
 * Global navigation and footer presentation.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Return a trusted inline icon from the theme icon set.
 *
 * @param string $name Icon name.
 * @return string
 */
function gt_marketplace_navigation_icon( string $name ): string {
    // phpcs:disable WordPress.Arrays.MultipleStatementAlignment.DoubleArrowNotAligned -- SVG keys remain readable without artificial padding.
    $icons = array(
        'account' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><circle cx="12" cy="8" r="3.25"></circle><path d="M5.75 19c.75-3.35 3-5.25 6.25-5.25S17.5 15.65 18.25 19"></path></svg>',
        'cart' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M3.5 5.25h2l1.7 8.2a2 2 0 0 0 1.95 1.6h7.7a2 2 0 0 0 1.95-1.55l1.05-5.25H6.1"></path><circle cx="9.25" cy="18.5" r="1.25"></circle><circle cx="17.25" cy="18.5" r="1.25"></circle></svg>',
        'categories' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"></rect><rect x="14" y="4" width="6" height="6" rx="1"></rect><rect x="4" y="14" width="6" height="6" rx="1"></rect><rect x="14" y="14" width="6" height="6" rx="1"></rect></svg>',
        'chevron' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m8.5 10 3.5 3.5 3.5-3.5"></path></svg>',
        'close' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m6.5 6.5 11 11M17.5 6.5l-11 11"></path></svg>',
        'heart' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12 19.25 5.4 13a4.45 4.45 0 0 1 6.3-6.3l.3.3.3-.3a4.45 4.45 0 1 1 6.3 6.3Z"></path></svg>',
        'home' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m4 11 8-6.5 8 6.5"></path><path d="M6.5 10v9h11v-9M10 19v-5h4v5"></path></svg>',
        'location' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M19 10c0 4.75-7 10-7 10s-7-5.25-7-10a7 7 0 1 1 14 0Z"></path><circle cx="12" cy="10" r="2.25"></circle></svg>',
        'menu' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"></path></svg>',
        'notifications' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 5 2 6.5h-15c0-1.5 2-1.5 2-6.5Z"></path><path d="M9.75 19a2.5 2.5 0 0 0 4.5 0"></path></svg>',
        'search' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><circle cx="10.75" cy="10.75" r="6.25"></circle><path d="m15.5 15.5 4 4"></path></svg>',
    );
    // phpcs:enable WordPress.Arrays.MultipleStatementAlignment.DoubleArrowNotAligned

    return $icons[ $name ] ?? '';
}

/**
 * Resolve core storefront URLs without requiring WooCommerce during bootstrap.
 *
 * @return array{home:string,shop:string,account:string,cart:string}
 */
function gt_marketplace_navigation_urls(): array {
    $home_url    = home_url( '/' );
    $shop_url    = $home_url;
    $account_url = wp_login_url();
    $cart_url    = home_url( '/cart/' );

    if ( function_exists( 'wc_get_page_permalink' ) ) {
        $resolved_shop = wc_get_page_permalink( 'shop' );
        $resolved_user = wc_get_page_permalink( 'myaccount' );

        if ( is_string( $resolved_shop ) && '' !== $resolved_shop ) {
            $shop_url = $resolved_shop;
        }

        if ( is_string( $resolved_user ) && '' !== $resolved_user ) {
            $account_url = $resolved_user;
        }
    }

    if ( function_exists( 'wc_get_cart_url' ) ) {
        $resolved_cart = wc_get_cart_url();
        if ( is_string( $resolved_cart ) && '' !== $resolved_cart ) {
            $cart_url = $resolved_cart;
        }
    }

    return array(
        'home'    => $home_url,
        'shop'    => $shop_url,
        'account' => $account_url,
        'cart'    => $cart_url,
    );
}

/**
 * Return the current WooCommerce cart count when the session is available.
 */
function gt_marketplace_navigation_cart_count(): int {
    if ( ! function_exists( 'WC' ) || null === WC() || null === WC()->cart ) {
        return 0;
    }

    return max( 0, (int) WC()->cart->get_cart_contents_count() );
}

/**
 * Return current market presentation without persisting commercial rules in the theme.
 *
 * @return array{country:string,language:string,currency:string}
 */
function gt_marketplace_navigation_market_summary(): array {
    $locale   = determine_locale();
    $language = str_starts_with( strtolower( $locale ), 'ar' )
        ? __( 'العربية', 'gt-marketplace-theme' )
        : __( 'English', 'gt-marketplace-theme' );
    $country  = __( 'اختر موقع التوصيل', 'gt-marketplace-theme' );
    $currency = '';

    if ( function_exists( 'wc_get_base_location' ) ) {
        $base_location = wc_get_base_location();
        $country_code  = isset( $base_location['country'] ) ? (string) $base_location['country'] : '';

        if ( '' !== $country_code && function_exists( 'WC' ) && null !== WC() && null !== WC()->countries ) {
            $countries = WC()->countries->get_countries();
            if ( isset( $countries[ $country_code ] ) ) {
                $country = (string) $countries[ $country_code ];
            }
        }
    }

    if ( function_exists( 'get_woocommerce_currency' ) ) {
        $currency = (string) get_woocommerce_currency();
    }

    /**
     * Filter the read-only market summary displayed in the global navigation.
     *
     * @param array{country:string,language:string,currency:string} $summary Current summary.
     */
    $summary = apply_filters(
        'gt_marketplace_navigation_market_summary',
        array(
            'country'  => $country,
            'language' => $language,
            'currency' => $currency,
        )
    );

    return is_array( $summary ) ? array_merge(
        array(
            'country'  => $country,
            'language' => $language,
            'currency' => $currency,
        ),
        $summary
    ) : array(
        'country'  => $country,
        'language' => $language,
        'currency' => $currency,
    );
}

/**
 * Fetch a bounded category tree for global navigation.
 *
 * @return array<int,array{id:int,name:string,url:string,children:array<int,array{id:int,name:string,url:string}>}>
 */
function gt_marketplace_navigation_categories(): array {
    if ( ! taxonomy_exists( 'product_cat' ) ) {
        return array();
    }

    $terms = get_terms(
        array(
            'taxonomy'   => 'product_cat',
            'hide_empty' => false,
            'number'     => 8,
            'parent'     => 0,
            'orderby'    => 'menu_order',
            'order'      => 'ASC',
        )
    );

    if ( is_wp_error( $terms ) || ! is_array( $terms ) ) {
        return array();
    }

    $categories = array();

    foreach ( $terms as $term ) {
        if ( ! $term instanceof WP_Term ) {
            continue;
        }

        $term_url = get_term_link( $term );
        if ( is_wp_error( $term_url ) ) {
            continue;
        }

        $children       = array();
        $children_terms = get_terms(
            array(
                'taxonomy'   => 'product_cat',
                'hide_empty' => false,
                'number'     => 6,
                'parent'     => $term->term_id,
                'orderby'    => 'menu_order',
                'order'      => 'ASC',
            )
        );

        if ( is_array( $children_terms ) ) {
            foreach ( $children_terms as $child ) {
                if ( ! $child instanceof WP_Term ) {
                    continue;
                }

                $child_url = get_term_link( $child );
                if ( is_wp_error( $child_url ) ) {
                    continue;
                }

                $children[] = array(
                    'id'   => (int) $child->term_id,
                    'name' => (string) $child->name,
                    'url'  => (string) $child_url,
                );
            }
        }

        $categories[] = array(
            'id'       => (int) $term->term_id,
            'name'     => (string) $term->name,
            'url'      => (string) $term_url,
            'children' => $children,
        );
    }

    return $categories;
}

/**
 * Render the brand lockup while preserving the owner-controlled custom logo.
 */
function gt_marketplace_navigation_brand(): string {
    $logo = get_custom_logo();

    ob_start();
    ?>
    <div class="gt-global-brand gt-no-mirror">
        <?php if ( '' !== $logo ) : ?>
            <div class="gt-global-brand__mark gt-no-mirror"><?php echo $logo; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
        <?php endif; ?>
        <a class="gt-global-brand__copy" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
            <span class="gt-global-brand__group">GARHY TECH</span>
            <span class="gt-global-brand__product">GT Marketplace</span>
        </a>
    </div>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render one cart entry point.
 *
 * @param string $cart_url Cart URL.
 * @param string $class_name Additional class name.
 */
function gt_marketplace_navigation_cart_link( string $cart_url, string $class_name = '' ): string {
    $count = gt_marketplace_navigation_cart_count();
    /* translators: %d: Number of products in the shopping cart. */
    $cart_count_label = sprintf( __( '%d منتجات في السلة', 'gt-marketplace-theme' ), $count );

    ob_start();
    ?>
    <a class="gt-header-action gt-cart-entry <?php echo esc_attr( $class_name ); ?>" href="<?php echo esc_url( $cart_url ); ?>">
        <span class="gt-header-action__icon"><?php echo gt_marketplace_navigation_icon( 'cart' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
        <span class="gt-header-action__label"><?php esc_html_e( 'السلة', 'gt-marketplace-theme' ); ?></span>
        <span class="gt-cart-count" aria-label="<?php echo esc_attr( $cart_count_label ); ?>"><?php echo esc_html( (string) $count ); ?></span>
    </a>
    <?php

    return (string) ob_get_clean();
}

/**
 * Render global site header and navigation.
 */
function gt_marketplace_render_global_header(): string {
    $urls       = gt_marketplace_navigation_urls();
    $market     = gt_marketplace_navigation_market_summary();
    $categories = gt_marketplace_navigation_categories();
    $cart_count = gt_marketplace_navigation_cart_count();
    /* translators: %d: Number of products in the shopping cart. */
    $cart_count_label = sprintf( __( '%d منتجات في السلة', 'gt-marketplace-theme' ), $cart_count );
    $notice           = (string) apply_filters(
        'gt_marketplace_announcement_message',
        __( 'GARHY TECH تطوّر GT Marketplace لتجربة تجارة إلكترونية إقليمية آمنة وسريعة.', 'gt-marketplace-theme' )
    );

    ob_start();
    ?>
    <a class="gt-skip-link" href="#gt-main-content"><?php esc_html_e( 'تخطَّ إلى المحتوى الرئيسي', 'gt-marketplace-theme' ); ?></a>

    <div class="gt-announcement" data-gt-announcement>
        <div class="gt-container gt-announcement__inner">
            <p><?php echo esc_html( $notice ); ?></p>
            <button class="gt-icon-button gt-announcement__dismiss" type="button" data-gt-announcement-dismiss aria-label="<?php esc_attr_e( 'إغلاق الإعلان', 'gt-marketplace-theme' ); ?>">
                <?php echo gt_marketplace_navigation_icon( 'close' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </button>
        </div>
    </div>

    <div class="gt-global-header" data-gt-global-header>
        <div class="gt-container gt-global-header__main">
            <button class="gt-icon-button gt-mobile-menu-trigger" type="button" data-gt-panel-open="gt-mobile-navigation" aria-controls="gt-mobile-navigation" aria-expanded="false" aria-label="<?php esc_attr_e( 'فتح قائمة التنقل', 'gt-marketplace-theme' ); ?>">
                <?php echo gt_marketplace_navigation_icon( 'menu' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </button>

            <?php echo gt_marketplace_navigation_brand(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>

            <button class="gt-delivery-context" type="button" data-gt-panel-open="gt-market-preferences" aria-controls="gt-market-preferences" aria-expanded="false">
                <span class="gt-delivery-context__icon"><?php echo gt_marketplace_navigation_icon( 'location' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                <span class="gt-delivery-context__copy">
                    <span class="gt-delivery-context__label"><?php esc_html_e( 'التوصيل إلى', 'gt-marketplace-theme' ); ?></span>
                    <strong><?php echo esc_html( (string) $market['country'] ); ?></strong>
                </span>
            </button>

            <form class="gt-global-search" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>" data-gt-search-form data-error-message="<?php esc_attr_e( 'اكتب كلمة بحث أولًا.', 'gt-marketplace-theme' ); ?>" data-loading-message="<?php esc_attr_e( 'جارٍ فتح نتائج البحث…', 'gt-marketplace-theme' ); ?>">
                <label class="gt-visually-hidden" for="gt-global-search-input"><?php esc_html_e( 'ابحث في GT Marketplace', 'gt-marketplace-theme' ); ?></label>
                <span class="gt-global-search__icon"><?php echo gt_marketplace_navigation_icon( 'search' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                <input id="gt-global-search-input" type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'ابحث عن منتج أو علامة تجارية أو قسم', 'gt-marketplace-theme' ); ?>" autocomplete="off" enterkeyhint="search">
                <?php if ( taxonomy_exists( 'product_cat' ) ) : ?>
                    <input type="hidden" name="post_type" value="product">
                <?php endif; ?>
                <button type="submit"><?php esc_html_e( 'بحث', 'gt-marketplace-theme' ); ?></button>
                <span class="gt-visually-hidden" data-gt-search-status aria-live="polite"></span>
            </form>

            <nav class="gt-header-actions" aria-label="<?php esc_attr_e( 'إجراءات الحساب', 'gt-marketplace-theme' ); ?>">
                <a class="gt-header-action" href="<?php echo esc_url( $urls['account'] ); ?>">
                    <span class="gt-header-action__icon"><?php echo gt_marketplace_navigation_icon( 'account' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                    <span class="gt-header-action__label"><?php esc_html_e( 'الحساب', 'gt-marketplace-theme' ); ?></span>
                </a>
                <button class="gt-header-action" type="button" disabled aria-disabled="true" title="<?php esc_attr_e( 'سيتم تفعيل المفضلة في مرحلة الحساب والمنتجات.', 'gt-marketplace-theme' ); ?>">
                    <span class="gt-header-action__icon"><?php echo gt_marketplace_navigation_icon( 'heart' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                    <span class="gt-header-action__label"><?php esc_html_e( 'المفضلة', 'gt-marketplace-theme' ); ?></span>
                </button>
                <button class="gt-header-action" type="button" disabled aria-disabled="true" title="<?php esc_attr_e( 'سيتم تفعيل الإشعارات في مرحلة الحساب.', 'gt-marketplace-theme' ); ?>">
                    <span class="gt-header-action__icon"><?php echo gt_marketplace_navigation_icon( 'notifications' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                    <span class="gt-header-action__label"><?php esc_html_e( 'الإشعارات', 'gt-marketplace-theme' ); ?></span>
                </button>
                <?php echo gt_marketplace_navigation_cart_link( $urls['cart'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </nav>
        </div>

        <div class="gt-category-bar">
            <div class="gt-container gt-category-bar__inner">
                <button class="gt-category-menu-trigger" type="button" data-gt-mega-menu-toggle aria-controls="gt-category-mega-menu" aria-expanded="false">
                    <?php echo gt_marketplace_navigation_icon( 'categories' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
                    <span><?php esc_html_e( 'جميع الأقسام', 'gt-marketplace-theme' ); ?></span>
                    <span class="gt-directional-icon"><?php echo gt_marketplace_navigation_icon( 'chevron' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
                </button>

                <nav class="gt-category-links" aria-label="<?php esc_attr_e( 'الأقسام الرئيسية', 'gt-marketplace-theme' ); ?>">
                    <?php foreach ( array_slice( $categories, 0, 6 ) as $category ) : ?>
                        <a href="<?php echo esc_url( $category['url'] ); ?>"><?php echo esc_html( $category['name'] ); ?></a>
                    <?php endforeach; ?>
                    <?php if ( array() === $categories ) : ?>
                        <span class="gt-category-links__empty"><?php esc_html_e( 'ستظهر الأقسام بعد تجهيز الكتالوج', 'gt-marketplace-theme' ); ?></span>
                    <?php endif; ?>
                </nav>

                <a class="gt-category-bar__shop" href="<?php echo esc_url( $urls['shop'] ); ?>"><?php esc_html_e( 'تصفح المتجر', 'gt-marketplace-theme' ); ?></a>
            </div>
        </div>

        <section id="gt-category-mega-menu" class="gt-mega-menu" data-gt-mega-menu hidden aria-label="<?php esc_attr_e( 'قائمة الأقسام', 'gt-marketplace-theme' ); ?>">
            <div class="gt-container gt-mega-menu__content">
                <?php if ( array() !== $categories ) : ?>
                    <?php foreach ( $categories as $category ) : ?>
                        <div class="gt-mega-menu__column">
                            <a class="gt-mega-menu__heading" href="<?php echo esc_url( $category['url'] ); ?>"><?php echo esc_html( $category['name'] ); ?></a>
                            <?php foreach ( $category['children'] as $child ) : ?>
                                <a href="<?php echo esc_url( $child['url'] ); ?>"><?php echo esc_html( $child['name'] ); ?></a>
                            <?php endforeach; ?>
                        </div>
                    <?php endforeach; ?>
                <?php else : ?>
                    <div class="gt-navigation-state gt-navigation-state--empty">
                        <strong><?php esc_html_e( 'الكتالوج قيد التجهيز', 'gt-marketplace-theme' ); ?></strong>
                        <p><?php esc_html_e( 'ستُنشأ قائمة الأقسام تلقائيًا من كتالوج WooCommerce دون تثبيتها داخل الواجهة.', 'gt-marketplace-theme' ); ?></p>
                        <a class="wp-element-button" href="<?php echo esc_url( $urls['shop'] ); ?>"><?php esc_html_e( 'فتح صفحة المتجر', 'gt-marketplace-theme' ); ?></a>
                    </div>
                <?php endif; ?>
            </div>
        </section>
    </div>

    <div class="gt-panel-backdrop" data-gt-panel-backdrop hidden></div>

    <aside id="gt-mobile-navigation" class="gt-navigation-panel" data-gt-panel role="dialog" aria-modal="true" hidden aria-hidden="true" aria-labelledby="gt-mobile-navigation-title">
        <div class="gt-navigation-panel__header">
            <h2 id="gt-mobile-navigation-title"><?php esc_html_e( 'القائمة', 'gt-marketplace-theme' ); ?></h2>
            <button class="gt-icon-button" type="button" data-gt-panel-close aria-label="<?php esc_attr_e( 'إغلاق القائمة', 'gt-marketplace-theme' ); ?>">
                <?php echo gt_marketplace_navigation_icon( 'close' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </button>
        </div>
        <div class="gt-navigation-panel__body">
            <a href="<?php echo esc_url( $urls['home'] ); ?>"><?php esc_html_e( 'الرئيسية', 'gt-marketplace-theme' ); ?></a>
            <a href="<?php echo esc_url( $urls['shop'] ); ?>"><?php esc_html_e( 'المتجر', 'gt-marketplace-theme' ); ?></a>
            <a href="<?php echo esc_url( $urls['account'] ); ?>"><?php esc_html_e( 'حسابي', 'gt-marketplace-theme' ); ?></a>
            <button type="button" data-gt-panel-switch="gt-market-preferences"><?php esc_html_e( 'الدولة واللغة والعملة', 'gt-marketplace-theme' ); ?></button>
            <div class="gt-navigation-panel__categories">
                <h3><?php esc_html_e( 'الأقسام', 'gt-marketplace-theme' ); ?></h3>
                <?php foreach ( $categories as $category ) : ?>
                    <a href="<?php echo esc_url( $category['url'] ); ?>"><?php echo esc_html( $category['name'] ); ?></a>
                <?php endforeach; ?>
                <?php if ( array() === $categories ) : ?>
                    <p><?php esc_html_e( 'لا توجد أقسام منشورة بعد.', 'gt-marketplace-theme' ); ?></p>
                <?php endif; ?>
            </div>
        </div>
    </aside>

    <aside id="gt-market-preferences" class="gt-navigation-panel" data-gt-panel role="dialog" aria-modal="true" hidden aria-hidden="true" aria-labelledby="gt-market-preferences-title">
        <div class="gt-navigation-panel__header">
            <h2 id="gt-market-preferences-title"><?php esc_html_e( 'إعدادات السوق', 'gt-marketplace-theme' ); ?></h2>
            <button class="gt-icon-button" type="button" data-gt-panel-close aria-label="<?php esc_attr_e( 'إغلاق إعدادات السوق', 'gt-marketplace-theme' ); ?>">
                <?php echo gt_marketplace_navigation_icon( 'close' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </button>
        </div>
        <div class="gt-navigation-panel__body">
            <dl class="gt-market-summary">
                <div><dt><?php esc_html_e( 'الدولة الحالية', 'gt-marketplace-theme' ); ?></dt><dd><?php echo esc_html( (string) $market['country'] ); ?></dd></div>
                <div><dt><?php esc_html_e( 'اللغة الحالية', 'gt-marketplace-theme' ); ?></dt><dd><?php echo esc_html( (string) $market['language'] ); ?></dd></div>
                <div><dt><?php esc_html_e( 'العملة الحالية', 'gt-marketplace-theme' ); ?></dt><dd><?php echo esc_html( '' !== $market['currency'] ? (string) $market['currency'] : __( 'غير محددة', 'gt-marketplace-theme' ) ); ?></dd></div>
            </dl>
            <div class="gt-navigation-state gt-navigation-state--info">
                <strong><?php esc_html_e( 'إعداد قابل للتوسع', 'gt-marketplace-theme' ); ?></strong>
                <p><?php esc_html_e( 'يعرض هذا الجزء إعدادات WooCommerce الحالية فقط. سيُفعّل تبديل الأسواق بعد بناء محرك الدول والعملات والسياسات.', 'gt-marketplace-theme' ); ?></p>
            </div>
        </div>
    </aside>

    <nav class="gt-mobile-bottom-navigation" aria-label="<?php esc_attr_e( 'التنقل السريع', 'gt-marketplace-theme' ); ?>">
        <a href="<?php echo esc_url( $urls['home'] ); ?>"><?php echo gt_marketplace_navigation_icon( 'home' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'الرئيسية', 'gt-marketplace-theme' ); ?></span></a>
        <button type="button" data-gt-panel-open="gt-mobile-navigation" aria-controls="gt-mobile-navigation" aria-expanded="false"><?php echo gt_marketplace_navigation_icon( 'categories' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'الأقسام', 'gt-marketplace-theme' ); ?></span></button>
        <button type="button" data-gt-search-focus><?php echo gt_marketplace_navigation_icon( 'search' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'البحث', 'gt-marketplace-theme' ); ?></span></button>
        <a href="<?php echo esc_url( $urls['account'] ); ?>"><?php echo gt_marketplace_navigation_icon( 'account' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'الحساب', 'gt-marketplace-theme' ); ?></span></a>
        <a class="gt-mobile-cart-entry" href="<?php echo esc_url( $urls['cart'] ); ?>"><?php echo gt_marketplace_navigation_icon( 'cart' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'السلة', 'gt-marketplace-theme' ); ?></span><span class="gt-cart-count" aria-label="<?php echo esc_attr( $cart_count_label ); ?>"><?php echo esc_html( (string) $cart_count ); ?></span></a>
    </nav>
    <?php

    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_global_header', 'gt_marketplace_render_global_header' );

/**
 * Render global site footer.
 */
function gt_marketplace_render_global_footer(): string {
    $urls        = gt_marketplace_navigation_urls();
    $privacy_url = get_privacy_policy_url();
    $year        = gmdate( 'Y' );

    ob_start();
    ?>
    <div class="gt-global-footer">
        <div class="gt-container gt-global-footer__grid">
            <section class="gt-global-footer__brand" aria-labelledby="gt-footer-brand-title">
                <h2 id="gt-footer-brand-title">GARHY TECH — GT Marketplace</h2>
                <p><?php esc_html_e( 'منصة تجارة إلكترونية إقليمية تُبنى على أساس الأمان والوضوح وقابلية التوسع.', 'gt-marketplace-theme' ); ?></p>
                <a href="<?php echo esc_url( home_url( '/about-gt-marketplace/' ) ); ?>"><?php esc_html_e( 'عن GT Marketplace', 'gt-marketplace-theme' ); ?></a>
            </section>

            <nav aria-labelledby="gt-footer-shop-title">
                <h2 id="gt-footer-shop-title"><?php esc_html_e( 'التسوق', 'gt-marketplace-theme' ); ?></h2>
                <a href="<?php echo esc_url( $urls['shop'] ); ?>"><?php esc_html_e( 'المتجر', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/deals/' ) ); ?>"><?php esc_html_e( 'العروض', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( $urls['cart'] ); ?>"><?php esc_html_e( 'سلة التسوق', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( $urls['account'] ); ?>"><?php esc_html_e( 'حسابي', 'gt-marketplace-theme' ); ?></a>
            </nav>

            <nav aria-labelledby="gt-footer-support-title">
                <h2 id="gt-footer-support-title"><?php esc_html_e( 'المساعدة', 'gt-marketplace-theme' ); ?></h2>
                <a href="<?php echo esc_url( home_url( '/help/' ) ); ?>"><?php esc_html_e( 'مركز المساعدة', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/shipping-policy/' ) ); ?>"><?php esc_html_e( 'الشحن والتوصيل', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/return-policy/' ) ); ?>"><?php esc_html_e( 'الإرجاع والاسترداد', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><?php esc_html_e( 'تواصل معنا', 'gt-marketplace-theme' ); ?></a>
            </nav>

            <nav aria-labelledby="gt-footer-business-title">
                <h2 id="gt-footer-business-title"><?php esc_html_e( 'الشركات والبائعون', 'gt-marketplace-theme' ); ?></h2>
                <a href="<?php echo esc_url( home_url( '/sell/' ) ); ?>"><?php esc_html_e( 'البيع على GT Marketplace', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/seller-terms/' ) ); ?>"><?php esc_html_e( 'شروط البائع', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/marketplace-rules/' ) ); ?>"><?php esc_html_e( 'قواعد المنصة', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/responsible-disclosure/' ) ); ?>"><?php esc_html_e( 'الإبلاغ الأمني المسؤول', 'gt-marketplace-theme' ); ?></a>
            </nav>
        </div>

        <div class="gt-container gt-global-footer__legal">
            <p>© <?php echo esc_html( $year ); ?> GARHY TECH — GT Marketplace</p>
            <nav aria-label="<?php esc_attr_e( 'الروابط القانونية', 'gt-marketplace-theme' ); ?>">
                <a href="<?php echo esc_url( home_url( '/terms/' ) ); ?>"><?php esc_html_e( 'الشروط', 'gt-marketplace-theme' ); ?></a>
                <?php if ( '' !== $privacy_url ) : ?>
                    <a href="<?php echo esc_url( $privacy_url ); ?>"><?php esc_html_e( 'الخصوصية', 'gt-marketplace-theme' ); ?></a>
                <?php endif; ?>
                <a href="<?php echo esc_url( home_url( '/cookies/' ) ); ?>"><?php esc_html_e( 'ملفات الارتباط', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( home_url( '/accessibility/' ) ); ?>"><?php esc_html_e( 'إمكانية الوصول', 'gt-marketplace-theme' ); ?></a>
            </nav>
        </div>
    </div>
    <?php

    return (string) ob_get_clean();
}
add_shortcode( 'gt_marketplace_global_footer', 'gt_marketplace_render_global_footer' );

/**
 * Keep cart counters current after an AJAX add-to-cart event.
 *
 * @param array<string,string> $fragments Existing WooCommerce fragments.
 * @return array<string,string>
 */
function gt_marketplace_navigation_cart_fragments( array $fragments ): array {
    $count = gt_marketplace_navigation_cart_count();
    /* translators: %d: Number of products in the shopping cart. */
    $cart_count_label = sprintf( __( '%d منتجات في السلة', 'gt-marketplace-theme' ), $count );

    $fragments['span.gt-cart-count'] = sprintf(
        '<span class="gt-cart-count" aria-label="%1$s">%2$d</span>',
        esc_attr( $cart_count_label ),
        $count
    );

    return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'gt_marketplace_navigation_cart_fragments' );
