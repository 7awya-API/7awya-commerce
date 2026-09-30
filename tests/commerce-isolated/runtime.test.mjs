import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash, randomBytes } from 'node:crypto';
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
});

test('signup confirmation and password recovery use actual GoTrue token verification', async () => {
  const email = 'garhy-qa-confirm@example.test';
  const signup = await admin.auth.admin.generateLink({ type: 'signup', email, password });
  assert.equal(Boolean(signup.error), false, 'Local signup link must be generated');
  const auth = client();
  assert.ok(
    (await auth.auth.signInWithPassword({ email, password })).error,
    'Unconfirmed signup must not log in',
  );
  const confirmation = await auth.auth.verifyOtp({
    type: 'signup',
    token_hash: signup.data.properties.hashed_token,
  });
  assert.equal(Boolean(confirmation.error), false, 'Actual confirmation token must verify');
  await auth.auth.signOut();
  const request = await auth.auth.resetPasswordForEmail(email, {
    redirectTo: 'http://127.0.0.1:4173/reset-password',
  });
  assert.equal(Boolean(request.error), false, 'Real recovery request must succeed');
  const recovery = await admin.auth.admin.generateLink({ type: 'recovery', email });
  assert.equal(Boolean(recovery.error), false);
  const recoverySession = await auth.auth.verifyOtp({
    type: 'recovery',
    token_hash: recovery.data.properties.hashed_token,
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
    from pg_class where relnamespace='public'::regnamespace and relname like 'commerce_%';`);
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
  const found = await commerce.searchNativeProducts('Isolated test product 125');
  assert.ok(found.some((product) => product.slug === 'isolated-product-125'));
  const hidden = await commerce.searchNativeProducts('Unpublished test product');
  assert.equal(hidden.length, 0);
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
  const retry = await commerce.checkoutNativeCart(payload);
  assert.equal(retry.orderId, order.orderId);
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
