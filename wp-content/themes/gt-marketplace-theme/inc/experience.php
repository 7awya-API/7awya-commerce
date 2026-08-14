<?php
/**
 * Owner-approved GT Marketplace brand, entry intro, and navigation transition experience.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// The previous four-second embedded intro is deliberately superseded by the approved 2026-08 asset.
remove_action( 'wp_footer', 'gt_marketplace_render_first_visit_intro', 5 );

/**
 * Return verified bytes for a compact base64-backed experience asset.
 *
 * @return array{bytes:string,mime:string,sha256:string}|null
 */
function gt_marketplace_experience_small_asset( string $asset ): ?array {
    $definitions = array(
        'identity-2026-08' => array(
            'file'   => 'identity.asset',
            'mime'   => 'image/webp',
            'bytes'  => 9614,
            'sha256' => 'e5f3dada118135de41bdad50447c15f02acbd51bb12d71f2649058634f162024',
        ),
        'bot-2026-08' => array(
            'file'   => 'bot.asset',
            'mime'   => 'image/webp',
            'bytes'  => 3620,
            'sha256' => '759c078893a750d9d550831ddbffdaef526c54a86b8ca272aca58ed95f294aba',
        ),
        'poster-2026-08' => array(
            'file'   => 'poster.asset',
            'mime'   => 'image/webp',
            'bytes'  => 11262,
            'sha256' => '613e6b71574c88efa5d02918778b80e5b470acd75f3f29a6183d5da4da249291',
        ),
    );

    if ( ! isset( $definitions[ $asset ] ) ) {
        return null;
    }

    $definition = $definitions[ $asset ];
    $path       = get_theme_file_path( 'assets/media/experience/' . $definition['file'] );

    // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
    $encoded = file_get_contents( $path );
    if ( false === $encoded ) {
        return null;
    }

    $encoded = (string) preg_replace( '/\s+/', '', $encoded );
    $bytes   = base64_decode( $encoded, true );

    if (
        false === $bytes
        || strlen( $bytes ) !== $definition['bytes']
        || ! hash_equals( $definition['sha256'], hash( 'sha256', $bytes ) )
    ) {
        return null;
    }

    return array(
        'bytes'  => $bytes,
        'mime'   => $definition['mime'],
        'sha256' => $definition['sha256'],
    );
}

/**
 * Assemble and verify the owner-supplied nine-second muted intro.
 */
function gt_marketplace_experience_intro_bytes(): string {
    static $bytes = null;

    if ( is_string( $bytes ) ) {
        return $bytes;
    }

    $bytes     = '';
    $directory = get_theme_file_path( 'assets/media/experience/intro' );
    $parts     = glob( trailingslashit( $directory ) . '*.asset' );

    if ( false === $parts || 25 !== count( $parts ) ) {
        return '';
    }

    sort( $parts, SORT_STRING );
    $encoded = '';

    foreach ( $parts as $index => $part ) {
        if ( sprintf( '%03d.asset', $index ) !== basename( $part ) ) {
            return '';
        }

        // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
        $chunk = file_get_contents( $part );
        if ( false === $chunk ) {
            return '';
        }

        $encoded .= (string) preg_replace( '/\s+/', '', $chunk );
    }

    $decoded = base64_decode( $encoded, true );
    if (
        false === $decoded
        || 879049 !== strlen( $decoded )
        || ! hash_equals( 'f809df6336c9c06818b6e0967eaf77d039cd1b6700f877040a9875d4951c0a40', hash( 'sha256', $decoded ) )
        || strlen( $decoded ) < 12
        || 'ftyp' !== substr( $decoded, 4, 4 )
    ) {
        return '';
    }

    $bytes = $decoded;
    return $bytes;
}

/**
 * Generate the stable first-party URL for one experience asset.
 */
function gt_marketplace_experience_media_url( string $asset ): string {
    return add_query_arg( 'gt_experience_media', $asset, home_url( '/' ) );
}

/**
 * Stream experience media through a cacheable first-party endpoint.
 */
function gt_marketplace_experience_stream_media(): void {
    $asset = isset( $_GET['gt_experience_media'] )
        ? sanitize_key( wp_unslash( $_GET['gt_experience_media'] ) )
        : '';

    if ( '' === $asset ) {
        return;
    }

    if ( 'intro-2026-08' === $asset ) {
        $bytes = gt_marketplace_experience_intro_bytes();
        $mime  = 'video/mp4';
        $etag  = 'f809df6336c9c06818b6e0967eaf77d039cd1b6700f877040a9875d4951c0a40';
    } else {
        $small = gt_marketplace_experience_small_asset( $asset );
        if ( null === $small ) {
            return;
        }
        $bytes = $small['bytes'];
        $mime  = $small['mime'];
        $etag  = $small['sha256'];
    }

    if ( '' === $bytes ) {
        status_header( 404 );
        exit;
    }

    $total = strlen( $bytes );
    $start = 0;
    $end   = $total - 1;
    $code  = 200;
    $range = isset( $_SERVER['HTTP_RANGE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_RANGE'] ) ) : '';

    if ( '' !== $range && 1 === preg_match( '/\Abytes=(\d*)-(\d*)\z/', $range, $matches ) ) {
        if ( '' !== $matches[1] ) {
            $start = min( (int) $matches[1], $end );
        }
        if ( '' !== $matches[2] ) {
            $end = min( (int) $matches[2], $end );
        }
        if ( $end >= $start ) {
            $code = 206;
        }
    }

    $length = $end - $start + 1;
    status_header( $code );
    header( 'Content-Type: ' . $mime );
    header( 'Accept-Ranges: bytes' );
    header( 'Cache-Control: public, max-age=31536000, immutable' );
    header( 'ETag: "' . $etag . '"' );
    header( 'X-Content-Type-Options: nosniff' );
    header( 'Content-Length: ' . (string) $length );

    if ( 206 === $code ) {
        header( sprintf( 'Content-Range: bytes %d-%d/%d', $start, $end, $total ) );
    }

    echo substr( $bytes, $start, $length ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
    exit;
}
add_action( 'template_redirect', 'gt_marketplace_experience_stream_media', 0 );

/**
 * Force the approved 2026-08 GT identity into the frontend logo lockup.
 *
 * @param string $html Existing custom logo HTML.
 */
function gt_marketplace_experience_custom_logo( string $html ): string {
    if ( is_admin() ) {
        return $html;
    }

    $url = gt_marketplace_experience_media_url( 'identity-2026-08' );

    return sprintf(
        '<a href="%1$s" class="custom-logo-link gt-no-mirror" rel="home" aria-label="%2$s"><img src="%3$s" class="custom-logo gt-no-mirror" width="192" height="192" alt="GT Marketplace" decoding="async"></a>',
        esc_url( home_url( '/' ) ),
        esc_attr__( 'GT Marketplace home', 'gt-marketplace-theme' ),
        esc_url( $url )
    );
}
add_filter( 'get_custom_logo', 'gt_marketplace_experience_custom_logo', 20 );

/**
 * Publish the approved identity as the browser icon and social preview fallback.
 */
function gt_marketplace_experience_head_identity(): void {
    $identity = esc_url( gt_marketplace_experience_media_url( 'identity-2026-08' ) );
    ?>
    <link rel="icon" type="image/webp" href="<?php echo $identity; ?>" sizes="192x192">
    <link rel="apple-touch-icon" href="<?php echo $identity; ?>">
    <meta property="og:image" content="<?php echo $identity; ?>">
    <meta name="twitter:image" content="<?php echo $identity; ?>">
    <?php
}
add_action( 'wp_head', 'gt_marketplace_experience_head_identity', 3 );

/**
 * Render the homepage intro and the global watermark transition layer.
 */
function gt_marketplace_render_experience_layers(): void {
    if ( is_admin() ) {
        return;
    }

    $identity = gt_marketplace_experience_media_url( 'identity-2026-08' );
    $poster   = gt_marketplace_experience_media_url( 'poster-2026-08' );
    $video    = gt_marketplace_experience_media_url( 'intro-2026-08' );
    ?>
    <?php if ( is_front_page() ) : ?>
        <div class="gt-entry-intro" data-gt-entry-intro hidden aria-hidden="true">
            <div class="gt-entry-intro__stage">
                <video
                    class="gt-entry-intro__video"
                    data-gt-entry-video
                    muted
                    playsinline
                    preload="metadata"
                    poster="<?php echo esc_url( $poster ); ?>"
                    aria-label="<?php echo esc_attr__( 'GT Marketplace opening animation', 'gt-marketplace-theme' ); ?>"
                >
                    <source src="<?php echo esc_url( $video ); ?>" type="video/mp4">
                </video>

                <div class="gt-entry-intro__brand" aria-hidden="true">
                    <img src="<?php echo esc_url( $identity ); ?>" alt="" width="192" height="192" decoding="async">
                </div>

                <button class="gt-entry-intro__skip" type="button" data-gt-entry-skip>
                    <?php echo esc_html__( 'تخطي', 'gt-marketplace-theme' ); ?>
                </button>
            </div>
        </div>
    <?php endif; ?>

    <div class="gt-page-transition" data-gt-page-transition hidden aria-hidden="true">
        <div class="gt-page-transition__mark" aria-hidden="true">
            <img src="<?php echo esc_url( $identity ); ?>" alt="" width="192" height="192" decoding="async">
            <span class="gt-page-transition__sheen"></span>
        </div>
    </div>
    <?php
}
add_action( 'wp_footer', 'gt_marketplace_render_experience_layers', 4 );
