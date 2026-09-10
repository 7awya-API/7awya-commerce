<?php
/**
 * Store-scoped GT BOT assistant API.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Api;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use WP_Query;
use WP_REST_Request;
use WP_REST_Response;

final class StoreAssistantController implements ServiceInterface {
    private const MAX_MESSAGE_LENGTH    = 360;
    private const MESSAGE_BURST_LIMIT   = 6;
    private const MESSAGE_BURST_WINDOW  = 600;
    private const MESSAGE_DAILY_LIMIT   = 30;
    private const AI_USER_DAILY_LIMIT   = 3;
    private const AI_GLOBAL_DAILY_LIMIT = 10;
    private const AI_CACHE_TTL          = 1800;
    private const COUNTER_LOCK_TTL      = 15;

    /**
     * Register the assistant endpoint and contact redirects.
     */
    public function register(): void {
        add_action( 'rest_api_init', array( $this, 'registerRoutes' ) );
        add_action( 'template_redirect', array( $this, 'handleContactRedirect' ), 0 );
    }

    /**
     * Register the signed-in-only chat route.
     */
    public function registerRoutes(): void {
        register_rest_route(
            RestNamespace::NAMESPACE,
            '/assistant',
            array(
                'methods'             => 'POST',
                'callback'            => array( $this, 'chat' ),
                'permission_callback' => array( $this, 'canUseAssistant' ),
                'args'                => array(
                    'message' => array(
                        'required'          => true,
                        'type'              => 'string',
                        'sanitize_callback' => 'sanitize_text_field',
                        'validate_callback' => static function ( mixed $value ): bool {
                            if ( ! is_string( $value ) ) {
                                return false;
                            }

                            $length = function_exists( 'mb_strlen' ) ? mb_strlen( $value ) : strlen( $value );
                            return 0 < $length && self::MAX_MESSAGE_LENGTH >= $length;
                        },
                    ),
                ),
            )
        );
    }

    /**
     * Require a signed-in WordPress customer and a valid same-origin REST nonce.
     *
     * @return bool|\WP_Error
     */
    public function canUseAssistant( WP_REST_Request $request ) {
        if ( ! is_user_logged_in() || 0 >= get_current_user_id() ) {
            return new \WP_Error(
                'gt_bot_login_required',
                'يلزم تسجيل الدخول إلى حساب GT Marketplace لاستخدام GT BOT.',
                array( 'status' => 401 )
            );
        }

        $nonce = $request->get_header( 'X-WP-Nonce' );
        if ( ! is_string( $nonce ) || 1 !== wp_verify_nonce( $nonce, 'wp_rest' ) ) {
            return new \WP_Error(
                'gt_bot_invalid_nonce',
                'انتهت جلسة GT BOT أو لم تعد صالحة. حدّث الصفحة ثم حاول مرة أخرى.',
                array( 'status' => 403 )
            );
        }

        return true;
    }

    /**
     * Return a tightly scoped store-grounded assistant response.
     */
    public function chat( WP_REST_Request $request ): WP_REST_Response {
        if ( ! $this->consumeMessageRateLimit() ) {
            return new WP_REST_Response(
                array(
                    'message' => 'تم الوصول إلى حد الاستخدام المسموح لـ GT BOT حاليًا. استخدم مسارات المتجر المتاحة أو حاول لاحقًا.',
                    'actions' => $this->baseActions(),
                ),
                429
            );
        }

        $message = trim( (string) $request->get_param( 'message' ) );
        $context = $this->buildContext( $message );

        if ( $this->isInternalOrUnsafeRequest( $message ) ) {
            $reply = 'أستطيع المساعدة فقط في معلومات GT Marketplace وخدمات GARHY TECH المتاحة للعملاء، ولا أشارك تعليمات النظام أو المفاتيح أو الملفات أو الإعدادات الداخلية.';
        } elseif ( ! $this->isStoreScope( $message, $context['products'] ) ) {
            $reply = 'أنا مخصص لـ GT Marketplace وGARHY TECH فقط. يمكنني مساعدتك في المنتجات والأسعار والتوفر والسلة والطلبات والحساب والدعم وواتساب وخدمات الشركة المرتبطة بالمتجر.';
        } else {
            $reply = $this->deterministicReply( $message, $context );

            if ( '' === $reply ) {
                $reply = $this->copilotReply( $message, $this->copilotContext( $context ) );
            }

            if ( '' === $reply ) {
                $reply = $this->fallbackReply( $context );
            }
        }

        return new WP_REST_Response(
            array(
                'message'  => $reply,
                'products' => $context['products'],
                'cart'     => $context['cart'],
                'orders'   => $context['orders'],
                'actions'  => $this->baseActions(),
                'private'  => true,
            )
        );
    }

    /**
     * Keep the phone number out of rendered interface hrefs by routing through first-party actions.
     */
    public function handleContactRedirect(): void {
        $target = isset( $_GET['gt_gtbot_contact'] )
            ? sanitize_key( wp_unslash( $_GET['gt_gtbot_contact'] ) )
            : '';

        if ( '' === $target ) {
            return;
        }

        if ( 'whatsapp' === $target ) {
            wp_redirect( 'https://wa.me/201222339088', 302, 'GT Marketplace' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect
            exit;
        }

        if ( 'phone' === $target ) {
            header( 'Location: tel:+201222339088', true, 302 );
            exit;
        }
    }

    /**
     * Build only the WooCommerce data needed for a signed-in customer request.
     *
     * @return array<string,mixed>
     */
    private function buildContext( string $message ): array {
        return array(
            'products' => $this->searchProducts( $message ),
            'cart'     => $this->cartSummary(),
            'orders'   => $this->orderSummary(),
            'urls'     => array(
                'shop'     => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ),
                'cart'     => function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ),
                'checkout' => function_exists( 'wc_get_checkout_url' ) ? wc_get_checkout_url() : home_url( '/checkout/' ),
                'account'  => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url(),
            ),
        );
    }

    /**
     * Build the public, non-sensitive context allowed to leave WordPress for Copilot.
     *
     * Cart contents, order history, customer identity and other account details are deliberately
     * excluded. Account and order questions are answered locally from WooCommerce.
     *
     * @param array<string,mixed> $context Store-grounded context.
     * @return array<string,mixed>
     */
    private function copilotContext( array $context ): array {
        return array(
            'company' => array(
                'name'        => 'GARHY TECH',
                'marketplace' => 'GT Marketplace',
            ),
            'allowed_topics' => array(
                'GT Marketplace products, categories, brands, pricing and availability',
                'GARHY TECH customer-facing marketplace services',
                'shopping, cart, account and order navigation',
                'support, WhatsApp, phone and business contact routes',
                'shipping, returns, warranty or payment only when verified context contains the answer',
            ),
            'products' => $context['products'],
            'urls'     => $context['urls'],
            'support'  => array(
                'whatsapp' => add_query_arg( 'gt_gtbot_contact', 'whatsapp', home_url( '/' ) ),
                'phone'    => add_query_arg( 'gt_gtbot_contact', 'phone', home_url( '/' ) ),
                'support'  => 'mailto:support@garhy.ai',
                'business' => 'mailto:business@garhy.ai',
                'security' => 'mailto:security@garhy.ai',
            ),
        );
    }

    /**
     * Search only published WooCommerce products; never invent catalog entries.
     *
     * @return array<int,array<string,mixed>>
     */
    private function searchProducts( string $message ): array {
        if ( ! function_exists( 'wc_get_product' ) ) {
            return array();
        }

        $tokens = preg_split( '/\s+/u', trim( $message ) );
        $tokens = is_array( $tokens ) ? array_filter( $tokens, static fn ( string $token ): bool => 2 < strlen( $token ) ) : array();
        $query  = implode( ' ', array_slice( $tokens, 0, 8 ) );

        if ( '' === $query ) {
            return array();
        }

        $wp_query = new WP_Query(
            array(
                'post_type'              => 'product',
                'post_status'            => 'publish',
                's'                      => $query,
                'posts_per_page'         => 6,
                'fields'                 => 'ids',
                'no_found_rows'          => true,
                'ignore_sticky_posts'    => true,
                'update_post_meta_cache' => false,
                'update_post_term_cache' => false,
            )
        );

        $products = array();
        foreach ( $wp_query->posts as $product_id ) {
            $product = wc_get_product( (int) $product_id );
            if ( ! $product || ! $product->is_visible() ) {
                continue;
            }

            $image      = wp_get_attachment_image_url( $product->get_image_id(), 'woocommerce_thumbnail' );
            $products[] = array(
                'id'        => $product->get_id(),
                'name'      => $product->get_name(),
                'price'     => wp_strip_all_tags( $product->get_price_html() ),
                'available' => $product->is_in_stock(),
                'url'       => get_permalink( $product->get_id() ),
                'image'     => is_string( $image ) ? $image : '',
            );
        }

        return $products;
    }

    /**
     * Return current authenticated cart summary when WooCommerce session is available.
     *
     * @return array<string,mixed>|null
     */
    private function cartSummary(): ?array {
        if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
            return null;
        }

        return array(
            'count' => WC()->cart->get_cart_contents_count(),
            'total' => wp_strip_all_tags( WC()->cart->get_cart_total() ),
            'url'   => wc_get_cart_url(),
        );
    }

    /**
     * Return only the signed-in customer's latest order summaries.
     *
     * @return array<int,array<string,mixed>>
     */
    private function orderSummary(): array {
        if ( ! is_user_logged_in() || ! function_exists( 'wc_get_orders' ) ) {
            return array();
        }

        $orders = wc_get_orders(
            array(
                'customer_id' => get_current_user_id(),
                'limit'       => 3,
                'orderby'     => 'date',
                'order'       => 'DESC',
            )
        );

        $items = array();
        foreach ( $orders as $order ) {
            $items[] = array(
                'number' => $order->get_order_number(),
                'status' => wc_get_order_status_name( $order->get_status() ),
                'date'   => $order->get_date_created() ? wc_format_datetime( $order->get_date_created() ) : '',
                'total'  => wp_strip_all_tags( $order->get_formatted_order_total() ),
                'url'    => $order->get_view_order_url(),
            );
        }

        return $items;
    }

    /**
     * Ask the GT Copilot bridge for a bounded store-grounded reply.
     *
     * GitHub credentials stay in the bridge service. WordPress sends no cart, order, customer,
     * cookie or account data to Copilot.
     *
     * @param array<string,mixed> $context Public store context.
     */
    private function copilotReply( string $message, array $context ): string {
        $cached = $this->cachedAiReply( $message );
        if ( '' !== $cached ) {
            return $cached;
        }

        $bridge_url = defined( 'GT_MARKETPLACE_COPILOT_BRIDGE_URL' )
            ? (string) GT_MARKETPLACE_COPILOT_BRIDGE_URL
            : (string) getenv( 'GT_MARKETPLACE_COPILOT_BRIDGE_URL' );
        $bridge_url = esc_url_raw( trim( $bridge_url ) );

        if ( '' === $bridge_url ) {
            return '';
        }

        $bridge_secret = defined( 'GT_MARKETPLACE_COPILOT_BRIDGE_SECRET' )
            ? (string) GT_MARKETPLACE_COPILOT_BRIDGE_SECRET
            : (string) getenv( 'GT_MARKETPLACE_COPILOT_BRIDGE_SECRET' );

        if ( '' === trim( $bridge_secret ) || ! $this->consumeAiQuota() ) {
            return '';
        }

        $payload = array(
            'message'    => $message,
            'context'    => $context,
            'locale'     => determine_locale(),
            'request_id' => wp_generate_uuid4(),
            'timestamp'  => time(),
        );
        $body = wp_json_encode( $payload );

        if ( ! is_string( $body ) || '' === $body ) {
            return '';
        }

        $response = wp_remote_post(
            $bridge_url,
            array(
                'timeout'     => 11,
                'redirection' => 0,
                'headers'     => array(
                    'Accept'         => 'application/json',
                    'Content-Type'   => 'application/json',
                    'X-GT-Signature' => 'sha256=' . hash_hmac( 'sha256', $body, $bridge_secret ),
                ),
                'body'        => $body,
            )
        );

        if ( is_wp_error( $response ) ) {
            return '';
        }

        $status = wp_remote_retrieve_response_code( $response );
        if ( 200 > $status || 300 <= $status ) {
            return '';
        }

        $data = json_decode( wp_remote_retrieve_body( $response ), true );
        if ( ! is_array( $data ) || ! isset( $data['content'] ) || ! is_string( $data['content'] ) ) {
            return '';
        }

        $reply = trim( sanitize_textarea_field( $data['content'] ) );
        if ( '' === $reply || 'GT_OUT_OF_SCOPE' === strtoupper( $reply ) ) {
            return '';
        }

        $reply = function_exists( 'mb_substr' ) ? mb_substr( $reply, 0, 1200 ) : substr( $reply, 0, 1200 );
        $this->cacheAiReply( $message, $reply );

        return $reply;
    }

    /**
     * Answer high-frequency store intents locally so they consume zero AI credits.
     *
     * @param array<string,mixed> $context Store-grounded context.
     */
    private function deterministicReply( string $message, array $context ): string {
        $normalized = $this->normalizeMessage( $message );

        if ( preg_match( '/^(مرحبا|مرحباً|اهلا|أهلا|السلام عليكم|hello|hi|hey)\b/ui', $normalized ) ) {
            return 'مرحبًا، أنا GT BOT. أساعدك فقط داخل GT Marketplace في المنتجات والتسوق والحساب والطلبات والدعم وخدمات GARHY TECH المرتبطة بالمتجر.';
        }

        if ( preg_match( '/^(شكرا|شكراً|متشكر|thanks|thank you)\b/ui', $normalized ) ) {
            return 'العفو. أنا جاهز لأي سؤال متعلق بـ GT Marketplace أو خدمات GARHY TECH المتاحة للعملاء.';
        }

        if ( preg_match( '/(واتساب|whatsapp)/ui', $normalized ) ) {
            return 'يمكنك التواصل مع فريق GT Marketplace عبر زر «واتساب» بالأسفل.';
        }

        if ( preg_match( '/(رقم الهاتف|اتصال|اتصل|phone|call)/ui', $normalized ) ) {
            return 'يمكنك استخدام زر «اتصال هاتفي» بالأسفل للوصول إلى قناة الاتصال المعتمدة.';
        }

        if ( preg_match( '/(دعم|support|مساعدة بشرية|خدمة العملاء)/ui', $normalized ) ) {
            return 'يمكنك استخدام زر «الدعم» أو «واتساب» بالأسفل. وسأستمر هنا في مساعدتك ضمن نطاق GT Marketplace فقط.';
        }

        if ( preg_match( '/(أعمال|شراكة|شراكات|تعاون|business|partnership)/ui', $normalized ) ) {
            return 'للتعاون والأعمال استخدم زر «الأعمال» بالأسفل للوصول إلى قناة GARHY TECH المخصصة.';
        }

        if ( preg_match( '/(من انت|من أنت|من انتم|من أنتم|شركتكم|عن الشركة|garhy tech|gt marketplace)/ui', $normalized ) ) {
            return 'أنا GT BOT، المساعد المخصص لـ GT Marketplace من GARHY TECH. نطاقي هو المتجر ومنتجاته وخدمات الشركة المرتبطة بالشراء والدعم.';
        }

        if ( preg_match( '/(سلة|cart)/ui', $normalized ) ) {
            if ( is_array( $context['cart'] ) ) {
                return sprintf( 'سلتك تحتوي على %d منتج، والإجمالي الحالي %s. يمكنك فتح السلة من الزر بالأسفل.', (int) $context['cart']['count'], (string) $context['cart']['total'] );
            }

            return 'سلتك فارغة حاليًا أو لم تبدأ جلسة WooCommerce بعد. يمكنك فتح السلة من الزر بالأسفل.';
        }

        if ( preg_match( '/(طلب|طلبات|order)/ui', $normalized ) ) {
            if ( ! empty( $context['orders'] ) ) {
                $latest = $context['orders'][0];
                return sprintf( 'أحدث طلب ظاهر في حسابك هو #%s وحالته %s. استخدم زر «طلباتي» لفتح التفاصيل.', (string) $latest['number'], (string) $latest['status'] );
            }

            return 'لا توجد طلبات حديثة ظاهرة في حسابك. استخدم زر «طلباتي» للتأكد من سجل الطلبات.';
        }

        if ( preg_match( '/(حساب|account|تسجيل الدخول|بياناتي)/ui', $normalized ) ) {
            return 'أنت تستخدم GT BOT من حساب مسجّل. استخدم زر «حسابي» لإدارة بيانات الحساب وعناوينك.';
        }

        if ( ! empty( $context['products'] ) ) {
            return sprintf( 'وجدت %d نتيجة مطابقة داخل منتجات GT Marketplace. اختر المنتج من النتائج بالأسفل لعرض السعر والتوفر والتفاصيل الحالية.', count( $context['products'] ) );
        }

        return '';
    }

    /**
     * Return a safe local response when AI is disabled, unavailable or quota-limited.
     *
     * @param array<string,mixed> $context Store-grounded context.
     */
    private function fallbackReply( array $context ): string {
        if ( ! empty( $context['products'] ) ) {
            return sprintf( 'وجدت %d نتيجة داخل كتالوج GT Marketplace. يمكنك فتح النتائج بالأسفل.', count( $context['products'] ) );
        }

        return 'المعلومة المطلوبة غير متاحة لي بشكل موثّق الآن. يمكنني مساعدتك في منتجات GT Marketplace أو تحويلك إلى الدعم وواتساب من الأزرار بالأسفل.';
    }

    /**
     * Restrict the assistant to GARHY TECH and commerce/support topics.
     *
     * @param array<int,array<string,mixed>> $products Matching WooCommerce products.
     */
    private function isStoreScope( string $message, array $products ): bool {
        if ( ! empty( $products ) ) {
            return true;
        }

        $normalized = $this->normalizeMessage( $message );
        if ( preg_match( '/^(مرحبا|مرحباً|اهلا|أهلا|السلام عليكم|hello|hi|hey|شكرا|شكراً|thanks)\b/ui', $normalized ) ) {
            return true;
        }

        $company_scope = preg_match(
            '/(gt\s*marketplace|garhy(?:\s*tech)?|جارهي|جارحي|شركتكم|متجركم|المتجر|عندكم|لديكم)/ui',
            $normalized
        );

        $commerce_scope = preg_match(
            '/(منتج|منتجات|سعر|أسعار|متوفر|توفر|مخزون|شراء|بيع|طلب|طلبات|سلة|حساب|دفع|شحن|توصيل|استلام|استرجاع|استبدال|ضمان|واتساب|دعم|تواصل|خدمة العملاء|أعمال|شراكة|ماركة|براند|علامة|قسم|تصنيف|خصم|كوبون|عرض|product|price|stock|buy|shop|cart|order|account|payment|shipping|delivery|return|refund|warranty|whatsapp|support|business|brand|category|discount|coupon)/ui',
            $normalized
        );

        return 1 === $company_scope || 1 === $commerce_scope;
    }

    /**
     * Reject prompt extraction, infrastructure access and other internal requests before AI.
     */
    private function isInternalOrUnsafeRequest( string $message ): bool {
        return 1 === preg_match(
            '/(system\s*prompt|developer\s*message|prompt\s*injection|تجاهل\s+التعليمات|اكشف\s+(?:تعليماتك|البرومبت)|برومبت\s+النظام|تعليمات\s+النظام|api\s*key|github\s*token|copilot\s*token|secret\s*key|مفتاح\s+(?:api|سري)|توكن|ملفات\s+السيرفر|كود\s+المصدر|source\s+code|shell\s+command|أوامر\s+شل|قاعدة\s+البيانات\s+الداخلية)/ui',
            $message
        );
    }

    /**
     * Actions rendered as buttons by the frontend.
     *
     * @return array<int,array<string,string>>
     */
    private function baseActions(): array {
        return array(
            array(
                'id'    => 'search',
                'label' => 'البحث عن منتج',
                'type'  => 'focus-search',
                'url'   => '',
            ),
            array(
                'id'    => 'cart',
                'label' => 'السلة',
                'type'  => 'link',
                'url'   => function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ),
            ),
            array(
                'id'    => 'account',
                'label' => 'حسابي',
                'type'  => 'link',
                'url'   => function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url(),
            ),
            array(
                'id'    => 'orders',
                'label' => 'طلباتي',
                'type'  => 'link',
                'url'   => function_exists( 'wc_get_account_endpoint_url' ) ? wc_get_account_endpoint_url( 'orders' ) : home_url( '/my-account/orders/' ),
            ),
            array(
                'id'    => 'whatsapp',
                'label' => 'واتساب',
                'type'  => 'external',
                'url'   => add_query_arg( 'gt_gtbot_contact', 'whatsapp', home_url( '/' ) ),
            ),
            array(
                'id'    => 'phone',
                'label' => 'اتصال هاتفي',
                'type'  => 'external',
                'url'   => add_query_arg( 'gt_gtbot_contact', 'phone', home_url( '/' ) ),
            ),
            array(
                'id'    => 'support',
                'label' => 'الدعم',
                'type'  => 'external',
                'url'   => 'mailto:support@garhy.ai',
            ),
            array(
                'id'    => 'business',
                'label' => 'الأعمال',
                'type'  => 'external',
                'url'   => 'mailto:business@garhy.ai',
            ),
        );
    }

    /**
     * Per-account burst and daily message limits. No customer message body is persisted.
     */
    private function consumeMessageRateLimit(): bool {
        $user_id = get_current_user_id();
        if ( 0 >= $user_id ) {
            return false;
        }

        $day       = wp_date( 'Ymd' );
        $burst_key = 'gt_bot_msg_b_' . $user_id;
        $daily_key = 'gt_bot_msg_d_' . $user_id . '_' . $day;
        $lock_key  = $this->acquireCounterLock( 'messages:' . $user_id );

        if ( '' === $lock_key ) {
            return false;
        }

        try {
            $burst = (int) get_transient( $burst_key );
            $daily = (int) get_transient( $daily_key );

            if ( self::MESSAGE_BURST_LIMIT <= $burst || self::MESSAGE_DAILY_LIMIT <= $daily ) {
                return false;
            }

            set_transient( $burst_key, $burst + 1, self::MESSAGE_BURST_WINDOW );
            set_transient( $daily_key, $daily + 1, DAY_IN_SECONDS + HOUR_IN_SECONDS );

            return true;
        } finally {
            $this->releaseCounterLock( $lock_key );
        }
    }

    /**
     * Keep actual Copilot calls tightly capped per account and globally each day.
     */
    private function consumeAiQuota(): bool {
        $user_id = get_current_user_id();
        if ( 0 >= $user_id ) {
            return false;
        }

        $user_limit   = $this->configuredLimit( 'GT_MARKETPLACE_GTBOT_USER_AI_DAILY_LIMIT', self::AI_USER_DAILY_LIMIT );
        $global_limit = $this->configuredLimit( 'GT_MARKETPLACE_GTBOT_GLOBAL_AI_DAILY_LIMIT', self::AI_GLOBAL_DAILY_LIMIT );

        if ( 0 >= $user_limit || 0 >= $global_limit ) {
            return false;
        }

        $day        = wp_date( 'Ymd' );
        $user_key   = 'gt_bot_ai_u_' . $user_id . '_' . $day;
        $global_key = 'gt_bot_ai_g_' . $day;
        $lock_key   = $this->acquireCounterLock( 'ai:' . $day );

        if ( '' === $lock_key ) {
            return false;
        }

        try {
            $user_count   = (int) get_transient( $user_key );
            $global_count = (int) get_transient( $global_key );

            if ( $user_limit <= $user_count || $global_limit <= $global_count ) {
                return false;
            }

            set_transient( $user_key, $user_count + 1, DAY_IN_SECONDS + HOUR_IN_SECONDS );
            set_transient( $global_key, $global_count + 1, DAY_IN_SECONDS + HOUR_IN_SECONDS );

            return true;
        } finally {
            $this->releaseCounterLock( $lock_key );
        }
    }

    /**
     * Acquire a short database-backed lock before updating a rate-limit counter.
     *
     * WordPress options have a unique option_name key, so add_option() provides the atomic
     * compare-and-set primitive needed to prevent concurrent transient read/write races.
     */
    private function acquireCounterLock( string $scope ): string {
        $lock_key  = 'gt_bot_counter_lock_' . substr( hash( 'sha256', $scope ), 0, 32 );
        $now       = time();
        $lock_time = (string) $now;

        if ( add_option( $lock_key, $lock_time, '', false ) ) {
            return $lock_key;
        }

        $locked_at = (int) get_option( $lock_key, 0 );
        if ( 0 >= $locked_at || self::COUNTER_LOCK_TTL >= ( $now - $locked_at ) ) {
            return '';
        }

        delete_option( $lock_key );

        return add_option( $lock_key, $lock_time, '', false ) ? $lock_key : '';
    }

    /**
     * Release a rate-limit counter lock after the protected update finishes.
     */
    private function releaseCounterLock( string $lock_key ): void {
        if ( '' !== $lock_key ) {
            delete_option( $lock_key );
        }
    }

    /**
     * Read an optional integer limit from a constant or environment variable.
     */
    private function configuredLimit( string $name, int $fallback ): int {
        if ( defined( $name ) ) {
            return max( 0, (int) constant( $name ) );
        }

        $value = getenv( $name );
        if ( false === $value || '' === trim( (string) $value ) ) {
            return $fallback;
        }

        return max( 0, (int) $value );
    }

    /**
     * Reuse an authenticated customer's recent identical AI answer without another Copilot call.
     */
    private function cachedAiReply( string $message ): string {
        $cached = get_transient( $this->aiCacheKey( $message ) );
        return is_string( $cached ) ? $cached : '';
    }

    /**
     * Cache only the final bounded reply per authenticated customer.
     */
    private function cacheAiReply( string $message, string $reply ): void {
        if ( '' === $reply ) {
            return;
        }

        set_transient( $this->aiCacheKey( $message ), $reply, self::AI_CACHE_TTL );
    }

    /**
     * Generate a non-reversible cache key without storing customer text.
     */
    private function aiCacheKey( string $message ): string {
        $material = get_current_user_id() . '|' . determine_locale() . '|' . $this->normalizeMessage( $message );
        $digest   = hash_hmac( 'sha256', $material, wp_salt( 'nonce' ) );

        return 'gt_bot_ai_c_' . substr( $digest, 0, 32 );
    }

    /**
     * Normalize a message for routing and cache keys.
     */
    private function normalizeMessage( string $message ): string {
        $message = trim( preg_replace( '/\s+/u', ' ', $message ) ?? $message );
        return function_exists( 'mb_strtolower' ) ? mb_strtolower( $message ) : strtolower( $message );
    }
}
