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
     * @param string $restNamespace REST namespace announced by RestNamespace.
     */
    public function registerRoutes( string $restNamespace ): void {
        register_rest_route(
            $restNamespace,
            '/payment-methods',
            array(
                'methods'             => 'GET',
                'callback'            => array( $this, 'getPaymentMethods' ),
                'permission_callback' => '__return_true',
            )
        );
    }

    /**
     * Return only non-sensitive presentation/capability data for enabled gateways.
     *
     * Secrets, credentials, settings arrays and gateway internals are never
     * serialized. Third-party gateways are not considered headless-ready merely
     * because they are enabled; they must opt in through the documented filter
     * after a storefront adapter is implemented and reviewed.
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

            $requires_fields       = ! empty( $gateway->has_fields );
            $core_no_field_gateway = in_array( $id, array( 'cod', 'bacs', 'cheque' ), true );
            $default_supported     = $core_no_field_gateway && ! $requires_fields;

            /**
             * Declare a payment gateway safe for the headless checkout adapter.
             *
             * Third-party gateway integrations should return true only after
             * implementing their required payment_data/tokenization flow in the
             * TanStack storefront.
             *
             * @param bool   $supported Default support decision.
             * @param string $id        WooCommerce gateway ID.
             * @param object $gateway   Gateway instance; never serialized.
             */
            $headless_supported = (bool) apply_filters(
                'gt_marketplace_headless_payment_gateway_supported',
                $default_supported,
                $id,
                $gateway
            );

            $methods[] = array(
                'id'                 => $id,
                'title'              => $title,
                'description'        => $description,
                'requires_fields'    => $requires_fields,
                'headless_supported' => $headless_supported,
            );
        }

        $response = new WP_REST_Response( $methods, 200 );
        $response->header( 'Cache-Control', 'no-store, max-age=0' );
        return $response;
    }
}
