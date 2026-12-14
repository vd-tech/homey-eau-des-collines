'use strict';
const months = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');

function parse(text) {
  if (typeof text !== 'string' || text.length > 512) throw Error('Invalid input');
  const line = text.trim();
  const match = /^(\d{1,2})\s+([a-zéû]+)\s+(\d{4})\s+(\d+[,.]\d{1,3})\s+(\d+[,.]\d{1,3})\s+m[³3]\s+réel$/iu.exec(line);
  if (match) {
    const [, day, month, year, index, usage] = match;
    const mm = months.indexOf(month.toLowerCase()) + 1;
    return validate({
      date: [year, String(mm).padStart(2, '0'), day.padStart(2, '0')].join('-'),
      meter: Number(index.replace(',', '.')),
      litres: Math.round(Number(usage.replace(',', '.')) * 1000)
    });
  }
  let data;
  try { data = JSON.parse(line); } catch { throw Error('Expected a real reading row or JSON'); }
  return validate(data);
}

function validate(data) {
  if (!data || !Object.hasOwn(data, 'date') || typeof data.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !Number.isFinite(Date.parse(data.date)) ||
      new Date(data.date).toISOString().slice(0, 10) !== data.date ||
      Object.keys(data).some(key => !['meter', 'litres', 'date', 'invoice'].includes(key))) {
    throw Error('Invalid reading date or fields');
  }
  for (const [field, scale] of [['meter', 1000], ['litres', 1], ['invoice', 100]]) {
    if (field === 'invoice' && !Object.hasOwn(data, field)) continue;
    const value = data[field];
    if (!Number.isFinite(value) || value < 0 || value > 1e9 ||
        Math.round(value * scale) / scale !== value) throw Error('Invalid ' + field);
  }
  return data;
}

async function apply(device, text) {
  const reading = parse(text);
  const oldDate = device.getCapabilityValue('reading_date');
  const oldMeter = device.getCapabilityValue('meter_water');
  if (oldDate && reading.date < oldDate) throw Error('Older reading');
  if (oldMeter != null && reading.meter < oldMeter) throw Error('Meter decreased');
  const values = { meter_water: reading.meter, daily_litres: reading.litres,
    invoice_eur: reading.invoice, reading_date: reading.date };
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && device.getCapabilityValue(key) !== value) {
      await device.setCapabilityValue(key, value);
    }
  }
}
module.exports = { parse, apply };
