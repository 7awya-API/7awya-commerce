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
 * Return public contact routes grouped by operational responsibility.
 *
 * @return array<int,array{group:string,label:string,description:string,email:string}>
 */
function gt_marketplace_communications_email_routes(): array {
    return array(
        array(
            'group'       => 'finance',
            'label'       => 'المالية والحسابات · Finance & Accounts',
            'description' => 'الفواتير والمدفوعات والمطابقات والحسابات المالية.',
            'email'       => 'finance@garhy.ai',
        ),
        array(
            'group'       => 'executive',
            'label'       => 'مكتب المؤسس · Founder Office',
            'description' => 'المراسلات التنفيذية والاستراتيجية — أحمد عاطف علي سالم الجارحي (أحمد الجارحي).',
            'email'       => 'founder@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الإبلاغ عن إساءة · Abuse Reports',
            'description' => 'الاحتيال والانتحال وإساءة الاستخدام والمحتوى المحظور.',
            'email'       => 'abuse@garhy.ai',
        ),
        array(
            'group'       => 'people',
            'label'       => 'الوظائف والمواهب · Careers & Talent',
            'description' => 'فرص العمل وطلبات التوظيف والتواصل مع فريق المواهب.',
            'email'       => 'careers@garhy.ai',
        ),
        array(
            'group'       => 'system',
            'label'       => 'رسائل النظام · System Mail',
            'description' => 'هوية إرسال آلي للنظام؛ لا تعتمد عليها للحصول على دعم بشري.',
            'email'       => 'noreply@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الخصوصية والبيانات · Privacy & Data',
            'description' => 'طلبات الخصوصية وحقوق البيانات والاستفسارات المرتبطة بها.',
            'email'       => 'privacy@garhy.ai',
        ),
        array(
            'group'       => 'support',
            'label'       => 'دعم العملاء · Customer Support',
            'description' => 'مساعدة العملاء والدعم التقني ومتابعة الطلبات.',
            'email'       => 'support@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الأمن السيبراني · Cybersecurity',
            'description' => 'الإفصاح المسؤول عن الثغرات والحوادث والمخاطر الأمنية.',
            'email'       => 'security@garhy.ai',
        ),
        array(
            'group'       => 'commercial',
            'label'       => 'الأعمال · Business',
            'description' => 'الخدمات المؤسسية والعروض والفرص والتواصل التجاري.',
            'email'       => 'business@garhy.ai',
        ),
        array(
            'group'       => 'governance',
            'label'       => 'الشؤون القانونية · Legal',
            'description' => 'الإشعارات القانونية والعقود والمراسلات الرسمية.',
            'email'       => 'legal@garhy.ai',
        ),
        array(
            'group'       => 'commercial',
            'label'       => 'الشراكات · Partnerships',
            'description' => 'الشراكات الاستراتيجية والتكاملات وفرص التعاون.',
            'email'       => 'partnerships@garhy.ai',
        ),
        array(
            'group'       => 'system',
            'label'       => 'الإشعارات الآلية · Automated Notifications',
            'description' => 'هوية الإشعارات والتنبيهات الصادرة تلقائيًا من خدمات GARHY TECH.',
            'email'       => 'notifications@garhy.ai',
        ),
    );
}

/**
 * Return non-public outbound sender identities.
 *
 * @return array<int,string>
 */
function gt_marketplace_communications_outbound_identities(): array {
    return array(
        'notifications@garhy.ai',
        'noreply@garhy.ai',
    );
}
