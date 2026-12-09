// Switches seats in a real browser and captures each one. Run: node tests/seats.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  for (const [w, h, mob] of [[1440, 900, false], [375, 812, true]]) {
    const p = await b.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 });
    await p.goto('http://127.0.0.1:5190/', { waitUntil: 'networkidle0' }); await wait(1500);
    for (const seat of ['ride', 'drive', 'teams']) {
      await p.click(`.nav [data-seat-link="${seat}"]`); await wait(1600);
      const r = await p.evaluate(() => ({
        h1: document.querySelector('h1').getAttribute('aria-label'),
        btn: document.querySelector('[data-hero-primary]').textContent,
        screen: document.querySelector('[data-screen-status]').textContent,
        steps: document.querySelector('[data-steps-head]').textContent,
        open: document.querySelector('.door.is-open')?.dataset.door,
        sw: document.documentElement.scrollWidth, vw: innerWidth, hash: location.hash
      }));
      console.log(w, seat, JSON.stringify(r));
      await p.screenshot({ path: `${out}/${w}-${seat}-hero.png` });
    }
    // try the drive form empty, then the trip slider
    await p.click('.nav [data-seat-link="drive"]'); await wait(1300);
    await p.evaluate(() => document.querySelector('#start').scrollIntoView()); await wait(400);
    await p.click('.door.is-open button[type=submit]'); await wait(300);
    console.log(w, 'empty submit says:', await p.evaluate(() => document.querySelector('.door.is-open .form__help').textContent), '| focused:', await p.evaluate(() => document.activeElement.id));
    await p.screenshot({ path: `${out}/${w}-drive-form.png` });
    await p.evaluate(() => { const k = document.querySelector('#km'); k.value = 40; k.dispatchEvent(new Event('input')); }); await wait(900);
    console.log(w, 'at 40 km:', await p.evaluate(() => [...document.querySelectorAll('[data-fig]')].map(e => e.textContent).join(' / ')));
    await p.screenshot({ path: `${out}/${w}-full.png`, fullPage: true });
    console.log(w, errs.length ? 'ERRORS: ' + errs.join(' | ') : 'no errors');
    await p.close();
  }
  await b.close();
})();
