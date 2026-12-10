// The pinned sideways trip must fit the window: heading, cards and road all on screen, at short and tall windows.
// Run with the dev server up: node tests/fit.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const errs = [];
  for (const [w, h] of [[1280, 600], [1366, 768], [1440, 900], [1920, 1080]]) {
    const p = await b.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.setViewport({ width: w, height: h });
    await p.goto('http://127.0.0.1:5190/#teams', { waitUntil: 'networkidle0' });
    await wait(1200);
    // Scroll into the pinned section, a third of the way along
    const top = await p.evaluate(() => document.querySelector('#steps').getBoundingClientRect().top + scrollY);
    for (let y = 0; y <= top + h * 0.6; y += 250) { await p.evaluate((n) => scrollTo(0, n), y); await wait(30); }
    await wait(1200);
    const fit = await p.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const cards = [...document.querySelectorAll('.stop')].map((e) => e.getBoundingClientRect().bottom);
      return { head: Math.round(r('.ride__head').top), cardsBottom: Math.round(Math.max(...cards)), road: Math.round(r('.ride__road').bottom), vh: innerHeight, pause: !!document.querySelector('[data-map-toggle]') };
    });
    console.log(`${w}x${h}`, JSON.stringify(fit), fit.head >= 0 && fit.road <= fit.vh ? 'FITS' : 'DOES NOT FIT');
    await p.screenshot({ path: `${out}/fit-${w}x${h}.png` });
    await p.close();
  }
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
