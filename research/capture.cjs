// Captures the first screen and one mid-page screen of each reference site.
// Run: node research/capture.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));

const SITES = [
  ['01-uber', 'https://www.uber.com/ng/en/'],
  ['02-lyft', 'https://www.lyft.com/'],
  ['03-bolt', 'https://bolt.eu/en/'],
  ['04-revel', 'https://gorevel.com/'],
  ['05-blusmart', 'https://blu-smart.com/'],
  ['06-waymo', 'https://waymo.com/'],
  ['07-moove', 'https://www.moove.io/'],
  ['08-rivian', 'https://rivian.com/'],
  ['09-polestar', 'https://www.polestar.com/'],
  ['10-zoox', 'https://zoox.com/'],
  ['11-ather', 'https://www.atherenergy.com/'],
  ['12-octopus-ev', 'https://octopusev.com/']
];

(async () => {
  const out = path.join(__dirname, 'shots');
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  for (const [name, url] of SITES) {
    const p = await b.newPage();
    await p.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0');
    await p.setViewport({ width: 1440, height: 900 });
    try {
      await p.goto(url, { waitUntil: 'networkidle2', timeout: 40000 });
    } catch (e) {
      console.log(name, 'slow load, capturing anyway:', e.message.slice(0, 60));
    }
    await wait(2500);
    try {
      await p.screenshot({ path: `${out}/${name}-a.jpg`, type: 'jpeg', quality: 70 });
      const h = await p.evaluate(() => document.body.scrollHeight);
      await p.evaluate(y => window.scrollTo(0, y), Math.min(h * 0.35, 2600));
      await wait(1800);
      await p.screenshot({ path: `${out}/${name}-b.jpg`, type: 'jpeg', quality: 70 });
      const title = await p.title();
      console.log(name, 'ok', h + 'px', '|', title.slice(0, 60));
    } catch (e) {
      console.log(name, 'FAILED', e.message.slice(0, 80));
    }
    await p.close();
  }
  await b.close();
})();
