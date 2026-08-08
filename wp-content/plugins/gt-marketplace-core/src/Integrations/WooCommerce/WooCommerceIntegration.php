<?php
/**
 * WooCommerce integration boundary.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Integrations\WooCommerce;

use GarhyTech\Marketplace\Contracts\ServiceInterface;

final class WooCommerceIntegration implements ServiceInterface {
    public function register(): void {
        add_action( 'woocommerce_init', array( $this, 'announceReady' ) );
    }

    public function announceReady(): void {
        do_action( 'gt_marketplace_core_woocommerce_ready' );
    }
}
