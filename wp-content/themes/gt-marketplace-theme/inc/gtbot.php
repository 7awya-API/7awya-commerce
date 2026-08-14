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
        'window.GT_BOT_CONFIG=' . wp_json_encode(
            array(
                'endpoint' => esc_url_raw( rest_url( 'gt-marketplace/v1/assistant' ) ),
                'nonce'    => wp_create_nonce( 'wp_rest' ),
                'locale'   => determine_locale(),
            )
        ) . ';',
        'before'
    );
}
add_action( 'wp_enqueue_scripts', 'gt_marketplace_gtbot_assets', 45 );

/**
 * Render one global accessible floating assistant.
 */
function gt_marketplace_render_gtbot(): void {
    if ( is_admin() || ! function_exists( 'gt_marketplace_experience_media_url' ) ) {
        return;
    }

    $bot_image = gt_marketplace_experience_media_url( 'bot-2026-08' );
    $dialog_id = 'gt-bot-dialog';
    ?>
    <aside class="gt-bot" data-gt-bot>
        <button
            class="gt-bot__launcher"
            type="button"
            data-gt-bot-launcher
            aria-controls="<?php echo esc_attr( $dialog_id ); ?>"
            aria-expanded="false"
            aria-label="<?php echo esc_attr__( 'فتح مساعد GT Marketplace', 'gt-marketplace-theme' ); ?>"
        >
            <img
                src="<?php echo esc_url( $bot_image ); ?>"
                alt=""
                width="96"
                height="96"
                decoding="async"
            >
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
                    <img src="<?php echo esc_url( $bot_image ); ?>" alt="" width="48" height="48" decoding="async">
                    <div>
                        <strong id="gt-bot-title">GT BOT</strong>
                        <span><?php echo esc_html__( 'مساعد GT Marketplace', 'gt-marketplace-theme' ); ?></span>
                    </div>
                </div>
                <button class="gt-bot__close" type="button" data-gt-bot-close aria-label="<?php echo esc_attr__( 'إغلاق المساعد', 'gt-marketplace-theme' ); ?>">×</button>
            </header>

            <div class="gt-bot__conversation" data-gt-bot-conversation aria-live="polite">
                <div class="gt-bot__message gt-bot__message--assistant">
                    <p><?php echo esc_html__( 'مرحبًا، أنا GT BOT. أساعدك في البحث عن المنتجات، السلة، الحساب والطلبات أو أوصلك بالقسم المناسب.', 'gt-marketplace-theme' ); ?></p>
                </div>
            </div>

            <div class="gt-bot__products" data-gt-bot-products hidden></div>
            <div class="gt-bot__actions" data-gt-bot-actions>
                <button type="button" data-gt-bot-static-action="search"><?php echo esc_html__( 'البحث عن منتج', 'gt-marketplace-theme' ); ?></button>
                <a href="<?php echo esc_url( function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ) ); ?>"><?php echo esc_html__( 'السلة', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url() ); ?>"><?php echo esc_html__( 'الحساب', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( add_query_arg( 'gt_gtbot_contact', 'whatsapp', home_url( '/' ) ) ); ?>"><?php echo esc_html__( 'واتساب', 'gt-marketplace-theme' ); ?></a>
                <a href="<?php echo esc_url( add_query_arg( 'gt_gtbot_contact', 'phone', home_url( '/' ) ) ); ?>"><?php echo esc_html__( 'اتصال هاتفي', 'gt-marketplace-theme' ); ?></a>
            </div>

            <form class="gt-bot__composer" data-gt-bot-form>
                <label class="screen-reader-text" for="gt-bot-input"><?php echo esc_html__( 'اكتب رسالتك إلى GT BOT', 'gt-marketplace-theme' ); ?></label>
                <input
                    id="gt-bot-input"
                    type="text"
                    name="message"
                    maxlength="500"
                    autocomplete="off"
                    placeholder="<?php echo esc_attr__( 'اسأل عن منتج أو طلب...', 'gt-marketplace-theme' ); ?>"
                    data-gt-bot-input
                >
                <button type="submit" data-gt-bot-submit><?php echo esc_html__( 'إرسال', 'gt-marketplace-theme' ); ?></button>
            </form>
        </section>
    </aside>
    <?php
}
add_action( 'wp_footer', 'gt_marketplace_render_gtbot', 50 );
