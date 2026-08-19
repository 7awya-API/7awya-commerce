<?php
/**
 * GT BOT floating store assistant interface.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Build the frontend integration adapter without inventing unavailable services.
 *
 * @return array<string,mixed>
 */
function gt_marketplace_gtbot_config(): array {
    $authenticated = is_user_logged_in();
    $default_endpoint = $authenticated && class_exists( 'GarhyTech\\Marketplace\\Api\\StoreAssistantController' )
        ? rest_url( 'gt-marketplace/v1/assistant' )
        : '';

    /**
     * Allow an integration to replace the first-party assistant endpoint when required.
     *
     * @param string $endpoint HTTPS/first-party endpoint URL.
     */
    $assistant_endpoint = (string) apply_filters( 'gt_marketplace_gtbot_endpoint', $default_endpoint );
    $assistant_endpoint = $authenticated && '' !== $assistant_endpoint ? esc_url_raw( $assistant_endpoint ) : '';

    $cart_url    = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' );
    $account_url = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url();
    $routes      = array();

    if ( $authenticated ) {
        $routes = array(
            array(
                'type'  => 'focus-search',
                'label' => __( 'البحث عن منتج', 'gt-marketplace-theme' ),
            ),
            array(
                'type'  => 'internal',
                'label' => __( 'السلة', 'gt-marketplace-theme' ),
                'url'   => $cart_url,
            ),
            array(
                'type'  => 'internal',
                'label' => __( 'حسابي', 'gt-marketplace-theme' ),
                'url'   => $account_url,
            ),
        );

        if ( function_exists( 'wc_get_account_endpoint_url' ) ) {
            $orders_url = wc_get_account_endpoint_url( 'orders' );
            if ( is_string( $orders_url ) && '' !== $orders_url ) {
                $routes[] = array(
                    'type'  => 'internal',
                    'label' => __( 'طلباتي', 'gt-marketplace-theme' ),
                    'url'   => $orders_url,
                );
            }
        }
    } else {
        $routes[] = array(
            'type'  => 'internal',
            'label' => __( 'تسجيل الدخول / إنشاء حساب', 'gt-marketplace-theme' ),
            'url'   => $account_url,
        );
    }

    /**
     * Add verified human-support/escalation destinations only inside an authenticated session.
     *
     * @param array<int,array<string,string>> $routes Support routes.
     */
    $support_routes = $authenticated
        ? apply_filters( 'gt_marketplace_gtbot_support_routes', array() )
        : array();

    if ( is_array( $support_routes ) ) {
        foreach ( $support_routes as $route ) {
            if ( ! is_array( $route ) ) {
                continue;
            }

            $label = sanitize_text_field( (string) ( $route['label'] ?? '' ) );
            $url   = esc_url_raw( (string) ( $route['url'] ?? '' ) );
            if ( '' === $label || '' === $url ) {
                continue;
            }

            $routes[] = array(
                'type'  => sanitize_key( (string) ( $route['type'] ?? 'external' ) ),
                'label' => $label,
                'url'   => $url,
            );
        }
    }

    $products_endpoint = $authenticated && class_exists( 'WooCommerce' ) ? rest_url( 'wc/store/v1/products' ) : '';
    $categories_endpoint = $authenticated && class_exists( 'WooCommerce' ) ? rest_url( 'wc/store/v1/products/categories' ) : '';

    return array(
        'authenticated' => $authenticated,
        'endpoint'      => $assistant_endpoint,
        'nonce'         => $authenticated ? wp_create_nonce( 'wp_rest' ) : '',
        'locale'        => determine_locale(),
        'accountUrl'    => esc_url_raw( (string) $account_url ),
        'adapters'      => array(
            'assistant'  => $assistant_endpoint,
            'products'   => '' !== $products_endpoint ? esc_url_raw( $products_endpoint ) : '',
            'categories' => '' !== $categories_endpoint ? esc_url_raw( $categories_endpoint ) : '',
        ),
        'routes'        => $routes,
        'capabilities'  => array(
            'assistant'  => $authenticated && '' !== $assistant_endpoint,
            'products'   => $authenticated && '' !== $products_endpoint,
            'categories' => $authenticated && '' !== $categories_endpoint,
            'orders'     => $authenticated && function_exists( 'wc_get_account_endpoint_url' ),
            'support'    => $authenticated && is_array( $support_routes ) && array() !== $support_routes,
        ),
        'labels'        => array(
            'loginRequired' => __( 'GT BOT متاح لأعضاء GT Marketplace فقط. سجّل الدخول أو أنشئ حسابًا أولًا لاستخدام المساعد.', 'gt-marketplace-theme' ),
            'scopeNotice'   => __( 'GT BOT مخصص لأسئلة GARHY TECH وGT Marketplace والمنتجات والطلبات والدعم فقط.', 'gt-marketplace-theme' ),
            'offline'       => __( 'المساعد الذكي غير متاح الآن. ما زالت مسارات المتجر والدعم متاحة داخل حسابك.', 'gt-marketplace-theme' ),
            'searching'     => __( 'جاري مراجعة بيانات GT Marketplace…', 'gt-marketplace-theme' ),
            'noProducts'    => __( 'لم أجد منتجات مطابقة في الكتالوج الحالي.', 'gt-marketplace-theme' ),
        ),
    );
}

/**
 * Enqueue GT BOT assets globally.
 */
function gt_marketplace_gtbot_assets(): void {
    if ( is_admin() ) {
        return;
    }

    $theme   = wp_get_theme();
    $version = (string) $theme->get( 'Version' );

    wp_enqueue_style(
        'gt-marketplace-gtbot',
        get_theme_file_uri( 'assets/css/gtbot.css' ),
        array( 'gt-marketplace-experience' ),
        $version
    );

    wp_enqueue_script(
        'gt-marketplace-gtbot',
        get_theme_file_uri( 'assets/js/gtbot.js' ),
        array( 'gt-marketplace-experience' ),
        $version,
        true
    );

    wp_add_inline_script(
        'gt-marketplace-gtbot',
        'window.GT_BOT_CONFIG=' . wp_json_encode( gt_marketplace_gtbot_config() ) . ';',
        'before'
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_gtbot_assets', 45 );

/**
 * Render one global accessible floating assistant.
 */
function gt_marketplace_render_gtbot(): void {
    if ( is_admin() ) {
        return;
    }

    $config        = gt_marketplace_gtbot_config();
    $authenticated = ! empty( $config['authenticated'] );
    $launcher_image = function_exists( 'gt_marketplace_reference_asset_url' )
        ? gt_marketplace_reference_asset_url( 'bot_float' )
        : '';
    $panel_image = function_exists( 'gt_marketplace_reference_asset_url' )
        ? gt_marketplace_reference_asset_url( 'bot' )
        : '';

    if ( '' === $launcher_image && function_exists( 'gt_marketplace_experience_media_url' ) ) {
        $launcher_image = gt_marketplace_experience_media_url( 'bot-2026-08' );
    }
    if ( '' === $panel_image ) {
        $panel_image = $launcher_image;
    }

    $dialog_id = 'gt-bot-dialog';
    ?>
    <aside class="gt-bot" data-gt-bot data-gt-bot-authenticated="<?php echo $authenticated ? 'true' : 'false'; ?>">
        <button
            class="gt-bot__launcher"
            type="button"
            data-gt-bot-launcher
            aria-controls="<?php echo esc_attr( $dialog_id ); ?>"
            aria-expanded="false"
            aria-label="<?php echo esc_attr__( 'فتح مساعد GT Marketplace', 'gt-marketplace-theme' ); ?>"
        >
            <?php if ( '' !== $launcher_image ) : ?>
                <img src="<?php echo esc_url( $launcher_image ); ?>" alt="" width="96" height="96" decoding="async">
            <?php endif; ?>
            <span class="gt-bot__launcher-status" aria-hidden="true"></span>
        </button>

        <section
            id="<?php echo esc_attr( $dialog_id ); ?>"
            class="gt-bot__panel"
            data-gt-bot-panel
            role="dialog"
            aria-modal="false"
            aria-labelledby="gt-bot-title"
            hidden
        >
            <header class="gt-bot__header">
                <div class="gt-bot__identity">
                    <?php if ( '' !== $panel_image ) : ?>
                        <img src="<?php echo esc_url( $panel_image ); ?>" alt="" width="48" height="48" decoding="async">
                    <?php endif; ?>
                    <div>
                        <strong id="gt-bot-title">GT BOT</strong>
                        <span><?php echo esc_html__( 'مساعد GT Marketplace', 'gt-marketplace-theme' ); ?></span>
                    </div>
                </div>
                <button class="gt-bot__close" type="button" data-gt-bot-close aria-label="<?php echo esc_attr__( 'إغلاق المساعد', 'gt-marketplace-theme' ); ?>">×</button>
            </header>

            <div class="gt-bot__conversation" data-gt-bot-conversation aria-live="polite">
                <div class="gt-bot__message gt-bot__message--assistant">
                    <?php if ( $authenticated ) : ?>
                        <p><?php echo esc_html( (string) $config['labels']['scopeNotice'] ); ?></p>
                    <?php else : ?>
                        <p><?php echo esc_html( (string) $config['labels']['loginRequired'] ); ?></p>
                    <?php endif; ?>
                </div>
            </div>

            <?php if ( $authenticated ) : ?>
                <div class="gt-bot__products" data-gt-bot-products hidden></div>
            <?php endif; ?>

            <div class="gt-bot__actions" data-gt-bot-actions>
                <?php foreach ( $config['routes'] as $route ) : ?>
                    <?php if ( 'focus-search' === ( $route['type'] ?? '' ) ) : ?>
                        <button type="button" data-gt-bot-static-action="search"><?php echo esc_html( (string) $route['label'] ); ?></button>
                    <?php elseif ( ! empty( $route['url'] ) ) : ?>
                        <a href="<?php echo esc_url( (string) $route['url'] ); ?>"><?php echo esc_html( (string) $route['label'] ); ?></a>
                    <?php endif; ?>
                <?php endforeach; ?>
            </div>

            <?php if ( $authenticated ) : ?>
                <form class="gt-bot__composer" data-gt-bot-form>
                    <label class="screen-reader-text" for="gt-bot-input"><?php echo esc_html__( 'اكتب رسالتك إلى GT BOT', 'gt-marketplace-theme' ); ?></label>
                    <input
                        id="gt-bot-input"
                        type="text"
                        name="message"
                        maxlength="360"
                        autocomplete="off"
                        placeholder="<?php echo esc_attr__( 'اسأل عن GT Marketplace أو منتجاته وخدماته...', 'gt-marketplace-theme' ); ?>"
                        data-gt-bot-input
                    >
                    <button type="submit" data-gt-bot-submit><?php echo esc_html__( 'إرسال', 'gt-marketplace-theme' ); ?></button>
                </form>
            <?php endif; ?>
        </section>
    </aside>
    <?php
}
// WordPress prints enqueued footer scripts from wp_footer at priority 20. Render
// the assistant markup first so gtbot.js can bind to the real launcher/panel
// instead of executing against a DOM that does not contain the assistant yet.
add_action( 'wp_footer', 'gt_marketplace_render_gtbot', 5 );
