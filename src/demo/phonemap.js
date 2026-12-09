/* The demo's map: the same city at night as the landing page, sized for a phone.
   It draws pins, routes and cars for each screen, and a camera keeps them in view
   above the bottom sheet. Cars move by reading points along an SVG path. */
import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const W = 400, H = 800;
const X0 = -5, DX = 68, Y0 = 20, DY = 64;
const C0 = -7, C1 = 13, R0 = -8, R1 = 20;

export const pt = ([i, j]) => [X0 + i * DX, Y0 + j * DY];
/* An L-shaped route along the streets: across first, then up or down */
export const routeL = (a, b) => {
  const pts = [a];
  if (a[0] !== b[0] && a[1] !== b[1]) pts.push([b[0], a[1]]);
  pts.push(b);
  return pts;
};
export const blocks = (nodes) => nodes.slice(1).reduce((s, n, i) => s + Math.abs(n[0] - nodes[i][0]) + Math.abs(n[1] - nodes[i][1]), 0);

const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};
const toD = (nodes) => nodes.map((n, i) => { const [x, y] = pt(n); return `${i ? 'L' : 'M'}${x} ${y}`; }).join(' ');

let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

export function createPhoneMap(host, { still }) {
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMin slice', class: 'pmap', 'aria-hidden': 'true' });
  host.appendChild(svg);
  const world = el('g', {}, svg);

  const city = el('g', {}, world);
  for (let i = C0; i < C1; i++) for (let j = R0; j < R1; j++) {
    const [x, y] = pt([i, j]);
    const park = rand() < 0.08;
    el('rect', { x: x + 8, y: y + 8, width: DX - 16, height: DY - 16, rx: 5, class: park ? 'pmap__park' : 'pmap__block', opacity: park ? 1 : (0.55 + rand() * 0.45).toFixed(2) }, city);
  }
  for (let i = C0; i <= C1; i++) { const [x] = pt([i, 0]); el('line', { x1: x, y1: pt([0, R0])[1], x2: x, y2: pt([0, R1])[1], class: i % 3 === 1 ? 'pmap__avenue' : 'pmap__street' }, city); }
  for (let j = R0; j <= R1; j++) { const [, y] = pt([0, j]); el('line', { x1: pt([C0, 0])[0], y1: y, x2: pt([C1, 0])[0], y2: y, class: j % 3 === 1 ? 'pmap__avenue' : 'pmap__street' }, city); }

  // Charging points, always on the map: this is an electric fleet
  const chargerNodes = [[3, 5], [0, 2], [5, 6], [2, 8], [6, 0]];
  const chargers = el('g', {}, world);
  chargerNodes.forEach((n) => {
    const [x, y] = pt(n);
    const g = el('g', { transform: `translate(${x} ${y})`, class: 'pmap__charger' }, chargers);
    el('rect', { x: -6, y: -6, width: 12, height: 12, rx: 3 }, g);
  });

  const routes = el('g', {}, world);
  const traffic = el('g', {}, world);
  const marks = el('g', {}, world);

  const place = (g, x, y, a = 0) => g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);
  const makeCar = (cls, parent = traffic) => {
    const g = el('g', { class: cls }, parent);
    el('rect', { x: -11, y: -6, width: 22, height: 12, rx: 4 }, g);
    el('rect', { x: 2, y: -4, width: 6, height: 8, rx: 2, class: 'pmap__glass' }, g);
    return g;
  };

  /* Ambient traffic keeps the city alive between screens */
  if (!still()) {
    for (let k = 0; k < 6; k++) {
      const c = makeCar('pmap__car');
      let at = [Math.floor(rand() * 7), Math.floor(rand() * 11)];
      const roam = () => {
        const across = rand() < 0.5;
        const step = [-3, -2, 2, 3][Math.floor(rand() * 4)];
        const next = across ? [Math.max(-1, Math.min(7, at[0] + step)), at[1]] : [at[0], Math.max(-1, Math.min(12, at[1] + step))];
        const path = el('path', { d: toD([at, next]) });
        at = next;
        follow(c, path, Math.abs(step) * 1.6, 'power1.inOut').eventCallback('onComplete', roam);
      };
      place(c, ...pt(at));
      gsap.delayedCall(k * 0.3, roam);
    }
  }

  /* Move a car along a path. progress 0..1, rotation from the path's direction. */
  function follow(car, path, duration, ease = 'power1.inOut', onProgress) {
    const len = path.getTotalLength();
    const o = { p: 0 };
    const set = () => {
      const d = o.p * len;
      const a = path.getPointAtLength(Math.max(0, d - 1));
      const b = path.getPointAtLength(Math.min(len, d + 1));
      place(car, (a.x + b.x) / 2, (a.y + b.y) / 2, Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI);
      onProgress?.(o.p);
    };
    set();
    return gsap.to(o, { p: 1, duration, ease: still() ? `steps(${Math.max(3, Math.round(duration))})` : ease, onUpdate: set });
  }

  let live = [];
  const keep = (t) => { live.push(t); return t; };

  const api = {
    clear() {
      live.forEach((t) => t.kill());
      live = [];
      routes.replaceChildren();
      marks.replaceChildren();
      [...traffic.querySelectorAll('.pmap__car--hl')].forEach((c) => c.remove());
    },
    /* kind: 'plan' (a quiet dashed line) or 'go' (the lime line of a live trip) */
    route(nodes, { kind = 'go', draw = false, duration = 0.9 } = {}) {
      const path = el('path', { d: toD(nodes), class: `pmap__route pmap__route--${kind}` }, routes);
      if (draw && !still()) {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len} ${len}`;
        keep(gsap.fromTo(path, { strokeDashoffset: len }, { strokeDashoffset: 0, duration, ease: 'power2.inOut', onComplete: () => { path.style.strokeDasharray = ''; } }));
      }
      return path;
    },
    /* kind: 'you' (a person), 'place', 'office', 'charger', or 'tag' (a label only) */
    pin(node, label, kind = 'place') {
      const [x, y] = pt(node);
      const g = el('g', { class: `pmap__pin pmap__pin--${kind}`, transform: `translate(${x} ${y})` }, marks);
      if (kind === 'you') { el('circle', { r: 14, class: 'pmap__halo' }, g); el('circle', { r: 7, class: 'pmap__dot' }, g); }
      else if (kind === 'charger') { el('circle', { r: 16, class: 'pmap__halo' }, g); el('rect', { x: -8, y: -8, width: 16, height: 16, rx: 4 }, g); }
      else if (kind !== 'tag') el('rect', { x: -8, y: -8, width: 16, height: 16, rx: kind === 'office' ? 3 : 8 }, g);
      if (label) { const t = el('text', { x: 0, y: -18 }, g); t.textContent = label; }
      return g;
    },
    /* Rings spreading from a point: searching */
    pulse(node) {
      const [x, y] = pt(node);
      const g = el('g', { transform: `translate(${x} ${y})` }, routes);
      [0, 1, 2].forEach((k) => {
        const r = el('circle', { r: 60, class: 'pmap__ring' }, g);
        if (still()) { r.setAttribute('r', 40 + k * 20); r.style.opacity = 0.35 - k * 0.1; return; }
        keep(gsap.fromTo(r, { attr: { r: 8 }, opacity: 0.8 }, { attr: { r: 70 }, opacity: 0, duration: 2.1, ease: 'power1.out', repeat: -1, delay: k * 0.7 }));
      });
    },
    car(node, heading = 0) {
      const c = makeCar('pmap__car pmap__car--hl', marks);
      place(c, ...pt(node), heading);
      return c;
    },
    drive(car, nodes, duration, onProgress) {
      const path = el('path', { d: toD(nodes) });
      return keep(follow(car, path, duration, 'power1.inOut', onProgress));
    },
    /* Fit these corners into the part of the screen the sheet leaves open */
    frame(nodes, { top, bottom }) {
      const r = svg.getBoundingClientRect();
      if (!r.width || !nodes.length) return;
      const s = Math.max(r.width / W, r.height / H);
      const offX = (r.width - W * s) / 2;
      const vL = -offX / s + 20, vR = (r.width - offX) / s - 20;
      const vT = top / s + 34, vB = bottom / s - 24;
      const ps = nodes.map(pt);
      const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
      const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const k = Math.max(0.4, Math.min(1.15, (vR - vL) / (maxX - minX + 60), (vB - vT) / (maxY - minY + 60)));
      const target = { tx: (vL + vR) / 2, ty: (vT + vB) / 2, k, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
      const cam = world._cam || (world._cam = { ...target });
      const apply = () => {
        world.setAttribute('transform', `translate(${cam.tx} ${cam.ty}) scale(${cam.k}) translate(${-cam.cx} ${-cam.cy})`);
        svg.style.setProperty('--k', cam.k.toFixed(3)); // labels stay the same size at any zoom
      };
      gsap.killTweensOf(cam);
      if (still()) { Object.assign(cam, target); apply(); }
      else gsap.to(cam, { ...target, duration: 0.7, ease: 'power2.inOut', onUpdate: apply });
      apply();
    }
  };
  return api;
}
