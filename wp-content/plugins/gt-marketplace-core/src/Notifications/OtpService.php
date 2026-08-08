<?php
/**
 * Rate-limited one-time-password service.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Notifications;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use WP_REST_Request;
use WP_REST_Response;
use WP_User;

final class OtpService implements ServiceInterface {
    private const OTP_TTL             = 10 * MINUTE_IN_SECONDS;
    private const PROOF_TTL           = 5 * MINUTE_IN_SECONDS;
    private const RATE_WINDOW         = 15 * MINUTE_IN_SECONDS;
    private const EMAIL_REQUEST_LIMIT = 3;
    private const IP_REQUEST_LIMIT    = 10;
    private const VERIFY_LIMIT        = 8;
    private const MAX_CODE_ATTEMPTS   = 5;

    /** @var list<string> */
    private const PURPOSES = array( 'account', 'login', 'security', 'checkout', 'payment' );

    public function __construct( private readonly EmailApiClient $client ) {
    }

    public function register(): void {
        add_action( 'rest_api_init', array( $this, 'registerRoutes' ) );
    }

    public function registerRoutes(): void {
        register_rest_route(
            'gt-marketplace/v1',
            '/auth/otp/request',
            array(
                'methods'             => 'POST',
                'callback'            => array( $this, 'requestCode' ),
                'permission_callback' => '__return_true',
                'args'                => array(
                    'email'   => array(
                        'required'          => true,
                        'sanitize_callback' => 'sanitize_email',
                    ),
                    'purpose' => array(
                        'required'          => true,
                        'sanitize_callback' => 'sanitize_key',
                    ),
                ),
            )
        );

        register_rest_route(
            'gt-marketplace/v1',
            '/auth/otp/verify',
            array(
                'methods'             => 'POST',
                'callback'            => array( $this, 'verifyCode' ),
                'permission_callback' => '__return_true',
                'args'                => array(
                    'email'   => array(
                        'required'          => true,
                        'sanitize_callback' => 'sanitize_email',
                    ),
                    'purpose' => array(
                        'required'          => true,
                        'sanitize_callback' => 'sanitize_key',
                    ),
                    'code'    => array(
                        'required'          => true,
                        'sanitize_callback' => 'sanitize_text_field',
                    ),
                ),
            )
        );
    }

    public function requestCode( WP_REST_Request $request ): WP_REST_Response {
        if ( ! $this->client->isConfigured() ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'error' => 'email_service_unavailable',
                ),
                503
            );
        }

        $email   = strtolower( trim( (string) $request->get_param( 'email' ) ) );
        $purpose = sanitize_key( (string) $request->get_param( 'purpose' ) );

        if ( false === is_email( $email ) || ! in_array( $purpose, self::PURPOSES, true ) ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'error' => 'invalid_request',
                ),
                400
            );
        }

        $ip = $this->requestIp();
        if (
            $this->rateLimited( 'otp_email_request', $email, self::EMAIL_REQUEST_LIMIT ) ||
            $this->rateLimited( 'otp_ip_request', $ip, self::IP_REQUEST_LIMIT )
        ) {
            return new WP_REST_Response(
                array(
                    'ok'         => false,
                    'error'      => 'rate_limited',
                    'retryAfter' => self::RATE_WINDOW,
                ),
                429,
                array( 'Retry-After' => (string) self::RATE_WINDOW )
            );
        }

        /**
         * Allows the storefront to attach an anti-abuse control such as Cloudflare Turnstile.
         * Returning false blocks the OTP request before any message is sent.
         *
         * @param bool            $allowed Whether the request may continue.
         * @param WP_REST_Request $request Current REST request.
         * @param string          $purpose OTP purpose.
         */
        $allowed = apply_filters( 'gt_marketplace_otp_request_allowed', true, $request, $purpose );
        if ( true !== $allowed ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'error' => 'request_blocked',
                ),
                403
            );
        }

        if ( in_array( $purpose, array( 'security', 'checkout', 'payment' ), true ) ) {
            $currentUser = wp_get_current_user();
            if ( ! $currentUser instanceof WP_User || 0 === $currentUser->ID || strtolower( $currentUser->user_email ) !== $email ) {
                return new WP_REST_Response(
                    array(
						'ok' => false,
						'error' => 'authentication_required',
                    ),
                    401
                );
            }
        }

        $user = get_user_by( 'email', $email );
        if ( 'account' !== $purpose && ! $user instanceof WP_User ) {
            return $this->acceptedResponse();
        }

        try {
            $code = (string) random_int( 100000, 999999 );
        } catch ( \Throwable $error ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'error' => 'code_generation_failed',
                ),
                500
            );
        }
        $key = $this->otpTransientKey( $email, $purpose );

        set_transient(
            $key,
            array(
                'hash'     => wp_hash_password( $code ),
                'attempts' => 0,
                'user_id'  => $user instanceof WP_User ? $user->ID : 0,
            ),
            self::OTP_TTL
        );

        $sent = $this->client->send(
            $email,
            'otp',
            array(
                'name'           => $user instanceof WP_User ? $this->displayName( $user ) : 'GARHY TECH',
                'code'           => $code,
                'expiresMinutes' => '10',
            )
        );

        if ( ! $sent ) {
            delete_transient( $key );
            return new WP_REST_Response(
                array(
					'ok' => false,
					'error' => 'delivery_failed',
                ),
                503
            );
        }

        return $this->acceptedResponse();
    }

    public function verifyCode( WP_REST_Request $request ): WP_REST_Response {
        $email   = strtolower( trim( (string) $request->get_param( 'email' ) ) );
        $purpose = sanitize_key( (string) $request->get_param( 'purpose' ) );
        $code    = preg_replace( '/\D+/', '', (string) $request->get_param( 'code' ) );

        if (
            false === is_email( $email ) ||
            ! in_array( $purpose, self::PURPOSES, true ) ||
            ! is_string( $code ) ||
            6 !== strlen( $code )
        ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'verified' => false,
					'error' => 'invalid_code',
                ),
                400
            );
        }

        if ( $this->rateLimited( 'otp_verify', $email . '|' . $this->requestIp(), self::VERIFY_LIMIT ) ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'verified' => false,
					'error' => 'rate_limited',
                ),
                429
            );
        }

        $key    = $this->otpTransientKey( $email, $purpose );
        $record = get_transient( $key );

        if ( ! is_array( $record ) || ! isset( $record['hash'], $record['attempts'] ) ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'verified' => false,
					'error' => 'invalid_code',
                ),
                400
            );
        }

        $attempts = (int) $record['attempts'] + 1;
        if ( $attempts > self::MAX_CODE_ATTEMPTS ) {
            delete_transient( $key );
            return new WP_REST_Response(
                array(
					'ok' => false,
					'verified' => false,
					'error' => 'invalid_code',
                ),
                400
            );
        }

        $record['attempts'] = $attempts;
        set_transient( $key, $record, self::OTP_TTL );

        if ( ! wp_check_password( $code, (string) $record['hash'] ) ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'verified' => false,
					'error' => 'invalid_code',
                ),
                400
            );
        }

        delete_transient( $key );

        try {
            $proof = bin2hex( random_bytes( 32 ) );
        } catch ( \Throwable $error ) {
            return new WP_REST_Response(
                array(
					'ok' => false,
					'verified' => false,
					'error' => 'proof_generation_failed',
                ),
                500
            );
        }

        set_transient(
            $this->proofTransientKey( $proof ),
            array(
                'email_hash' => $this->emailHash( $email ),
                'purpose'    => $purpose,
                'user_id'    => isset( $record['user_id'] ) ? (int) $record['user_id'] : 0,
            ),
            self::PROOF_TTL
        );

        $userId = isset( $record['user_id'] ) ? (int) $record['user_id'] : 0;
        if ( $userId > 0 ) {
            update_user_meta( $userId, '_gt_last_otp_verified_at', (string) time() );
            update_user_meta( $userId, '_gt_last_otp_purpose', $purpose );
        }

        /**
         * Fires after a valid OTP is confirmed.
         *
         * @param int    $userId  WordPress user ID when known, otherwise 0.
         * @param string $purpose OTP purpose.
         */
        do_action( 'gt_marketplace_otp_verified', $userId, $purpose );

        return new WP_REST_Response(
            array(
                'ok'                => true,
                'verified'          => true,
                'verificationProof' => $proof,
                'proofExpiresIn'    => self::PROOF_TTL,
            ),
            200
        );
    }

    /**
     * Consume a short-lived OTP proof exactly once from a server-side action.
     */
    public static function consumeProof( string $proof, string $email, string $purpose ): bool {
        $proof = trim( $proof );
        $email = strtolower( trim( $email ) );

        if ( 64 !== strlen( $proof ) || false === is_email( $email ) || ! in_array( $purpose, self::PURPOSES, true ) ) {
            return false;
        }

        $key    = 'gt_otp_proof_' . substr( hash_hmac( 'sha256', $proof, wp_salt( 'nonce' ) ), 0, 40 );
        $record = get_transient( $key );

        if ( ! is_array( $record ) ) {
            return false;
        }

        $emailHash = hash_hmac( 'sha256', $email, wp_salt( 'auth' ) );
        $valid     = hash_equals( (string) ( $record['email_hash'] ?? '' ), $emailHash ) && ( $record['purpose'] ?? '' ) === $purpose;

        if ( $valid ) {
            delete_transient( $key );
        }

        return $valid;
    }

    private function acceptedResponse(): WP_REST_Response {
        return new WP_REST_Response(
            array(
                'ok'         => true,
                'status'     => 'accepted',
                'expiresIn'  => self::OTP_TTL,
                'retryAfter' => 60,
            ),
            202
        );
    }

    private function otpTransientKey( string $email, string $purpose ): string {
        return 'gt_otp_' . substr( hash_hmac( 'sha256', $email . '|' . $purpose, wp_salt( 'auth' ) ), 0, 40 );
    }

    private function proofTransientKey( string $proof ): string {
        return 'gt_otp_proof_' . substr( hash_hmac( 'sha256', $proof, wp_salt( 'nonce' ) ), 0, 40 );
    }

    private function emailHash( string $email ): string {
        return hash_hmac( 'sha256', strtolower( trim( $email ) ), wp_salt( 'auth' ) );
    }

    private function rateLimited( string $scope, string $identity, int $limit ): bool {
        $key   = 'gt_rate_' . substr( hash_hmac( 'sha256', $scope . '|' . $identity, wp_salt( 'nonce' ) ), 0, 40 );
        $count = (int) get_transient( $key );

        if ( $count >= $limit ) {
            return true;
        }

        set_transient( $key, $count + 1, self::RATE_WINDOW );

        return false;
    }

    private function requestIp(): string {
        if ( ! isset( $_SERVER['REMOTE_ADDR'] ) || ! is_string( $_SERVER['REMOTE_ADDR'] ) ) {
            return 'unknown';
        }

        $ip = sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) );

        return false !== filter_var( $ip, FILTER_VALIDATE_IP ) ? $ip : 'unknown';
    }

    private function displayName( WP_User $user ): string {
        $name = trim( (string) $user->display_name );

        return '' !== $name ? $name : $user->user_login;
    }
}
