// A visual pass over every page after a restyle: laptop screens down the landing page, the app and the demo.
// Run with the dev server up: node tests/look.cjs   (saves screenshots/look-*.png)
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const errs = [];
  const page = async (vp) => { const p = await b.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.setViewport(vp); return p; };
  const d = await page({ width: 1440, height: 900 });
  await d.goto('http://127.0.0.1:5190/', { waitUntil: 'networkidle0' });
  await d.evaluate(() => document.fonts.ready); await wait(1800);
  await d.screenshot({ path: `${out}/look-01-hero.png` });
  // Scroll through, stopping at each section
  for (const [i, sel] of [['02', '.band'], ['03', '#steps'], ['04', '#try'], ['05', '#trip'], ['06', '#after'], ['07', '#faq'], ['08', '#start'], ['09', '.foot']]) {
    const y = await d.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY + (s === '#steps' ? innerHeight * 0.5 : -10), sel);
    for (let v = await d.evaluate(() => scrollY); v < y; v += 260) { await d.evaluate((n) => scrollTo(0, n), v); await wait(25); }
    await d.evaluate((n) => scrollTo(0, n), y); await wait(1300);
    await d.screenshot({ path: `${out}/look-${i}.png` });
  }
  const m = await page({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await m.goto('http://127.0.0.1:5190/#drive', { waitUntil: 'networkidle0' }); await m.evaluate(() => document.fonts.ready); await wait(1500);
  await m.screenshot({ path: `${out}/look-m-hero.png` });
  console.log('phone sw', await m.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/')));
  for (const [n, url] of [['app-home', 'app.html?embed#home'], ['app-wallet', 'app.html?embed#wallet'], ['app-splash', 'app.html?embed#splash'], ['demo-charge', 'demo.html?embed#drive/charge']]) {
    await m.goto(`http://127.0.0.1:5190/${url}`, { waitUntil: 'networkidle0' }); await m.evaluate(() => document.fonts.ready); await wait(n === 'demo-charge' ? 8500 : 1200);
    await m.screenshot({ path: `${out}/look-${n}.png` });
  }
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
