import { emailLayout } from './design-system.ts';
import { buildTemplate } from './templates.ts';
import { safeHttpsUrl } from '../security.ts';
import type { Env, RenderedEmail, TemplateName } from '../types.ts';

export function officialLogoUrl(env: Pick<Env, 'BRAND_LOGO_URL'>): string {
  return safeHttpsUrl(env.BRAND_LOGO_URL, '');
}

export function renderEmail(
  template: TemplateName,
  data: Record<string, unknown>,
  env: Pick<Env, 'BRAND_DOMAIN' | 'BRAND_LOGO_URL' | 'FROM_EMAIL'>,
  _preview = false,
): RenderedEmail {
  const built = buildTemplate(template, data);
  const logoSrc = officialLogoUrl(env);

  const html = emailLayout({
    preheader: built.preheader,
    copy: built.copy,
    logoSrc,
    domain: env.BRAND_DOMAIN,
    senderEmail: env.FROM_EMAIL,
  });

  const details = (built.copy.details ?? [])
    .map((d) => `${d.labelAr} / ${d.labelEn}: ${d.value}`)
    .join('\n');
  const text = [
    'GARHY TECH — SECURE DIGITAL ECOSYSTEM',
    '',
    built.copy.titleAr,
    built.copy.titleEn,
    '',
    built.copy.bodyAr,
    built.copy.bodyEn,
    details ? `\n${details}` : '',
    built.copy.ctaUrl ? `\n${built.copy.ctaAr} / ${built.copy.ctaEn}: ${built.copy.ctaUrl}` : '',
    built.copy.noticeAr ? `\n${built.copy.noticeAr}` : '',
    built.copy.noticeEn ? built.copy.noticeEn : '',
    '',
    `GARHY TECH | ${env.FROM_EMAIL} | ${env.BRAND_DOMAIN}`,
  ]
    .filter(Boolean)
    .join('\n');

  return { subject: built.subject, preheader: built.preheader, html, text };
}
