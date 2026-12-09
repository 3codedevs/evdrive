// Captures one site at laptop and phone sizes and records its text, images, links, fonts and colours.
// Run: node research/site.cjs <url> <folder-name>
// Output: research/<folder-name>/ (screenshots, info.json)
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const [url, key] = process.argv.slice(2);
if (!url || !key) { console.log('usage: node research/site.cjs <url> <folder-name>'); process.exit(1); }
const out = path.join(__dirname, key);
fs.mkdirSync(out, { recursive: true });

const SIZES = [['desk', { width: 1440, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]];

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  for (const [size, vp] of SIZES) {
    const p = await b.newPage();
    await p.setViewport(vp);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    try {
      const t0 = Date.now();
      await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
      const loadMs = Date.now() - t0;
      await wait(2500);
      const h = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 400) { await p.evaluate((n) => scrollTo(0, n), y); await wait(150); }
      await p.evaluate(() => scrollTo(0, 0)); await wait(1000);
      await p.screenshot({ path: `${out}/${size}-first.png` });
      // Screens down the page, one viewport at a time, so each section can be read at full size
      const full = await p.evaluate(() => document.documentElement.scrollHeight);
      let i = 0;
      for (let y = 0; y < full && i < 14; y += vp.height, i++) {
        await p.evaluate((n) => scrollTo(0, n), y); await wait(500);
        await p.screenshot({ path: `${out}/${size}-screen-${String(i).padStart(2, '0')}.png` });
      }
      const info = await p.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        const colours = {};
        document.querySelectorAll('body *').forEach((e) => {
          if (!vis(e)) return;
          const cs = getComputedStyle(e);
          [cs.backgroundColor, cs.color].forEach((c) => { if (c && c !== 'rgba(0, 0, 0, 0)') colours[c] = (colours[c] || 0) + 1; });
        });
        return {
          title: document.title,
          url: location.href,
          description: document.querySelector('meta[name="description"]')?.content || '',
          generator: document.querySelector('meta[name="generator"]')?.content || '',
          height: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          viewport: document.querySelector('meta[name="viewport"]')?.content || '(none)',
          fonts: [...new Set([...document.querySelectorAll('h1,h2,h3,h4,p,a,button,li')].map((e) => getComputedStyle(e).fontFamily.split(',')[0].trim()))],
          headings: [...document.querySelectorAll('h1,h2,h3')].map((e) => `${e.tagName} ${e.innerText.trim().replace(/\s+/g, ' ')}`).filter((s) => s.length > 3).slice(0, 60),
          colours: Object.entries(colours).sort((a, b) => b[1] - a[1]).slice(0, 16),
          images: [...document.images].map((i) => ({ src: i.currentSrc || i.src, alt: i.alt, w: i.naturalWidth, h: i.naturalHeight })).filter((i) => i.w > 40).slice(0, 60),
          links: [...document.querySelectorAll('a[href]')].map((a) => `${a.innerText.trim().replace(/\s+/g, ' ').slice(0, 40)} -> ${a.href}`).filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 80),
          text: document.body.innerText.replace(/\n{2,}/g, '\n').slice(0, 12000)
        };
      });
      info.loadMs = loadMs;
      info.errors = errors;
      fs.writeFileSync(`${out}/${size}-info.json`, JSON.stringify(info, null, 2));
      console.log(size, 'ok', `${info.scrollWidth}/${vp.width}`, 'height', info.height, 'load', loadMs + 'ms', 'screens', i);
    } catch (e) {
      console.log(size, 'FAILED', e.message);
    }
    await p.close();
  }
  await b.close();
})();
