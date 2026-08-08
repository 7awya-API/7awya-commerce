<?php
/**
 * REST API namespace foundation.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Api;

use GarhyTech\Marketplace\Contracts\ServiceInterface;

final class RestNamespace implements ServiceInterface {
    public const NAMESPACE = 'gt-marketplace/v1';

    public function register(): void {
        add_action( 'rest_api_init', array( $this, 'announce' ) );
    }

    public function announce(): void {
        /**
         * Fires when future GT Marketplace REST routes may be registered.
         *
         * No routes are exposed during bootstrap. Every future route must define
         * a permission callback and validate all request data.
         */
        do_action( 'gt_marketplace_core_rest_ready', self::NAMESPACE );
    }
}
