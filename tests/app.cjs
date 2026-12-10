// The rider app: tap through it like a rider, then export every screen as a phone-sized PNG.
// Run with the dev server up: node tests/app.cjs   (exports land in screenshots/app/)
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots', 'app');
fs.mkdirSync(out, { recursive: true });
const URL = 'http://127.0.0.1:5190/app.html';

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', protocolTimeout: 240000 });
  const errs = [], log = [];
  const page = async (vp) => { const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); await p.setViewport(vp); return p; };

  /* Tap through on a laptop */
  const d = await page({ width: 1440, height: 900 });
  await d.goto(URL, { waitUntil: 'networkidle0' });
  log.push(['opens on', await d.evaluate(() => location.hash)]);
  await wait(2200);
  log.push(['then', await d.evaluate(() => location.hash), await d.$eval('.hello', (e) => e.textContent)]);
  await d.screenshot({ path: `${out}/_laptop-home.png` });
  for (const tab of ['services', 'activity', 'account']) {
    await d.click(`[data-tab="${tab}"]`); await wait(500);
    log.push([`tab ${tab}`, await d.$eval('.title', (e) => e.textContent.trim()), await d.$eval('[aria-current][data-tab]', (e) => e.dataset.tab)]);
  }
  await d.click('a[href="#wallet"]'); await wait(500);
  log.push(['wallet', await d.$eval('.cashcard__big', (e) => e.textContent)]);
  await d.click('.back'); await wait(400);
  await d.click('[data-tab="activity"]'); await wait(400);
  await d.click('a[href="#trip/t2"]'); await wait(500);
  log.push(['receipt', await d.$eval('.sheet-card .title', (e) => e.textContent), await d.$eval('.bill__total dd', (e) => e.textContent)]);
  await d.click('[data-toast-msg="Receipt sent to your email"]'); await wait(300);
  log.push(['toast', await d.$eval('[data-toast]', (e) => e.textContent)]);
  await d.click('[data-tab="home"]'); await wait(400);
  await d.click('.where'); await wait(2200);
  log.push(['where to', await d.evaluate(() => location.hash), await d.$eval('.flow iframe', (f) => f.contentWindow.location.hash), await d.$$eval('[data-tabs]', (n) => getComputedStyle(n[0]).display)]);
  await d.screenshot({ path: `${out}/_laptop-book.png` });
  await d.click('.flow__close'); await wait(400);
  await d.click('a[href="#book?dest=work"]'); await wait(2400);
  log.push(['saved place', await d.$eval('.flow iframe', (f) => f.contentWindow.location.hash), await d.$eval('.flow iframe', (f) => f.contentDocument.querySelector('.sheet__meta')?.textContent)]);
  log.push(['laptop sw', await d.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/'))]);

  /* Export every screen at phone size, the app only */
  const m = await page({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const shots = [['01-opening', 'app.html?embed#splash'], ['02-home', 'app.html?embed#home'], ['03-services', 'app.html?embed#services'], ['04-activity', 'app.html?embed#activity'], ['05-receipt', 'app.html?embed#trip/t1'], ['06-account', 'app.html?embed#account'], ['07-wallet', 'app.html?embed#wallet'], ['08-choose-a-ride', 'demo.html?embed#ride/choose'], ['09-car-coming', 'demo.html?embed#ride/matched'], ['10-driver-request', 'demo.html?embed#drive/request'], ['11-charging', 'demo.html?embed#drive/charge'], ['12-business', 'demo.html?embed#teams/overview']];
  for (const [name, route] of shots) {
    await m.goto(`http://127.0.0.1:5190/${route}`, { waitUntil: 'networkidle0' });
    await wait(name === '11-charging' ? 8000 : name === '09-car-coming' ? 3500 : 1300);
    await m.screenshot({ path: `${out}/${name}.png` });
  }
  await m.goto(URL + '#home', { waitUntil: 'networkidle0' }); await wait(800);
  log.push(['phone sw', await m.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/'))]);

  /* The gallery */
  await d.bringToFront(); // a background tab is never painted, so its screenshot would hang
  await d.goto('http://127.0.0.1:5190/screens.html', { waitUntil: 'networkidle0' }); await wait(2500);
  await d.screenshot({ path: `${out}/_gallery.png` });
  log.push(['gallery phones', await d.$$eval('.gallery__grid iframe', (f) => f.length)]);

  log.forEach((l) => console.log(l.join(' | ')));
  console.log(errs.length ? 'ERRORS ' + errs.join(' || ') : 'no errors');
  await b.close();
})();
