// Captures the v3 page: the live map per seat, the band, the sideways trip and the photograph. Run: node tests/v3.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('http://127.0.0.1:5190/', { waitUntil: 'networkidle0' }); await wait(2600);
  await p.screenshot({ path: `${out}/v3-hero-ride.png` });
  for (const seat of ['drive', 'teams']) { await p.click(`.nav [data-seat-link="${seat}"]`); await wait(3000); await p.screenshot({ path: `${out}/v3-hero-${seat}.png` }); }
  await p.click('.nav [data-seat-link="ride"]'); await wait(800);
  const scrollTo = async target => { for (let y = await p.evaluate(() => scrollY); Math.abs(y - target) > 10; y += Math.sign(target - y) * Math.min(250, Math.abs(target - y))) { await p.evaluate(v => scrollTo(0, v), y); await wait(30); } await p.evaluate(v => scrollTo(0, v), target); await wait(1200); };
  const top = sel => p.evaluate(s => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
  await scrollTo(await top('.band') - 200); await p.screenshot({ path: `${out}/v3-band.png` });
  const rideTop = await top('.ride');
  for (const [i, f] of [[1, 0], [2, 0.5], [3, 0.98]]) {
    const end = await p.evaluate(() => { const st = window.__st; return null; });
    const dist = await p.evaluate(() => document.querySelector('[data-ride-track]').scrollWidth - document.documentElement.clientWidth + innerHeight * 0.4);
    await scrollTo(rideTop + f * dist);
    console.log('ride', i, 'battery', await p.evaluate(() => document.querySelector('[data-ride-battery]').textContent));
    await p.screenshot({ path: `${out}/v3-ride-${i}.png` });
  }
  await scrollTo(await top('.still') - 150); await p.screenshot({ path: `${out}/v3-still.png` });
  const H = await p.evaluate(() => document.body.scrollHeight);
  await scrollTo(H); await wait(1500); await p.screenshot({ path: `${out}/v3-foot.png` });
  console.log('height', H, 'sw', await p.evaluate(() => document.documentElement.scrollWidth));
  // pause control
  await scrollTo(0); await p.click('[data-map-toggle]'); console.log('toggle now says:', await p.evaluate(() => document.querySelector('[data-map-toggle]').textContent));
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
