<?php
/**
 * GT Marketplace communications module.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Render social channels as icon-only destinations.
 */
function gt_marketplace_communications_render_socials(): string {
    ob_start();
    ?>
    <nav class="gt-communications-socials" aria-label="قنوات GARHY TECH الرسمية · Official GARHY TECH channels">
        <?php foreach ( gt_marketplace_communications_social_channels() as $channel ) : ?>
            <a
                class="gt-communications-social"
                href="<?php echo esc_url( $channel['url'] ); ?>"
                target="_blank"
                rel="noopener noreferrer external nofollow"
                aria-label="<?php echo esc_attr( $channel['label'] ); ?>"
                title="<?php echo esc_attr( $channel['label'] ); ?>"
            >
                <?php echo gt_marketplace_communications_icon( $channel['icon'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
            </a>
        <?php endforeach; ?>
    </nav>
    <?php

    return (string) ob_get_clean();
}
