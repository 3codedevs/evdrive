// Screenshot the type specimen. Run: node research/fonts/shoot.cjs
const puppeteer = require('puppeteer-core');
const path = require('path');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('file:///' + path.join(__dirname, 'specimen2.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 800));
  await p.screenshot({ path: path.join(__dirname, 'specimen2.png'), fullPage: true });
  await b.close();
})();
