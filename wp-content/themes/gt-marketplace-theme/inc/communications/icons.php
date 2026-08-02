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
 * Return a trusted inline icon.
 *
 * @param string $name Icon identifier.
 */
function gt_marketplace_communications_icon( string $name ): string {
    $icons = array(
        'mail'      => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2"></rect><path d="m5 7 7 5.5L19 7"></path></svg>',
        'whatsapp'  => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4A8 8 0 1 1 20 11.7Z"></path><path d="M8.3 8.1c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.8 1.9c.1.3 0 .5-.2.7l-.6.7c-.2.2-.1.5 0 .7.7 1.2 1.6 2.1 2.8 2.7.2.1.5.2.7 0l.8-1c.2-.2.4-.3.7-.2l1.9.9c.3.1.4.3.4.5 0 .5-.2 1.5-.8 2-.6.5-1.4.8-2.3.6-1.3-.3-3.2-1.1-5.1-2.9-1.5-1.4-2.5-3.2-2.8-4.4-.3-1 .1-1.7.5-2.1Z"></path></svg>',
        'instagram' => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.4" cy="6.8" r=".8" class="is-filled"></circle></svg>',
        'facebook'  => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M14.2 20v-7h2.5l.4-3h-2.9V8.1c0-.9.3-1.5 1.5-1.5h1.6V4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4V10H8.5v3h2.6v7Z" class="is-filled"></path></svg>',
        'founder'   => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><circle cx="12" cy="8" r="3.25"></circle><path d="M5.5 19c.8-3.4 3-5.3 6.5-5.3s5.7 1.9 6.5 5.3"></path><path d="M18 4.5h2.5M19.25 3.25V5.8"></path></svg>',
        'threads'   => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12.2 3.5c4.6 0 7.4 2.6 7.4 7.4 0 5.4-2.8 9.6-7.5 9.6-3.8 0-6.7-2.2-6.7-5.5 0-3 2.3-4.8 5.8-4.8 2.3 0 4.2.7 5.4 1.9"></path><path d="M17.8 8.7c-.7-2-2.4-3.1-5-3.1-2.8 0-4.7 1.4-4.7 3.6 0 1.9 1.5 3.1 3.8 3.1 2.7 0 4.6 1.1 4.6 3.1 0 1.8-1.6 3-3.9 3-2.1 0-3.7-1-3.7-2.6 0-1.4 1.2-2.3 3-2.3 2.1 0 3.8-.7 4.9-2"></path></svg>',
        'arrow'     => '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    );

    return $icons[ $name ] ?? '';
}
