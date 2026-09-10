<?php
/**
 * Canonical GARHY TECH public phone/WhatsApp route override.
 *
 * Keeps first-party GT BOT contact redirects aligned with the public storefront
 * even while the core controller remains deployable as an independent package.
 *
 * @package GT_Marketplace
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

add_action(
    'template_redirect',
    static function (): void {
        $target = isset( $_GET['gt_gtbot_contact'] )
            ? sanitize_key( wp_unslash( $_GET['gt_gtbot_contact'] ) )
            : '';

        if ( 'whatsapp' === $target ) {
            wp_redirect( 'https://wa.me/201222339088', 302, 'GT Marketplace' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect
            exit;
        }

        if ( 'phone' === $target ) {
            header( 'Location: tel:+201222339088', true, 302 );
            exit;
        }
    },
    -100
);
