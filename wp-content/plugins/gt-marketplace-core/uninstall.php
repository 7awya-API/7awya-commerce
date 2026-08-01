<?php
/**
 * Plugin uninstall entry point.
 *
 * No persistent marketplace data is created during bootstrap.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
    exit;
}
