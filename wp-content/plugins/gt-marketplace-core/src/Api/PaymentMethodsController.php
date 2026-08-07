<?php
/**
 * Public checkout payment-method discovery for the headless storefront.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Api;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use WP_REST_Request;
use WP_REST_Response;

final class PaymentMethodsController implements ServiceInterface {
    /**
     * Register after the plugin REST namespace has been announced.
     */
    public function register(): void {
        add_action( 'gt_marketplace_core_rest_ready', array( $this, 'registerRoutes' ) );
    }

    /**
     * Register public, read-only payment method discovery.
     *
     * @param string $namespace REST namespace announced by RestNamespace.
     */
    public function registerRoutes( string $namespace ): void {
        register_rest_route(
            $namespace,
            '/payment-methods',
            array(
                'methods'             => 'GET',
                'callback'            => array( $this, 'getPaymentMethods' ),
                'permission_callback' => '__return_true',
            )
        );
    }

    /**
     * Return only non-sensitive presentation data for enabled gateways.
     *
     * Secrets, credentials, settings arrays and gateway internals are never
     * serialized into this response. `requires_fields` is safe capability
     * metadata used by the headless storefront to avoid pretending a gateway
     * is usable before its field/tokenization adapter exists.
     */
    public function getPaymentMethods( WP_REST_Request $request ): WP_REST_Response {
        unset( $request );

        if ( ! function_exists( 'WC' ) || null === WC()->payment_gateways() ) {
            return new WP_REST_Response( array(), 200 );
        }

        $methods = array();
        foreach ( WC()->payment_gateways()->payment_gateways() as $gateway ) {
            if ( ! is_object( $gateway ) || 'yes' !== $gateway->enabled ) {
                continue;
            }

            $id = isset( $gateway->id ) ? sanitize_key( (string) $gateway->id ) : '';
            if ( '' === $id ) {
                continue;
            }

            $title = method_exists( $gateway, 'get_title' )
                ? wp_strip_all_tags( (string) $gateway->get_title() )
                : $id;

            $description = method_exists( $gateway, 'get_description' )
                ? wp_strip_all_tags( (string) $gateway->get_description() )
                : '';

            $methods[] = array(
                'id'              => $id,
                'title'           => $title,
                'description'     => $description,
                'requires_fields' => ! empty( $gateway->has_fields ),
            );
        }

        $response = new WP_REST_Response( $methods, 200 );
        $response->header( 'Cache-Control', 'no-store, max-age=0' );
        return $response;
    }
}
