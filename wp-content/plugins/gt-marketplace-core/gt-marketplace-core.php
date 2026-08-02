<?php
/**
 * Plugin Name: GT Marketplace Core
 * Plugin URI: https://garhy.ai
 * Description: Core marketplace services and integration architecture for GT Marketplace by GARHY TECH.
 * Version: 0.1.0
 * Requires at least: 6.6
 * Requires PHP: 8.2
 * Requires Plugins: woocommerce
 * Author: GARHY TECH
 * Author URI: https://garhy.ai
 * Text Domain: gt-marketplace-core
 * Domain Path: /languages
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

const GT_MARKETPLACE_CORE_FILE    = __FILE__;
const GT_MARKETPLACE_CORE_PATH    = __DIR__;
const GT_MARKETPLACE_CORE_VERSION = '0.1.0';

$autoload = GT_MARKETPLACE_CORE_PATH . '/vendor/autoload.php';
if ( is_readable( $autoload ) ) {
    require_once $autoload;
} else {
    spl_autoload_register(
        static function ( string $class_name ): void {
            $prefix = 'GarhyTech\\Marketplace\\';
            if ( ! str_starts_with( $class_name, $prefix ) ) {
                return;
            }

            $relative = substr( $class_name, strlen( $prefix ) );
            $path     = GT_MARKETPLACE_CORE_PATH . '/src/' . str_replace( '\\', '/', $relative ) . '.php';
            if ( is_readable( $path ) ) {
                require_once $path;
            }
        }
    );
}

register_activation_hook( __FILE__, array( GarhyTech\Marketplace\Plugin::class, 'activate' ) );
register_deactivation_hook( __FILE__, array( GarhyTech\Marketplace\Plugin::class, 'deactivate' ) );
add_action( 'plugins_loaded', array( GarhyTech\Marketplace\Plugin::class, 'boot' ), 20 );
