/* The hero map: a city at night drawn from code, electric cars driving it,
   and the highlighted trip for the chosen seat drawing itself across the streets.
   Everything runs on one GSAP timeline ("clock") so it can pause off-screen and on request. */
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { MAP } from './content.js';

gsap.registerPlugin(MotionPathPlugin);

const NS = 'http://www.w3.org/2000/svg';
const W = 1600, H = 1000;
const X0 = -200, Y0 = -200, DX = 110, DY = 90, COLS = 19, ROWS = 16;
const node = (ix, iy) => [X0 + ix * DX, Y0 + iy * DY];
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};

/* A seeded random so the city looks the same on every visit */
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (a) => a[Math.floor(rand() * a.length)];

const toD = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
const lengthOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

export function createMap(host, { still }) {
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', class: 'map', 'aria-hidden': 'true' });
  host.prepend(svg);
  let shiftX = -180;
  const world = el('g', { transform: `rotate(-9 ${W / 2} ${H / 2}) translate(${shiftX} 20)` }, svg);

  // Blocks: buildings and the odd park, one per cell
  const blocks = el('g', { class: 'map__blocks' }, world);
  for (let ix = 0; ix < COLS - 1; ix++) for (let iy = 0; iy < ROWS - 1; iy++) {
    const [x, y] = node(ix, iy);
    const park = rand() < 0.07;
    el('rect', { x: x + 11, y: y + 11, width: DX - 22, height: DY - 22, rx: 6, class: park ? 'map__park' : 'map__block', opacity: park ? 1 : (0.55 + rand() * 0.45).toFixed(2) }, blocks);
  }
  // Streets: every fourth one is an avenue
  const streets = el('g', { class: 'map__streets' }, world);
  for (let ix = 0; ix < COLS; ix++) { const [x] = node(ix, 0); el('line', { x1: x, y1: Y0, x2: x, y2: Y0 + (ROWS - 1) * DY, class: ix % 4 === 2 ? 'map__avenue' : 'map__street' }, streets); }
  for (let iy = 0; iy < ROWS; iy++) { const [, y] = node(0, iy); el('line', { x1: X0, y1: y, x2: X0 + (COLS - 1) * DX, y2: y, class: iy % 4 === 1 ? 'map__avenue' : 'map__street' }, streets); }

  // Charging points at a few corners
  const chargers = el('g', { class: 'map__chargers' }, world);
  const chargerSpots = [[4, 6], [8, 10], [11, 3], [13, 11], [16, 6], [6, 3], [9, 7], [15, 10]];
  const pulses = chargerSpots.map(([ix, iy]) => {
    const [x, y] = node(ix, iy);
    const g = el('g', { transform: `translate(${x} ${y})` }, chargers);
    const ring = el('circle', { r: 16, class: 'map__charger-ring' }, g);
    el('rect', { x: -7, y: -7, width: 14, height: 14, rx: 3, class: 'map__charger' }, g);
    return ring;
  });

  const trails = el('g', { class: 'map__trails' }, world);
  const traffic = el('g', { class: 'map__traffic' }, world);
  const overlay = el('g', { class: 'map__overlay' }, world);

  const car = (cls) => {
    const g = el('g', { class: cls }, traffic);
    el('rect', { x: -13, y: -7, width: 26, height: 14, rx: 5 }, g);
    el('rect', { x: 2, y: -5, width: 7, height: 10, rx: 2, class: 'map__glass' }, g);
    return g;
  };

  // Finished traffic tweens drop out of the clock, so it does not grow for as long as the page is open
  const clock = gsap.timeline({ paused: false, autoRemoveChildren: true });
  const at = (tween) => clock.add(tween, clock.time());

  // Ambient traffic: cars wander the grid, turning at corners
  const wanderers = Array.from({ length: 11 }, () => {
    const c = car('map__car');
    let pos = [2 + Math.floor(rand() * 15), 1 + Math.floor(rand() * 12)];
    const [sx, sy] = node(...pos);
    gsap.set(c, { x: sx, y: sy });
    const drive = () => {
      const horizontal = rand() < 0.5;
      const step = pick([-4, -3, -2, 2, 3, 4]);
      let next = horizontal ? [pos[0] + step, pos[1]] : [pos[0], pos[1] + step];
      next = [Math.max(0, Math.min(COLS - 1, next[0])), Math.max(0, Math.min(ROWS - 1, next[1]))];
      if (next[0] === pos[0] && next[1] === pos[1]) next = [pos[0], Math.max(0, pos[1] - 2)];
      const pts = [node(...pos), node(...next)];
      pos = next;
      at(gsap.to(c, { duration: lengthOf(pts) / 90, ease: 'power1.inOut', motionPath: { path: toD(pts), autoRotate: true }, onComplete: drive }));
    };
    return { c, drive };
  });

  if (!still()) {
    wanderers.forEach((w, i) => gsap.delayedCall(i * 0.25, w.drive));
    pulses.forEach((r, i) => at(gsap.fromTo(r, { scale: 0.5, opacity: 0.9, transformOrigin: '50% 50%' }, { scale: 1.6, opacity: 0, duration: 2.2, repeat: -1, delay: i * 0.35, ease: 'power1.out' })));
  }

  /* The seat's highlighted trips */
  let seatTl = null;
  function show(seat) {
    seatTl?.kill();
    overlay.replaceChildren();
    trails.replaceChildren();
    $$hl.forEach((c) => c.remove());
    $$hl = [];
    const { label, labels, trips, chain } = MAP[seat];

    // Pins at every destination
    const ends = [...new Set(trips.map((t) => t.at(-1).join(',')))].map((k) => k.split(',').map(Number));
    const pins = ends.map(([ix, iy], k) => {
      const [x, y] = node(ix, iy);
      const g = el('g', { class: 'map__pin', transform: `translate(${x} ${y})` }, overlay);
      el('circle', { r: 28, class: 'map__pin-ring' }, g);
      el('circle', { r: 11, class: 'map__pin-dot' }, g);
      const t = el('text', { x: 0, y: -40, class: 'map__pin-label', transform: 'rotate(9)' }, g);
      t.textContent = labels ? labels[k] : label;
      return g;
    });

    // When several cars meet at one place, each parks just short of the pin instead of on it.
    // A car arriving from above stops further out, so it clears the label.
    const park = (pts) => {
      if (chain || trips.length < 2) return pts;
      const [ax, ay] = pts.at(-2), [bx, by] = pts.at(-1);
      const seg = Math.hypot(bx - ax, by - ay), back = by > ay + 1 ? 92 : 44;
      const t = Math.max(0, (seg - back) / seg);
      return [...pts.slice(0, -1), [ax + (bx - ax) * t, ay + (by - ay) * t]];
    };
    const legs = trips.map((trip) => {
      const pts = trip.map(([ix, iy]) => node(ix, iy));
      const len = lengthOf(pts);
      const path = el('path', { d: toD(pts), class: 'map__route', 'stroke-dasharray': len, 'stroke-dashoffset': len }, trails);
      const drive = park(pts);
      return { pts, len, path, drive, driveLen: lengthOf(drive) };
    });

    const cars = chain ? [car('map__car map__car--hl')] : legs.map(() => car('map__car map__car--hl'));
    $$hl = cars;

    if (still()) {
      legs.forEach((l) => l.path.setAttribute('stroke-dashoffset', 0));
      cars.forEach((c, i) => { const last = legs[chain ? legs.length - 1 : i].drive.at(-1); gsap.set(c, { x: last[0], y: last[1] }); });
      return;
    }

    // Every highlighted car waits hidden at the start of its route, so none flashes at the map's corner
    const startOf = (i) => legs[chain ? 0 : i].pts[0];
    gsap.set(cars, { x: (i) => startOf(i)[0], y: (i) => startOf(i)[1], opacity: 0 });
    seatTl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
    seatTl.set(cars, { x: (i) => startOf(i)[0], y: (i) => startOf(i)[1], opacity: 0 }, 0);
    seatTl.from(pins, { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)', stagger: 0.12 });
    let t = 0.5;
    legs.forEach((l, i) => {
      const c = chain ? cars[0] : cars[i];
      const start = chain ? t : 0.5 + i * 0.35;
      const dur = l.len / 260;
      seatTl.set(c, { x: l.pts[0][0], y: l.pts[0][1] }, start);
      if (!chain || i === 0) seatTl.to(c, { opacity: 1, duration: 0.3, ease: 'power1.out' }, start);
      seatTl.to(l.path, { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut' }, start);
      seatTl.to(c, { duration: dur * (l.driveLen / l.len), ease: 'power2.inOut', motionPath: { path: toD(l.drive), autoRotate: true } }, start);
      t = start + dur + 0.5;
    });
    seatTl.to(pins.map((p) => p.querySelector('.map__pin-ring')), { scale: 1.5, opacity: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'power2.out' }, '>');
    seatTl.to(legs.map((l) => l.path), { opacity: 0, duration: 0.5 }, '>0.5');
    seatTl.to(cars, { opacity: 0, duration: 0.4 }, '<');
    seatTl.set(legs.map((l) => l.path), { opacity: 1, strokeDashoffset: (i, t) => t.getAttribute('stroke-dasharray') });
    seatTl.set(pins.map((p) => p.querySelector('.map__pin-ring')), { scale: 1, opacity: 1 });
    clock.add(seatTl, clock.time());
  }
  let $$hl = [];

  /* Line the scenes' meeting column (12) up with a point on screen, in px from the map's left edge,
     so the pins sit in the gap between the headline and the app card at any window width */
  function align(px) {
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    const s = Math.max(r.width / W, r.height / H);
    const vb = (px - (r.width - W * s) / 2) / s;
    const a = 9 * Math.PI / 180, rowY = Y0 + 8 * DY + 20, colX = X0 + 12 * DX;
    // world x after rotate(-9) about the centre: cx + (x - cx)cos + (y - cy)sin
    const tx = (vb - W / 2 - (rowY - H / 2) * Math.sin(a)) / Math.cos(a) + W / 2 - colX;
    shiftX = Math.round(Math.max(-420, Math.min(60, tx)));
    world.setAttribute('transform', `rotate(-9 ${W / 2} ${H / 2}) translate(${shiftX} 20)`);
  }

  return {
    show,
    align,
    pause: () => clock.pause(),
    play: () => clock.play(),
    get paused() { return clock.paused(); }
  };
}
