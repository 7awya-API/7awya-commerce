<?php
/**
 * Production-only WordPress configuration loaded by the official Docker image.
 *
 * This file contains no credentials. Secrets are read from Docker secret files.
 */

declare(strict_types=1);

$gt_site_url = rtrim( (string) ( getenv( 'GT_SITE_URL' ) ?: 'https://garhy.ai' ), '/' );

if ( ! defined( 'WP_HOME' ) ) {
    define( 'WP_HOME', $gt_site_url );
}

if ( ! defined( 'WP_SITEURL' ) ) {
    define( 'WP_SITEURL', $gt_site_url );
}

if ( ! defined( 'WP_ENVIRONMENT_TYPE' ) ) {
    define( 'WP_ENVIRONMENT_TYPE', 'production' );
}

if ( ! defined( 'FORCE_SSL_ADMIN' ) ) {
    define( 'FORCE_SSL_ADMIN', true );
}

if ( ! defined( 'DISALLOW_FILE_EDIT' ) ) {
    define( 'DISALLOW_FILE_EDIT', true );
}

if ( ! defined( 'DISALLOW_FILE_MODS' ) ) {
    define( 'DISALLOW_FILE_MODS', true );
}

if ( ! defined( 'AUTOMATIC_UPDATER_DISABLED' ) ) {
    define( 'AUTOMATIC_UPDATER_DISABLED', true );
}

if ( ! defined( 'WP_AUTO_UPDATE_CORE' ) ) {
    define( 'WP_AUTO_UPDATE_CORE', false );
}

if ( ! defined( 'DISABLE_WP_CRON' ) ) {
    define( 'DISABLE_WP_CRON', true );
}

if ( ! defined( 'WP_MEMORY_LIMIT' ) ) {
    define( 'WP_MEMORY_LIMIT', '256M' );
}

if ( ! defined( 'WP_MAX_MEMORY_LIMIT' ) ) {
    define( 'WP_MAX_MEMORY_LIMIT', '512M' );
}

if ( ! defined( 'WP_POST_REVISIONS' ) ) {
    define( 'WP_POST_REVISIONS', 10 );
}

if ( ! defined( 'EMPTY_TRASH_DAYS' ) ) {
    define( 'EMPTY_TRASH_DAYS', 14 );
}

if ( ! defined( 'GT_MARKETPLACE_ENABLE_XMLRPC' ) ) {
    define( 'GT_MARKETPLACE_ENABLE_XMLRPC', false );
}

if ( ! defined( 'GT_MARKETPLACE_ENABLE_HSTS' ) ) {
    define( 'GT_MARKETPLACE_ENABLE_HSTS', '1' === getenv( 'GT_ENABLE_HSTS' ) );
}

if ( ! defined( 'GT_MARKETPLACE_SUPABASE_EXPORT_ENABLED' ) ) {
    define(
        'GT_MARKETPLACE_SUPABASE_EXPORT_ENABLED',
        '1' === getenv( 'GT_ENABLE_SUPABASE_EXPORT' )
    );
}

$gt_supabase_secret_file = '/run/secrets/supabase_webhook_secret';

if (
    ! defined( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET' )
    && is_readable( $gt_supabase_secret_file )
) {
    $gt_supabase_secret = trim( (string) file_get_contents( $gt_supabase_secret_file ) );

    if ( strlen( $gt_supabase_secret ) >= 32 ) {
        define( 'GT_MARKETPLACE_SUPABASE_WEBHOOK_SECRET', $gt_supabase_secret );
        define(
            'GT_MARKETPLACE_SUPABASE_WEBHOOK_URL',
            'https://mtbnoqqfhpplpgzzgnth.supabase.co/functions/v1/gt-marketplace-ingest'
        );
    }

    unset( $gt_supabase_secret );
}

unset( $gt_site_url, $gt_supabase_secret_file );
