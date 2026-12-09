// App demo check: walks the Ride, Drive and Teams flows on laptop and phone sizes.
// Run with the dev server up: node tests/demo.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
const URL = 'http://127.0.0.1:5190/demo.html';

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const errs = [];
  const log = [];
  const page = async (vp) => {
    const p = await b.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.setViewport(vp);
    return p;
  };
  const click = (p, sel) => p.$eval(sel, (e) => e.click());
  const title = (p) => p.$eval('.sheet__title, .earn__num', (e) => e.textContent.trim().replace(/\s+/g, ' '));
  const hash = (p) => p.evaluate(() => location.hash);

  /* Laptop: the full ride */
  const d = await page({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await d.goto(URL, { waitUntil: 'networkidle0' }); await wait(1200);
  await d.screenshot({ path: `${out}/demo-ride-home.png` });
  await click(d, '[data-go="search"]'); await wait(400);
  await d.type('[data-q]', 'zzz'); await wait(200);
  log.push(['search empty', await d.$eval('[data-results]', (e) => e.textContent.trim().slice(0, 40))]);
  await d.$eval('[data-q]', (e) => { e.value = ''; });
  await d.type('[data-q]', 'harb'); await wait(200);
  log.push(['search harb', await d.$$eval('[data-results] .row__main', (es) => es.map((e) => e.textContent).join(', '))]);
  await d.screenshot({ path: `${out}/demo-ride-search.png` });
  await click(d, '[data-results] [data-dest]'); await wait(300);
  await d.screenshot({ path: `${out}/demo-ride-loading.png` });
  await wait(900);
  await click(d, 'input[value="comfort"]'); await wait(100);
  log.push(['book button', await d.$eval('[data-book]', (e) => e.textContent)]);
  await d.screenshot({ path: `${out}/demo-ride-choose.png` });
  await click(d, '[data-book]'); await wait(600);
  await d.screenshot({ path: `${out}/demo-ride-finding.png` });
  await wait(2600);
  log.push(['matched', await hash(d), await title(d)]);
  await wait(1800);
  await d.screenshot({ path: `${out}/demo-ride-matched.png` });
  await wait(6000);
  log.push(['arrived', await title(d)]);
  await click(d, '[data-go="ontrip"]'); await wait(4000);
  await d.screenshot({ path: `${out}/demo-ride-ontrip.png` });
  log.push(['ontrip', await title(d)]);
  await wait(7500);
  log.push(['done', await hash(d), await title(d)]);
  await click(d, '.stars label:nth-child(5)'); await wait(100);
  await d.screenshot({ path: `${out}/demo-ride-done.png` });

  /* No cars case */
  await click(d, '[data-toggle="noCars"]');
  await d.evaluate(() => { location.hash = '#ride/finding'; }); await wait(3200);
  log.push(['no cars', await title(d)]);
  await d.screenshot({ path: `${out}/demo-ride-nocars.png` });
  await click(d, '[data-toggle="noCars"]');

  /* Drive */
  await click(d, '[data-seat-link="drive"]'); await wait(800);
  await d.screenshot({ path: `${out}/demo-drive-offline.png` });
  await click(d, '[data-go="online"]'); await wait(3400);
  log.push(['request', await hash(d), await title(d)]);
  await wait(2000);
  await d.screenshot({ path: `${out}/demo-drive-request.png` });
  await click(d, '[data-go="pickup"]'); await wait(7800);
  log.push(['pickup', await title(d)]);
  await click(d, '[data-go="trip"]'); await wait(10800);
  await click(d, '[data-end]'); await wait(600);
  log.push(['earned', await title(d), await d.$eval('.sheet .sheet__meta', (e) => e.textContent)]);
  await d.screenshot({ path: `${out}/demo-drive-earned.png` });
  await click(d, '[data-toggle="lowBattery"]'); await wait(900);
  await d.screenshot({ path: `${out}/demo-drive-lowbattery.png` });
  await click(d, '[data-charger]'); await wait(4600);
  await wait(3500);
  log.push(['charging', await d.$eval('[data-c-pct]', (e) => e.textContent), await d.$eval('[data-c-left]', (e) => e.textContent)]);
  await d.screenshot({ path: `${out}/demo-drive-charging.png` });
  await wait(6500);
  log.push(['charged', await d.$eval('.sheet .status', (e) => e.textContent.trim())]);
  await d.screenshot({ path: `${out}/demo-drive-charged.png` });
  await click(d, '[data-toggle="lowBattery"]');

  /* Teams */
  await click(d, '[data-seat-link="teams"]'); await wait(300);
  await d.screenshot({ path: `${out}/demo-teams-loading.png` });
  await wait(1000);
  await d.screenshot({ path: `${out}/demo-teams-overview.png` });
  await click(d, '.sheet__foot [data-go="book"]'); await wait(400);
  await click(d, '.form button[type="submit"]'); await wait(200);
  log.push(['form errors', await d.$$eval('.f__err:not([hidden])', (es) => es.map((e) => e.textContent).join(' / '))]);
  await d.screenshot({ path: `${out}/demo-teams-errors.png` });
  await click(d, 'input[value="amaka"]');
  await d.select('#t-dest', 'mall'); await wait(200);
  log.push(['estimate', await d.$eval('[data-est]', (e) => e.textContent)]);
  await click(d, '.form button[type="submit"]'); await wait(2500);
  await d.screenshot({ path: `${out}/demo-teams-booked.png` });
  log.push(['booked', await title(d)]);
  await click(d, '[data-go="overview"]'); await wait(500);
  log.push(['booked today', await d.$eval('.sheet .list', (e) => e.textContent.trim().replace(/\s+/g, ' '))]);
  await d.screenshot({ path: `${out}/demo-teams-after.png`, fullPage: false });
  await click(d, '[data-toggle="teamError"]'); await wait(1200);
  log.push(['team error', await d.$eval('.state--error .row__main', (e) => e.textContent)]);
  await d.screenshot({ path: `${out}/demo-teams-error.png` });
  log.push(['laptop sw', await d.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/'))]);

  /* Phone */
  const m = await page({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await m.goto(URL + '#ride/home', { waitUntil: 'networkidle0' }); await wait(1200);
  await m.screenshot({ path: `${out}/demo-m-home.png` });
  await m.evaluate(() => { location.hash = '#ride/choose'; }); await wait(1400);
  await m.screenshot({ path: `${out}/demo-m-choose.png` });
  await m.evaluate(() => { location.hash = '#drive/request'; }); await wait(1400);
  await m.screenshot({ path: `${out}/demo-m-request.png` });
  await m.evaluate(() => { location.hash = '#teams/overview'; }); await wait(1400);
  await m.screenshot({ path: `${out}/demo-m-team.png` });
  log.push(['phone sw', await m.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/'))]);

  /* Small phone, the tallest sheet */
  const s = await page({ width: 360, height: 640, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await s.goto(URL + '#ride/choose', { waitUntil: 'networkidle0' }); await wait(1600);
  await s.screenshot({ path: `${out}/demo-s-choose.png` });

  /* Clean phone images for the landing page posters (the demo's embed view) */
  const poster = await page({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  for (const [seat, route] of [['ride', 'ride/choose'], ['drive', 'drive/request'], ['teams', 'teams/overview']]) {
    await poster.goto(`http://127.0.0.1:5190/demo.html?embed#${route}`, { waitUntil: 'networkidle0' });
    await wait(seat === 'teams' ? 1600 : 1500);
    await poster.screenshot({ path: path.join(__dirname, '..', 'public', 'img', `demo-${seat}.png`) });
  }

  log.forEach((l) => console.log(l.join(' | ')));
  console.log(errs.length ? 'ERRORS ' + errs.join(' || ') : 'no errors');
  await b.close();
})();
