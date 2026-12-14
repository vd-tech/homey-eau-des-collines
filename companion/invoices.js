'use strict';

// Ignore payment plans and dashboard totals. Invoice rows carry two dates.
function latestInvoice(text) {
  const pattern = /([\d \u00a0\u202f]+,\d{2})\s*€\s+(\d{2})\/(\d{2})\/(\d{4})\s+\d{2}\/\d{2}\/\d{4}\s+FACTURE/gi;
  let latest;
  for (const [, amount, day, month, year] of text.matchAll(pattern)) {
    const date = [year, month, day].join('-');
    if (!latest || date > latest.date) {
      latest = { date, value: Number(amount.replace(/\s/g, '').replace(',', '.')) };
    }
  }
  return latest?.value;
}
module.exports = latestInvoice;
