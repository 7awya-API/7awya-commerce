import { createServer } from 'node:http';

const host = '127.0.0.1';
const port = Number(process.env.GT_WOO_FIXTURE_PORT || 4175);

function svgProduct(label, start, end) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480" role="img" aria-label="${label}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient></defs><rect width="480" height="480" rx="64" fill="#f5f8fc"/><rect x="92" y="84" width="296" height="280" rx="48" fill="url(#g)"/><path d="M142 314h196M142 260h196M142 206h196" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".72"/><circle cx="240" cy="404" r="20" fill="${start}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const productSeeds = [
  ['GT Field Controller with an intentionally long catalog-backed title for geometry testing', '#1769e0', '#0b3479'],
  ['GT Irrigation Monitor', '#147b68', '#0b4a42'],
  ['GT Precision Workshop Unit', '#344b6b', '#172235'],
  ['GT Mobile Workspace', '#7254c5', '#28325f'],
  ['GT Home Control', '#1769e0', '#67d5ff'],
  ['GT Agricultural Sensor', '#147b68', '#56a68b'],
  ['GT Automotive Diagnostic Unit', '#26364b', '#1769e0'],
  ['GT Compact Audio Device', '#4b4a83', '#1769e0'],
];

const products = productSeeds.map(([name, start, end], index) => {
  const price = String(12_900 + index * 1_175);
  const regularPrice = index % 3 === 0 ? String(Number(price) + 4_000) : price;
  return {
    id: index + 1,
    name,
    slug: `gt-e2e-product-${index + 1}`,
    summary: 'Browser-only WooCommerce Store API fixture product.',
    short_description: 'Browser-only WooCommerce Store API fixture product.',
    description: 'Browser-only WooCommerce Store API fixture product.',
    on_sale: regularPrice !== price,
    prices: {
      currency_code: 'SAR',
      currency_minor_unit: 2,
      price,
      regular_price: regularPrice,
      sale_price: regularPrice !== price ? price : '',
    },
    average_rating: index % 2 === 0 ? String(4.2 + index / 20) : '0',
    review_count: index % 2 === 0 ? 12 + index * 7 : 0,
    images:
      index === 1
        ? []
        : [
            {
              id: index + 1,
              src: svgProduct(name, start, end),
              alt: name,
            },
          ],
    is_purchasable: true,
    is_in_stock: true,
    brands: [{ id: 1, name: 'GARHY TECH QA', slug: 'garhy-tech-qa' }],
  };
});

const categories = [
  ['electronics', 'Electronics'],
  ['agricultural-seeds', 'Agricultural Seeds'],
  ['agricultural-pesticides', 'Agricultural Pesticides'],
  ['agricultural-machinery', 'Agricultural Machinery'],
  ['irrigation-equipment', 'Irrigation Equipment'],
  ['automotive', 'Cars'],
  ['automotive-parts', 'Automotive Parts'],
].map(([slug, name], index) => ({
  id: index + 1,
  name,
  slug,
  parent: 0,
  count: products.length,
}));

const server = createServer((request, response) => {
  const url = new URL(request.url || '/', `http://${host}:${port}`);
  const apiPath = url.pathname.replace(/^\/wp-json\/wc\/store\/v1\/?/, '');
  let payload;

  if (apiPath === 'products/categories') {
    payload = categories;
  } else if (apiPath === 'products/brands') {
    payload = [{ id: 1, name: 'GARHY TECH QA', slug: 'garhy-tech-qa', image: null }];
  } else if (apiPath === 'products') {
    const offset = Math.max(0, Number(url.searchParams.get('offset') || 0));
    const limit = Math.max(1, Number(url.searchParams.get('per_page') || products.length));
    payload = products.slice(offset, offset + limit);
  } else if (apiPath.startsWith('products/')) {
    const slug = decodeURIComponent(apiPath.slice('products/'.length));
    payload = products.find((product) => product.slug === slug) || null;
  } else {
    response.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ code: 'not_found' }));
    return;
  }

  response.writeHead(payload === null ? 404 : 200, {
    'access-control-allow-origin': '*',
    'cache-control': 'no-store',
    'content-type': 'application/json; charset=utf-8',
    'x-wp-total': String(Array.isArray(payload) ? payload.length : payload ? 1 : 0),
  });
  response.end(JSON.stringify(payload));
});

server.listen(port, host, () => {
  console.log(`[GARHY E2E] Woo Store API fixture listening on http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
