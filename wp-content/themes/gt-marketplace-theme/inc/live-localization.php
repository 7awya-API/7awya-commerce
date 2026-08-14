<?php
/**
 * Runtime localization bridge for production-facing copy added after the base
 * translation catalog was generated.
 *
 * @package GT_Marketplace_Theme
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Supply the English equivalent for live storefront strings while preserving
 * the Arabic source copy for RTL locales.
 *
 * @param string $translated Translated text.
 * @param string $text Original text.
 * @param string $domain Text domain.
 */
function gt_marketplace_live_localize_copy( string $translated, string $text, string $domain ): string {
    if ( 'gt-marketplace-theme' !== $domain || is_rtl() ) {
        return $translated;
    }

    $translations = array(
        'متجر واحد. تجربة أكثر احترافية.' => 'One marketplace. A more professional experience.',
        'واجهة تجارة إلكترونية واضحة وسريعة تُدار عبر WordPress وتعتمد على WooCommerce للمنتجات والأسعار والسلة والطلبات. أضف محتوى الكتالوج من لوحة الإدارة وسيظهر تلقائيًا داخل الواجهة.' => 'A clear, fast ecommerce experience managed through WordPress and powered by WooCommerce for products, prices, cart, and orders. Add catalog content from the dashboard and it will appear automatically in the storefront.',
        'استعرض المتجر' => 'Browse store',
        'تصفح الأقسام' => 'Browse categories',
        'GARHY TECH · GT Marketplace — تجربة تجارة إلكترونية موحّدة عبر WordPress وWooCommerce.' => 'GARHY TECH · GT Marketplace — A unified ecommerce experience powered by WordPress and WooCommerce.',
        'متجر إلكتروني واضح داخل منظومة GARHY TECH.' => 'A clear ecommerce store within the GARHY TECH ecosystem.',
        'يحافظ القالب على وضوح الواجهة المؤسسية الحالية، لكن يضع التسوق والكتالوج أولًا. تبقى الإدارة والمحتوى داخل WordPress، بينما تظل بيانات التجارة الحقيقية من مسؤولية WooCommerce.' => 'The storefront preserves GARHY TECH visual clarity while putting shopping and the catalog first. Content remains managed in WordPress, while WooCommerce remains authoritative for commerce data.',
        'الواجهة النشطة' => 'Active storefront',
        'واجهة المتجر والكتالوج تحت هوية GARHY TECH.' => 'Storefront and catalog experience under the GARHY TECH identity.',
        'المصدر الأساسي للمنتجات والأسعار والمخزون والسلة والطلبات.' => 'Authoritative source for products, prices, inventory, cart, and orders.',
        'إدارة المحتوى والصفحات والهوية من لوحة تحكم واحدة.' => 'Content, pages, and identity managed from one dashboard.',
        'واجهة مهيأة للجوال وتدعم العربية والإنجليزية دون فصل تجربة المتجر.' => 'Mobile-first RTL + LTR storefront supporting Arabic and English in one shopping experience.',
        'تم تصميم البنية بحيث تستطيع منتجات GARHY TECH المستقبلية استخدام نفس اللغة البصرية دون تحويل واجهة المتجر إلى لوحة إدارة.' => 'The architecture lets future GARHY TECH products reuse the same visual language without turning the storefront into an administration dashboard.',
        'السجل المؤسسي' => 'Corporate record',
    );

    return $translations[ $text ] ?? $translated;
}
add_filter( 'gettext', 'gt_marketplace_live_localize_copy', 50, 3 );
