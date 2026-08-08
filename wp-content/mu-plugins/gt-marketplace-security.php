<?php
/**
 * GT Marketplace production security baseline.
 *
 * This must-use plugin applies conservative controls that do not replace
 * infrastructure WAF, rate limiting, backups, patching, or administrator 2FA.
 *
 * @package GT_Marketplace
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! defined( 'DISALLOW_FILE_EDIT' ) ) {
    define( 'DISALLOW_FILE_EDIT', true );
}

if ( ! defined( 'ALLOW_UNFILTERED_UPLOADS' ) ) {
    define( 'ALLOW_UNFILTERED_UPLOADS', false );
}

/**
 * Read an opt-in boolean constant without generating notices.
 */
function gt_marketplace_security_option_enabled( string $constant_name ): bool {
    return defined( $constant_name ) && true === constant( $constant_name );
}

/**
 * Determine whether PHP or the origin already supplied a response header.
 */
function gt_marketplace_security_header_exists( string $header_name ): bool {
    $prefix = strtolower( $header_name ) . ':';

    foreach ( headers_list() as $header ) {
        if ( str_starts_with( strtolower( $header ), $prefix ) ) {
            return true;
        }
    }

    return false;
}

/**
 * Add a response header only when the origin has not supplied a stronger one.
 */
function gt_marketplace_security_add_header( string $name, string $value ): void {
    if ( ! gt_marketplace_security_header_exists( $name ) ) {
        header( $name . ': ' . $value, true );
    }
}

/**
 * Emit a conservative set of browser security headers.
 */
function gt_marketplace_send_security_headers(): void {
    if ( headers_sent() ) {
        return;
    }

    header_remove( 'X-Powered-By' );
    gt_marketplace_security_add_header( 'X-Content-Type-Options', 'nosniff' );
    gt_marketplace_security_add_header( 'X-Frame-Options', 'SAMEORIGIN' );
    gt_marketplace_security_add_header(
        'Referrer-Policy',
        'strict-origin-when-cross-origin'
    );
    gt_marketplace_security_add_header(
        'X-Permitted-Cross-Domain-Policies',
        'none'
    );
    gt_marketplace_security_add_header(
        'Permissions-Policy',
        'camera=(), microphone=(), usb=(), geolocation=(self)'
    );
    gt_marketplace_security_add_header(
        'Content-Security-Policy',
        "frame-ancestors 'self'; base-uri 'self'; object-src 'none'"
    );

    if (
        is_ssl()
        && gt_marketplace_security_option_enabled( 'GT_MARKETPLACE_ENABLE_HSTS' )
    ) {
        gt_marketplace_security_add_header(
            'Strict-Transport-Security',
            'max-age=31536000; includeSubDomains'
        );
    }
}
add_action( 'send_headers', 'gt_marketplace_send_security_headers', 100 );

/**
 * Disable XML-RPC unless an audited integration explicitly opts in.
 */
function gt_marketplace_filter_xmlrpc_enabled( bool $enabled ): bool {
    if ( gt_marketplace_security_option_enabled( 'GT_MARKETPLACE_ENABLE_XMLRPC' ) ) {
        return $enabled;
    }

    return false;
}
add_filter( 'xmlrpc_enabled', 'gt_marketplace_filter_xmlrpc_enabled' );

/**
 * Remove every XML-RPC method unless an audited integration explicitly opts in.
 *
 * @param array<string, callable> $methods Registered XML-RPC methods.
 * @return array<string, callable>
 */
function gt_marketplace_filter_xmlrpc_methods( array $methods ): array {
    if ( gt_marketplace_security_option_enabled( 'GT_MARKETPLACE_ENABLE_XMLRPC' ) ) {
        return $methods;
    }

    return array();
}
add_filter( 'xmlrpc_methods', 'gt_marketplace_filter_xmlrpc_methods', PHP_INT_MAX );

/**
 * Remove the pingback discovery header when XML-RPC is disabled.
 *
 * @param array<string, string> $headers Response headers.
 * @return array<string, string>
 */
function gt_marketplace_filter_wp_headers( array $headers ): array {
    if ( ! gt_marketplace_security_option_enabled( 'GT_MARKETPLACE_ENABLE_XMLRPC' ) ) {
        unset( $headers['X-Pingback'] );
    }

    return $headers;
}
add_filter( 'wp_headers', 'gt_marketplace_filter_wp_headers' );

/**
 * Remove unauthenticated REST user-enumeration routes.
 *
 * @param array<string, mixed> $endpoints Registered REST endpoints.
 * @return array<string, mixed>
 */
function gt_marketplace_filter_rest_endpoints( array $endpoints ): array {
    if ( is_user_logged_in() && current_user_can( 'list_users' ) ) {
        return $endpoints;
    }

    $protected_routes = array(
        '/wp/v2/users',
        '/wp/v2/users/(?P<id>[\d]+)',
        '/wp/v2/users/me',
    );

    foreach ( $protected_routes as $route ) {
        unset( $endpoints[ $route ] );
    }

    return $endpoints;
}
add_filter( 'rest_endpoints', 'gt_marketplace_filter_rest_endpoints' );

/**
 * Prevent numeric author-query enumeration for unauthenticated visitors.
 */
function gt_marketplace_block_author_enumeration(): void {
    // This public routing guard cannot use a nonce because it rejects a GET probe.
    // phpcs:ignore WordPress.Security.NonceVerification.Recommended
    if ( is_user_logged_in() || ! isset( $_GET['author'] ) ) {
        return;
    }

    // phpcs:ignore WordPress.Security.NonceVerification.Recommended
    $author = sanitize_text_field( wp_unslash( $_GET['author'] ) );

    if ( '' === $author || ! ctype_digit( $author ) ) {
        return;
    }

    global $wp_query;

    if ( $wp_query instanceof WP_Query ) {
        $wp_query->set_404();
    }

    status_header( 404 );
    nocache_headers();
}
add_action( 'template_redirect', 'gt_marketplace_block_author_enumeration', 0 );

/**
 * Avoid revealing whether a username or email address exists.
 */
function gt_marketplace_generic_login_error(): string {
    return esc_html__(
        'Authentication failed. Verify your credentials and try again.',
        'gt-marketplace-theme'
    );
}
add_filter( 'login_errors', 'gt_marketplace_generic_login_error' );

/**
 * Remove executable and active-content upload types even when another plugin
 * attempts to add them to the allowed MIME list.
 *
 * @param array<string, string> $mime_types Allowed MIME types.
 * @return array<string, string>
 */
function gt_marketplace_filter_upload_mimes( array $mime_types ): array {
    $blocked_extensions = array(
        'php',
        'php3',
        'php4',
        'php5',
        'php7',
        'php8',
        'phtml',
        'phar',
        'cgi',
        'pl',
        'py',
        'sh',
        'bash',
        'exe',
        'com',
        'bat',
        'cmd',
    );

    foreach ( $mime_types as $extension => $mime_type ) {
        $parts = preg_split( '/\|/', (string) $extension );

        if ( is_array( $parts ) && array_intersect( $blocked_extensions, $parts ) ) {
            unset( $mime_types[ $extension ] );
        }
    }

    return $mime_types;
}
add_filter( 'upload_mimes', 'gt_marketplace_filter_upload_mimes', PHP_INT_MAX );

remove_action( 'wp_head', 'wp_generator' );
add_filter( 'the_generator', '__return_empty_string' );

/**
 * Remove obsolete discovery links when XML-RPC is disabled.
 */
function gt_marketplace_remove_obsolete_discovery_links(): void {
    if ( gt_marketplace_security_option_enabled( 'GT_MARKETPLACE_ENABLE_XMLRPC' ) ) {
        return;
    }

    remove_action( 'wp_head', 'rsd_link' );
    remove_action( 'wp_head', 'wlwmanifest_link' );
}
add_action( 'init', 'gt_marketplace_remove_obsolete_discovery_links' );
