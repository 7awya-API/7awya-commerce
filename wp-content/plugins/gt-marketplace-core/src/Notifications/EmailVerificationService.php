<?php
/**
 * Customer email verification workflow.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Notifications;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use GarhyTech\Marketplace\Support\EmailConfig;
use WP_Error;
use WP_User;

final class EmailVerificationService implements ServiceInterface {
    private const VERIFIED_META       = '_gt_email_verified';
    private const TOKEN_HASH_META     = '_gt_email_verification_token_hash';
    private const TOKEN_EXPIRY_META   = '_gt_email_verification_expires';
    private const CUSTOM_SENT_META    = '_gt_custom_registration_email_sent';
    private const VERIFICATION_TTL    = HOUR_IN_SECONDS;

    public function __construct( private readonly EmailApiClient $client ) {
    }

    public function register(): void {
        add_action( 'user_register', array( $this, 'handleUserRegistration' ), 20, 2 );
        add_filter( 'wp_send_new_user_notification_to_user', array( $this, 'maybeDisableCoreRegistrationEmail' ), 10, 2 );
        add_action( 'template_redirect', array( $this, 'handleVerificationRequest' ), 1 );
        add_filter( 'wp_authenticate_user', array( $this, 'maybeRequireVerifiedEmail' ), 30, 2 );
    }

    /**
     * Generate a one-time verification link after account creation.
     *
     * @param array<string, mixed> $userdata Raw registration data.
     */
    public function handleUserRegistration( int $userId, array $userdata = array() ): void {
        if ( ! $this->client->isConfigured() ) {
            return;
        }

        $user = get_userdata( $userId );
        if ( ! $user instanceof WP_User || false === is_email( $user->user_email ) ) {
            return;
        }

        try {
            $token = bin2hex( random_bytes( 32 ) );
        } catch ( \Throwable $error ) {
            do_action( 'gt_marketplace_email_verification_token_failed', 'token_generation_failed' );
            return;
        }

        $expires = time() + self::VERIFICATION_TTL;
        update_user_meta( $userId, self::VERIFIED_META, '0' );
        update_user_meta( $userId, self::TOKEN_HASH_META, $this->tokenHash( $token ) );
        update_user_meta( $userId, self::TOKEN_EXPIRY_META, (string) $expires );

        $verificationUrl = add_query_arg(
            array(
                'gt_action' => 'verify_email',
                'uid'       => $userId,
                'token'     => rawurlencode( $token ),
            ),
            home_url( '/' )
        );

        $sent = $this->client->send(
            $user->user_email,
            'email_verification',
            array(
                'name'            => $this->displayName( $user ),
                'verificationUrl' => $verificationUrl,
                'expiresMinutes'  => '60',
            )
        );

        if ( $sent ) {
            update_user_meta( $userId, self::CUSTOM_SENT_META, (string) time() );
        }
    }

    /**
     * Suppress the standard new-user message only after the branded message succeeded.
     */
    public function maybeDisableCoreRegistrationEmail( bool $send, WP_User $user ): bool {
        if ( ! $send || ! $this->client->isConfigured() ) {
            return $send;
        }

        return '' === (string) get_user_meta( $user->ID, self::CUSTOM_SENT_META, true );
    }

    /**
     * Process verification links without exposing token state in page content.
     */
    public function handleVerificationRequest(): void {
        $action = isset( $_GET['gt_action'] ) ? sanitize_key( wp_unslash( $_GET['gt_action'] ) ) : '';
        if ( 'verify_email' !== $action ) {
            return;
        }

        $userId = isset( $_GET['uid'] ) ? absint( $_GET['uid'] ) : 0;
        $token  = isset( $_GET['token'] ) ? sanitize_text_field( wp_unslash( $_GET['token'] ) ) : '';

        if ( $userId < 1 || strlen( $token ) < 32 || strlen( $token ) > 128 ) {
            $this->redirectWithStatus( 'invalid' );
        }

        $storedHash = (string) get_user_meta( $userId, self::TOKEN_HASH_META, true );
        $expires    = (int) get_user_meta( $userId, self::TOKEN_EXPIRY_META, true );

        if ( '' === $storedHash || $expires < time() ) {
            $this->clearToken( $userId );
            $this->redirectWithStatus( 'expired' );
        }

        if ( ! hash_equals( $storedHash, $this->tokenHash( $token ) ) ) {
            $this->redirectWithStatus( 'invalid' );
        }

        update_user_meta( $userId, self::VERIFIED_META, '1' );
        $this->clearToken( $userId );

        $user = get_userdata( $userId );
        if ( $user instanceof WP_User && false !== is_email( $user->user_email ) ) {
            $this->client->send(
                $user->user_email,
                'welcome',
                array(
                    'name'         => $this->displayName( $user ),
                    'dashboardUrl' => $this->accountUrl(),
                )
            );
        }

        /**
         * Fires when a user successfully verifies the account email.
         *
         * @param int $userId WordPress user ID.
         */
        do_action( 'gt_marketplace_email_verified', $userId );

        $this->redirectWithStatus( 'success' );
    }

    /**
     * Optionally block authentication until the branded verification flow succeeds.
     *
     * Enforcement is opt-in and only applies to accounts for which a branded verification
     * message was actually accepted by the Worker. This preserves a safe fallback if the
     * external email service is unavailable.
     *
     * @return WP_User|WP_Error
     */
    public function maybeRequireVerifiedEmail( WP_User|WP_Error $user, string $password ) {
        unset( $password );

        if ( $user instanceof WP_Error ) {
            return $user;
        }

        if ( ! EmailConfig::requireEmailVerification() || ! $this->client->isConfigured() ) {
            return $user;
        }

        if ( '' === (string) get_user_meta( $user->ID, self::CUSTOM_SENT_META, true ) ) {
            return $user;
        }

        if ( '1' === (string) get_user_meta( $user->ID, self::VERIFIED_META, true ) ) {
            return $user;
        }

        return new WP_Error(
            'gt_email_not_verified',
            __( 'Please verify your email address before signing in.', 'gt-marketplace-core' )
        );
    }

    private function tokenHash( string $token ): string {
        return hash_hmac( 'sha256', $token, wp_salt( 'auth' ) );
    }

    private function clearToken( int $userId ): void {
        delete_user_meta( $userId, self::TOKEN_HASH_META );
        delete_user_meta( $userId, self::TOKEN_EXPIRY_META );
    }

    private function displayName( WP_User $user ): string {
        $name = trim( (string) $user->display_name );

        return '' !== $name ? $name : $user->user_login;
    }

    private function accountUrl(): string {
        if ( function_exists( 'wc_get_page_permalink' ) ) {
            $url = wc_get_page_permalink( 'myaccount' );
            if ( is_string( $url ) && '' !== $url ) {
                return $url;
            }
        }

        return home_url( '/' );
    }

    private function redirectWithStatus( string $status ): void {
        $url = add_query_arg( 'email_verification', sanitize_key( $status ), $this->accountUrl() );
        wp_safe_redirect( $url );
        exit;
    }
}
