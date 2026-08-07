<?php
/**
 * Plugin lifecycle.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace;

use GarhyTech\Marketplace\Infrastructure\ServiceRegistry;
use GarhyTech\Marketplace\Localization\LocalizationService;
use GarhyTech\Marketplace\Notifications\EmailApiClient;
use GarhyTech\Marketplace\Notifications\EmailVerificationService;
use GarhyTech\Marketplace\Notifications\OtpService;
use GarhyTech\Marketplace\Notifications\PasswordNotificationService;
use GarhyTech\Marketplace\Notifications\WooCommerceNotificationService;
use GarhyTech\Marketplace\Support\Requirements;

final class Plugin {
    /**
     * Activate the plugin after validating hard requirements.
     */
    public static function activate(): void {
        global $wp_version;

        if ( ! Requirements::isPhpSupported( PHP_VERSION ) || ! Requirements::isWordPressSupported( (string) $wp_version ) ) {
            deactivate_plugins( plugin_basename( GT_MARKETPLACE_CORE_FILE ) );
            wp_die(
                esc_html__( 'GT Marketplace Core requires WordPress 6.6 or later and PHP 8.2 or later.', 'gt-marketplace-core' ),
                esc_html__( 'Plugin requirements not met', 'gt-marketplace-core' ),
                array( 'back_link' => true )
            );
        }
    }

    /**
     * Boot services when requirements are available.
     */
    public static function boot(): void {
        $registry    = new ServiceRegistry();
        $emailClient = new EmailApiClient();

        $registry->add( new LocalizationService() );
        $registry->add( new EmailVerificationService( $emailClient ) );
        $registry->add( new OtpService( $emailClient ) );
        $registry->add( new PasswordNotificationService( $emailClient ) );

        if ( Requirements::isWooCommerceAvailable() ) {
            $registry->add( new WooCommerceNotificationService( $emailClient ) );
        }

        $registry->registerAll();

        if ( ! Requirements::isWooCommerceAvailable() ) {
            add_action( 'admin_notices', array( self::class, 'woocommerceNotice' ) );
            return;
        }

        /**
         * Fires after GT Marketplace Core has passed its initial requirements.
         */
        do_action( 'gt_marketplace_core_loaded' );
    }

    /**
     * Display a safe dependency notice.
     */
    public static function woocommerceNotice(): void {
        if ( ! current_user_can( 'activate_plugins' ) ) {
            return;
        }

        printf(
            '<div class="notice notice-warning"><p>%s</p></div>',
            esc_html__( 'GT Marketplace Core requires WooCommerce. Marketplace services remain disabled until WooCommerce is active.', 'gt-marketplace-core' )
        );
    }
}
