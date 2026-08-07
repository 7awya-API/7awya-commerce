<?php
/**
 * WooCommerce transactional notification bridge.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Notifications;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use WC_Order;

final class WooCommerceNotificationService implements ServiceInterface {
    private const ORDER_SENT_META   = '_gt_email_order_confirmation_sent';
    private const PAYMENT_SENT_META = '_gt_email_payment_confirmation_sent';

    public function __construct( private readonly EmailApiClient $client ) {
    }

    public function register(): void {
        add_action( 'woocommerce_order_status_processing', array( $this, 'sendOrderConfirmation' ), 1, 1 );
        add_action( 'woocommerce_payment_complete', array( $this, 'sendPaymentConfirmation' ), 20, 1 );
        add_filter( 'woocommerce_email_enabled_customer_processing_order', array( $this, 'maybeDisableCoreProcessingEmail' ), 10, 2 );
    }

    public function sendOrderConfirmation( int $orderId ): void {
        $order = wc_get_order( $orderId );
        if ( ! $order instanceof WC_Order || $this->wasSent( $order, self::ORDER_SENT_META ) ) {
            return;
        }

        $email = $order->get_billing_email();
        if ( false === is_email( $email ) ) {
            return;
        }

        $sent = $this->client->send(
            $email,
            'order_confirmation',
            array(
                'name'        => $this->customerName( $order ),
                'orderNumber' => $order->get_order_number(),
                'amount'      => $order->get_total(),
                'currency'    => $order->get_currency(),
                'orderUrl'    => $order->get_view_order_url(),
            )
        );

        if ( $sent ) {
            $this->markSent( $order, self::ORDER_SENT_META );
        }
    }

    public function sendPaymentConfirmation( int $orderId ): void {
        $order = wc_get_order( $orderId );
        if ( ! $order instanceof WC_Order || $this->wasSent( $order, self::PAYMENT_SENT_META ) ) {
            return;
        }

        $email = $order->get_billing_email();
        if ( false === is_email( $email ) ) {
            return;
        }

        $reference = trim( (string) $order->get_transaction_id() );
        if ( '' === $reference ) {
            $reference = $order->get_order_number();
        }

        $sent = $this->client->send(
            $email,
            'payment_confirmation',
            array(
                'name'       => $this->customerName( $order ),
                'reference'  => $reference,
                'amount'     => $order->get_total(),
                'currency'   => $order->get_currency(),
                'paymentUrl' => $order->get_view_order_url(),
            )
        );

        if ( $sent ) {
            $this->markSent( $order, self::PAYMENT_SENT_META );
        }
    }

    /**
     * Disable WooCommerce's processing-order email only after our branded order email succeeded.
     *
     * This preserves WooCommerce as an automatic fallback when Cloudflare is unavailable.
     *
     * @param mixed $order Email object order argument.
     */
    public function maybeDisableCoreProcessingEmail( bool $enabled, $order ): bool {
        if ( ! $enabled || ! $order instanceof WC_Order ) {
            return $enabled;
        }

        return ! $this->wasSent( $order, self::ORDER_SENT_META );
    }

    private function customerName( WC_Order $order ): string {
        $name = trim( $order->get_formatted_billing_full_name() );

        return '' !== $name ? $name : __( 'GARHY TECH customer', 'gt-marketplace-core' );
    }

    private function wasSent( WC_Order $order, string $metaKey ): bool {
        return '' !== (string) $order->get_meta( $metaKey, true );
    }

    private function markSent( WC_Order $order, string $metaKey ): void {
        $order->update_meta_data( $metaKey, (string) time() );
        $order->save_meta_data();
    }
}
