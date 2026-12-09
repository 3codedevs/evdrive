// Landing page v4 check: the meter's two views and prices, the live demo phone, the FAQ, seats, phone width.
// Run with the dev server up: node tests/v4.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
const URL = 'http://127.0.0.1:5190/';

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
  const scrollTo = async (p, sel, offset = 80) => {
    const y = await p.evaluate((s, o) => document.querySelector(s).getBoundingClientRect().top + scrollY - o, sel, offset);
    for (let v = await p.evaluate(() => scrollY); v < y; v += 300) { await p.evaluate((n) => scrollTo(0, n), v); await wait(30); }
    await p.evaluate((n) => scrollTo(0, n), y); await wait(900);
  };
  const figs = (p) => p.$$eval('[data-fig]', (es) => es.map((e) => e.textContent).join(' / '));

  /* Laptop */
  const d = await page({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await d.goto(URL, { waitUntil: 'networkidle0' }); await wait(1500);

  // The demo phone on the page
  await scrollTo(d, '#try', 60); await wait(2500);
  const frameHash = () => d.$eval('[data-try-frame]', (f) => { try { return f.contentWindow.location.hash; } catch (e) { return 'cross-origin'; } });
  log.push(['try frame', await frameHash()]);
  await d.screenshot({ path: `${out}/v4-try.png` });
  await d.click('[data-try-jumps] a:nth-child(1), [data-try-jumps] li:nth-child(1) a'); await wait(1800);
  log.push(['jump 1', await frameHash(), await d.evaluate(() => location.pathname)]);
  await d.screenshot({ path: `${out}/v4-try-jump.png` });

  // The meter: trip view, then a driver's day, then a price change
  await scrollTo(d, '#trip', 60); await wait(1600);
  log.push(['trip view', await figs(d)]);
  await d.screenshot({ path: `${out}/v4-trip.png` });
  await d.click('[data-mode="day"]'); await wait(900);
  log.push(['day view', await figs(d), await d.$eval('[data-desc="c"]', (e) => e.textContent), await d.$eval('[data-trip-title]', (e) => e.getAttribute('aria-label') || e.textContent)]);
  await d.screenshot({ path: `${out}/v4-day.png` });
  await d.$eval('[data-price="petrol"]', (e) => { e.value = '1000'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await wait(700);
  log.push(['petrol 1000', await figs(d)]);
  await d.$eval('[data-price="petrol"]', (e) => { e.value = '1300'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await wait(600);

  // FAQ
  await scrollTo(d, '#faq', 60);
  await d.click('#faq details:nth-of-type(3) summary'); await wait(400);
  log.push(['faq open', await d.$$eval('#faq details[open] summary', (es) => es.map((e) => e.textContent).join(' | '))]);
  await d.screenshot({ path: `${out}/v4-faq.png` });

  // Switch seat to Drive from the nav: the meter moves to a driver's day, the phone to the driver side
  await d.evaluate(() => scrollTo(0, 0)); await wait(400);
  await d.click('.nav [data-seat-link="drive"]'); await wait(1500);
  log.push(['drive seat', await d.$eval('[aria-pressed="true"][data-mode]', (e) => e.dataset.mode), await frameHash(), await d.$$eval('[data-try-jumps] a', (as) => as.map((a) => a.textContent).join(', '))]);
  await d.screenshot({ path: `${out}/v4-hero-drive.png` });
  await d.click('.nav [data-seat-link="ride"]'); await wait(1500);
  log.push(['ride seat', await d.$eval('[aria-pressed="true"][data-mode]', (e) => e.dataset.mode), await frameHash()]);
  log.push(['laptop sw', await d.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/'))]);
  await d.screenshot({ path: `${out}/v4-full.png`, fullPage: true });

  /* Phone */
  const m = await page({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await m.goto(URL + '#drive', { waitUntil: 'networkidle0' }); await wait(1500);
  await m.screenshot({ path: `${out}/v4-m-hero.png` });
  await scrollTo(m, '#try', 70); await wait(800);
  log.push(['phone try', await m.$eval('[data-try-poster]', (a) => [getComputedStyle(a).display, a.getAttribute('href')].join(' ')), await m.$eval('[data-try-frame]', (f) => getComputedStyle(f).display)]);
  await m.screenshot({ path: `${out}/v4-m-try.png` });
  await scrollTo(m, '#trip', 70); await wait(1400);
  await m.screenshot({ path: `${out}/v4-m-day.png` });
  await scrollTo(m, '#faq', 70);
  await m.screenshot({ path: `${out}/v4-m-faq.png` });
  log.push(['phone sw', await m.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/'))]);

  log.forEach((l) => console.log(l.join(' | ')));
  console.log(errs.length ? 'ERRORS ' + errs.join(' || ') : 'no errors');
  await b.close();
})();
