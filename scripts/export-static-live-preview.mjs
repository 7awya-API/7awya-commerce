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
if ((await page.locator('.gt-motion-rails').count()) !== 1) {
  throw new Error('Premium motion rails are missing');
}
if ((await page.locator('.gt-motion-rail').count()) !== 2) {
  throw new Error('Expected brand and category motion rails');
}
if (!(await page.locator('body').evaluate((body) => body.classList.contains('gt-ui-polish-v1')))) {
  throw new Error('Premium UI polish body marker is missing');
}
if ((await page.locator('.gt-product-card').count()) !== 0) {
  throw new Error('Static production export must not contain fixture products');
}

const html = await page.evaluate(
  async ({ liveOrigin }) => {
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
          const allowed =
            href.pathname === '/' || href.pathname === '/rebranding/ma-store-to-garhy-tech';
          if (!allowed) anchor.dataset.staticDeferred = 'true';
        }
      } catch {}
    }

    for (const form of [...document.querySelectorAll('form')]) {
      form.dataset.staticDeferredForm = 'true';
      if (form.action) {
        try {
          const action = new URL(form.action);
          if (action.origin === location.origin)
            form.action = `${absolute.origin}${action.pathname}`;
        } catch {}
      }
    }

    document.documentElement.dataset.staticWordpressTheme = 'garhy-live';
    document.documentElement.setAttribute('lang', 'ar');
    document.documentElement.setAttribute('dir', 'rtl');
    document.body.classList.add('gt-static-live-preview');

    document.title = 'GARHY TECH | GT Marketplace';
    for (const existing of [
      ...document.head.querySelectorAll(
        'link[rel="canonical"], meta[name="description"], meta[name="robots"]',
      ),
    ]) {
      existing.remove();
    }
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = 'https://garhy.ai/';
    document.head.append(canonical);
    const description = document.createElement('meta');
    description.name = 'description';
    description.content =
      'GARHY TECH · GT Marketplace — واجهة المتجر الرسمية. سيتم تفعيل خدمات التجارة الكاملة عبر WordPress وWooCommerce عند ربط الاستضافة الدائمة.';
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
    toast.textContent =
      'هذه الوظيفة ستُفعّل تلقائيًا عند ربط استضافة WordPress وWooCommerce الدائمة.';
    document.body.append(toast);

    const behavior = document.createElement('script');
    behavior.textContent = `(() => {
    const toast = document.getElementById('gt-static-status-toast');
    const searchInput = document.getElementById('gt-global-search-input');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let toastTimer = 0;
    let notified = false;
    let placeholderTimer = 0;
    let placeholderIndex = 0;

    const notify = () => {
      if (!toast || notified) return;
      notified = true;
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3800);
    };

    const phrases = [
      'ابحث عن الهواتف واللابتوبات والألعاب',
      'جرّب: Apple أو Samsung',
      'ابحث عن Gaming و PC Components',
      'اكتشف PlayStation و Xbox',
      'ابحث عن NVIDIA أو AMD',
      'اكتب اسم المنتج أو الماركة أو القسم'
    ];

    const stopPlaceholder = () => {
      if (placeholderTimer) window.clearInterval(placeholderTimer);
      placeholderTimer = 0;
    };

    const setPlaceholder = (value) => {
      if (!(searchInput instanceof HTMLInputElement) || searchInput.value.trim() !== '' || document.activeElement === searchInput) return;
      if (reducedMotion) {
        searchInput.placeholder = value;
        return;
      }
      searchInput.classList.add('is-placeholder-switching');
      window.setTimeout(() => {
        if (searchInput.value.trim() === '' && document.activeElement !== searchInput) searchInput.placeholder = value;
        searchInput.classList.remove('is-placeholder-switching');
      }, 165);
    };

    const startPlaceholder = () => {
      stopPlaceholder();
      if (reducedMotion || !(searchInput instanceof HTMLInputElement) || searchInput.value.trim() !== '' || document.activeElement === searchInput) return;
      placeholderTimer = window.setInterval(() => {
        placeholderIndex = (placeholderIndex + 1) % phrases.length;
        setPlaceholder(phrases[placeholderIndex]);
      }, 2700);
    };

    if (searchInput instanceof HTMLInputElement) {
      setPlaceholder(phrases[0]);
      startPlaceholder();
      searchInput.addEventListener('focus', stopPlaceholder);
      searchInput.addEventListener('input', () => { if (searchInput.value.trim() !== '') stopPlaceholder(); });
      searchInput.addEventListener('blur', () => { if (searchInput.value.trim() === '') startPlaceholder(); });
    }

    document.addEventListener('submit', (event) => {
      if (event.target instanceof HTMLFormElement && event.target.matches('[data-static-deferred-form]')) {
        event.preventDefault();
        notify();
      }
    });

    document.addEventListener('click', (event) => {
      const element = event.target instanceof Element ? event.target : null;
      if (!element) return;

      const target = element.closest('a[data-static-deferred="true"]');
      if (target) {
        event.preventDefault();
        notify();
        return;
      }

      const open = element.closest('[data-gt-panel-open]');
      if (open) {
        const id = open.getAttribute('data-gt-panel-open');
        const panel = id ? document.getElementById(id) : null;
        if (panel) {
          panel.hidden = false;
          panel.setAttribute('aria-hidden', 'false');
          open.setAttribute('aria-expanded', 'true');
          document.documentElement.classList.add('gt-navigation-panel-open');
        }
      }

      const close = element.closest('[data-gt-panel-close]');
      if (close) {
        const panel = close.closest('[data-gt-panel]');
        if (panel) {
          panel.hidden = true;
          panel.setAttribute('aria-hidden', 'true');
          document.documentElement.classList.remove('gt-navigation-panel-open');
        }
      }

      const mega = element.closest('[data-gt-mega-menu-toggle]');
      if (mega) {
        const panel = document.getElementById('gt-category-mega-menu');
        if (panel) {
          panel.hidden = !panel.hidden;
          mega.setAttribute('aria-expanded', String(!panel.hidden));
        }
      }

      const search = element.closest('[data-gt-search-focus]');
      if (search && searchInput instanceof HTMLInputElement) searchInput.focus();

      const dismiss = element.closest('[data-gt-announcement-dismiss]');
      if (dismiss) dismiss.closest('[data-gt-announcement]')?.remove();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      for (const panel of document.querySelectorAll('[data-gt-panel]:not([hidden])')) {
        panel.hidden = true;
        panel.setAttribute('aria-hidden', 'true');
      }
      document.documentElement.classList.remove('gt-navigation-panel-open');
      const mega = document.getElementById('gt-category-mega-menu');
      if (mega) mega.hidden = true;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopPlaceholder();
      else startPlaceholder();
    });
  })();`;
    document.body.append(behavior);

    return '<!doctype html>\n' + document.documentElement.outerHTML;
  },
  { liveOrigin: 'https://garhy.ai' },
);

await browser.close();

if (errors.length) throw new Error(`Browser errors before export: ${errors.join(' | ')}`);
const normalized = html
  .replaceAll('http://localhost:8888', 'https://garhy.ai')
  .replaceAll('http:\/\/localhost:8888', 'https:\/\/garhy.ai');
if (normalized.includes('localhost:8888')) throw new Error('localhost leaked into static export');
if (!normalized.includes('data-static-wordpress-theme="garhy-live"'))
  throw new Error('Static deployment marker missing');
if (!normalized.includes('data-gt-motion-rails'))
  throw new Error('Motion rails missing from static deployment');
if (!normalized.includes('gt-ui-polish-v1'))
  throw new Error('Premium UI polish marker missing from static deployment');
if (!normalized.includes('IBM Plex Sans Arabic'))
  throw new Error('Premium Arabic typography CSS missing from static deployment');
if (Buffer.byteLength(normalized, 'utf8') > 900_000)
  throw new Error('Static homepage export is unexpectedly large');

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, normalized, 'utf8');
console.log(`STATIC_WORDPRESS_EXPORT=${output}`);
console.log(`STATIC_WORDPRESS_BYTES=${Buffer.byteLength(normalized, 'utf8')}`);
