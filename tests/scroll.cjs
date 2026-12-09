// Scrolls through the page and captures the pinned energy loop at each stage. Run: node tests/scroll.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('http://127.0.0.1:5190/', { waitUntil: 'networkidle0' }); await wait(2200);
  await p.screenshot({ path: `${out}/v2-1440-hero.png` });
  const loopTop = await p.evaluate(() => document.querySelector('.loop').getBoundingClientRect().top + scrollY);
  for (const [i, frac] of [[1, 0.1], [2, 0.5], [3, 0.92]]) {
    // walk there in steps so the scrub catches up
    const target = loopTop + frac * 900 * 2.2;
    for (let y = await p.evaluate(() => scrollY); Math.abs(y - target) > 10; y += Math.sign(target - y) * Math.min(300, Math.abs(target - y))) { await p.evaluate(v => scrollTo(0, v), y); await wait(40); }
    await p.evaluate(v => scrollTo(0, v), target); await wait(1300);
    const st = await p.evaluate(() => [document.querySelector('.loop__stages li.is-on h3')?.textContent, document.querySelector('[data-flow-cap]').textContent]);
    console.log('loop stage', i, st.join(' | '));
    await p.screenshot({ path: `${out}/v2-loop-${i}.png` });
  }
  const H = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < H; y += 400) { await p.evaluate(v => scrollTo(0, v), y); await wait(50); }
  await wait(1200);
  await p.evaluate(() => document.querySelector('.after').scrollIntoView()); await wait(1500);
  await p.screenshot({ path: `${out}/v2-after.png` });
  console.log('page height', H, 'sw', await p.evaluate(() => document.documentElement.scrollWidth));
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
