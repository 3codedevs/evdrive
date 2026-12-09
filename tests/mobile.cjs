// Phone check: hero map, the band and the stacked trip. Run: node tests/mobile.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:5190/', { waitUntil: 'networkidle0' }); await wait(2500);
  await p.screenshot({ path: `${out}/v3-m-hero.png` });
  const y = await p.evaluate(() => document.querySelector('.band').getBoundingClientRect().top + scrollY - 250);
  for (let v = 0; v < y; v += 200) { await p.evaluate(n => scrollTo(0, n), v); await wait(40); }
  await wait(1000); await p.screenshot({ path: `${out}/v3-m-band.png` });
  console.log('sw', await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth].join('/')), errs.length ? 'ERR ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
