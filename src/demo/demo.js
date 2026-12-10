/* EVDrive app demo: three flows (Ride, Drive, Teams) on one phone.
   Each screen draws its bottom sheet from state, sets up its map scene once,
   and can repaint itself when something changes (a car arrives, prices load).
   The screen lives in the URL (#ride/choose), so any screen can be linked. */
import { gsap } from 'gsap';
import { createPhoneMap, routeL, blocks } from './phonemap.js';
import {
  PICKUP, PLACES, place, CLASSES, DRIVER, PAYMENT, KM_PER_BLOCK, KWH_PER_KM, LITRES_PER_KM, PACK_KWH, CHARGE_RATE,
  fare, minutes, rangeKm, naira, SHIFT, TEAM
} from './data.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduce.matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const km1 = (n) => n.toFixed(1).replace(/\.0$/, '');

/* Inside the landing page, the demo shows only the phone (demo.html?embed) */
const EMBED = new URLSearchParams(location.search).has('embed');
document.documentElement.classList.toggle('is-embed', EMBED);

const phone = $('[data-phone]');
const sheet = $('[data-sheet]');
const topBar = $('[data-top]');
const toastEl = $('[data-toast]');
const liveEl = $('[data-live]');
const map = createPhoneMap($('[data-map]'), { still });

/* ---------- Icons (20px, drawn with the current colour) ---------- */
const svg = (d, fill = false) => `<svg class="ic${fill ? ' ic--fill' : ''}" viewBox="0 0 20 20" aria-hidden="true">${d}</svg>`;
const ICON = {
  back: svg('<path d="M12.5 4 6.5 10l6 6"/>'),
  search: svg('<circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.8 3.8"/>'),
  brief: svg('<rect x="3" y="6" width="14" height="10" rx="2"/><path d="M7.5 6V4.5h5V6"/>'),
  clock: svg('<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 2"/>'),
  pin: svg('<path d="M10 17.5s5.5-5 5.5-9.5a5.5 5.5 0 0 0-11 0c0 4.5 5.5 9.5 5.5 9.5z"/><circle cx="10" cy="8" r="2"/>'),
  star: svg('<path d="m10 2.8 2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5L2.8 8l5-.6z"/>', true),
  phone: svg('<path d="M5 3h3l1.5 4-2 1.3a9 9 0 0 0 4.2 4.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A13 13 0 0 1 3 5a2 2 0 0 1 2-2z"/>'),
  chat: svg('<path d="M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8l-4 3V5a1 1 0 0 1 1-1z"/>'),
  share: svg('<path d="M10 3v10M6 7l4-4 4 4M4 12v4h12v-4"/>'),
  shield: svg('<path d="M10 2.5 16 5v5c0 4-2.7 6.5-6 7.5-3.3-1-6-3.5-6-7.5V5z"/>'),
  bolt: svg('<path d="M11 2 4.5 11H10l-1 7 6.5-9H10z"/>', true),
  check: svg('<path d="m4.5 10.5 3.5 3.5 7.5-8"/>'),
  card: svg('<rect x="2.5" y="5" width="15" height="10" rx="2"/><path d="M2.5 8.5h15"/>')
};
const CAR = '<svg class="carx" viewBox="0 0 40 24" aria-hidden="true"><path class="carx__body" d="M3 17v-4c0-1.1.8-2 1.9-2.2L11 9.6l4.3-4c.6-.5 1.3-.8 2-.8h8c.9 0 1.7.4 2.2 1.1L31 9.6l4.4 1c1 .3 1.6 1.1 1.6 2.1V17z"/><path class="carx__glass" d="M14 9.6 17.4 6.6h3.6v3zM23 6.6h3.4l2.3 3H23z"/><circle class="carx__wheel" cx="11" cy="17.5" r="3.4"/><circle class="carx__wheel" cx="29" cy="17.5" r="3.4"/></svg>';

/* ---------- State ---------- */
const fresh = () => ({
  seat: 'ride', screen: 'home', sub: null,
  dest: 'station', klass: 'go', pay: 'card', rating: 0, eta: 0, left: 0,
  noCars: false, lowBattery: false, teamError: false,
  batteryNow: null, today: { ...SHIFT.today },
  team: { loaded: false, spent: TEAM.spent, rides: TEAM.rides, people: TEAM.people.map((p) => ({ ...p })), booked: [] },
  booking: null
});
let S = fresh();
/* Opened from the app with a saved place (demo.html?dest=work): start the trip there */
const askedDest = new URLSearchParams(location.search).get('dest');
if (askedDest && place(askedDest)) S.dest = askedDest;

const trip = () => {
  const d = place(S.dest);
  const nodes = routeL(PICKUP.node, d.node);
  const km = blocks(nodes) * KM_PER_BLOCK;
  return { d, nodes, km, min: minutes(km) };
};
const klass = () => CLASSES.find((c) => c.id === S.klass);
const battery = () => S.batteryNow ?? (S.lowBattery ? SHIFT.lowBattery : SHIFT.battery);
const shift = () => {
  const toP = routeL(SHIFT.start, SHIFT.pickup.node);
  const tripN = routeL(SHIFT.pickup.node, SHIFT.dropoff.node);
  const pKm = blocks(toP) * KM_PER_BLOCK, tKm = blocks(tripN) * KM_PER_BLOCK;
  const used = (pKm + tKm) * KWH_PER_KM / PACK_KWH * 100;
  return { toP, tripN, pKm, tKm, pMin: minutes(pKm), tMin: minutes(tKm), earn: Math.round(fare(tKm) * SHIFT.share / 10) * 10, after: Math.max(1, Math.round(battery() - used)) };
};
const chargeFrom = () => (S.screen === 'earned' || (S.screen === 'charge' && S.prev === 'earned') ? SHIFT.dropoff.node : SHIFT.start);
const toCharger = () => { const n = routeL(chargeFrom(), SHIFT.charger.node); return { nodes: n, km: blocks(n) * KM_PER_BLOCK }; };
const teamTrip = (b) => { const d = place(b.dest); const nodes = routeL(TEAM.office.node, d.node); const km = blocks(nodes) * KM_PER_BLOCK; return { d, nodes, km, price: fare(km) }; };
const person = (id) => S.team.people.find((p) => p.id === id);
const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').replace(/\W/g, '').slice(0, 2);

/* ---------- Timers and small helpers ---------- */
let timers = [];
const later = (sec, fn) => { const t = gsap.delayedCall(sec, fn); timers.push(t); return t; };
const say = (msg) => { liveEl.textContent = ''; requestAnimationFrame(() => { liveEl.textContent = msg; }); };
let toastT;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  toastT?.kill();
  toastT = gsap.delayedCall(3, () => toastEl.classList.remove('is-on'));
}
/* Keep only the stretch of a route still ahead of the car */
const ahead = (path) => {
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len} ${len}`;
  return (p) => { path.style.strokeDashoffset = String(-len * p); };
};
const setText = (sel, text) => { const e = $(sel, sheet); if (e) e.textContent = text; };
const setLevel = (sel, v) => { const e = $(sel, sheet); if (e) e.style.setProperty('--level', v.toFixed(3)); };

const placeRow = (p, icon, label) => `
  <li><button class="row" type="button" data-dest="${p.id}">
    <span class="row__icon">${icon}</span>
    <span class="row__text"><span class="row__main">${esc(label || p.name)}</span><span class="row__sub">${esc(label ? `${p.name}, ${p.street}` : p.street)}</span></span>
  </button></li>`;
const skeleton = (rows, label) => `<div class="skel" aria-busy="true"><span class="visually-hidden">${label}</span>${'<span class="skel__row"></span>'.repeat(rows)}</div>`;
const meter = (level, attr = '', cls = '') => `<div class="meter ${cls}" aria-hidden="true"><span ${attr} style="--level:${level.toFixed(3)}"></span></div>`;
const driverCard = (small = false) => `
  <div class="driver${small ? ' driver--small' : ''}">
    <span class="avatar" aria-hidden="true">${DRIVER.initials}</span>
    <span class="driver__text"><span class="row__main">${DRIVER.name} <span class="rating">${ICON.star}<span class="visually-hidden">rated</span> ${DRIVER.rating}</span></span><span class="row__sub">${DRIVER.car}</span></span>
    <span class="plate num">${DRIVER.plate}</span>
  </div>`;
const tool = (key, icon, label) => `<button class="tool" type="button" data-demo="${key}">${icon}<span>${label}</span></button>`;
const DEMO_MSG = {
  call: 'This is a demo, so no call was made.',
  message: 'This is a demo, so no message was sent.',
  share: 'This is a demo, so the trip was not shared.',
  safety: 'Safety tools open here in the real app.'
};

/* ---------- Screens ---------- */
const SCREENS = {
  ride: [
    {
      id: 'home', name: 'Where to?',
      frame: () => [PICKUP.node, [2.4, 4], [1, 5.6], [0.3, 3]],
      enter() {
        map.pin(PICKUP.node, 'You', 'you');
        map.car([2.4, 4], 180); map.car([1, 5.6], 90); map.car([0.3, 3], 0);
      },
      html: () => `
        <h2 class="sheet__title" tabindex="-1" data-focus>Where to?</h2>
        <button class="search" type="button" data-go="search">${ICON.search}<span>Search a place</span></button>
        <ul class="list">
          ${placeRow(place('work'), ICON.brief, 'Work')}
          ${placeRow(place('station'), ICON.clock)}
        </ul>
        <p class="note">${ICON.bolt}<span>3 electric cars near you</span></p>`
    },
    {
      id: 'search', name: 'Pick a place', mode: 'full', back: 'home', focus: '[data-q]',
      html: () => `
        <h2 class="sheet__title" tabindex="-1" data-focus>Plan your trip</h2>
        <div class="fields">
          <p class="fields__from"><span class="fields__dot" aria-hidden="true"></span><span><span class="row__sub">From</span> ${esc(PICKUP.name)}</span></p>
          <label class="fields__to"><span class="fields__dot fields__dot--to" aria-hidden="true"></span><span class="visually-hidden">Where to?</span><input type="search" placeholder="Where to?" autocomplete="off" data-q></label>
        </div>
        <ul class="list" data-results aria-live="polite"></ul>`,
      wire(root) {
        const q = $('[data-q]', root), out = $('[data-results]', root);
        const draw = () => {
          const v = q.value.trim().toLowerCase();
          const hits = PLACES.filter((p) => `${p.name} ${p.street}`.toLowerCase().includes(v));
          out.innerHTML = hits.length
            ? hits.map((p) => placeRow(p, ICON.pin)).join('')
            : `<li class="state"><p class="row__main">No places match “${esc(q.value.trim())}”</p><p class="row__sub">Try a street or a place name, like Harbour Road.</p></li>`;
          wireDest(out);
        };
        q.addEventListener('input', draw);
        draw();
      }
    },
    {
      id: 'choose', name: 'Choose a car', back: 'search',
      frame: () => trip().nodes,
      enter() {
        const t = trip();
        map.route(t.nodes, { kind: 'plan', draw: true });
        map.pin(PICKUP.node, 'You', 'you');
        map.pin(t.d.node, t.d.name);
        S.sub = 'loading';
        later(0.7, () => { S.sub = null; repaint(); });
      },
      html() {
        const t = trip(), k = klass();
        return `
        <h2 class="sheet__title" tabindex="-1" data-focus>Choose a car</h2>
        <p class="sheet__meta">${km1(t.km)} km to ${esc(t.d.name)}, about ${t.min} min.</p>
        ${S.sub === 'loading' ? skeleton(3, 'Working out prices') : `
        <fieldset class="opts"><legend class="visually-hidden">Car type</legend>
          ${CLASSES.map((c) => `
          <label class="opt">
            <input class="visually-hidden" type="radio" name="klass" value="${c.id}" ${c.id === S.klass ? 'checked' : ''}>
            ${CAR}
            <span class="opt__text"><span class="row__main">${c.name}</span><span class="row__sub">${c.seats} seats, ${c.away} min away</span></span>
            <span class="opt__price num">${naira(fare(t.km, c.factor))}</span>
          </label>`).join('')}
        </fieldset>`}
        <div class="pay">${ICON.card}<span>Paying with <b data-pay-label>${PAYMENT[S.pay]}</b></span><button class="link" type="button" data-pay>Change</button></div>
        <button class="btn btn--block" type="button" data-book ${S.sub === 'loading' ? 'disabled' : ''}>Book ${k.name}</button>`;
      },
      wire(root) {
        $$('input[name="klass"]', root).forEach((i) => i.addEventListener('change', () => { S.klass = i.value; setText('[data-book]', `Book ${klass().name}`); }));
        $('[data-pay]', root).addEventListener('click', () => { S.pay = S.pay === 'card' ? 'cash' : 'card'; setText('[data-pay-label]', PAYMENT[S.pay]); });
        $('[data-book]', root).addEventListener('click', () => show('ride', 'finding'));
      }
    },
    {
      id: 'finding', name: 'Finding a car',
      frame: () => [PICKUP.node, [0, 3], [2.5, 5], trip().d.node],
      enter() {
        const t = trip();
        map.route(t.nodes, { kind: 'plan' });
        map.pin(t.d.node, t.d.name);
        map.pulse(PICKUP.node);
        map.pin(PICKUP.node, 'You', 'you');
        later(2.6, () => {
          if (S.noCars) { S.sub = 'none'; repaint(); say('No cars are free near you right now.'); }
          else show('ride', 'matched', { auto: true });
        });
      },
      html() {
        const t = trip(), k = klass();
        if (S.sub === 'none') return `
          <h2 class="sheet__title" tabindex="-1" data-focus>No cars are free near you right now</h2>
          <p class="sheet__meta">It happens at busy times. Try again in a minute, or pick a different car.</p>
          <div class="actions"><button class="btn btn--quiet" type="button" data-go="choose">Change car</button><button class="btn" type="button" data-retry>Try again</button></div>`;
        return `
          <h2 class="sheet__title" tabindex="-1" data-focus>Finding an electric car near you</h2>
          <div class="seek" aria-hidden="true"><span></span></div>
          <p class="sheet__meta">${k.name} to ${esc(t.d.name)}, ${naira(fare(t.km, k.factor))}.</p>
          <button class="btn btn--quiet btn--block" type="button" data-go="choose">Cancel</button>`;
      },
      wire(root) { $('[data-retry]', root)?.addEventListener('click', () => show('ride', 'finding')); }
    },
    {
      id: 'matched', name: 'Car on the way',
      frame: () => [PICKUP.node, [4, 5], trip().d.node],
      enter() {
        const t = trip(), k = klass();
        const approach = routeL([4, 5], [4, 4]).concat([PICKUP.node]);
        map.route(t.nodes, { kind: 'plan' });
        map.pin(t.d.node, t.d.name);
        const trail = ahead(map.route(approach, { kind: 'go' }));
        map.pin(PICKUP.node, 'You', 'you');
        const car = map.car(approach[0], -90);
        S.eta = k.away;
        map.drive(car, approach, 7, (p) => {
          trail(p);
          const m = Math.max(1, Math.ceil(k.away * (1 - p)));
          if (m !== S.eta) { S.eta = m; setText('[data-eta]', `${m} min`); }
        }).eventCallback('onComplete', () => { S.sub = 'here'; repaint(); say(`${DRIVER.name} is here.`); });
      },
      html() {
        const here = S.sub === 'here';
        return `
          <p class="status">${here ? `${ICON.check} Your car is here` : 'Your car is on the way'}</p>
          <h2 class="sheet__title" tabindex="-1" data-focus>${here ? 'Meet Tunde at the pin' : `Tunde is <span class="num" data-eta>${S.eta} min</span> away`}</h2>
          ${driverCard()}
          <div class="battery"><span class="row__sub">Car battery</span><span class="num battery__pct">${DRIVER.battery}%</span>${meter(DRIVER.battery / 100)}</div>
          <div class="tools">${tool('call', ICON.phone, 'Call')}${tool('message', ICON.chat, 'Message')}${tool('share', ICON.share, 'Share trip')}</div>
          ${here ? `<button class="btn btn--block" type="button" data-go="ontrip">I’m in the car</button>` : ''}
          <button class="link link--center" type="button" data-go="choose">Cancel ride</button>`;
      }
    },
    {
      id: 'ontrip', name: 'On the trip',
      frame: () => trip().nodes,
      enter() {
        const t = trip();
        map.route(t.nodes, { kind: 'plan' });
        const trail = ahead(map.route(t.nodes, { kind: 'go' }));
        map.pin(t.d.node, t.d.name);
        const car = map.car(PICKUP.node, 0);
        S.left = t.min;
        map.drive(car, t.nodes, 10, (p) => {
          trail(p);
          setLevel('[data-progress]', p);
          const m = Math.max(1, Math.ceil(t.min * (1 - p)));
          if (m !== S.left) { S.left = m; setText('[data-left]', `${m} min`); }
        }).eventCallback('onComplete', () => later(0.5, () => show('ride', 'done', { auto: true })));
      },
      html() {
        const t = trip();
        return `
          <p class="status">On the trip</p>
          <h2 class="sheet__title" tabindex="-1" data-focus>Arriving in <span class="num" data-left>${S.left} min</span></h2>
          <p class="sheet__meta">${esc(t.d.name)}, ${esc(t.d.street)}</p>
          ${meter(0, 'data-progress', 'meter--trip')}
          ${driverCard(true)}
          <div class="tools tools--2">${tool('share', ICON.share, 'Share trip')}${tool('safety', ICON.shield, 'Safety')}</div>`;
      }
    },
    {
      id: 'done', name: 'Arrived',
      frame: () => trip().nodes,
      enter() {
        const t = trip();
        map.route(t.nodes, { kind: 'plan' });
        map.pin(t.d.node, t.d.name);
        map.car(t.d.node, -90);
      },
      html() {
        const t = trip(), k = klass();
        return `
          <p class="status">${ICON.check} You’ve arrived</p>
          <h2 class="sheet__title sheet__title--big num" tabindex="-1" data-focus>${naira(fare(t.km, k.factor))}</h2>
          <p class="sheet__meta">${S.pay === 'card' ? `Paid with ${PAYMENT.card.toLowerCase()}` : 'Pay Tunde in cash'}</p>
          <dl class="facts facts--3">
            <div><dt>Distance</dt><dd class="num">${km1(t.km)} km</dd></div>
            <div><dt>Energy used</dt><dd class="num">${(t.km * KWH_PER_KM).toFixed(1)} kWh</dd></div>
            <div><dt>Petrol not burned</dt><dd class="num">${(t.km * LITRES_PER_KM).toFixed(1)} L</dd></div>
          </dl>
          <fieldset class="stars"><legend class="row__main">Rate Tunde</legend>
            <div class="stars__row">${[1, 2, 3, 4, 5].map((n) => `<label ${n <= S.rating ? 'data-on' : ''}><input class="visually-hidden" type="radio" name="rate" value="${n}" ${n === S.rating ? 'checked' : ''}>${ICON.star}<span class="visually-hidden">${n} star${n > 1 ? 's' : ''}</span></label>`).join('')}</div>
          </fieldset>
          <button class="btn btn--block" type="button" data-finish>Done</button>`;
      },
      wire(root) {
        $$('input[name="rate"]', root).forEach((i) => i.addEventListener('change', () => {
          S.rating = Number(i.value);
          $$('.stars label', root).forEach((l, n) => l.toggleAttribute('data-on', n < S.rating));
        }));
        $('[data-finish]', root).addEventListener('click', () => {
          if (S.rating) toast(`Thanks. You gave Tunde ${S.rating} star${S.rating > 1 ? 's' : ''}.`);
          S.rating = 0;
          show('ride', 'home');
        });
      }
    }
  ],

  drive: [
    {
      id: 'offline', name: 'Before going online',
      frame: () => (S.lowBattery || battery() < 25 ? [SHIFT.start, SHIFT.charger.node, [5, 3]] : [SHIFT.start, [3, 3], [5, 5]]),
      enter() {
        map.car(SHIFT.start, 0);
        map.pin(SHIFT.start, 'You', 'tag');
        if (battery() < 25) map.pin(SHIFT.charger.node, 'Charger', 'charger');
      },
      html() {
        const b = battery(), low = b < 25;
        return `
          <p class="status status--off">You’re offline</p>
          <h2 class="sheet__title" tabindex="-1" data-focus>Ready to drive?</h2>
          <div class="battery"><span class="row__sub">Battery</span><span class="num battery__pct">${b}%</span>${meter(b / 100, '', low ? 'meter--low' : '')}<span class="row__sub battery__range">About ${rangeKm(b)} km left</span></div>
          ${low ? chargerCard() : ''}
          <dl class="facts facts--2">
            <div><dt>Trips today</dt><dd class="num">${S.today.trips}</dd></div>
            <div><dt>Earned today</dt><dd class="num">${naira(S.today.earned)}</dd></div>
          </dl>
          <button class="btn btn--block" type="button" data-go="online">Go online</button>`;
      },
    },
    {
      id: 'online', name: 'Waiting for a trip',
      frame: () => [SHIFT.start, [3, 3], [5, 5]],
      enter() {
        map.pulse(SHIFT.start);
        map.car(SHIFT.start, 0);
        later(2.8, () => show('drive', 'request', { auto: true }));
      },
      html: () => `
        <p class="status status--on">You’re online</p>
        <h2 class="sheet__title" tabindex="-1" data-focus>Looking for trips near you</h2>
        <div class="seek" aria-hidden="true"><span></span></div>
        <p class="sheet__meta">Requests show up here. You have 15 seconds to take each one.</p>
        <button class="btn btn--quiet btn--block" type="button" data-go="offline">Go offline</button>`
    },
    {
      id: 'request', name: 'A trip request',
      frame: () => [SHIFT.start, SHIFT.pickup.node, SHIFT.dropoff.node],
      enter() {
        const s = shift();
        map.route(s.tripN, { kind: 'plan' });
        map.route(s.toP, { kind: 'go', draw: true });
        map.car(SHIFT.start, 180);
        map.pin(SHIFT.pickup.node, SHIFT.rider.name, 'you');
        map.pin(SHIFT.dropoff.node, SHIFT.dropoff.name);
        const o = { t: 15 };
        const ring = () => {
          const r = $('[data-ring]', sheet); if (r) r.style.strokeDashoffset = String(119.4 * (1 - o.t / 15));
          setText('[data-secs]', String(Math.ceil(o.t)));
        };
        timers.push(gsap.to(o, { t: 0, duration: 15, ease: still() ? 'steps(15)' : 'none', onUpdate: ring }));
        later(15, () => { toast('You missed that request, so it went to another driver.'); show('drive', 'online', { auto: true }); });
        say(`New trip request. You earn ${naira(s.earn)}. 15 seconds to accept.`);
      },
      html() {
        const s = shift();
        return `
          <div class="req__head">
            <h2 class="sheet__title" tabindex="-1" data-focus>New trip request</h2>
            <div class="timer" aria-hidden="true"><svg viewBox="0 0 44 44"><circle class="timer__track" r="19" cx="22" cy="22"/><circle class="timer__run" r="19" cx="22" cy="22" data-ring/></svg><span class="num" data-secs>15</span></div>
          </div>
          <p class="earn"><span class="row__sub">You earn</span><span class="earn__num num">${naira(s.earn)}</span></p>
          <ol class="legs">
            <li><span class="legs__mark" aria-hidden="true"></span><span><span class="row__main">Pick up ${SHIFT.rider.name}</span><span class="row__sub">${SHIFT.pickup.street}, ${km1(s.pKm)} km away, about ${s.pMin} min</span></span></li>
            <li><span class="legs__mark legs__mark--end" aria-hidden="true"></span><span><span class="row__main">Drop off at ${SHIFT.dropoff.name}</span><span class="row__sub">${SHIFT.dropoff.street}, a ${km1(s.tKm)} km trip</span></span></li>
          </ol>
          <dl class="facts facts--2">
            <div><dt>Rider rating</dt><dd class="num">${SHIFT.rider.rating}</dd></div>
            <div><dt>Battery after</dt><dd class="num">about ${s.after}%</dd></div>
          </dl>
          <div class="actions"><button class="btn btn--quiet" type="button" data-decline>Decline</button><button class="btn" type="button" data-go="pickup">Accept</button></div>`;
      },
      wire(root) { $('[data-decline]', root).addEventListener('click', () => { toast('Declined. Declining does not lower your rating in this demo.'); show('drive', 'online'); }); }
    },
    {
      id: 'pickup', name: 'Drive to pickup',
      frame: () => [SHIFT.start, SHIFT.pickup.node, SHIFT.dropoff.node],
      enter() {
        const s = shift();
        map.route(s.tripN, { kind: 'plan' });
        const trail = ahead(map.route(s.toP, { kind: 'go' }));
        map.pin(SHIFT.pickup.node, SHIFT.rider.name, 'you');
        map.pin(SHIFT.dropoff.node, SHIFT.dropoff.name);
        const car = map.car(SHIFT.start, 180);
        S.left = s.pMin;
        map.drive(car, s.toP, 7, (p) => {
          trail(p);
          const m = Math.max(1, Math.ceil(s.pMin * (1 - p)));
          if (m !== S.left) { S.left = m; setText('[data-left]', `${m} min`); }
        }).eventCallback('onComplete', () => { S.sub = 'here'; repaint(); say(`You are at the pickup. ${SHIFT.rider.name} knows you are here.`); });
      },
      html() {
        const here = S.sub === 'here';
        return `
          <p class="status">${here ? `${ICON.check} At the pickup` : 'Driving to the pickup'}</p>
          <h2 class="sheet__title" tabindex="-1" data-focus>Pick up ${SHIFT.rider.name}</h2>
          <p class="sheet__meta">${SHIFT.pickup.street}, by ${SHIFT.pickup.name}. ${here ? `${SHIFT.rider.name.split(' ')[0]} knows you’re here.` : `<span class="num" data-left>${S.left} min</span> away.`}</p>
          <div class="tools tools--2">${tool('call', ICON.phone, 'Call rider')}${tool('message', ICON.chat, 'Message')}</div>
          ${here ? '<button class="btn btn--block" type="button" data-go="trip">Start trip</button>' : ''}`;
      }
    },
    {
      id: 'trip', name: 'On the trip',
      frame: () => shift().tripN,
      enter() {
        const s = shift();
        map.route(s.tripN, { kind: 'plan' });
        const trail = ahead(map.route(s.tripN, { kind: 'go' }));
        map.pin(SHIFT.dropoff.node, SHIFT.dropoff.name);
        const car = map.car(SHIFT.pickup.node, 0);
        S.left = s.tMin;
        map.drive(car, s.tripN, 10, (p) => {
          trail(p);
          setLevel('[data-progress]', p);
          const m = Math.max(1, Math.ceil(s.tMin * (1 - p)));
          if (m !== S.left) { S.left = m; setText('[data-left]', `${m} min`); }
        }).eventCallback('onComplete', () => { S.sub = 'here'; repaint(); say('You have arrived. End the trip when the rider is out.'); });
      },
      html() {
        const here = S.sub === 'here';
        return `
          <p class="status">${here ? `${ICON.check} You’ve arrived` : 'On the trip'}</p>
          <h2 class="sheet__title" tabindex="-1" data-focus>Drop off ${SHIFT.rider.name}</h2>
          <p class="sheet__meta">${SHIFT.dropoff.name}, ${SHIFT.dropoff.street}. ${here ? '' : `<span class="num" data-left>${S.left} min</span> left.`}</p>
          ${meter(here ? 1 : 0, 'data-progress', 'meter--trip')}
          ${here ? '<button class="btn btn--block" type="button" data-end>End trip</button>' : ''}`;
      },
      wire(root) {
        $('[data-end]', root)?.addEventListener('click', () => {
          const s = shift();
          S.today = { trips: S.today.trips + 1, earned: S.today.earned + s.earn };
          S.batteryNow = s.after;
          show('drive', 'earned');
        });
      }
    },
    {
      id: 'earned', name: 'Trip done',
      frame: () => (battery() < 25 ? [SHIFT.dropoff.node, SHIFT.charger.node] : [SHIFT.dropoff.node, [3, 2], [5, 3]]),
      enter() {
        map.pin(SHIFT.dropoff.node, SHIFT.dropoff.name);
        map.car(SHIFT.dropoff.node, -90);
        if (battery() < 25) map.pin(SHIFT.charger.node, 'Charger', 'charger');
      },
      html() {
        const s = shift(), b = battery();
        return `
          <p class="status">${ICON.check} Trip done</p>
          <p class="earn"><span class="row__sub">You earned</span><span class="earn__num num" tabindex="-1" data-focus>${naira(s.earn)}</span></p>
          <dl class="facts facts--3">
            <div><dt>Distance</dt><dd class="num">${km1(s.tKm)} km</dd></div>
            <div><dt>Energy used</dt><dd class="num">${(s.tKm * KWH_PER_KM).toFixed(1)} kWh</dd></div>
            <div><dt>Battery now</dt><dd class="num">${b}%</dd></div>
          </dl>
          <p class="sheet__meta">Today: ${S.today.trips} trips, ${naira(S.today.earned)}.</p>
          ${b < 25 ? chargerCard() : ''}
          <div class="actions"><button class="btn btn--quiet" type="button" data-go="offline">Go offline</button><button class="btn" type="button" data-go="online">Keep driving</button></div>`;
      }
    },
    {
      id: 'charge', name: 'Charging',
      frame: () => [chargeFrom(), SHIFT.charger.node, [2, 6]],
      enter() {
        const from = chargeFrom(), nodes = toCharger().nodes;
        const start = battery(), target = start < 80 ? 80 : 100;
        S.charge = { start, now: start, target };
        map.pin(SHIFT.charger.node, 'Charger', 'charger');
        const trail = ahead(map.route(nodes, { kind: 'go' }));
        const car = map.car(from, 0);
        map.drive(car, nodes, 4, trail).eventCallback('onComplete', () => {
          S.sub = 'charging'; repaint();
          map.pulse(SHIFT.charger.node);
          say(`Charging from ${start}%.`);
          const o = { v: start };
          timers.push(gsap.to(o, {
            v: target, duration: 9, ease: still() ? 'steps(9)' : 'sine.out',
            onUpdate: () => { S.charge.now = o.v; paintCharge(); },
            onComplete: () => { S.batteryNow = target; S.sub = 'full'; repaint(); say(`Charged to ${target}%.`); }
          }));
        });
      },
      html() {
        const c = S.charge || { start: battery(), now: battery(), target: 80 }, sub = S.sub;
        const head = sub === 'full' ? `<p class="status">${ICON.check} Charged to ${c.target}%</p>`
          : sub === 'charging' ? '<p class="status status--on">Charging</p>'
          : '<p class="status">Driving to the charger</p>';
        return `
          ${head}
          <h2 class="sheet__title" tabindex="-1" data-focus>${SHIFT.charger.name}, ${SHIFT.charger.street}</h2>
          <div class="charge">
            <p class="charge__top"><span class="charge__pct" data-c-pct>${Math.round(c.now)}%</span><span class="row__sub">about <span data-c-range>${rangeKm(c.now)}</span> km of range</span></p>
            ${meter(c.now / 100, 'data-c-meter', 'meter--charge')}
          </div>
          <dl class="facts facts--3">
            <div><dt>Energy added</dt><dd data-c-kwh>${chargeAdded(c).toFixed(1)} kWh</dd></div>
            <div><dt>Cost so far</dt><dd data-c-cost>${naira(Math.round(chargeAdded(c) * CHARGE_RATE / 10) * 10)}</dd></div>
            <div><dt>Time left</dt><dd data-c-left>${chargeLeft(c)} min</dd></div>
          </dl>
          <p class="sheet__meta">${sub === 'full' ? 'Fast charging slows down past 80%, so most drivers stop here and get back on the road.' : `A ${SHIFT.charger.kw} kW charger, ${SHIFT.charger.free} of ${SHIFT.charger.total} free. Example price: ${naira(CHARGE_RATE)} a kWh.`}</p>
          ${sub === 'full' ? '<div class="actions"><button class="btn btn--quiet" type="button" data-go="offline">Done</button><button class="btn" type="button" data-go="online">Go online</button></div>'
            : sub === 'charging' ? '<button class="btn btn--quiet btn--block" type="button" data-stop>Stop charging</button>' : ''}`;
      },
      wire(root) {
        $('[data-stop]', root)?.addEventListener('click', () => {
          const n = Math.round(S.charge.now);
          S.batteryNow = n;
          toast(`Stopped at ${n}%.`);
          show('drive', 'offline');
        });
      }
    }
  ],

  teams: [
    {
      id: 'overview', name: 'Team overview', mode: 'full',
      enter() {
        if (!S.team.loaded) { S.sub = 'loading'; loadTeam(); }
      },
      html() {
        const month = new Date().toLocaleString('en-GB', { month: 'long' });
        const head = `<div class="team__head"><h2 class="sheet__title" tabindex="-1" data-focus>${TEAM.company}</h2><p class="row__sub">Team account, ${month}</p></div>`;
        if (S.sub === 'loading') return head + `<div class="skel skel--team" aria-busy="true"><span class="visually-hidden">Loading your team</span><span class="skel__row skel__row--tall"></span><span class="skel__row"></span><span class="skel__row"></span><span class="skel__row"></span></div>`;
        if (S.sub === 'error') return head + `
          <div class="state state--error" role="alert">
            <p class="row__main">We couldn’t load your team</p>
            <p class="row__sub">Check your connection, then try again.</p>
            <button class="btn" type="button" data-retry>Try again</button>
          </div>`;
        const T = S.team;
        return head + `
          <section class="budget" aria-label="Spending this month">
            <p class="budget__top"><span class="row__sub">Spent this month</span><span class="budget__num num">${naira(T.spent)}</span></p>
            ${meter(Math.min(1, T.spent / TEAM.budget))}
            <p class="row__sub">of a ${naira(TEAM.budget)} monthly budget</p>
          </section>
          <dl class="facts facts--3">
            <div><dt>Rides</dt><dd class="num">${T.rides}</dd></div>
            <div><dt>Distance</dt><dd class="num">${TEAM.km} km</dd></div>
            <div><dt>Petrol not burned</dt><dd class="num">${Math.round(TEAM.km * LITRES_PER_KM)} L</dd></div>
          </dl>
          <h3 class="sub-h">Booked today</h3>
          ${T.booked.length ? `<ul class="list">${T.booked.map((b) => { const p = person(b.person), tt = teamTrip(b); return `
            <li class="row row--static"><span class="avatar avatar--sm" aria-hidden="true">${initials(p.name)}</span>
              <span class="row__text"><span class="row__main">${p.name} to ${tt.d.name}</span><span class="row__sub">${b.when === 'now' ? 'EV Go, on the way' : `EV Go at ${b.time}`}, billed to ${b.bill}</span></span>
              <span class="num row__end">${naira(tt.price)}</span></li>`; }).join('')}</ul>`
            : `<div class="state"><p class="row__main">No rides booked today</p><p class="row__sub">Book one for a colleague or a guest and it shows up here.</p></div>`}
          <h3 class="sub-h">People</h3>
          <table class="people">
            <thead><tr><th scope="col">Name</th><th scope="col" class="num">Rides</th><th scope="col" class="num">Spent</th></tr></thead>
            <tbody>${T.people.map((p) => `<tr><td><span class="row__main">${p.name}</span><span class="row__sub">${p.team}</span></td><td class="num">${p.rides}</td><td class="num">${naira(p.spent)}</td></tr>`).join('')}</tbody>
          </table>
          <div class="sheet__foot"><button class="btn btn--block" type="button" data-go="book">Book a ride for someone</button></div>`;
      },
      wire(root) { $('[data-retry]', root)?.addEventListener('click', () => { S.sub = 'loading'; repaint(); loadTeam(); }); }
    },
    {
      id: 'book', name: 'Book for someone', mode: 'full', back: 'overview',
      html: () => `
        <h2 class="sheet__title" tabindex="-1" data-focus>Book a ride for someone</h2>
        <form class="form" data-form novalidate>
          <fieldset class="f" aria-describedby="err-person">
            <legend class="f__label">Who is riding?</legend>
            <div class="chips">${S.team.people.map((p) => `<label class="chip"><input class="visually-hidden" type="radio" name="person" value="${p.id}"><span>${p.name}</span></label>`).join('')}</div>
            <p class="f__err" id="err-person" hidden>Choose who is riding.</p>
          </fieldset>
          <div class="f"><span class="f__label">Pick up</span><p class="f__static">${TEAM.office.name}, ${TEAM.office.street}</p></div>
          <div class="f">
            <label class="f__label" for="t-dest">Drop off</label>
            <select id="t-dest" name="dest" aria-describedby="err-dest"><option value="">Choose a place</option>${PLACES.map((p) => `<option value="${p.id}">${p.name}, ${p.street}</option>`).join('')}</select>
            <p class="f__err" id="err-dest" hidden>Choose where they are going.</p>
          </div>
          <fieldset class="f">
            <legend class="f__label">When</legend>
            <div class="chips chips--seg"><label class="chip"><input class="visually-hidden" type="radio" name="when" value="now" checked><span>Now</span></label><label class="chip"><input class="visually-hidden" type="radio" name="when" value="later"><span>Later today</span></label></div>
            <div class="f" data-later hidden><label class="f__label" for="t-time">Time</label><select id="t-time" name="time">${TEAM.times.map((t) => `<option>${t}</option>`).join('')}</select></div>
          </fieldset>
          <div class="f"><label class="f__label" for="t-bill">Bill to</label><select id="t-bill" name="bill">${TEAM.billTo.map((b) => `<option>${b}</option>`).join('')}</select></div>
          <p class="sheet__meta" data-est>Choose a drop-off to see the price.</p>
          <div class="sheet__foot"><button class="btn btn--block" type="submit">Book the ride</button></div>
        </form>`,
      wire(root) {
        const form = $('[data-form]', root);
        const est = () => {
          const d = form.dest.value;
          $('[data-est]', root).innerHTML = d ? `About <b>${naira(teamTrip({ dest: d }).price)}</b> in an EV Go, billed to ${esc(form.bill.value)}.` : 'Choose a drop-off to see the price.';
        };
        form.addEventListener('change', (e) => {
          if (e.target.name === 'when') $('[data-later]', root).hidden = form.when.value !== 'later';
          if (e.target.name === 'person') { $('#err-person', root).hidden = true; }
          if (e.target.name === 'dest') { $('#err-dest', root).hidden = true; form.dest.removeAttribute('aria-invalid'); }
          est();
        });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const who = form.person.value, dest = form.dest.value;
          $('#err-person', root).hidden = !!who;
          $('#err-dest', root).hidden = !!dest;
          form.dest.toggleAttribute('aria-invalid', !dest);
          if (!who || !dest) {
            (who ? form.dest : $('input[name="person"]', root)).focus();
            say(!who ? 'Choose who is riding.' : 'Choose where they are going.');
            return;
          }
          book({ person: who, dest, when: form.when.value, time: form.time.value, bill: form.bill.value });
          show('teams', 'booked');
        });
      }
    },
    {
      id: 'booked', name: 'Booked',
      frame: () => { const b = S.booking || defaultBooking(); return [TEAM.office.node, place(b.dest).node, [1, 4]]; },
      enter() {
        if (!S.booking) book(defaultBooking());
        const b = S.booking, tt = teamTrip(b);
        map.route(tt.nodes, { kind: 'plan', draw: true });
        map.pin(TEAM.office.node, 'Office', 'office');
        map.pin(tt.d.node, tt.d.name);
        if (b.when !== 'now') return;
        const approach = routeL([1, 4], TEAM.office.node);
        const trail = ahead(map.route(approach, { kind: 'go' }));
        const car = map.car(approach[0], 0);
        S.left = 4;
        map.drive(car, approach, 7, (p) => {
          trail(p);
          const m = Math.max(1, Math.ceil(4 * (1 - p)));
          if (m !== S.left) { S.left = m; setText('[data-left]', `${m} min`); }
        }).eventCallback('onComplete', () => { S.sub = 'here'; repaint(); say('The car is at the office.'); });
      },
      html() {
        const b = S.booking || defaultBooking(), p = person(b.person), tt = teamTrip(b), first = p.name.split(' ')[0];
        const when = b.when !== 'now' ? `An EV Go will be at the office at ${b.time}.`
          : S.sub === 'here' ? 'The car is at the office now.'
          : `An EV Go is <span class="num" data-left>${S.left} min</span> from the office.`;
        return `
          <p class="status">${ICON.check} Booked</p>
          <h2 class="sheet__title" tabindex="-1" data-focus>Booked for ${p.name}</h2>
          <p class="sheet__meta">${when} ${first} gets a text with the car and its plate number.</p>
          <dl class="facts facts--2">
            <div><dt>Drop off</dt><dd>${tt.d.name}</dd></div>
            <div><dt>Billed to ${b.bill}</dt><dd class="num">about ${naira(tt.price)}</dd></div>
          </dl>
          <button class="btn btn--block" type="button" data-go="overview">Back to the team</button>`;
      }
    }
  ]
};

/* ---------- Pieces shared by screens ---------- */
function chargerCard() {
  const c = toCharger();
  return `
    <div class="warn">
      <p><b>Charge soon.</b> About ${rangeKm(battery())} km left, enough for a few short trips.</p>
      <button class="row" type="button" data-charger data-go="charge">
        <span class="row__icon row__icon--charge">${ICON.bolt}</span>
        <span class="row__text"><span class="row__main">${SHIFT.charger.name}, ${SHIFT.charger.street}</span><span class="row__sub">${km1(c.km)} km away, ${SHIFT.charger.free} of ${SHIFT.charger.total} free</span></span>
        <span class="row__end link-ish">Charge</span>
      </button>
    </div>`;
}
const chargeAdded = (c) => Math.max(0, (c.now - c.start) / 100 * PACK_KWH);
const chargeLeft = (c) => Math.max(0, Math.round((c.target - c.now) / 100 * PACK_KWH / SHIFT.charger.kw * 60));
function paintCharge() {
  const c = S.charge;
  setText('[data-c-pct]', `${Math.round(c.now)}%`);
  setText('[data-c-range]', String(rangeKm(c.now)));
  setLevel('[data-c-meter]', c.now / 100);
  setText('[data-c-kwh]', `${chargeAdded(c).toFixed(1)} kWh`);
  setText('[data-c-cost]', naira(Math.round(chargeAdded(c) * CHARGE_RATE / 10) * 10));
  setText('[data-c-left]', `${chargeLeft(c)} min`);
}
function loadTeam() {
  later(0.9, () => {
    if (S.teamError) { S.sub = 'error'; say('We couldn’t load your team.'); }
    else { S.team.loaded = true; S.sub = null; }
    repaint();
  });
}
function defaultBooking() { return { person: 'chidi', dest: 'station', when: 'now', time: TEAM.times[0], bill: 'Design' }; }
function book(b) {
  const tt = teamTrip(b), p = person(b.person);
  S.booking = b;
  S.team.booked.unshift(b);
  S.team.spent += tt.price;
  S.team.rides += 1;
  p.rides += 1; p.spent += tt.price;
}
function wireDest(root) {
  $$('[data-dest]', root).forEach((b) => b.addEventListener('click', () => { S.dest = b.dataset.dest; show('ride', 'choose'); }));
}

/* ---------- Rendering ---------- */
let current = null;

function show(seat, id, { auto = false } = {}) {
  const list = SCREENS[seat] || SCREENS.ride;
  const sc = list.find((s) => s.id === id) || list[0];
  timers.forEach((t) => t.kill()); timers = [];
  map.clear();
  if (current && SCREENS[seat] !== SCREENS[S.seat]) { toastT?.kill(); toastEl.classList.remove('is-on'); }
  current = sc;
  S.prev = S.screen;
  S.seat = list === SCREENS[seat] ? seat : 'ride';
  S.screen = sc.id;
  S.sub = null;
  const hash = `#${S.seat}/${sc.id}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
  document.body.dataset.seat = S.seat;
  phone.dataset.mode = sc.mode || 'peek';
  phone.toggleAttribute('data-bare', !sc.back);
  topBar.innerHTML = sc.back ? `<button class="icon-btn" type="button" data-back aria-label="Back">${ICON.back}</button>` : '';
  $('[data-back]', topBar)?.addEventListener('click', () => show(S.seat, sc.back));
  sc.enter?.();
  paint({ focus: !auto, enter: true });
  panel();
  if (auto) say(`${sc.name}.`);
}

function paint({ focus = false, enter = false } = {}) {
  const sc = current;
  const hadFocus = phone.contains(document.activeElement);
  sheet.innerHTML = `<div class="sheet__in">${sc.html()}</div>`;
  $$('[data-go]', sheet).forEach((b) => b.addEventListener('click', () => show(S.seat, b.dataset.go)));
  $$('[data-demo]', sheet).forEach((b) => b.addEventListener('click', () => toast(DEMO_MSG[b.dataset.demo])));
  wireDest(sheet);
  sc.wire?.(sheet);
  if (focus || hadFocus) ($(sc.focus || '[data-focus]', sheet) || sheet).focus({ preventScroll: true });
  if (!still()) gsap.fromTo(sheet.firstElementChild, { y: enter ? 18 : 6, opacity: 0 }, { y: 0, opacity: 1, duration: enter ? 0.28 : 0.2, ease: 'power2.out' });
  requestAnimationFrame(frameMap);
}
const repaint = () => paint();

function frameMap() {
  if (!current || phone.dataset.mode === 'full' || !current.frame) return;
  const pr = phone.getBoundingClientRect();
  map.frame(current.frame(), { top: topBar.getBoundingClientRect().bottom - pr.top, bottom: sheet.getBoundingClientRect().top - pr.top });
}
new ResizeObserver(() => frameMap()).observe(phone);
new ResizeObserver(() => frameMap()).observe(sheet);

/* ---------- The panel beside the phone ---------- */
const HEADS = { ride: 'Ride: book a car', drive: 'Drive: one trip on a shift', teams: 'Teams: rides for your people' };
const steps = $('[data-steps]');
function panel() {
  $$('[data-seat-link]').forEach((a) => (a.dataset.seatLink === S.seat ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('[data-panel-head]').textContent = HEADS[S.seat];
  steps.innerHTML = SCREENS[S.seat].map((s) => `<li><button type="button" data-jump="${s.id}" ${s.id === S.screen ? 'aria-current="step"' : ''}>${s.name}</button></li>`).join('');
  $$('[data-jump]', steps).forEach((b) => b.addEventListener('click', () => show(S.seat, b.dataset.jump)));
  $$('[data-case]').forEach((l) => { l.hidden = l.dataset.case !== S.seat; });
}

$$('[data-toggle]').forEach((box) => box.addEventListener('change', () => {
  const key = box.dataset.toggle;
  S[key] = box.checked;
  if (key === 'lowBattery') { S.batteryNow = null; show('drive', S.seat === 'drive' ? S.screen : 'offline'); }
  if (key === 'teamError') { S.team.loaded = false; show('teams', 'overview'); }
  if (key === 'noCars') toast(box.checked ? 'Book a car and the search will come back empty.' : 'Cars are back on the road.');
}));

$('[data-restart]').addEventListener('click', () => {
  const seat = S.seat;
  S = fresh();
  $$('[data-toggle]').forEach((b) => { b.checked = false; });
  show(seat, SCREENS[seat][0].id);
});

/* ---------- The URL holds the screen ---------- */
const fromHash = () => {
  const [seat, id] = location.hash.slice(1).split('/');
  return [SCREENS[seat] ? seat : 'ride', id];
};
addEventListener('hashchange', () => { const [seat, id] = fromHash(); show(seat, id, { auto: EMBED }); });
reduce.addEventListener('change', () => show(S.seat, S.screen));
const [seat0, id0] = fromHash();
show(seat0, id0, { auto: true });
