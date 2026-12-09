// Captures the SheDrives sites at laptop and phone sizes, for a design review.
// Run: node research/shedrives.cjs
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const out = path.join(__dirname, 'shedrives');
fs.mkdirSync(out, { recursive: true });

const SITES = [['com', 'https://shedrives.com/'], ['co', 'https://shedrives.co/']];
const SIZES = [['desk', { width: 1440, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]];

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  for (const [key, url] of SITES) {
    for (const [size, vp] of SIZES) {
      const p = await b.newPage();
      await p.setViewport(vp);
      try {
        await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
        await wait(2500);
        // Scroll through so lazy content and scroll animations load
        const h = await p.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < h; y += 500) { await p.evaluate((n) => scrollTo(0, n), y); await wait(120); }
        await p.evaluate(() => scrollTo(0, 0)); await wait(800);
        await p.screenshot({ path: `${out}/${key}-${size}-first.png` });
        await p.screenshot({ path: `${out}/${key}-${size}-full.png`, fullPage: true });
        if (size === 'desk') {
          const info = await p.evaluate(() => ({
            title: document.title,
            url: location.href,
            height: document.documentElement.scrollHeight,
            fonts: [...new Set([...document.querySelectorAll('h1,h2,h3,p,a,button')].slice(0, 80).map((e) => getComputedStyle(e).fontFamily.split(',')[0]))],
            generator: document.querySelector('meta[name="generator"]')?.content || '',
            text: document.body.innerText.replace(/\n{2,}/g, '\n').slice(0, 3500)
          }));
          fs.writeFileSync(`${out}/${key}-info.json`, JSON.stringify(info, null, 2));
        }
        const sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight]);
        console.log(key, size, 'ok', sw.join('/'));
      } catch (e) {
        console.log(key, size, 'FAILED', e.message);
      }
      await p.close();
    }
  }
  await b.close();
})();
