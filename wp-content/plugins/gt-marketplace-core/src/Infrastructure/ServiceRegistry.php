<?php
/**
 * Service registry.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Infrastructure;

use GarhyTech\Marketplace\Contracts\ServiceInterface;

final class ServiceRegistry {
    /** @var list<ServiceInterface> */
    private array $services = array();

    public function add( ServiceInterface $service ): void {
        $this->services[] = $service;
    }

    public function registerAll(): void {
        foreach ( $this->services as $service ) {
            $service->register();
        }
    }
}
