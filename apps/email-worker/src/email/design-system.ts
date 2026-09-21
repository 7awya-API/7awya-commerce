import { escapeHtml } from '../security.ts';
import type { TemplateCopy } from '../types.ts';

const C = {
  black: '#070809',
  surface: '#101114',
  surface2: '#17191d',
  border: '#4a3a16',
  gold: '#d3a63a',
  goldLight: '#f0cc72',
  text: '#f5f3ee',
  muted: '#a9a9a5',
  silver: '#d9d9d6',
};

export interface LayoutOptions {
  documentTitle: string;
  preheader: string;
  copy: TemplateCopy;
  logoSrc?: string;
  domain: string;
  senderEmail: string;
}

function oneTimeCode(copy: TemplateCopy): string {
  if (!copy.oneTimeCode) return '';
  const expiryAr = copy.oneTimeCode.expiresMinutes
    ? `ينتهي الرمز خلال ${escapeHtml(copy.oneTimeCode.expiresMinutes)} دقائق.`
    : 'هذا الرمز قصير الصلاحية ويُستخدم مرة واحدة فقط.';
  const expiryEn = copy.oneTimeCode.expiresMinutes
    ? `This code expires in ${escapeHtml(copy.oneTimeCode.expiresMinutes)} minutes.`
    : 'This code is valid for a limited time and can be used only once.';
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 4px;background:#0b0d10;border:1px solid ${C.gold};border-radius:18px;overflow:hidden;">
    <tr>
      <td align="center" style="padding:22px 18px 8px;">
        <div dir="rtl" lang="ar" style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.goldLight};font-size:13px;line-height:20px;font-weight:800;">رمز الدخول لمرة واحدة</div>
        <div dir="ltr" lang="en" style="margin-top:3px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.silver};font-size:11px;line-height:18px;font-weight:700;letter-spacing:1.2px;">ONE-TIME SECURITY CODE</div>
      </td>
    </tr>
    <tr>
      <td align="center" dir="ltr" lang="en" style="padding:8px 14px 12px;font-family:'Courier New',Courier,monospace;color:#fff2b8;font-size:38px;line-height:48px;font-weight:800;letter-spacing:8px;mso-line-height-rule:exactly;word-break:keep-all;">${escapeHtml(copy.oneTimeCode.value)}</td>
    </tr>
    <tr>
      <td align="center" style="padding:0 18px 22px;">
        <div dir="rtl" lang="ar" style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.silver};font-size:12px;line-height:20px;">${expiryAr}</div>
        <div dir="ltr" lang="en" style="margin-top:3px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.muted};font-size:12px;line-height:20px;">${expiryEn}</div>
      </td>
    </tr>
  </table>`;
}

function detailRows(copy: TemplateCopy): string {
  if (!copy.details?.length) return '';
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 4px;background:${C.surface2};border:1px solid ${C.border};border-radius:16px;overflow:hidden;">
    ${copy.details
      .map(
        (row, i) => `
      <tr>
        <td style="padding:15px 18px;${i ? `border-top:1px solid #292317;` : ''}">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td width="46%" dir="rtl" lang="ar" align="right" style="font-size:13px;line-height:20px;color:${C.muted};font-family:'Segoe UI',Tahoma,Arial,sans-serif;">${escapeHtml(row.labelAr)}</td>
              <td width="8%" align="center" style="color:${C.gold};font-size:11px;">◆</td>
              <td width="46%" dir="ltr" lang="en" align="left" style="font-size:13px;line-height:20px;color:${C.muted};font-family:'Segoe UI',Tahoma,Arial,sans-serif;">${escapeHtml(row.labelEn)}</td>
            </tr>
            <tr>
              <td colspan="3" align="center" style="padding-top:6px;font-size:16px;line-height:24px;color:${C.text};font-weight:700;font-family:'Segoe UI',Tahoma,Arial,sans-serif;word-break:break-word;">${escapeHtml(row.value)}</td>
            </tr>
          </table>
        </td>
      </tr>`,
      )
      .join('')}
  </table>`;
}

function cta(copy: TemplateCopy): string {
  if (!copy.ctaAr || !copy.ctaEn || !copy.ctaUrl) return '';
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 10px;">
    <tr><td align="center">
      <a href="${escapeHtml(copy.ctaUrl)}" target="_blank" style="display:inline-block;min-width:280px;padding:15px 26px;background:${C.gold};background-image:linear-gradient(135deg,${C.goldLight},${C.gold},#a97916);border:1px solid #f2d47e;border-radius:10px;color:#080909;text-decoration:none;font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:15px;line-height:20px;font-weight:800;text-align:center;">
        <span dir="rtl" lang="ar">${escapeHtml(copy.ctaAr)}</span><br><span dir="ltr" lang="en" style="font-size:12px;letter-spacing:.4px;">${escapeHtml(copy.ctaEn)}</span>
      </a>
    </td></tr>
  </table>`;
}

function notice(copy: TemplateCopy): string {
  if (!copy.noticeAr && !copy.noticeEn) return '';
  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;background:#0c0d0f;border:1px solid #5a4618;border-radius:12px;">
    <tr>
      <td width="54" align="center" valign="top" style="padding:18px 4px 18px 14px;color:${C.goldLight};font-size:22px;">◆</td>
      <td style="padding:16px 18px 16px 8px;">
        <div dir="rtl" lang="ar" style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.silver};font-size:13px;line-height:21px;text-align:right;">${escapeHtml(copy.noticeAr ?? '')}</div>
        <div dir="ltr" lang="en" style="margin-top:5px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.muted};font-size:12px;line-height:19px;text-align:left;">${escapeHtml(copy.noticeEn ?? '')}</div>
      </td>
    </tr>
  </table>`;
}

export function emailLayout(opts: LayoutOptions): string {
  const { copy } = opts;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark light">
<meta name="supported-color-schemes" content="dark light">
<title>${escapeHtml(opts.documentTitle)}</title>
<style>
  html,body{margin:0!important;padding:0!important;width:100%!important;background:${C.black}!important;}
  table,td{border-collapse:collapse!important;mso-table-lspace:0pt!important;mso-table-rspace:0pt!important;}
  img{-ms-interpolation-mode:bicubic;border:0;outline:none;text-decoration:none;display:block;}
  a{text-decoration:none;}
  @media(max-width:680px){
    .gt-container{width:100%!important;max-width:100%!important;}
    .gt-pad{padding-left:20px!important;padding-right:20px!important;}
    .gt-title-ar{font-size:28px!important;line-height:38px!important;}
    .gt-title-en{font-size:24px!important;line-height:32px!important;}
    .gt-logo{width:118px!important;height:118px!important;}
  }
</style>
<!--[if mso]><style>body,table,td,a{font-family:Arial,sans-serif!important;}</style><![endif]-->
</head>
<body lang="ar" dir="rtl" style="margin:0;padding:0;background:${C.black};">
<div lang="ar" dir="rtl" style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${escapeHtml(opts.preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table lang="ar" dir="rtl" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.black}" style="width:100%;background:${C.black};">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" class="gt-container" width="640" cellpadding="0" cellspacing="0" border="0" style="width:640px;max-width:640px;background:${C.surface};border:1px solid #3e3218;border-radius:20px;overflow:hidden;box-shadow:0 18px 60px rgba(0,0,0,.35);">
  <tr><td style="height:4px;background:${C.gold};background-image:linear-gradient(90deg,#7e5a10,${C.goldLight},#9f7317);"></td></tr>
  <tr><td align="center" class="gt-pad" style="padding:30px 36px 24px;background:#0c0d0f;">
    ${opts.logoSrc ? `<img class="gt-logo" src="${escapeHtml(opts.logoSrc)}" width="136" height="136" alt="GARHY TECH" style="width:136px;height:136px;border-radius:22px;border:1px solid #5a4517;box-shadow:0 8px 30px rgba(0,0,0,.35);">` : ''}
    <div style="${opts.logoSrc ? 'margin-top:18px;' : ''}font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-weight:800;font-size:25px;line-height:32px;letter-spacing:1.2px;color:${C.goldLight};">GARHY TECH</div>
    <div style="margin-top:4px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:10px;line-height:16px;letter-spacing:2px;color:${C.silver};">SECURE DIGITAL ECOSYSTEM</div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;"><tr>
      <td style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:10px;letter-spacing:1px;color:${C.muted};padding:0 9px;">SECURITY</td><td style="color:${C.gold};font-size:8px;">◆</td>
      <td style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:10px;letter-spacing:1px;color:${C.muted};padding:0 9px;">TECHNOLOGY</td><td style="color:${C.gold};font-size:8px;">◆</td>
      <td style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;font-size:10px;letter-spacing:1px;color:${C.muted};padding:0 9px;">INNOVATION</td>
    </tr></table>
  </td></tr>
  <tr><td class="gt-pad" style="padding:34px 42px 40px;background:${C.surface};">
    <div dir="rtl" lang="ar" style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;text-align:center;color:${C.gold};font-size:12px;line-height:20px;font-weight:700;letter-spacing:.3px;">${escapeHtml(copy.eyebrowAr)}</div>
    <div dir="ltr" lang="en" style="margin-top:2px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;text-align:center;color:${C.muted};font-size:10px;line-height:17px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">${escapeHtml(copy.eyebrowEn)}</div>
    <h1 class="gt-title-ar" dir="rtl" lang="ar" style="margin:18px 0 0;font-family:'Segoe UI',Tahoma,Arial,sans-serif;text-align:center;color:${C.text};font-size:34px;line-height:45px;font-weight:800;">${escapeHtml(copy.titleAr)}</h1>
    <div class="gt-title-en" dir="ltr" lang="en" style="margin-top:7px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;text-align:center;color:${C.goldLight};font-size:27px;line-height:36px;font-weight:800;letter-spacing:.2px;">${escapeHtml(copy.titleEn)}</div>
    <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:22px auto 24px;"><tr><td width="86" style="height:1px;background:#5a4618;"></td><td style="padding:0 8px;color:${C.gold};font-size:9px;">◆</td><td width="86" style="height:1px;background:#5a4618;"></td></tr></table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0d0e10;border:1px solid #292317;border-radius:14px;">
      <tr><td dir="rtl" lang="ar" style="padding:20px 20px 10px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;text-align:right;color:${C.text};font-size:15px;line-height:27px;">${escapeHtml(copy.bodyAr)}</td></tr>
      <tr><td style="padding:0 20px;"><div style="height:1px;background:#27241c;"></div></td></tr>
      <tr><td dir="ltr" lang="en" style="padding:10px 20px 20px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;text-align:left;color:${C.silver};font-size:14px;line-height:24px;">${escapeHtml(copy.bodyEn)}</td></tr>
    </table>

    ${detailRows(copy)}
    ${oneTimeCode(copy)}
    ${cta(copy)}
    ${notice(copy)}
  </td></tr>
  <tr><td style="padding:24px 34px;background:#090a0c;border-top:1px solid #4a3a16;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td align="center" style="font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.goldLight};font-size:14px;font-weight:800;letter-spacing:.8px;">GARHY TECH</td></tr>
      <tr><td align="center" style="padding-top:4px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:${C.muted};font-size:11px;line-height:18px;">Digital Technology • Security • Innovation</td></tr>
      <tr><td align="center" style="padding-top:12px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#858680;font-size:11px;line-height:18px;">${escapeHtml(opts.senderEmail)} &nbsp;•&nbsp; ${escapeHtml(opts.domain)}</td></tr>
      <tr><td align="center" style="padding-top:9px;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#666760;font-size:10px;line-height:17px;">© 2026 GARHY TECH. All rights reserved.</td></tr>
    </table>
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}
