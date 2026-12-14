'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { parse } = require('../lib/reading');
const origin = 'https://monespace.eaudescollines.fr';
const credential = key => execFileSync('systemd-creds', ['decrypt','--user','--name=' + key, path.join(process.env.HOME, '.local/share/edc-sync', key + '.cred'), '-'], {encoding:'utf8'}).replace(/\r?\n$/, '');
let stage = 'starting Chrome';

async function run() {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage({ locale: 'fr-FR', timezoneId: 'Europe/Paris' });
    page.setDefaultTimeout(30000);
    stage = 'opening login';
    await page.goto(origin + '/#/login');
    await page.locator('#RefuseGaCookiesBtn').click();
    await page.locator('input[name=txtUser]').waitFor();
    if (new URL(page.url()).origin !== origin) throw Error();
    stage = 'signing in';
    await page.locator('input[name=txtUser]').fill(credential('email'));
    await page.locator('input[name=txtPassword]').fill(credential('password'));
    await page.getByRole('button', { name: 'Connexion', exact: true }).click();
    await page.waitForURL(origin + '/#/dashboard');
    stage = 'opening consumption';
    await page.locator('a[href$="/conso"]').first().waitFor({state:'attached'});
    await page.evaluate(() => { location.hash = '/conso'; });
    stage = 'switching to table';
    await page.locator('[title="Afficher le tableau"]').click();
    const row = page.locator('tr').filter({ hasText: /Réel/i }).first();
    stage = 'reading table';
    const reading = parse(await row.innerText());
    stage = 'reading invoices';
    await page.evaluate(() => { location.hash = '/facture'; });
    stage = 'invoice content';
    await page.waitForFunction(() => /€\s+\d{2}\/\d{2}\/\d{4}\s+\d{2}\/\d{2}\/\d{4}\s+FACTURE/i.test(document.body.innerText))
      .catch(() => console.warn('No invoice available. Preserving previous amount.'));
    reading.invoice = require('./invoices')(await page.locator('body').innerText());
    const snapshot = JSON.stringify(parse(JSON.stringify(reading)));
    if (process.argv.includes('--check')) {
      console.log(snapshot);
      return;
    }
    stage = 'sending local webhook';
    const url = new URL('http://127.0.0.1:4859/webhook');
    url.searchParams.set('event', credential('event'));
    url.searchParams.set('tag', snapshot);
    const response = await fetch(url, {redirect:'error', signal: AbortSignal.timeout(10000)});
    if (!response.ok || (await response.text()).trim() !== 'OK') throw Error();
    console.log('Homey accepted the webhook');
  } finally {
    await browser.close();
  }
}
run().catch(() => {
  console.error('Water synchronization failed while ' + stage);
  process.exitCode = 1;
});
