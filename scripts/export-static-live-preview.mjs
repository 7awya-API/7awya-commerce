import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.env.WP_PREVIEW_ORIGIN || 'http://localhost:8888';
const output = process.env.STATIC_EXPORT_PATH || 'static-export/home.html';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror:${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console:${message.text()}`);
});

const response = await page.goto(`${origin}/`, { waitUntil: 'networkidle' });
if (!response || response.status() !== 200) {
  throw new Error(`WordPress homepage returned ${response?.status()}`);
}

const homepageCount = await page.locator('[data-gt-homepage]').count();
if (homepageCount !== 1) throw new Error('Expected one GT Marketplace homepage root');
if ((await page.locator('.gt-live-platform').count()) !== 1) {
  throw new Error('GARHY live platform section is missing');
}
if ((await page.locator('.gt-product-card').count()) !== 0) {
  throw new Error('Static production export must not contain fixture products');
}

const html = await page.evaluate(async ({ liveOrigin }) => {
  const absolute = new URL(liveOrigin);

  for (const link of [...document.querySelectorAll('link[rel="stylesheet"][href]')]) {
    try {
      const href = new URL(link.href);
      if (href.origin !== location.origin) continue;
      const css = await fetch(link.href).then((result) => {
        if (!result.ok) throw new Error(`stylesheet ${result.status}`);
        return result.text();
      });
      const style = document.createElement('style');
      style.dataset.staticSource = href.pathname;
      style.textContent = css
        .replaceAll(location.origin, absolute.origin)
        .replaceAll('http://localhost:8888', absolute.origin);
      link.replaceWith(style);
    } catch {
      link.remove();
    }
  }

  for (const script of [...document.querySelectorAll('script')]) script.remove();

  for (const anchor of [...document.querySelectorAll('a[href]')]) {
    try {
      const href = new URL(anchor.href);
      if (href.origin === location.origin) {
        anchor.href = `${absolute.origin}${href.pathname}${href.search}${href.hash}`;
        const allowed = href.pathname === '/' || href.pathname === '/rebranding/ma-store-to-garhy-tech';
        if (!allowed) anchor.dataset.staticDeferred = 'true';
      }
    } catch {}
  }

  for (const form of [...document.querySelectorAll('form')]) {
    form.dataset.staticDeferredForm = 'true';
    if (form.action) {
      try {
        const action = new URL(form.action);
        if (action.origin === location.origin) form.action = `${absolute.origin}${action.pathname}`;
      } catch {}
    }
  }

  document.documentElement.dataset.staticWordpressTheme = 'garhy-live';
  document.documentElement.setAttribute('lang', 'ar');
  document.documentElement.setAttribute('dir', 'rtl');
  document.body.classList.add('gt-static-live-preview');

  document.title = 'GARHY TECH | GT Marketplace';
  for (const existing of [...document.head.querySelectorAll('link[rel="canonical"], meta[name="description"], meta[name="robots"]')]) {
    existing.remove();
  }
  const canonical = document.createElement('link');
  canonical.rel = 'canonical';
  canonical.href = 'https://garhy.ai/';
  document.head.append(canonical);
  const description = document.createElement('meta');
  description.name = 'description';
  description.content = 'GARHY TECH · GT Marketplace — واجهة المتجر الرسمية. سيتم تفعيل خدمات التجارة الكاملة عبر WordPress وWooCommerce عند ربط الاستضافة الدائمة.';
  document.head.append(description);
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'index, follow';
  document.head.append(robots);

  const toast = document.createElement('div');
  toast.id = 'gt-static-status-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.hidden = true;
  toast.textContent = 'هذه الوظيفة ستعمل تلقائيًا بعد ربط استضافة WordPress الدائمة.';
  toast.style.cssText = 'position:fixed;z-index:99999;inset:auto 16px 18px 16px;margin:auto;max-width:620px;padding:13px 16px;border:1px solid rgba(210,173,97,.45);border-radius:12px;background:#111312;color:#f4f1e9;box-shadow:0 16px 45px rgba(0,0,0,.36);font:600 14px/1.5 system-ui,sans-serif;text-align:center';
  document.body.append(toast);

  const behavior = document.createElement('script');
  behavior.textContent = `(() => {
    const toast = document.getElementById('gt-static-status-toast');
    let toastTimer;
    const notify = () => {
      if (!toast) return;
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
    };
    document.addEventListener('submit', (event) => {
      if (event.target instanceof HTMLFormElement && event.target.matches('[data-static-deferred-form]')) {
        event.preventDefault(); notify();
      }
    });
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('a[data-static-deferred="true"]') : null;
      if (target) { event.preventDefault(); notify(); return; }
      const open = event.target instanceof Element ? event.target.closest('[data-gt-panel-open]') : null;
      if (open) {
        const id = open.getAttribute('data-gt-panel-open');
        const panel = id ? document.getElementById(id) : null;
        if (panel) { panel.hidden = false; panel.setAttribute('aria-hidden', 'false'); }
      }
      const close = event.target instanceof Element ? event.target.closest('[data-gt-panel-close]') : null;
      if (close) {
        const panel = close.closest('[data-gt-panel]');
        if (panel) { panel.hidden = true; panel.setAttribute('aria-hidden', 'true'); }
      }
      const mega = event.target instanceof Element ? event.target.closest('[data-gt-mega-menu-toggle]') : null;
      if (mega) {
        const panel = document.getElementById('gt-category-mega-menu');
        if (panel) panel.hidden = !panel.hidden;
      }
      const search = event.target instanceof Element ? event.target.closest('[data-gt-search-focus]') : null;
      if (search) document.getElementById('gt-global-search-input')?.focus();
      const dismiss = event.target instanceof Element ? event.target.closest('[data-gt-announcement-dismiss]') : null;
      if (dismiss) dismiss.closest('[data-gt-announcement]')?.remove();
    });
  })();`;
  document.body.append(behavior);

  return '<!doctype html>\n' + document.documentElement.outerHTML;
}, { liveOrigin: 'https://garhy.ai' });

await browser.close();

if (errors.length) throw new Error(`Browser errors before export: ${errors.join(' | ')}`);
const normalized = html
  .replaceAll('http://localhost:8888', 'https://garhy.ai')
  .replaceAll('http:\/\/localhost:8888', 'https:\/\/garhy.ai');
if (normalized.includes('localhost:8888')) throw new Error('localhost leaked into static export');
if (!normalized.includes('data-static-wordpress-theme="garhy-live"')) throw new Error('Static deployment marker missing');
if (Buffer.byteLength(normalized, 'utf8') > 900_000) throw new Error('Static homepage export is unexpectedly large');

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, normalized, 'utf8');
console.log(`STATIC_WORDPRESS_EXPORT=${output}`);
console.log(`STATIC_WORDPRESS_BYTES=${Buffer.byteLength(normalized, 'utf8')}`);
