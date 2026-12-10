// Every landing section on phones (390 and 360 wide): screenshots plus anything that overflows the screen.
// Run with the dev server up: node tests/phone.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = path.join(__dirname, '..', 'screenshots');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', protocolTimeout: 240000 });
  const errs = [];
  for (const [w, h] of [[390, 844], [360, 740]]) {
    const p = await b.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await p.goto('http://127.0.0.1:5190/', { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.fonts.ready); await wait(1200);
    const secs = ['.hero', '.band', '#steps', '#try', '.still', '#trip', '#after', '#faq', '#start', '.foot'];
    for (const [i, sel] of secs.entries()) {
      const y = await p.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, sel);
      for (let v = await p.evaluate(() => scrollY); v < y; v += 300) { await p.evaluate((n) => scrollTo(0, n), v); await wait(20); }
      await p.evaluate((n) => scrollTo(0, n), y); await wait(900);
      await p.screenshot({ path: `${out}/phone-${w}-${String(i).padStart(2, '0')}.png` });
    }
    // Anything wider than the screen, small tap targets, tiny text
    const report = await p.evaluate(() => {
      const W = innerWidth, wide = [], small = [], tiny = [];
      document.querySelectorAll('main *, header *, footer *').forEach((e) => {
        const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if (r.width === 0 || cs.visibility === 'hidden' || e.closest('.band, svg, [aria-hidden="true"]')) return;
        if (r.right > W + 1 && !e.closest('.ride__track')) wide.push(`${e.tagName.toLowerCase()}.${e.classList[0] || ''} ${Math.round(r.right)}`);
        if (e.matches('a, button, input, select, summary') && (r.height < 40 || r.width < 40)) small.push(`${e.tagName.toLowerCase()}.${e.classList[0] || ''} "${(e.textContent || '').trim().slice(0, 18)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
        if (e.childNodes[0]?.nodeType === 3 && e.textContent.trim() && parseFloat(cs.fontSize) < 13) tiny.push(`${e.tagName.toLowerCase()}.${e.classList[0] || ''} ${cs.fontSize}`);
      });
      return { sw: document.documentElement.scrollWidth, wide: [...new Set(wide)].slice(0, 10), small: [...new Set(small)].slice(0, 12), tiny: [...new Set(tiny)].slice(0, 8) };
    });
    console.log(w, JSON.stringify(report));
    await p.close();
  }
  console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
  await b.close();
})();
