<?php
/**
 * Requirements tests.
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Tests;

use GarhyTech\Marketplace\Support\Requirements;
use PHPUnit\Framework\TestCase;

final class RequirementsTest extends TestCase {
    public function test_php_requirement_boundary(): void {
        self::assertTrue( Requirements::isPhpSupported( '8.2.0' ) );
        self::assertFalse( Requirements::isPhpSupported( '8.1.99' ) );
    }

    public function test_wordpress_requirement_boundary(): void {
        self::assertTrue( Requirements::isWordPressSupported( '6.6' ) );
        self::assertFalse( Requirements::isWordPressSupported( '6.5.9' ) );
    }
}
