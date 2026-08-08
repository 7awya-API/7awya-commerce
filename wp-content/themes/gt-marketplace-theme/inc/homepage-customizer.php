<?php
/**
 * Homepage editorial controls.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Register bounded CMS controls for homepage editorial copy.
 *
 * @param WP_Customize_Manager $customizer WordPress Customizer manager.
 */
function gt_marketplace_homepage_customize_register( $customizer ): void {
    if ( ! $customizer instanceof WP_Customize_Manager ) {
        return;
    }

    $customizer->add_section(
        'gt_marketplace_homepage',
        array(
            'title'       => __( 'GT Marketplace — الصفحة الرئيسية', 'gt-marketplace-theme' ),
            'description' => __( 'تحرير النصوص التقديمية والتنبيه وبطاقات الترويج دون تغيير بيانات المنتجات أو الأسعار.', 'gt-marketplace-theme' ),
            'priority'    => 35,
        )
    );

    $fields = array(
        'gt_marketplace_home_hero_eyebrow' => array(
            'label'    => __( 'عنوان تمهيدي للواجهة', 'gt-marketplace-theme' ),
            'default'  => __( 'تجربة تجارة إلكترونية إقليمية', 'gt-marketplace-theme' ),
            'sanitize' => 'sanitize_text_field',
            'type'     => 'text',
        ),
        'gt_marketplace_home_hero_title' => array(
            'label'    => __( 'العنوان الرئيسي', 'gt-marketplace-theme' ),
            'default'  => __( 'اكتشف كل ما تحتاجه في سوق واحد', 'gt-marketplace-theme' ),
            'sanitize' => 'sanitize_text_field',
            'type'     => 'text',
        ),
        'gt_marketplace_home_hero_description' => array(
            'label'    => __( 'وصف الواجهة', 'gt-marketplace-theme' ),
            'default'  => __( 'تصفح أقسامًا منظمة ومنتجات متجددة ضمن تجربة سريعة وواضحة تدعم العربية والإنجليزية.', 'gt-marketplace-theme' ),
            'sanitize' => 'sanitize_textarea_field',
            'type'     => 'textarea',
        ),
        'gt_marketplace_home_hero_primary_label' => array(
            'label'    => __( 'نص الزر الرئيسي', 'gt-marketplace-theme' ),
            'default'  => __( 'ابدأ التسوق', 'gt-marketplace-theme' ),
            'sanitize' => 'sanitize_text_field',
            'type'     => 'text',
        ),
        'gt_marketplace_home_hero_primary_url' => array(
            'label'    => __( 'رابط الزر الرئيسي', 'gt-marketplace-theme' ),
            'default'  => '',
            'sanitize' => 'esc_url_raw',
            'type'     => 'url',
        ),
        'gt_marketplace_home_hero_secondary_label' => array(
            'label'    => __( 'نص الزر الثانوي', 'gt-marketplace-theme' ),
            'default'  => __( 'استكشف الأقسام', 'gt-marketplace-theme' ),
            'sanitize' => 'sanitize_text_field',
            'type'     => 'text',
        ),
        'gt_marketplace_home_hero_secondary_url' => array(
            'label'    => __( 'رابط الزر الثانوي', 'gt-marketplace-theme' ),
            'default'  => '#gt-home-categories',
            'sanitize' => 'sanitize_text_field',
            'type'     => 'text',
        ),
        'gt_marketplace_home_development_notice_enabled' => array(
            'label'    => __( 'إظهار تنبيه التطوير', 'gt-marketplace-theme' ),
            'default'  => true,
            'sanitize' => 'rest_sanitize_boolean',
            'type'     => 'checkbox',
        ),
        'gt_marketplace_home_development_notice' => array(
            'label'    => __( 'نص تنبيه التطوير', 'gt-marketplace-theme' ),
            'default'  => __( 'GT Marketplace قيد التطوير النشط. قد تتغير الأقسام والوظائف قبل الإطلاق التجاري.', 'gt-marketplace-theme' ),
            'sanitize' => 'sanitize_textarea_field',
            'type'     => 'textarea',
        ),
    );

    foreach ( $fields as $setting_id => $field ) {
        $customizer->add_setting(
            $setting_id,
            array(
                'default'           => $field['default'],
                'sanitize_callback' => $field['sanitize'],
                'transport'         => 'refresh',
            )
        );

        $customizer->add_control(
            $setting_id,
            array(
                'section' => 'gt_marketplace_homepage',
                'label'   => $field['label'],
                'type'    => $field['type'],
            )
        );
    }

    for ( $index = 1; $index <= 2; $index++ ) {
        $prefix = 'gt_marketplace_home_promotion_' . $index . '_';
        $title  = 1 === $index
            ? __( 'اكتشف عروض اليوم', 'gt-marketplace-theme' )
            : __( 'ابدأ من القسم المناسب', 'gt-marketplace-theme' );
        $copy   = 1 === $index
            ? __( 'تظهر المنتجات المخفضة تلقائيًا من كتالوج WooCommerce.', 'gt-marketplace-theme' )
            : __( 'انتقل مباشرة إلى الأقسام المنشورة وابحث ضمن كتالوج منظم.', 'gt-marketplace-theme' );
        $label  = 1 === $index
            ? __( 'مشاهدة العروض', 'gt-marketplace-theme' )
            : __( 'استكشاف الأقسام', 'gt-marketplace-theme' );

        $promotion_fields = array(
            'enabled' => array(
                'label'    => sprintf(
                    /* translators: %d: Homepage promotion card number. */
                    __( 'إظهار بطاقة الترويج %d', 'gt-marketplace-theme' ),
                    $index
                ),
                'default'  => true,
                'sanitize' => 'rest_sanitize_boolean',
                'type'     => 'checkbox',
            ),
            'title' => array(
                'label'    => sprintf(
                    /* translators: %d: Homepage promotion card number. */
                    __( 'عنوان بطاقة الترويج %d', 'gt-marketplace-theme' ),
                    $index
                ),
                'default'  => $title,
                'sanitize' => 'sanitize_text_field',
                'type'     => 'text',
            ),
            'description' => array(
                'label'    => sprintf(
                    /* translators: %d: Homepage promotion card number. */
                    __( 'وصف بطاقة الترويج %d', 'gt-marketplace-theme' ),
                    $index
                ),
                'default'  => $copy,
                'sanitize' => 'sanitize_textarea_field',
                'type'     => 'textarea',
            ),
            'label' => array(
                'label'    => sprintf(
                    /* translators: %d: Homepage promotion card number. */
                    __( 'نص رابط بطاقة الترويج %d', 'gt-marketplace-theme' ),
                    $index
                ),
                'default'  => $label,
                'sanitize' => 'sanitize_text_field',
                'type'     => 'text',
            ),
            'url' => array(
                'label'    => sprintf(
                    /* translators: %d: Homepage promotion card number. */
                    __( 'رابط بطاقة الترويج %d', 'gt-marketplace-theme' ),
                    $index
                ),
                'default'  => '',
                'sanitize' => 'esc_url_raw',
                'type'     => 'url',
            ),
            'sponsored' => array(
                'label'    => sprintf(
                    /* translators: %d: Homepage promotion card number. */
                    __( 'وسم بطاقة الترويج %d كمحتوى برعاية', 'gt-marketplace-theme' ),
                    $index
                ),
                'default'  => false,
                'sanitize' => 'rest_sanitize_boolean',
                'type'     => 'checkbox',
            ),
        );

        foreach ( $promotion_fields as $suffix => $field ) {
            $setting_id = $prefix . $suffix;

            $customizer->add_setting(
                $setting_id,
                array(
                    'default'           => $field['default'],
                    'sanitize_callback' => $field['sanitize'],
                    'transport'         => 'refresh',
                )
            );

            $customizer->add_control(
                $setting_id,
                array(
                    'section' => 'gt_marketplace_homepage',
                    'label'   => $field['label'],
                    'type'    => $field['type'],
                )
            );
        }
    }
}
add_action( 'customize_register', 'gt_marketplace_homepage_customize_register' );
