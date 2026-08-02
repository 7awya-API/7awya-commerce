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
            'group'       => 'executive',
            'label'       => 'مكتب المؤسس · Founder Office',
            'description' => 'الشؤون التنفيذية والمستثمرون والمراسلات الاستراتيجية العليا.',
            'email'       => 'founder@garhy.ai',
        ),
        array(
            'group'       => 'general',
            'label'       => 'التواصل العام · General Enquiries',
            'description' => 'نقطة الاتصال الأولى والاستفسارات العامة.',
            'email'       => 'hello@garhy.ai',
        ),
        array(
            'group'       => 'commercial',
            'label'       => 'الأعمال · Business',
            'description' => 'الخدمات المؤسسية والعروض والفرص التجارية.',
            'email'       => 'business@garhy.ai',
        ),
        array(
            'group'       => 'commercial',
            'label'       => 'الشراكات · Partnerships',
            'description' => 'الشراكات الاستراتيجية والتكاملات والتعاون المؤسسي.',
            'email'       => 'partnerships@garhy.ai',
        ),
        array(
            'group'       => 'finance',
            'label'       => 'المالية · Finance',
            'description' => 'الفواتير والمدفوعات والمطابقات والحسابات.',
            'email'       => 'finance@garhy.ai',
        ),
        array(
            'group'       => 'support',
            'label'       => 'الدعم · Support',
            'description' => 'دعم العملاء والمساعدة التقنية ومتابعة الطلبات.',
            'email'       => 'support@garhy.ai',
        ),
        array(
            'group'       => 'people',
            'label'       => 'الوظائف · Careers',
            'description' => 'فرص العمل وطلبات التوظيف وشؤون المواهب.',
            'email'       => 'careers@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الأمن السيبراني · Security',
            'description' => 'الإفصاح المسؤول عن الثغرات والحوادث الأمنية.',
            'email'       => 'security@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الخصوصية · Privacy',
            'description' => 'طلبات الخصوصية وحقوق أصحاب البيانات.',
            'email'       => 'privacy@garhy.ai',
        ),
        array(
            'group'       => 'governance',
            'label'       => 'الشؤون القانونية · Legal',
            'description' => 'الإشعارات القانونية والعقود والمراسلات الرسمية.',
            'email'       => 'legal@garhy.ai',
        ),
        array(
            'group'       => 'trust',
            'label'       => 'الإبلاغ عن إساءة · Abuse',
            'description' => 'الاحتيال والانتحال وإساءة الاستخدام والمحتوى المحظور.',
            'email'       => 'abuse@garhy.ai',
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
