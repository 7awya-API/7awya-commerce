<?php
/**
 * Localization service.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Localization;

use GarhyTech\Marketplace\Contracts\ServiceInterface;

final class LocalizationService implements ServiceInterface {
    public function register(): void {
        add_action( 'init', array( $this, 'loadTextDomain' ) );
    }

    public function loadTextDomain(): void {
        load_plugin_textdomain(
            'gt-marketplace-core',
            false,
            dirname( plugin_basename( GT_MARKETPLACE_CORE_FILE ) ) . '/languages'
        );
    }
}
