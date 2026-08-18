import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const legacyPath = join(
  root,
  'projects/invitations/mostafa-amira-2026/legacy-source/platform/runtime/core.js'
);
const extractedPath = join(root, 'packages/event-engine/browser/core.js');

class TestCustomEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
  }
}

function loadRuntime(source, filename) {
  const window = {
    dataLayer: [],
    location: { search: '', pathname: '/' },
    dispatchEvent() {}
  };
  const context = vm.createContext({
    window,
    URLSearchParams,
    CustomEvent: TestCustomEvent,
    fetch: async () => {
      throw new Error('Network access is not permitted in event-engine parity tests.');
    }
  });

  vm.runInContext(source, context, { filename });
  assert.ok(window.GarhyInviteCore, `${filename} did not expose window.GarhyInviteCore`);
  return window.GarhyInviteCore;
}

const legacySource = await readFile(legacyPath, 'utf8');
const extractedSource = await readFile(extractedPath, 'utf8');

assert.equal(
  extractedSource,
  legacySource,
  'Phase 3A extraction must begin as an exact copy of the verified legacy event core.'
);

const legacy = loadRuntime(legacySource, legacyPath);
const extracted = loadRuntime(extractedSource, extractedPath);
const expectedApi = [
  'createClient',
  'emit',
  'inviteTokenFromLocation',
  'isRsvpOpen',
  'resolveLifecycle',
  'safeLocale'
];

assert.deepEqual(Object.keys(legacy).sort(), expectedApi);
assert.deepEqual(Object.keys(extracted).sort(), expectedApi);

const event = {
  startsAt: '2026-07-31T19:00:00+03:00',
  endsAt: '2026-07-31T23:00:00+03:00',
  rsvpOpensAt: '2026-06-01T00:00:00+03:00',
  rsvpClosesAt: '2026-07-31T18:30:00+03:00',
  archiveAfterDays: 45
};
const start = Date.parse(event.startsAt);
const end = Date.parse(event.endsAt);
const day = 86_400_000;

const lifecycleCases = [
  [start - 8 * day, 'upcoming'],
  [start - 6 * day, 'final-countdown'],
  [start, 'live'],
  [end, 'live'],
  [end + day, 'thank-you'],
  [end + 46 * day, 'archive']
];

for (const [now, expected] of lifecycleCases) {
  assert.equal(legacy.resolveLifecycle(event, now), expected);
  assert.equal(extracted.resolveLifecycle(event, now), expected);
}
assert.equal(legacy.resolveLifecycle({ startsAt: 'invalid', endsAt: 'invalid' }, start), 'unknown');
assert.equal(extracted.resolveLifecycle({ startsAt: 'invalid', endsAt: 'invalid' }, start), 'unknown');

const rsvpCases = [
  [Date.parse('2026-05-31T23:59:59+03:00'), false],
  [Date.parse('2026-06-01T00:00:00+03:00'), true],
  [Date.parse('2026-07-31T18:29:59+03:00'), true],
  [Date.parse('2026-07-31T18:30:01+03:00'), false],
  [start, false]
];

for (const [now, expected] of rsvpCases) {
  assert.equal(legacy.isRsvpOpen(event, now), expected);
  assert.equal(extracted.isRsvpOpen(event, now), expected);
}

const queryToken = 'abcdefghijklmnopqrstuvwx';
const pathToken = 'ZYXWVUTSRQPONMLKJIHGFEDC';
const tokenCases = [
  [{ search: `?invite=${queryToken}`, pathname: '/' }, queryToken],
  [{ search: '', pathname: `/i/${pathToken}` }, pathToken],
  [{ search: `?invite=${queryToken}`, pathname: `/i/${pathToken}` }, queryToken],
  [{ search: '?invite=short', pathname: '/' }, null],
  [{ search: '', pathname: '/i/short' }, null]
];

for (const [location, expected] of tokenCases) {
  assert.equal(legacy.inviteTokenFromLocation(location), expected);
  assert.equal(extracted.inviteTokenFromLocation(location), expected);
}

const localeCases = [
  ['ar', 'ar', 'ar'],
  ['en', 'ar', 'en'],
  ['fr', 'ar', 'ar'],
  ['fr', 'en', 'en']
];

for (const [value, fallback, expected] of localeCases) {
  assert.equal(legacy.safeLocale(value, fallback), expected);
  assert.equal(extracted.safeLocale(value, fallback), expected);
}

assert.equal(legacy.createClient({ url: 'http://example.com', publishableKey: 'x' }), null);
assert.equal(extracted.createClient({ url: 'http://example.com', publishableKey: 'x' }), null);

console.log('GARHY INVITE event-engine parity: OK');
