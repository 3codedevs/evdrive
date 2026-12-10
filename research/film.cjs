// Films scroll-driven sites: frames at each scroll step, plus what drives the motion (libraries, canvas, video, fonts).
// Run: node research/film.cjs <key>=<url> [<key>=<url> ...]   Output: research/projects/<key>/
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const arg of process.argv.slice(2)) {
    const [key, url] = arg.split(/=(.+)/);
    const out = path.join(__dirname, 'projects', key);
    fs.mkdirSync(out, { recursive: true });
    const p = await b.newPage();
    await p.setViewport({ width: 1440, height: 900 });
    try {
      await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
      await wait(3000);
      await p.screenshot({ path: `${out}/f00.png` });
      const H = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
      const steps = Math.min(22, Math.max(4, Math.ceil(H / 450)));
      for (let i = 1; i <= steps; i++) {
        const y = Math.round((H - 900) * (i / steps));
        // Scroll with the wheel, so smooth-scroll libraries and scroll-driven scenes react as they would to a person
        await p.mouse.move(720, 450);
        const now = await p.evaluate(() => scrollY);
        await p.mouse.wheel({ deltaY: y - now });
        await wait(1100);
        await p.screenshot({ path: `${out}/f${String(i).padStart(2, '0')}.png` });
      }
      const info = await p.evaluate(() => {
        const res = performance.getEntriesByType('resource').map((e) => e.name.split('/').pop().split('?')[0]).filter((n) => /\.(js|woff2?|mp4|webm|glb|gltf|riv|json)$/.test(n));
        const fonts = [...new Set([...document.querySelectorAll('h1,h2,h3,p,a,span')].map((e) => getComputedStyle(e).fontFamily.split(',')[0].trim()))].slice(0, 8);
        const anim = new Set(); document.querySelectorAll('*').forEach((e) => { const c = getComputedStyle(e); if (c.animationName !== 'none') anim.add(c.animationName); });
        return {
          title: document.title, height: document.documentElement.scrollHeight,
          libs: { gsap: !!window.gsap, ScrollTrigger: !!window.ScrollTrigger, lenis: !!window.lenis || document.documentElement.classList.contains('lenis'), three: !!window.THREE || !!document.querySelector('canvas[data-engine]'), locomotive: document.documentElement.classList.contains('has-scroll-smooth') },
          canvas: document.querySelectorAll('canvas').length, video: document.querySelectorAll('video').length, img: document.images.length,
          fonts, anim: [...anim].slice(0, 15), res: res.slice(0, 25),
          headings: [...document.querySelectorAll('h1,h2,h3')].map((e) => e.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 20),
          links: [...document.querySelectorAll('a[href^="http"]')].map((a) => a.href).filter((h) => !/mustakheem|github|mailto|vercel\.com/.test(h)).slice(0, 10)
        };
      });
      fs.writeFileSync(`${out}/info.json`, JSON.stringify(info, null, 2));
      console.log(key, 'ok', 'frames', steps + 1, JSON.stringify(info.libs), 'canvas', info.canvas, 'video', info.video, 'fonts', info.fonts.join('|'));
    } catch (e) { console.log(key, 'FAILED', e.message.slice(0, 100)); }
    await p.close();
  }
  await b.close();
})();
