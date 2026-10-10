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
 * Return official public channels without printing raw destinations as copy.
 *
 * @return array<int,array{icon:string,label:string,url:string}>
 */
function gt_marketplace_communications_social_channels(): array {
    $social_handle = implode( '.', array( 'garhy', 'tech' ) );

    return array(
        array(
            'icon'  => 'whatsapp',
            'label' => 'WhatsApp',
            'url'   => 'https://wa.me/201222339088',
        ),
        array(
            'icon'  => 'instagram',
            'label' => 'Instagram · GARHY TECH',
            'url'   => 'https://www.instagram.com/' . $social_handle . '?igsh=MTlham43M250YjlsZw==',
        ),
        array(
            'icon'  => 'facebook',
            'label' => 'Facebook · GARHY TECH Business',
            'url'   => 'https://www.facebook.com/share/1Bce6dWwpU/',
        ),
        array(
            'icon'  => 'founder',
            'label' => 'Facebook · Founder · Ahmed Atef Ali Salem El Garhy',
            'url'   => 'https://www.facebook.com/share/19Lp5QAsRZ/',
        ),
        array(
            'icon'  => 'threads',
            'label' => 'Threads · GARHY TECH',
            'url'   => 'https://www.threads.com/@' . $social_handle,
        ),
    );
}
