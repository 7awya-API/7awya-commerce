<?php
/**
 * Password reset and password-change email routing.
 *
 * @package GT_Marketplace_Core
 */

declare(strict_types=1);

namespace GarhyTech\Marketplace\Notifications;

use GarhyTech\Marketplace\Contracts\ServiceInterface;
use WP_User;

final class PasswordNotificationService implements ServiceInterface {
    public function __construct( private readonly EmailApiClient $client ) {
    }

    public function register(): void {
        add_filter( 'retrieve_password_message', array( $this, 'routePasswordResetMessage' ), 20, 4 );
        add_action( 'after_password_reset', array( $this, 'sendPasswordChangedNotice' ), 20, 2 );
    }

    /**
     * Send the reset link through the branded Worker and suppress wp_mail only on success.
     */
    public function routePasswordResetMessage( string $message, string $key, string $userLogin, WP_User $user ): string {
        if ( ! $this->client->isConfigured() || false === is_email( $user->user_email ) ) {
            return $message;
        }

        $resetUrl = network_site_url(
            'wp-login.php?login=' . rawurlencode( $userLogin ) . '&key=' . rawurlencode( $key ) . '&action=rp',
            'login'
        );
        $resetUrl = add_query_arg( 'wp_lang', get_user_locale( $user ), $resetUrl );

        $sent = $this->client->send(
            $user->user_email,
            'password_reset',
            array(
                'name'           => $this->displayName( $user ),
                'resetUrl'       => $resetUrl,
                'expiresMinutes' => '1440',
            )
        );

        return $sent ? '' : $message;
    }

    /**
     * Notify the user after a lost-password reset completes.
     *
     * The new plaintext password passed by WordPress is deliberately ignored.
     */
    public function sendPasswordChangedNotice( WP_User $user, string $newPassword ): void {
        unset( $newPassword );

        if ( false === is_email( $user->user_email ) ) {
            return;
        }

        $this->client->send(
            $user->user_email,
            'password_changed',
            array(
                'name'        => $this->displayName( $user ),
                'securityUrl' => $this->accountUrl(),
            )
        );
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
}
