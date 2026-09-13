import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

async function read(relativePath) {
  return readFile(path.resolve(relativePath), "utf8");
}

test("storefront keeps one marquee engine with deterministic RTL isolation", async () => {
  const [announcement, siteHeader, styles, providers] = await Promise.all([
    read("src/components/common/announcement-marquee.tsx"),
    read("src/components/layout/site-header.tsx"),
    read("src/styles.css"),
    read("src/components/providers.tsx"),
  ]);

  assert.equal(
    (siteHeader.match(/<AnnouncementMarquee \/>/g) ?? []).length,
    1,
    "SiteHeader must mount exactly one announcement marquee",
  );
  assert.match(announcement, /data-garhy-marquee-viewport/);
  assert.match(announcement, /data-garhy-marquee-viewport[\s\S]*dir="ltr"/);
  assert.match(announcement, /\[direction:ltr\]/);
  assert.match(announcement, /className="flex w-max items-center gap-0/);
  assert.match(announcement, /MARQUEE_SEPARATOR/);
  assert.match(announcement, /MARQUEE_BIDI_END/);
  assert.match(announcement, /window\.requestAnimationFrame\(animate\)/);
  assert.doesNotMatch(styles, /@keyframes\s+marquee-scroll|\.marquee-track\b/);

  assert.doesNotMatch(providers, /resolveSupportedLocale/);
  assert.doesNotMatch(providers, /navigator\.languages|navigator\.language/);
  assert.doesNotMatch(providers, /localStorage\.getItem\(["']rw_lang["']\)/);
});

test("preview caching stays disabled from build through browser and CDN", async () => {
  const [securityHeaders, workflow, previewProxy, previewGuard, packageJson] = await Promise.all([
    read("src/lib/security-headers.ts"),
    read("../../.github/workflows/garhy-platform-preview.yml"),
    read("../../scripts/ci/garhy-private-preview-proxy.mjs"),
    read("../../scripts/ci/garhy-vercel-preview-guard.mjs"),
    read("package.json"),
  ]);

  assert.match(securityHeaders, /headers\.set\("Cache-Control", "no-store"\)/);
  assert.match(securityHeaders, /headers\.set\("CDN-Cache-Control", "no-store"\)/);
  assert.match(securityHeaders, /headers\.set\("Vercel-CDN-Cache-Control", "no-store"\)/);

  assert.match(workflow, /vercel@\$\{VERCEL_CLI_VERSION\}[\s\S]*deploy[\s\S]*--force/);
  assert.match(workflow, /--env 'GT_COMMERCE_FIXTURE_MODE=1'/);
  assert.match(workflow, /--build-env 'GT_COMMERCE_FIXTURE_MODE=1'/);
  assert.match(workflow, /find-preview-by-sha/);
  assert.match(workflow, /api-deployments-free-per-day/);
  assert.match(workflow, /https:\/\/\*\.trycloudflare\.com/);
  assert.match(workflow, /X-GARHY-Preview-Key/);
  assert.match(workflow, /Private Quick Tunnel must reject unauthenticated traffic with 401/);
  assert.match(workflow, /--dump-header "\$headers"/);
  assert.match(workflow, /for token in noindex nofollow noarchive/);
  assert.match(workflow, /Protected Preview is missing x-robots-tag token/);
  assert.match(workflow, /grep -Fq 'no-store'/);
  assert.match(workflow, /Protected Preview is missing Cache-Control: no-store/);
  assert.match(workflow, /assert-preview/);
  assert.match(
    workflow,
    /Preview workflow contains a forbidden Vercel production\/promotion\/domain mutation command/,
  );

  assert.match(previewGuard, /\/v7\/deployments\?projectId=/);
  assert.match(previewGuard, /sha=\$\{encodeURIComponent\(sha\)\}/);
  assert.match(previewGuard, /state=READY/);
  assert.match(previewGuard, /deployment\?\.target !== null/);

  assert.match(previewProxy, /listenHost !== '127\.0\.0\.1'/);
  assert.match(previewProxy, /upstream\.protocol !== 'http:'/);
  assert.match(previewProxy, /\['127\.0\.0\.1', 'localhost'\]\.includes\(upstream\.hostname\)/);
  assert.match(previewProxy, /secret\.length < 48/);
  assert.match(previewProxy, /timingSafeEqual/);
  assert.match(previewProxy, /response\.writeHead\([\s\S]*401/);
  assert.match(previewProxy, /'x-robots-tag': 'noindex, nofollow, noarchive'/);
  assert.match(previewProxy, /'cache-control': 'no-store'/);
  assert.match(previewProxy, /HttpOnly; Secure; SameSite=Strict/);

  assert.doesNotMatch(packageJson, /workbox|vite-plugin-pwa/i);
  assert.equal(existsSync(path.resolve("public/sw.js")), false);
  assert.equal(existsSync(path.resolve("public/service-worker.js")), false);
});

test("storefront ignore rules contain no accidental duplicates", async () => {
  const gitignore = await read(".gitignore");
  const rules = gitignore
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  const seen = new Set();
  const duplicates = new Set();
  for (const rule of rules) {
    if (seen.has(rule)) duplicates.add(rule);
    seen.add(rule);
  }

  assert.deepEqual(
    [...duplicates],
    [],
    `duplicate .gitignore rules: ${[...duplicates].join(", ")}`,
  );
});

test("GARHY project registry exposes only approved GT, GARHY TECH, and GARHY INVITE work", async () => {
  const [registry, showcase, inventoryRaw] = await Promise.all([
    read("src/lib/platform-projects.ts"),
    read("src/components/home/projects-showcase.tsx"),
    read("../../infrastructure/platform/resource-inventory.json"),
  ]);
  const inventory = JSON.parse(inventoryRaw);

  assert.equal(inventory.canonicalDomain, "garhy.ai");
  assert.equal(inventory.canonicalRepository, "garhy-tech-hq/gt-marketplace-wordpress");
  assert.equal(inventory.publicUrlPolicy.temporaryProviderAliasesPublic, false);

  for (const slug of ["gt-marketplace", "mostafa-amira-2026", "garhy-telegram-automation"]) {
    assert.match(registry, new RegExp(`slug: ["']${slug}["']`));
  }

  assert.equal((registry.match(/\bslug:\s*"/g) ?? []).length, 3);
  assert.doesNotMatch(registry, /https?:\/\/[^"']*vercel\.app/i);
  assert.doesNotMatch(showcase, /https?:\/\/[^"']*vercel\.app/i);
  assert.doesNotMatch(registry, /client-work|building/i);

  for (const infrastructureName of [
    "garhy-invite-v2-preview",
    "garhy-invite-rewrite-qa",
    "garhy-invite-v2-schema-probe",
  ]) {
    assert.doesNotMatch(registry, new RegExp(`slug: ["']${infrastructureName}["']`));
  }
});

test("GARHY environment contract has one owner per key and no service-role browser path", async () => {
  const raw = await read("../../infrastructure/platform/environment-contract.json");
  const contract = JSON.parse(raw);
  const variables = contract.variables ?? [];
  const names = variables.map((entry) => entry.name);

  assert.equal(contract.policy.canonicalDomain, "garhy.ai");
  assert.equal(contract.policy.secretValuesInRepository, false);
  assert.equal(new Set(names).size, names.length, "environment variable names must be unique");
  const serviceRoleEntries = variables.filter((entry) => /service[_-]?role/i.test(entry.name));
  assert.equal(
    serviceRoleEntries.length,
    1,
    "GARHY commerce must have exactly one service-role contract",
  );
  const [serviceRole] = serviceRoleEntries;
  assert.equal(serviceRole.name, "SUPABASE_SERVICE_ROLE_KEY");
  assert.equal(serviceRole.owner, "storefront-commerce-server");
  assert.equal(serviceRole.runtime, "storefront-server");
  assert.equal(serviceRole.scope, "server-secret");
  assert.equal(serviceRole.visibility, "secret");
  assert.equal(serviceRole.required, true);
  assert.deepEqual(serviceRole.environments, ["production"]);
  assert.equal(
    variables.some(
      (entry) =>
        /service[_-]?role/i.test(entry.name) &&
        (entry.name.startsWith("VITE_") ||
          entry.runtime === "storefront-browser" ||
          entry.visibility === "public-browser-config"),
    ),
    false,
    "service-role credentials must never have a browser-readable contract path",
  );

  for (const entry of variables) {
    assert.ok(entry.owner, `${entry.name} must have exactly one explicit owner`);
    assert.ok(entry.visibility, `${entry.name} must declare visibility`);
    if (entry.name.startsWith("VITE_")) {
      assert.equal(
        entry.visibility,
        "public-browser-config",
        `${entry.name} must be explicitly classified as browser-readable`,
      );
    }
  }
});
