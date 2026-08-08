<?php
/**
 * Supabase integration service registration.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Integrations\Supabase;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use WP_Error;

final class SupabaseIntegrationService implements ServiceInterface {
    private Configuration $configuration;
    private WebhookClient $client;

    public function __construct() {
        $this->configuration = new Configuration();
        $this->client        = new WebhookClient(
            $this->configuration,
            new WebhookSigner()
        );
    }

    public function register(): void {
        add_filter(
            'gt_marketplace_supabase_is_configured',
            array( $this, 'isConfigured' )
        );
        add_action(
            'gt_marketplace_supabase_dispatch_event',
            array( $this, 'dispatch' ),
            10,
            2
        );
    }

    public function isConfigured(): bool {
        return $this->configuration->isConfigured();
    }

    /**
     * Dispatch an explicitly requested integration event.
     *
     * @param array<string, mixed> $event Event envelope.
     * @return array<string, mixed>|WP_Error
     */
    public function dispatch( array $event, string $idempotencyKey ): array|WP_Error {
        $result = $this->client->send( $event, $idempotencyKey );

        if ( $result instanceof WP_Error ) {
            do_action(
                'gt_marketplace_supabase_dispatch_failed',
                $result,
                $event,
                $idempotencyKey
            );

            return $result;
        }

        do_action(
            'gt_marketplace_supabase_dispatch_succeeded',
            $result,
            $event,
            $idempotencyKey
        );

        return $result;
    }
}
