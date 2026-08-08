<?php
/**
 * Cloudflare transactional email API client.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Notifications;

use GarhyTech\Marketplace\Support\EmailConfig;

final class EmailApiClient {
    /** @var list<string> */
    private const TEMPLATES = array(
        'welcome',
        'email_verification',
        'otp',
        'password_reset',
        'password_changed',
        'login_alert',
        'order_confirmation',
        'payment_confirmation',
        'invoice',
        'shipping_update',
        'security_alert',
        'general_notification',
    );

    /**
     * Check whether the runtime can deliver through the Cloudflare Worker.
     */
    public function isConfigured(): bool {
        return EmailConfig::isConfigured();
    }

    /**
     * Send one named GARHY TECH email template.
     *
     * Recipient addresses and payload data are intentionally never logged here.
     *
     * @param array<string, mixed> $data Template variables.
     */
    public function send( string $to, string $template, array $data = array() ): bool {
        if ( ! $this->isConfigured() || false === is_email( $to ) || ! in_array( $template, self::TEMPLATES, true ) ) {
            return false;
        }

        $payload = wp_json_encode(
            array(
                'to'       => $to,
                'template' => $template,
                'data'     => $data,
            ),
            JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
        );

        if ( false === $payload ) {
            $this->reportFailure( $template, 'json_encode_failed' );
            return false;
        }

        $response = wp_safe_remote_post(
            EmailConfig::apiUrl(),
            array(
                'body'               => $payload,
                'headers'            => array(
                    'Accept'        => 'application/json',
                    'Authorization' => 'Bearer ' . EmailConfig::apiSecret(),
                    'Content-Type'  => 'application/json; charset=utf-8',
                    'User-Agent'    => 'GARHY-TECH-GT-Marketplace/1.0',
                ),
                'redirection'        => 0,
                'reject_unsafe_urls' => true,
                'sslverify'          => true,
                'timeout'            => 10,
            )
        );

        if ( is_wp_error( $response ) ) {
            $this->reportFailure( $template, sanitize_key( $response->get_error_code() ) );
            return false;
        }

        $status = (int) wp_remote_retrieve_response_code( $response );
        if ( $status < 200 || $status >= 300 ) {
            $this->reportFailure( $template, 'http_' . $status );
            return false;
        }

        $body = json_decode( (string) wp_remote_retrieve_body( $response ), true );
        if ( ! is_array( $body ) || true !== ( $body['ok'] ?? false ) ) {
            $this->reportFailure( $template, 'invalid_worker_response' );
            return false;
        }

        /**
         * Fires after a GARHY TECH transactional email is accepted by the Worker.
         *
         * No recipient or template payload is included to reduce accidental PII logging.
         *
         * @param string $template Template identifier.
         */
        do_action( 'gt_marketplace_email_delivery_succeeded', $template );

        return true;
    }

    /**
     * Emit a privacy-safe delivery failure signal.
     */
    private function reportFailure( string $template, string $code ): void {
        /**
         * Fires when a GARHY TECH transactional email could not be accepted.
         *
         * @param string $template Template identifier.
         * @param string $code     Sanitized failure code without recipient data.
         */
        do_action( 'gt_marketplace_email_delivery_failed', $template, sanitize_key( $code ) );
    }
}
