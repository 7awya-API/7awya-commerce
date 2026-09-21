import { cleanSingleLine, safeHttpsUrl } from '../security.ts';
import type { TemplateCopy, TemplateName } from '../types.ts';

const s = (d: Record<string, unknown>, k: string, fallback = '') => cleanSingleLine(d[k], fallback);
const u = (d: Record<string, unknown>, k: string, fallback = 'https://store.garhy.tech') =>
  safeHttpsUrl(d[k], fallback);
const person = (d: Record<string, unknown>) => s(d, 'name', 'عميل GARHY TECH');
const row = (labelAr: string, labelEn: string, value: string) => ({ labelAr, labelEn, value });

type Built = { subject: string; preheader: string; copy: TemplateCopy };

function sharedSecurityNotice(): Pick<TemplateCopy, 'noticeAr' | 'noticeEn'> {
  return {
    noticeAr: 'لن يطلب منك فريق GARHY TECH كلمة المرور أو رموز التحقق عبر البريد أو الهاتف.',
    noticeEn:
      'GARHY TECH will never ask for your password or verification codes by email or phone.',
  };
}

export function buildTemplate(name: TemplateName, data: Record<string, unknown> = {}): Built {
  const p = person(data);

  switch (name) {
    case 'welcome':
      return {
        subject: 'مرحبًا بك في GARHY TECH | Welcome to GARHY TECH',
        preheader: 'تم إعداد حسابك وأصبح جاهزًا للاستخدام الآمن.',
        copy: {
          eyebrowAr: 'مرحبًا بك في منظومتنا الرقمية',
          eyebrowEn: 'WELCOME TO OUR DIGITAL ECOSYSTEM',
          titleAr: `مرحبًا ${p}`,
          titleEn: 'Your account is ready',
          bodyAr:
            'تم إنشاء حسابك بنجاح. يمكنك الآن الوصول إلى خدماتك ومنتجاتك وتجربتك الرقمية من مكان واحد آمن.',
          bodyEn:
            'Your account has been created successfully. You can now access your services, products, and digital experience from one secure place.',
          ctaAr: 'فتح حسابي',
          ctaEn: 'OPEN MY ACCOUNT',
          ctaUrl: u(data, 'dashboardUrl'),
          ...sharedSecurityNotice(),
        },
      };
    case 'email_verification':
      return {
        subject: 'تأكيد البريد الإلكتروني | Verify your email — GARHY TECH',
        preheader: 'أكد عنوان بريدك لإكمال حماية حساب GARHY TECH.',
        copy: {
          eyebrowAr: 'تأكيد الهوية الرقمية',
          eyebrowEn: 'EMAIL VERIFICATION',
          titleAr: 'أكد بريدك الإلكتروني',
          titleEn: 'Verify your email address',
          bodyAr: `مرحبًا ${p}، استخدم الزر الآمن أدناه لتأكيد أن هذا البريد يخصك وإكمال حماية حسابك.`,
          bodyEn: `Hello ${p}. Use the secure button below to verify that this email belongs to you and complete your account protection.`,
          ctaAr: 'تأكيد البريد الإلكتروني',
          ctaEn: 'VERIFY EMAIL ADDRESS',
          ctaUrl: u(data, 'verificationUrl'),
          details: data.expiresMinutes
            ? [row('مدة صلاحية الرابط', 'Link validity', `${s(data, 'expiresMinutes')} minutes`)]
            : undefined,
          noticeAr: 'إذا لم تنشئ هذا الحساب، تجاهل الرسالة ولا تضغط على الرابط.',
          noticeEn:
            'If you did not create this account, ignore this message and do not open the link.',
        },
      };
    case 'otp':
      return {
        subject: 'رمز الدخول الآمن إلى GARHY Store | Your GARHY Store security code',
        preheader: 'رمز واحد قصير الصلاحية لتسجيل الدخول أو تأكيد حسابك بأمان.',
        copy: {
          eyebrowAr: 'GARHY STORE · حماية الحساب',
          eyebrowEn: 'GARHY STORE · ACCOUNT SECURITY',
          titleAr: 'رمز الدخول الآمن',
          titleEn: 'Your secure one-time code',
          bodyAr: `مرحبًا ${p}، استخدم الرمز التالي مرة واحدة لإكمال تسجيل الدخول أو تأكيد حسابك في GARHY Store.`,
          bodyEn: `Hello ${p}. Use the code below once to complete sign-in or confirm your GARHY Store account.`,
          oneTimeCode: {
            value: s(data, 'code', '—'),
            expiresMinutes: data.expiresMinutes ? s(data, 'expiresMinutes') : undefined,
          },
          noticeAr:
            'لا تشارك الرمز مع أي شخص. إذا لم تطلبه، تجاهل الرسالة؛ لن يطلب منك فريق GARHY TECH كلمة المرور أو رمز التحقق.',
          noticeEn:
            'Never share this code. If you did not request it, ignore this email; GARHY TECH will never ask for your password or verification code.',
        },
      };
    case 'password_reset':
      return {
        subject: 'إعادة تعيين كلمة المرور | Reset your GARHY TECH password',
        preheader: 'طلب آمن لإعادة تعيين كلمة مرور حسابك.',
        copy: {
          eyebrowAr: 'أمان الحساب',
          eyebrowEn: 'ACCOUNT SECURITY',
          titleAr: 'إعادة تعيين كلمة المرور',
          titleEn: 'Reset your password',
          bodyAr: `مرحبًا ${p}، تلقينا طلبًا لإعادة تعيين كلمة مرور حسابك. استخدم الرابط فقط إذا كنت أنت من بدأ الطلب.`,
          bodyEn: `Hello ${p}. We received a request to reset your account password. Use the secure link only if you initiated this request.`,
          ctaAr: 'إعادة تعيين كلمة المرور',
          ctaEn: 'RESET PASSWORD',
          ctaUrl: u(data, 'resetUrl'),
          details: data.expiresMinutes
            ? [row('صلاحية الرابط', 'Link validity', `${s(data, 'expiresMinutes')} minutes`)]
            : undefined,
          noticeAr: 'إذا لم تطلب إعادة التعيين، لا يلزم اتخاذ أي إجراء وننصح بمراجعة نشاط الحساب.',
          noticeEn:
            'If you did not request a reset, no action is required. We recommend reviewing your account activity.',
        },
      };
    case 'password_changed':
      return {
        subject: 'تم تغيير كلمة المرور | GARHY TECH password changed',
        preheader: 'إشعار أمني: تم تغيير كلمة مرور حسابك.',
        copy: {
          eyebrowAr: 'إشعار أمني',
          eyebrowEn: 'SECURITY NOTICE',
          titleAr: 'تم تغيير كلمة المرور',
          titleEn: 'Your password was changed',
          bodyAr: `مرحبًا ${p}، تم تغيير كلمة مرور حساب GARHY TECH بنجاح.`,
          bodyEn: `Hello ${p}. The password for your GARHY TECH account was changed successfully.`,
          ctaAr: 'مراجعة أمان الحساب',
          ctaEn: 'REVIEW ACCOUNT SECURITY',
          ctaUrl: u(data, 'securityUrl'),
          noticeAr: 'إذا لم تقم بهذا التغيير، افتح إعدادات الأمان فورًا وقم بتأمين حسابك.',
          noticeEn:
            'If you did not make this change, open Security immediately and secure your account.',
        },
      };
    case 'login_alert':
      return {
        subject: 'تسجيل دخول جديد | New sign-in to GARHY TECH',
        preheader: 'تم رصد تسجيل دخول جديد إلى حسابك.',
        copy: {
          eyebrowAr: 'تنبيه تسجيل دخول',
          eyebrowEn: 'NEW SIGN-IN ALERT',
          titleAr: 'تم تسجيل دخول جديد',
          titleEn: 'A new sign-in was detected',
          bodyAr: `مرحبًا ${p}، تم رصد تسجيل دخول جديد إلى حسابك. راجع البيانات التالية إذا لم تتعرف على النشاط.`,
          bodyEn: `Hello ${p}. A new sign-in to your account was detected. Review the details below if you do not recognize this activity.`,
          details: [
            row('الجهاز', 'Device', s(data, 'device', '—')),
            row('المتصفح', 'Browser', s(data, 'browser', '—')),
            row('الوقت', 'Time', s(data, 'loginTime', '—')),
          ],
          ctaAr: 'مراجعة نشاط الحساب',
          ctaEn: 'REVIEW ACCOUNT ACTIVITY',
          ctaUrl: u(data, 'securityUrl'),
          ...sharedSecurityNotice(),
        },
      };
    case 'order_confirmation':
      return {
        subject: `تم تأكيد طلبك ${s(data, 'orderNumber', '')} | Order confirmed`.trim(),
        preheader: 'تم استلام طلبك وبدأت معالجته.',
        copy: {
          eyebrowAr: 'تأكيد الطلب',
          eyebrowEn: 'ORDER CONFIRMATION',
          titleAr: 'تم تأكيد طلبك',
          titleEn: 'Your order is confirmed',
          bodyAr: `مرحبًا ${p}، استلمنا طلبك بنجاح وسنواصل تحديثك عند تغير حالته.`,
          bodyEn: `Hello ${p}. We received your order successfully and will keep you updated as its status changes.`,
          details: [
            row('رقم الطلب', 'Order number', s(data, 'orderNumber', '—')),
            row('الإجمالي', 'Total', `${s(data, 'amount', '—')} ${s(data, 'currency')}`.trim()),
          ],
          ctaAr: 'عرض تفاصيل الطلب',
          ctaEn: 'VIEW ORDER DETAILS',
          ctaUrl: u(data, 'orderUrl'),
          noticeAr: 'احتفظ برقم الطلب للرجوع إليه عند التواصل مع الدعم.',
          noticeEn: 'Keep your order number available when contacting support.',
        },
      };
    case 'payment_confirmation':
      return {
        subject: 'تم تأكيد الدفع | GARHY TECH payment confirmed',
        preheader: 'تم استلام دفعتك بنجاح.',
        copy: {
          eyebrowAr: 'تأكيد الدفع',
          eyebrowEn: 'PAYMENT CONFIRMATION',
          titleAr: 'تم استلام دفعتك',
          titleEn: 'Payment received successfully',
          bodyAr: `مرحبًا ${p}، تم تأكيد عملية الدفع بنجاح. ستجد بيانات العملية أدناه.`,
          bodyEn: `Hello ${p}. Your payment has been confirmed successfully. Transaction details are shown below.`,
          details: [
            row('المرجع', 'Reference', s(data, 'reference', '—')),
            row('المبلغ', 'Amount', `${s(data, 'amount', '—')} ${s(data, 'currency')}`.trim()),
          ],
          ctaAr: 'عرض تفاصيل الدفع',
          ctaEn: 'VIEW PAYMENT DETAILS',
          ctaUrl: u(data, 'paymentUrl'),
          noticeAr: 'هذه رسالة معاملات تلقائية مرتبطة بحسابك في GARHY TECH.',
          noticeEn:
            'This is an automated transactional message associated with your GARHY TECH account.',
        },
      };
    case 'invoice':
      return {
        subject: `الفاتورة ${s(data, 'invoiceNumber', '')} | GARHY TECH invoice`.trim(),
        preheader: 'فاتورتك من GARHY TECH جاهزة للمراجعة.',
        copy: {
          eyebrowAr: 'الفواتير والمدفوعات',
          eyebrowEn: 'BILLING & INVOICES',
          titleAr: 'فاتورتك جاهزة',
          titleEn: 'Your invoice is ready',
          bodyAr: `مرحبًا ${p}، تم إصدار فاتورتك ويمكنك مراجعتها من الرابط الآمن أدناه.`,
          bodyEn: `Hello ${p}. Your invoice has been issued and is ready to review using the secure link below.`,
          details: [
            row('رقم الفاتورة', 'Invoice number', s(data, 'invoiceNumber', '—')),
            row('المبلغ', 'Amount', `${s(data, 'amount', '—')} ${s(data, 'currency')}`.trim()),
          ],
          ctaAr: 'عرض الفاتورة',
          ctaEn: 'VIEW INVOICE',
          ctaUrl: u(data, 'invoiceUrl'),
          ...sharedSecurityNotice(),
        },
      };
    case 'shipping_update':
      return {
        subject: `تحديث الشحن ${s(data, 'orderNumber', '')} | GARHY TECH shipping update`.trim(),
        preheader: 'هناك تحديث جديد على شحنتك.',
        copy: {
          eyebrowAr: 'تحديث الشحن',
          eyebrowEn: 'SHIPPING UPDATE',
          titleAr: 'هناك تحديث على شحنتك',
          titleEn: 'Your shipment has an update',
          bodyAr: `مرحبًا ${p}، تم تحديث حالة شحنتك. يمكنك مراجعة الحالة الحالية ومعلومات التتبع أدناه.`,
          bodyEn: `Hello ${p}. Your shipment status has been updated. Review the current status and tracking information below.`,
          details: [
            row('رقم الطلب', 'Order number', s(data, 'orderNumber', '—')),
            row('الحالة', 'Status', s(data, 'status', '—')),
            row('رقم التتبع', 'Tracking number', s(data, 'trackingNumber', '—')),
          ],
          ctaAr: 'تتبع الشحنة',
          ctaEn: 'TRACK SHIPMENT',
          ctaUrl: u(data, 'trackingUrl'),
          noticeAr: 'قد يستغرق ظهور آخر تحديث لدى شركة الشحن بعض الوقت.',
          noticeEn: 'Carrier tracking systems may take some time to display the latest scan.',
        },
      };
    case 'security_alert':
      return {
        subject: 'تنبيه أمني مهم | GARHY TECH security alert',
        preheader: 'راجع تنبيه الأمان المرتبط بحسابك.',
        copy: {
          eyebrowAr: 'مركز الأمان',
          eyebrowEn: 'SECURITY CENTER',
          titleAr: s(data, 'alertTitleAr', 'تنبيه أمني على حسابك'),
          titleEn: s(data, 'alertTitleEn', 'Security alert on your account'),
          bodyAr: s(data, 'detailsAr', `مرحبًا ${p}، رصد نظام الأمان نشاطًا يحتاج إلى مراجعتك.`),
          bodyEn: s(
            data,
            'detailsEn',
            `Hello ${p}. Our security systems detected activity that requires your review.`,
          ),
          ctaAr: 'فتح مركز الأمان',
          ctaEn: 'OPEN SECURITY CENTER',
          ctaUrl: u(data, 'securityUrl'),
          ...sharedSecurityNotice(),
        },
      };
    case 'general_notification':
      return {
        subject: `${s(data, 'subjectAr', 'إشعار من GARHY TECH')} | ${s(data, 'subjectEn', 'GARHY TECH notification')}`,
        preheader: s(data, 'preheader', 'لديك تحديث جديد من GARHY TECH.'),
        copy: {
          eyebrowAr: s(data, 'eyebrowAr', 'إشعار جديد'),
          eyebrowEn: s(data, 'eyebrowEn', 'NEW NOTIFICATION'),
          titleAr: s(data, 'titleAr', 'لديك تحديث جديد'),
          titleEn: s(data, 'titleEn', 'You have a new update'),
          bodyAr: s(data, 'bodyAr', `مرحبًا ${p}، لديك تحديث جديد في حساب GARHY TECH.`),
          bodyEn: s(
            data,
            'bodyEn',
            `Hello ${p}. There is a new update in your GARHY TECH account.`,
          ),
          ctaAr: data.actionUrl ? s(data, 'ctaAr', 'عرض التفاصيل') : undefined,
          ctaEn: data.actionUrl ? s(data, 'ctaEn', 'VIEW DETAILS') : undefined,
          ctaUrl: data.actionUrl ? u(data, 'actionUrl') : undefined,
          noticeAr: s(data, 'noticeAr', 'تم إرسال هذه الرسالة إلى البريد المرتبط بحسابك.'),
          noticeEn: s(
            data,
            'noticeEn',
            'This message was sent to the email address associated with your account.',
          ),
        },
      };
  }
}

export const TEMPLATE_NAMES: TemplateName[] = [
  'welcome',
  'email_verification',
  'otp',
  'password_reset',
  'password_changed',
  'login_alert',
  'order_confirmation',
  'payment_confirmation',
  'invoice',
  'shipping_update',
  'security_alert',
  'general_notification',
];
