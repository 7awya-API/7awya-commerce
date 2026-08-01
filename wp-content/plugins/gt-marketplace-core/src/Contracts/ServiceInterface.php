<?php
/**
 * Service contract.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Contracts;

interface ServiceInterface {
    public function register(): void;
}
