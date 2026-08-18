import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const legacySchemaPath = join(
  root,
  'projects/invitations/mostafa-amira-2026/legacy-source/platform/event.schema.json'
);
const promotedSchemaPath = join(root, 'packages/event-engine/event.schema.json');
const legacyEventPath = join(
  root,
  'projects/invitations/mostafa-amira-2026/legacy-source/app-v2/event.json'
);
const derivedEventPath = join(root, 'projects/invitations/mostafa-amira-2026/event.json');

const parseJson = async path => JSON.parse(await readFile(path, 'utf8'));
const legacySchema = await parseJson(legacySchemaPath);
const promotedSchema = await parseJson(promotedSchemaPath);
const legacyEvent = await parseJson(legacyEventPath);
const derivedEvent = await parseJson(derivedEventPath);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function typeMatches(value, type) {
  switch (type) {
    case 'object': return isObject(value);
    case 'array': return Array.isArray(value);
    case 'string': return typeof value === 'string';
    case 'boolean': return typeof value === 'boolean';
    case 'number': return typeof value === 'number' && Number.isFinite(value);
    case 'integer': return Number.isInteger(value);
    default: return true;
  }
}

function validDateTime(value) {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    && Number.isFinite(Date.parse(value));
}

function validUri(value) {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    return /^[A-Za-z][A-Za-z0-9+.-]*:$/.test(parsed.protocol);
  } catch {
    return false;
  }
}

function validUriReference(value) {
  if (typeof value !== 'string' || /\s/.test(value)) return false;
  try {
    new URL(value, 'https://garhy.invalid/');
    return true;
  } catch {
    return false;
  }
}

function validate(schema, value, path = '$') {
  const errors = [];
  const fail = (keyword, message, at = path) => errors.push({ path: at, keyword, message });

  if (Array.isArray(schema.oneOf)) {
    const matches = schema.oneOf.filter(candidate => validate(candidate, value, path).length === 0);
    if (matches.length !== 1) fail('oneOf', `expected exactly one matching schema, got ${matches.length}`);
    return errors;
  }

  if (schema.type && !typeMatches(value, schema.type)) {
    fail('type', `expected ${schema.type}`);
    return errors;
  }

  if (schema.enum && !schema.enum.some(candidate => Object.is(candidate, value))) {
    fail('enum', 'value is not in enum');
  }

  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) fail('minLength', `minimum ${schema.minLength}`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) fail('maxLength', `maximum ${schema.maxLength}`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) fail('pattern', `does not match ${schema.pattern}`);
    if (schema.format === 'date-time' && !validDateTime(value)) fail('format', 'invalid date-time');
    if (schema.format === 'uri' && !validUri(value)) fail('format', 'invalid absolute URI');
    if (schema.format === 'uri-reference' && !validUriReference(value)) fail('format', 'invalid URI reference');
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    if (schema.minimum !== undefined && value < schema.minimum) fail('minimum', `minimum ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) fail('maximum', `maximum ${schema.maximum}`);
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) fail('minItems', `minimum ${schema.minItems}`);
    if (schema.uniqueItems) {
      const serialized = value.map(item => JSON.stringify(item));
      if (new Set(serialized).size !== serialized.length) fail('uniqueItems', 'array items must be unique');
    }
    if (schema.items) {
      value.forEach((item, index) => errors.push(...validate(schema.items, item, `${path}[${index}]`)));
    }
  }

  if (isObject(value)) {
    const properties = schema.properties || {};
    for (const required of schema.required || []) {
      if (!Object.hasOwn(value, required)) fail('required', `missing ${required}`, `${path}.${required}`);
    }

    for (const [key, child] of Object.entries(value)) {
      if (Object.hasOwn(properties, key)) {
        errors.push(...validate(properties[key], child, `${path}.${key}`));
        continue;
      }
      if (schema.additionalProperties === false) {
        fail('additionalProperties', `unexpected property ${key}`, `${path}.${key}`);
      } else if (isObject(schema.additionalProperties)) {
        errors.push(...validate(schema.additionalProperties, child, `${path}.${key}`));
      }
    }
  }

  return errors;
}

assert.equal(legacySchema.$schema, 'https://json-schema.org/draft/2020-12/schema');
assert.equal(promotedSchema.$schema, legacySchema.$schema);

const normalizedPromoted = clone(promotedSchema);
delete normalizedPromoted.properties.$schema;
normalizedPromoted.properties.assetOrigin.format = 'uri';
assert.deepEqual(
  normalizedPromoted,
  legacySchema,
  'Promoted schema may differ from the immutable legacy schema only by the two compatibility corrections.'
);

assert.deepEqual(
  promotedSchema.properties.$schema,
  { type: 'string', format: 'uri-reference' },
  'Promoted schema must explicitly permit the instance $schema reference.'
);
assert.equal(
  promotedSchema.properties.assetOrigin.format,
  'uri-reference',
  'assetOrigin must support the verified relative /assets/v2 runtime origin.'
);

const normalizedDerived = clone(derivedEvent);
normalizedDerived.$schema = legacyEvent.$schema;
assert.deepEqual(
  normalizedDerived,
  legacyEvent,
  'Derived flagship configuration may differ from the immutable legacy event only by its schema reference.'
);
assert.equal(derivedEvent.$schema, '../../../packages/event-engine/event.schema.json');

const legacyErrors = validate(legacySchema, legacyEvent);
assert.deepEqual(
  legacyErrors.map(({ path, keyword }) => ({ path, keyword })),
  [
    { path: '$.$schema', keyword: 'additionalProperties' },
    { path: '$.assetOrigin', keyword: 'format' }
  ],
  'The immutable legacy schema/event mismatch changed unexpectedly; review before altering the promoted contract.'
);

const derivedErrors = validate(promotedSchema, derivedEvent);
assert.deepEqual(derivedErrors, [], `Derived event failed promoted schema: ${JSON.stringify(derivedErrors, null, 2)}`);

console.log('GARHY INVITE event schema/config parity: OK');
console.log('Compatibility corrections: allow instance $schema; assetOrigin uri -> uri-reference.');
