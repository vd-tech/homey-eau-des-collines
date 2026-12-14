'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parse, apply } = require('../lib/reading');
const sample = { date: '2024-02-29', meter: 12.345, litres: 123 };
const input = JSON.stringify({ ...sample, invoice: 29.99 });

test('French table copied with tabs or flattened to spaces', () => {
  for (const sep of [' ', '\t']) {
    assert.deepEqual(parse(['29 février 2024','12,345','0,123','m3','Réel'].join(sep)), sample);
  }
  assert.equal(parse('1 août 2025 13,000 0,000 m³ Réel').litres, 0);
});

test('reject invalid dates, unknown keys, estimated readings and invalid amounts', () => {
  for (const field of [{ date: '2025-02-29' }, { litres: -1 }, { litres: 0.1 },
    { invoice: 0.001 }, { meter: null }, { meter: '1' }, { password: 'bad' }]) {
    assert.throws(() => parse(JSON.stringify({ ...sample, ...field })));
  }
  for (const text of ['null', '1 août 2025 13,000 0,000 m³ Estimé', ' '.repeat(513)]) {
    assert.throws(() => parse(text));
  }
});

test('replays are idempotent and older readings cannot replace newer ones', async () => {
  const values = {};
  let writes = 0;
  const device = {
    getCapabilityValue: key => values[key],
    setCapabilityValue: async (key, value) => { writes++; values[key] = value; }
  };
  await apply(device, input);
  await apply(device, input);
  assert.equal(writes, 4);
  assert.equal(values.daily_litres, 123);
  await assert.rejects(apply(device, input.replace('02-29','02-28')), /Older/);
  await assert.rejects(apply(device, input.replace('12.345','11.345')), /decreased/);
  await apply(device, '1 mars 2024 12,346 0,001 m³ Réel');
  assert.equal(values.invoice_eur, 29.99);
  assert.equal(values.daily_litres, 1);
});

test('manifest matches package and needs no privileged permissions', () => {
  const manifest = require('../app.json');
  assert.equal(manifest.version, require('../package.json').version);
  assert.deepEqual(manifest.permissions, []);
});

test('all custom readings have a packaged SVG icon', () => {
  const fs = require('node:fs');
  for (const { icon } of Object.values(require('../app.json').capabilities)) {
    assert.match(icon, /^\/assets\/capabilities\/[a-z_]+\.svg$/);
    assert.match(fs.readFileSync(__dirname + '/..' + icon, 'utf8'), /<svg\b/);
  }
});
