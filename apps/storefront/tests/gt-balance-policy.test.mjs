import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const source = (relativePath) => readFile(path.resolve("src", relativePath), "utf8");

test("GT Balance commercial policy matches the approved multi-market contract", async () => {
  const [policy, balanceClient, walletPage] = await Promise.all([
    source("lib/commerce/gt-balance-policy.ts"),
    source("lib/commerce/gt-balance.ts"),
    source("routes/_authenticated/account.wallet.tsx"),
  ]);

  assert.match(policy, /balanceModel: "per-market-currency"/);
  assert.match(policy, /purchasesAllowed: true/);
  assert.match(policy, /withdrawalsAllowed: true/);
  assert.match(policy, /refundDestination: "original-payment-method"/);
  assert.match(policy, /expires: false/);
  assert.match(policy, /COUNTRIES\.map/);

  assert.match(balanceClient, /isSupabaseConfigured/);
  assert.match(balanceClient, /if \(!isSupabaseConfigured\(\)\) return null/);
  assert.match(balanceClient, /isGtBalanceMarketCurrency/);
  assert.match(balanceClient, /\/v1\/balance\?/);
  assert.match(balanceClient, /\/v1\/top-ups/);
  assert.match(balanceClient, /\/v1\/withdrawals/);
  assert.match(balanceClient, /"Idempotency-Key": crypto\.randomUUID\(\)/);
  assert.match(balanceClient, /payload\.status !== "pending"/);

  assert.match(walletPage, /data-wallet-policy/);
  assert.match(walletPage, /data-wallet-withdrawal/);
  assert.match(walletPage, /GT_BALANCE_POLICY\.withdrawalsAllowed/);
  assert.match(walletPage, /لم يتم خصم أي رصيد من المتصفح/);
});
