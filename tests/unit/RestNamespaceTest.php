<?php
/**
 * REST namespace tests.
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Tests;

use GarhyTech\Marketplace\Api\RestNamespace;
use PHPUnit\Framework\TestCase;

final class RestNamespaceTest extends TestCase {
    public function test_namespace_is_versioned_and_project_scoped(): void {
        self::assertSame( 'gt-marketplace/v1', RestNamespace::NAMESPACE );
    }
}
