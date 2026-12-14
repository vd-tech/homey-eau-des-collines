'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const latest = require('../companion/invoices');
test('choose the latest issue date, ignoring payment plan amounts', () => {
  const first = '20,00 € 01/12/2024 01/01/2025 FACTURE RELEVE';
  const second = '1 200,04 €\n02/01/2025\n15/02/2025\nFACTURE RELEVE';
  for (const rows of [[first, second], [second, first]]) {
    assert.equal(latest(['30,00 €', ...rows, '1000,00 €'].join('\n')), 1200.04);
  }
  assert.equal(latest('Mensualisation 40,00 €'), undefined);
});
