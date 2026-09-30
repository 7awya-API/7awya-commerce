import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { closeSync, openSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { before, test } from 'node:test';

// Real ephemeral PostgreSQL/PostgREST/GoTrue. No commerce or Auth mocks.
const require = createRequire(new URL('../../apps/storefront/package.json', import.meta.url));
const { createClient } = require('@supabase/supabase-js');
const config = JSON.parse(readFileSync(process.env.GT_LOCAL_STACK_CONFIG, 'utf8'));
const url = config.API_URL;
assert.equal(new URL(url).hostname, '127.0.0.1', 'Only an isolated loopback stack is allowed');
assert.equal(process.env.CI, 'true');
assert.equal(process.env.GT_COMMERCE_FIXTURE_MODE, '0');
const publicKey = config.ANON_KEY || config.PUBLISHABLE_KEY;
const adminKey = config.SERVICE_ROLE_KEY || config.SECRET_KEY;
assert.ok(publicKey && adminKey, 'Local stack keys are required');
Object.assign(process.env, { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: adminKey });
const client = (key = publicKey) =>
  createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
const admin = client(adminKey);
const password = randomBytes(24).toString('base64url');
const users = [];
let commerce;
let testOrderNumber;

function sql(statement) {
  try {
    return execFileSync(
      'docker',
      [
        'exec',
        '-i',
        'supabase_db_garhy-store-isolated-ci',
        'psql',
        '-U',
        'postgres',
        '-d',
        'postgres',
        '-X',
        '-A',
        '-t',
        '-v',
        'ON_ERROR_STOP=1',
      ],
      { input: statement, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] },
    ).trim();
  } catch {
    throw new Error('Isolated SQL assertion failed; database details are withheld');
  }
}
const hash = (token) => createHash('sha256').update(token).digest('hex');

before(async () => {
  for (const name of ['a', 'b']) {
    const email = `garhy-qa-${name}@example.test`;
    const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    assert.equal(Boolean(created.error), false, 'Local user creation must succeed');
    const auth = client();
    const login = await auth.auth.signInWithPassword({ email, password });
    assert.equal(Boolean(login.error), false, 'Real password login must succeed');
    users.push({ id: created.data.user.id, email, auth, session: login.data.session });
  }
  sql(`insert into public.commerce_products
    (id,slug,title_ar,title_en,price,stock_quantity,requires_shipping,status,is_active)
    select n, 'isolated-product-'||n, 'منتج اختبار معزول '||n, 'Isolated test product '||n,
      25, 50, false, 'active', true from generate_series(1,125) n;
    update public.commerce_products set sku='QA-SKU-1',brand_name='HP' where id=1;
    insert into public.commerce_products
      (id,slug,title_ar,title_en,price,stock_quantity,status,is_active)
      values (126,'isolated-unpublished','غير منشور','Unpublished test product',90,0,'draft',false);
    insert into public.commerce_payment_methods
      (id,title_ar,title_en,headless_supported,is_active,requires_fields)
      values ('isolated-no-gateway','اختبار فقط','ISOLATED TEST ONLY: no gateway',true,true,false);`);
  commerce = await import('../../apps/storefront/src/lib/commerce/native-commerce.server.ts');
});

test('real GoTrue password login, refresh, invalid token and logout boundaries', async () => {
  const { auth, session } = users[1];
  const verified = await auth.auth.getUser();
  assert.equal(verified.data.user?.id, users[1].id);
  const refreshed = await auth.auth.refreshSession({ refresh_token: session.refresh_token });
  assert.equal(Boolean(refreshed.error), false, 'Session refresh must succeed');
  const invalid = await client().auth.getUser('invalid-session-token');
  assert.ok(invalid.error, 'Invalid sessions must be rejected by GoTrue');
  const refreshToken = refreshed.data.session.refresh_token;
  await auth.auth.signOut();
  assert.ok(
    (await client().auth.refreshSession({ refresh_token: refreshToken })).error,
    'Logout must revoke refresh access',
  );
  assert.ok(
    (await client().auth.getUser(refreshed.data.session.access_token)).error,
    'GoTrue must reject the signed-out session even before JWT expiry',
  );
  const login = await auth.auth.signInWithPassword({ email: users[1].email, password });
  assert.equal(Boolean(login.error), false);
  users[1].session = login.data.session;
});

test('signup confirmation and password recovery use actual GoTrue token verification', async () => {
  const email = 'garhy-qa-confirm@example.test';
  const auth = client();
  const signup = await auth.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: 'http://127.0.0.1:4173/auth' },
  });
  assert.equal(Boolean(signup.error), false, 'Public signup must succeed against real GoTrue');
  assert.equal(
    signup.data.session,
    null,
    'Email verification must precede an authenticated session',
  );
  assert.ok(
    (await auth.auth.signInWithPassword({ email, password })).error,
    'Unconfirmed signup must not log in',
  );
  const confirmation = await auth.auth.verifyOtp({
    type: 'signup',
    token_hash: sql(`select confirmation_token from auth.users where id='${signup.data.user.id}'`),
  });
  assert.equal(Boolean(confirmation.error), false, 'Actual confirmation token must verify');
  await auth.auth.signOut();
  const request = await auth.auth.resetPasswordForEmail(email, {
    redirectTo: 'http://127.0.0.1:4173/reset-password',
  });
  assert.equal(Boolean(request.error), false, 'Real recovery request must succeed');
  const recoverySession = await auth.auth.verifyOtp({
    type: 'recovery',
    token_hash: sql(`select recovery_token from auth.users where id='${signup.data.user.id}'`),
  });
  assert.equal(Boolean(recoverySession.error), false);
  const changed = randomBytes(24).toString('base64url');
  assert.equal(Boolean((await auth.auth.updateUser({ password: changed })).error), false);
  await auth.auth.signOut();
  assert.ok((await client().auth.signInWithPassword({ email, password })).error);
  assert.equal(
    Boolean((await client().auth.signInWithPassword({ email, password: changed })).error),
    false,
  );
});

test('FORCE RLS and grants deny direct commerce reads, writes and RPCs for both users and anon', async () => {
  const enforced = sql(`select bool_and(relrowsecurity and relforcerowsecurity)
    from pg_class where relnamespace='public'::regnamespace and relname like 'commerce_%' and relkind in ('r','p');`);
  assert.equal(enforced, 't');
  for (const auth of [client(), users[0].auth, users[1].auth]) {
    assert.ok((await auth.from('commerce_orders').select('*')).error);
    assert.ok((await auth.from('commerce_products').insert({ price: 0 })).error);
    assert.ok(
      (await auth.rpc('garhy_commerce_clear_cart', { p_token_hash: hash('not-authorized') })).error,
    );
  }
});

test('profile RLS rejects cross-user access and column grants prevent role/identity escalation', async () => {
  const a = users[0].auth;
  const own = await a.from('customer_profiles').select('user_id,role').eq('user_id', users[0].id);
  assert.equal(Boolean(own.error), false);
  assert.equal(own.data.length, 1);
  const other = await a.from('customer_profiles').select('user_id').eq('user_id', users[1].id);
  assert.deepEqual(other.data, []);
  const update = await a
    .from('customer_profiles')
    .update({ full_name: 'Local test name' })
    .eq('user_id', users[1].id)
    .select('user_id');
  assert.deepEqual(update.data, []);
  assert.ok(
    (await a.from('customer_profiles').update({ role: 'super_admin' }).eq('user_id', users[0].id))
      .error,
  );
  assert.ok(
    (
      await a
        .from('customer_profiles')
        .update({ email: 'forged@example.test' })
        .eq('user_id', users[0].id)
    ).error,
  );
});

test('real catalog retrieval finds products beyond page 100 and excludes unpublished items', async () => {
  const firstPage = await commerce.listNativeProducts({ limit: 100 });
  assert.equal(firstPage.products.length, 100);
  const visibleIds = new Set(firstPage.products.map((product) => product.id));
  const outside = Array.from({ length: 125 }, (_, index) => index + 1).find(
    (id) => !visibleIds.has(String(id)),
  );
  assert.ok(outside, 'The assertion must exercise a product genuinely outside the first 100');
  const found = await commerce.searchNativeProducts(`Isolated test product ${outside}`);
  assert.deepEqual(
    found.map((product) => product.slug),
    [`isolated-product-${outside}`],
  );
  assert.deepEqual(
    (await commerce.searchNativeProducts('QA-SKU-1')).map((product) => product.slug),
    ['isolated-product-1'],
  );
  assert.deepEqual(
    (await commerce.searchNativeProducts('HP')).map((product) => product.slug),
    ['isolated-product-1'],
  );
  const hidden = await commerce.searchNativeProducts('Unpublished');
  assert.equal(hidden.length, 0);
});

test('role projection handles late profile creation, reassignment, demotion and deletion', () => {
  sql(
    `insert into public.commerce_admins (user_id,role,is_active) values ('${users[0].id}','owner',true);`,
  );
  assert.equal(
    sql(`select role from public.customer_profiles where user_id='${users[0].id}'`),
    'super_admin',
  );
  // Remove/recreate only the isolated projection, never a production record.
  sql(`delete from public.customer_profiles where user_id='${users[0].id}';
    update auth.users set raw_user_meta_data='{}' where id='${users[0].id}';`);
  assert.equal(
    sql(`select role from public.customer_profiles where user_id='${users[0].id}'`),
    'super_admin',
  );
  sql(`update public.commerce_admins set user_id='${users[1].id}' where user_id='${users[0].id}';`);
  assert.equal(
    sql(`select role from public.customer_profiles where user_id='${users[0].id}'`),
    'user',
  );
  assert.equal(
    sql(`select role from public.customer_profiles where user_id='${users[1].id}'`),
    'super_admin',
  );
  sql(`update public.commerce_admins set is_active=false where user_id='${users[1].id}';`);
  assert.equal(
    sql(`select role from public.customer_profiles where user_id='${users[1].id}'`),
    'user',
  );
  sql(`delete from public.commerce_admins where user_id='${users[1].id}';`);
});

test('80 concurrent requests across independent clients share one durable limit', async () => {
  const subjectHash = hash(randomBytes(24));
  const options = {
    p_scope: 'hana-guest',
    p_subject_hash: subjectHash,
    p_limit: 10,
    p_window_seconds: 600,
  };
  const clients = Array.from({ length: 4 }, () => client(adminKey));
  const results = await Promise.all(
    Array.from({ length: 80 }, async (_, i) => {
      const result = await clients[i % clients.length].rpc('garhy_hana_take_request', options);
      assert.equal(
        Boolean(result.error),
        false,
        'Durable counter must be callable by the server role',
      );
      return result.data;
    }),
  );
  assert.equal(results.filter(Boolean).length, 10);
  assert.ok((await users[0].auth.rpc('garhy_hana_take_request', options)).error);
  assert.equal(
    await commerce.takeNativeHanaRequest({
      scope: 'hana-guest',
      subjectHash,
      limit: 10,
      windowSeconds: 600,
    }),
    false,
  );
});

test('real cart CRUD persists in PostgreSQL, rejects invalid quantities and never accepts browser prices', async () => {
  const initial = await commerce.getNativeCart();
  assert.equal(initial.count, 0);
  const token = initial.cartToken;
  const added = await commerce.addNativeCartItem({
    cartToken: token,
    productId: 125,
    quantity: 2,
    price: 0,
  });
  assert.equal(added.subtotal, 50);
  const duplicate = await commerce.addNativeCartItem({
    cartToken: token,
    productId: 125,
    quantity: 1,
  });
  assert.equal(duplicate.lines.length, 1);
  assert.equal(duplicate.count, 3);
  assert.equal((await commerce.getNativeCart(token)).count, 3);
  const otherCart = await commerce.getNativeCart();
  await assert.rejects(
    () =>
      commerce.updateNativeCartItem({
        cartToken: otherCart.cartToken,
        key: duplicate.lines[0].key,
        quantity: 1,
      }),
    'A cart line cannot be accessed through another cart capability',
  );
  await commerce.removeNativeCartItem({
    cartToken: otherCart.cartToken,
    key: duplicate.lines[0].key,
  });
  assert.equal((await commerce.getNativeCart(token)).count, 3);
  await assert.rejects(() =>
    commerce.addNativeCartItem({ cartToken: token, productId: 126, quantity: 1 }),
  );
  await assert.rejects(() =>
    commerce.updateNativeCartItem({ cartToken: token, key: duplicate.lines[0].key, quantity: 0 }),
  );
  const updated = await commerce.updateNativeCartItem({
    cartToken: token,
    key: duplicate.lines[0].key,
    quantity: 1,
  });
  assert.equal(updated.subtotal, 25);
  const removed = await commerce.removeNativeCartItem({
    cartToken: token,
    key: updated.lines[0].key,
  });
  assert.equal(removed.count, 0);
});

test('isolated checkout is authoritative, idempotent and customer order reads are owner-scoped', async () => {
  const initial = await commerce.getNativeCart();
  await commerce.addNativeCartItem({ cartToken: initial.cartToken, productId: 124, quantity: 2 });
  const address = {
    first_name: 'ISOLATED QA',
    last_name: '',
    address_1: 'Test data only',
    city: 'Test',
    country: 'OM',
    email: users[0].email,
  };
  const payload = {
    cartToken: initial.cartToken,
    billingAddress: address,
    shippingAddress: address,
    paymentMethod: 'isolated-no-gateway',
    customerNote: 'LOCAL TEST DATA; NO PAYMENT OR GATEWAY',
    customerId: users[0].id,
    total: 0,
  };
  const order = await commerce.checkoutNativeCart(payload);
  testOrderNumber = order.orderId;
  const retry = await commerce.checkoutNativeCart(payload);
  assert.equal(retry.orderId, order.orderId);
  await assert.rejects(
    () => commerce.checkoutNativeCart({ ...payload, customerId: users[1].id }),
    'Another account must not replay an owned checkout',
  );
  await assert.rejects(
    () => commerce.checkoutNativeCart({ ...payload, customerId: null }),
    'Anonymous callers must not replay an owned checkout',
  );
  assert.equal(
    sql(`select total from public.commerce_orders where order_number=${order.orderId}`),
    '50.000',
  );
  assert.equal(
    (await commerce.findNativeCustomerOrder(users[0].id, order.orderId))?.orderNumber,
    order.orderId,
  );
  assert.equal(await commerce.findNativeCustomerOrder(users[1].id, order.orderId), null);
  assert.equal(await commerce.findNativeCustomerOrder(users[0].id, 9999999), null);
  assert.deepEqual(await commerce.listNativeCustomerOrders(users[1].id), []);
  const unauthenticated = await client().from('commerce_orders').select('*');
  assert.ok(unauthenticated.error);
});

test('built storefront validates real browser sessions and owner-scoped server requests', async () => {
  let stage = 'build';
  let browser;
  let server;
  let activePage;
  let wireShape;
  const requestPaths = new Set();
  const privateLog = openSync('/tmp/garhy-isolated-storefront.log', 'w', 0o600);
  try {
    const cwd = fileURLToPath(new URL('../../apps/storefront/', import.meta.url));
    const env = {
      ...process.env,
      SUPABASE_PUBLISHABLE_KEY: publicKey,
      VITE_SUPABASE_URL: url,
      VITE_SUPABASE_PUBLISHABLE_KEY: publicKey,
      HOST: '127.0.0.1',
      PORT: '4173',
      HANA_AI_BACKEND_URL: '',
    };
    execFileSync('pnpm', ['run', 'build'], {
      cwd,
      env,
      timeout: 240_000,
      stdio: ['ignore', privateLog, privateLog],
    });
    stage = 'server secret absent from built public assets';
    const scan = (directory) => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = `${directory}/${entry.name}`;
        if (entry.isDirectory()) scan(path);
        else if (/\.(js|html|json|map|css)$/.test(entry.name)) {
          assert.equal(
            readFileSync(path, 'utf8').includes(adminKey),
            false,
            'Server credentials must never enter public files',
          );
        }
      }
    };
    scan(`${cwd}.output/public`);
    stage = 'startup';
    server = spawn(process.execPath, ['scripts/serve-built-e2e.mjs'], {
      cwd,
      env,
      stdio: ['ignore', privateLog, privateLog],
    });
    const base = 'http://127.0.0.1:4173';
    let ready = false;
    for (let i = 0; i < 120; i++) {
      try {
        ready = (await fetch(base, { signal: AbortSignal.timeout(1500) })).ok;
      } catch {}
      if (ready) break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    assert.ok(ready, 'Isolated storefront must start');
    const { chromium, expect } = createRequire('/tmp/garhy-isolated-browser/package.json')(
      '@playwright/test',
    );
    const { fromJSON, fromCrossJSON } = createRequire('/tmp/garhy-isolated-browser/package.json')(
      'seroval',
    );
    const coreEntry = createRequire(require.resolve('@tanstack/react-router')).resolve(
      '@tanstack/router-core',
    );
    const { ShallowErrorPlugin } = require(
      join(dirname(coreEntry), 'ssr', 'serializer', `ShallowErrorPlugin${extname(coreEntry)}`),
    );
    const deserializeOptions = { plugins: [ShallowErrorPlugin] };
    const decode = async (response) => {
      const parsed = JSON.parse(await response.text());
      wireShape = {
        status: response.status,
        type: response.headers.get('content-type'),
        keys: Object.keys(parsed),
        tagType: typeof parsed.t,
      };
      if (typeof parsed.t === 'number') {
        return fromCrossJSON(parsed, { ...deserializeOptions, refs: new Map() });
      }
      return Object.hasOwn(parsed, 't') ? fromJSON(parsed, deserializeOptions) : parsed;
    };
    const resultOf = (value) => value?.result ?? value;
    const errorOf = (value) => value?.error?.message || value?.message || '';
    browser = await chromium.launch({ headless: true });
    const contexts = await Promise.all(
      [0, 1].map(() => browser.newContext({ viewport: { width: 1440, height: 900 } })),
    );
    for (const context of contexts) {
      await context.addInitScript(() => {
        localStorage.setItem('gt.ui-language.v1', 'en');
        localStorage.setItem('rw_lang', 'en');
        sessionStorage.setItem('hana-entered', '1');
      });
    }
    const [a, b] = await Promise.all(contexts.map((context) => context.newPage()));
    activePage = a;
    a.on('request', (request) => {
      if (request.url().startsWith(base) && !request.url().includes('/assets/')) {
        requestPaths.add(new URL(request.url()).pathname);
      }
    });
    stage = 'anonymous protected route';
    await a.goto(`${base}/account/orders`);
    await expect(a).toHaveURL(/\/auth\?/);
    const login = async (page, user, next) => {
      await page.goto(`${base}/auth?next=${encodeURIComponent(next)}`);
      await page.locator('input[name="email"]:visible').fill(user.email);
      await page.locator('input[name="password"]:visible').fill(password);
      await page.getByRole('button', { name: 'Sign in', exact: true }).click();
      await expect(page).toHaveURL(`${base}${next}`, { timeout: 15_000 });
    };
    stage = 'UI password login';
    await login(a, users[0], '/account/orders');
    await expect(a.getByText(`#${testOrderNumber}`, { exact: true })).toBeVisible();
    stage = 'refresh persistence';
    await a.reload();
    await expect(a.getByText(`#${testOrderNumber}`, { exact: true })).toBeVisible();
    stage = 'own order server request';
    const responsePromise = a.waitForResponse(
      (response) =>
        response.url().includes('/_serverFn/') && response.url().includes('orderNumber'),
    );
    void responsePromise.catch(() => undefined);
    await a.goto(`${base}/account/orders/${testOrderNumber}`);
    stage = 'own order visible details';
    await expect(a.getByText('Order status', { exact: true })).toBeVisible();
    stage = 'own order response capture';
    const ownResponse = await responsePromise;
    const ownRequest = ownResponse.request();
    const headers = await ownRequest.allHeaders();
    const ownToken = headers.authorization;
    assert.ok(ownToken?.startsWith('Bearer '), 'Server requests must carry the real session');
    const replay = async (authorization) => {
      const requestHeaders = new Headers();
      for (const name of [
        'content-type',
        'x-tsr-serverfn',
        'accept',
        'sec-fetch-site',
        'origin',
        'referer',
      ]) {
        if (headers[name]) requestHeaders.set(name, headers[name]);
      }
      if (authorization) requestHeaders.set('authorization', authorization);
      const result = await fetch(ownRequest.url(), {
        method: ownRequest.method(),
        headers: requestHeaders,
        ...(ownRequest.postData() ? { body: ownRequest.postData() } : {}),
        signal: AbortSignal.timeout(10_000),
      });
      return decode(result);
    };
    stage = 'cross-user server authorization';
    const freshB = await users[1].auth.auth.signInWithPassword({ email: users[1].email, password });
    assert.equal(Boolean(freshB.error), false);
    users[1].session = freshB.data.session;
    const other = await replay(`Bearer ${users[1].session.access_token}`);
    assert.equal(resultOf(other)?.order, null, 'User B must not receive User A order');
    stage = 'anonymous and invalid bearer server authorization';
    for (const token of [undefined, 'Bearer invalid-session-token']) {
      assert.ok(
        errorOf(await replay(token)).includes('Unauthorized'),
        'Protected requests must deny access',
      );
    }
    stage = 'cross-user browser detail and empty account';
    await login(b, users[1], `/account/orders/${testOrderNumber}`);
    await expect(
      b.getByText('This order was not found in your account.', { exact: true }),
    ).toBeVisible();
    await b.goto(`${base}/account/orders`);
    await expect(b.getByRole('link', { name: 'Start shopping' })).toBeVisible();
    stage = 'UI logout and revoked bearer';
    await a.goto(`${base}/account/settings`);
    await a.getByRole('button', { name: /Sign out/i }).click();
    await expect(a).toHaveURL(`${base}/auth`);
    assert.ok(
      errorOf(await replay(ownToken)).includes('Unauthorized'),
      'Logout must revoke server access',
    );
    await a.goto(`${base}/account/orders`);
    await expect(a).toHaveURL(/\/auth\?/);
    stage = 'safe auth return URL';
    await a.goto(`${base}/auth?next=${encodeURIComponent('https://external.invalid/')}`);
    await a.locator('input[name="email"]:visible').fill(users[0].email);
    await a.locator('input[name="password"]:visible').fill(password);
    await a.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(a).toHaveURL(`${base}/account`, { timeout: 15_000 });
    stage = 'authenticated HANA uses verified server identity';
    await a.goto(base);
    await a.locator('[data-gt-bot-float]').click();
    const memberPanel = a.locator('[data-gt-bot-panel]');
    await memberPanel.getByRole('textbox', { name: /HANA/ }).fill('Isolated test product 1');
    await memberPanel.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(memberPanel.getByRole('link', { name: /Isolated test product 1/ })).toBeVisible();
    assert.equal(
      sql(
        `select request_count from public.commerce_request_limits where scope='hana-member' and subject_hash='${hash(users[0].id)}'`,
      ),
      '1',
      'Authenticated HANA must use the server-verified user identity for its durable quota',
    );
    stage = 'expired signed session and recovery';
    const expires =
      JSON.parse(Buffer.from(users[1].session.access_token.split('.')[1], 'base64url')).exp * 1000;
    const remaining = Math.max(0, expires + 1000 - Date.now());
    assert.ok(remaining <= 61_000, 'Only a short-lived local test session may be awaited');
    await new Promise((resolve) => setTimeout(resolve, remaining));
    assert.ok(
      errorOf(await replay(`Bearer ${users[1].session.access_token}`)).includes('Unauthorized'),
    );
    const recovered = await users[1].auth.auth.refreshSession({
      refresh_token: users[1].session.refresh_token,
    });
    assert.equal(
      Boolean(recovered.error),
      false,
      'Expired access must recover via the real refresh session',
    );
    stage = 'HANA real published catalog retrieval';
    const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await guestContext.addInitScript(() => {
      localStorage.setItem('gt.ui-language.v1', 'en');
      localStorage.setItem('rw_lang', 'en');
      sessionStorage.setItem('hana-entered', '1');
    });
    const guest = await guestContext.newPage();
    activePage = guest;
    stage = 'real browser cart add, persistence, quantity and removal';
    await guest.goto(`${base}/catalog`);
    const productCard = guest.locator('[data-reference-product-card]:visible').first();
    await expect(productCard).toBeVisible();
    await productCard.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(guest.locator('[data-mobile-nav-item="cart"]')).toContainText('1');
    await guest.locator('[data-mobile-nav-item="cart"] a').click();
    const line = guest.locator('[data-cart-line]');
    await expect(line).toHaveCount(1);
    await expect(line.locator('[data-cart-line-quantity]')).toHaveText('1');
    await guest.reload();
    await expect(line.locator('[data-cart-line-quantity]')).toHaveText('1');
    await line.getByRole('button', { name: 'Increase quantity' }).click();
    await expect(line.locator('[data-cart-line-quantity]')).toHaveText('2');
    await line.getByRole('button', { name: 'Decrease quantity' }).click();
    await expect(line.locator('[data-cart-line-quantity]')).toHaveText('1');
    await line.getByRole('button', { name: 'Remove item' }).click();
    await expect(line).toHaveCount(0);
    await expect(guest.locator('[data-reference-empty-cart]:visible')).toBeVisible();
    stage = 'HANA real published catalog retrieval';
    await guest.goto(base);
    await guest.locator('[data-gt-bot-float]').click();
    const panel = guest.locator('[data-gt-bot-panel]');
    const input = panel.getByRole('textbox', { name: /HANA/ });
    await input.fill('Isolated test product 1');
    const hanaResponsePromise = guest.waitForResponse(
      (response) =>
        response.url().includes('/_serverFn/') && response.request().method() === 'POST',
    );
    void hanaResponsePromise.catch(() => undefined);
    await panel.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(panel.getByRole('link', { name: /Isolated test product 1/ })).toBeVisible();
    await expect(panel.getByText(/25\.000/)).toBeVisible();
    const hanaResponse = await hanaResponsePromise;
    const hanaRequest = hanaResponse.request();
    const hanaHeaders = await hanaRequest.allHeaders();
    stage = 'HANA concurrent endpoint abuse protection';
    const bursts = await Promise.all(
      Array.from({ length: 24 }, async () => {
        const result = await fetch(hanaRequest.url(), {
          method: 'POST',
          headers: Object.fromEntries(
            ['content-type', 'x-tsr-serverfn', 'accept', 'sec-fetch-site', 'origin', 'referer']
              .filter((name) => hanaHeaders[name])
              .map((name) => [name, hanaHeaders[name]]),
          ),
          body: hanaRequest.postData(),
          signal: AbortSignal.timeout(15_000),
        });
        return decode(result);
      }),
    );
    const accepted = bursts.filter((body) =>
      resultOf(body)?.products?.some((product) => product.slug === 'isolated-product-1'),
    ).length;
    assert.equal(
      accepted,
      9,
      'One UI query plus nine concurrent queries exhaust the shared ten-request quota',
    );
    assert.equal(bursts.filter((body) => errorOf(body).includes('request limit')).length, 15);
    assert.equal(
      sql('select count(*) from public.commerce_orders'),
      '1',
      'Guest HANA must never mutate orders',
    );
  } catch (error) {
    const headings = await activePage
      ?.locator('h1,h2,[role="alert"]')
      .allTextContents()
      .catch(() => []);
    console.error(
      'Isolated QA diagnostic:',
      JSON.stringify({
        stage,
        headings,
        requestPaths: [...requestPaths],
        wireShape,
        errorName: error.name,
        errorCode: error.code,
        actualType: typeof error.actual,
        expectedType: typeof error.expected,
      }),
    );
    // Playwright call logs can include filled credentials. Never emit them.
    throw new Error(`Isolated storefront browser assertion failed at: ${stage}`);
  } finally {
    await browser?.close();
    server?.kill('SIGTERM');
    closeSync(privateLog);
  }
});
