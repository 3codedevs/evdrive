# EVDrive landing page

All-electric ride-hailing. One page that rewrites itself for three readers: riders, drivers and businesses ("Teams"), plus a clickable demo of the app.

> **Heads-up for EVDrive (checked 2026-12-09):** `evdriveng.com` shows a Namecheap page saying *"Domain registration has expired"*. Their current site is offline. Whoever holds the Namecheap account can still renew it (sign in, Domain List, evdriveng.com, Renew), but expired domains go to a costlier redemption period and then to auction, so it is worth telling them today. There is no archived copy of the old site, and nothing about EVDrive NG turns up in web searches, so none of their own facts are on this page yet.

## Run it
```
npm install
npm run dev        # http://127.0.0.1:5190
npm run build      # production files in dist/
```
Open `#ride`, `#drive` or `#teams` to land on a seat directly. These are the links to share with each audience.

## What is in this folder
| Folder | What |
|---|---|
| `research/` | The 10 reference sites (`shots/`), side-by-side sheets (`contact-1.jpg`, `contact-2.jpg`), what was taken from each (`notes.md`), the capture scripts (`site.cjs` captures any site: `node research/site.cjs <url> <folder>`), `shedrivesng/` (a design review of SheDrives, `review.md`) and `evdriveng/` (the expired-domain page) |
| `src/` | `content.js` (all the copy that changes per seat, the meter's views and prices, the demo jumps), `main.js` (GSAP seat switch, the meter, the demo phone, forms), `styles.css`, `tokens.css` (colours, fonts, sizes), `demo/` (the app demo) |
| `screenshots/` | Each seat on desktop and phone, the form check, full pages |
| `tests/` | `seats.cjs`, `v3.cjs`, `v4.cjs` and `mobile.cjs` drive the landing page in a real browser (seats, map, ride, pause button, the meter, the demo phone, the FAQ, phone width); `demo.cjs` walks the app demo and also refreshes the phone posters in `public/img/demo-*.webp` |
| `.hallmark/` | Design-check screenshots and the build log |

## Colour
Bottle green (recycled glass) for the hero, the sideways trip and the footer. Sea-glass green for the page. Charge lime only for what is live: the main button on green, the battery bars, the highlighted cars on the map.

## Type and motion
Learned from Mustakheem Amoo's projects (Noir, ami, Shanghai, Asake, Cravvingss; captures and frames in `research/mustakheem/` and `research/projects/`, made with `research/film.cjs`): big, light display type against small text, smooth scrolling, and calm motion.
- **Albert Sans** for everything: weight 200 to 300 for headlines and big numbers, 400 to read, 600 for labels and buttons.
- **Fragment Mono** only for readouts: the chapter counter, the app card's status, the numbered callouts.
- **Doto**, a dot-matrix face like a charger's screen, for the scrolling word band, the step numbers and the giant footer word. The wordmark is Albert Sans heavy with a small bolt.
- **Lenis** smooth scrolling on the landing page, tied into GSAP ScrollTrigger. Off for anyone who asks for reduced motion.
- **A chapter counter** bottom left ("04 / 09, The app"), the word band **floods the screen green** as you reach it, the charging photo is **full bleed** like a film chapter, and "Try the app" puts the live phone in the middle with **numbered callouts** around it (Cravvingss style). Magnetic buttons and the scroll-speed lean are gone.

## Sections
1. **Hero on a live city map**: an animated night map (drawn in code, `src/map.js`) fills the hero. Electric cars drive the streets and chargers pulse. Each seat plays its own scene on the map: a car coming to pick you up (Ride), a request and then a trip (Drive), or three cars arriving at one office (Teams). The seat switch in the nav (a sliding green pill) swaps the headline word by word, the buttons and the example app screen. There is a "Pause the map" button, and the map stops on its own once it is off screen.
2. **Word band**: two huge rows ("No petrol, No exhaust, No engine noise..." and "No oil changes, Just a plug") slide in opposite directions as you scroll, and lean with scroll speed.
3. **One trip, start to finish**: four steps for the chosen seat on a sideways track. On laptops it pins and scrolls sideways while a car drives along the road and the example battery drains or charges. On phones the steps stack.
4. **Try the app before it ships**: the working app demo, live in a phone on the page, on the same seat as the rest of the page. Three links jump the phone to a moment (for drivers: a trip request, charging, earnings). On phones it is a picture of the app that opens the full-screen demo, so the page never traps your scrolling.
5. **Photo**: the charging photograph opens from a frame as you scroll, then slowly zooms.
6. **The meter**, two views. *One trip*: the kWh used, the petrol a typical car would burn and the CO2. *A driver's day*: the petrol bill against the charging bill in naira, and what is kept each day and month. Drivers land on the second view. The two prices can be typed over on the page; the defaults are public figures (see below).
7. **Where an EV battery goes next**: on the road, a second life, taken apart. A line draws across as you scroll. These are general EV facts, not claims about EVDrive.
8. **Questions about going electric**: six folded questions (range, traffic, air conditioning, charging time, rain and floods, worn-out batteries) with general answers, never EVDrive's own rules.
9. **Three doors**: Ride (app links), Drive (application form), Teams (account form). The chosen seat is open.
10. **Footer**: the EVDrive wordmark set huge, rising letter by letter, and a link to the app demo.

### The prices behind the driver's day
- **Petrol, ₦1,300 a litre by default.** NNPC's Lagos pump price went from about ₦1,130 in March 2026 ([Vanguard](https://www.vanguardngr.com/2026/03/nnpc-reduces-petrol-price-to-n1130-in-lagos-n1165-in-abuja/)) to ₦1,320 at the end of April and ₦1,355 in a later NNPC list ([Legit.ng](https://legit.ng/1734964-nnpc-reduces-petrol-price-by-n5-announces-rates.html)). It changes often, so the page says so and lets you type today's price.
- **Electricity, ₦225 a kWh by default.** The grid's Band A rate set by NERC in April 2024 ([Nairametrics](https://nairametrics.com/2024/04/03/nerc-increases-electricity-tariffs-for-band-a-customers-to-n225-kwh/?amp=1)); it was later adjusted to about ₦206.80 and then ₦209.5. A charging hub sets its own price, which may be higher.
- **Cars:** 0.17 kWh a km for a small electric car, 8 litres per 100 km for a petrol car, 26 working days a month. At 160 km a day that is about ₦16,640 of petrol against ₦6,120 of electricity.

All motion is GSAP (with ScrollTrigger) and switches off for anyone whose device asks for reduced motion.

## The rider app (`app.html`) and every screen (`screens.html`)
What riders download from the Play Store and App Store, the way Uber's app looks: a tab bar (Home, Services, Activity, Account), an opening screen, a home screen with a big "Where to?", saved places, ride tiles with car drawings, promo cards and an "electric month" card, a Services grid, trip history with route maps and a receipt per trip, the account page and a wallet. "Where to?", Driver mode and the Business profile open the working flows from the demo inside the app. `screens.html` shows every screen side by side, live; `node tests/app.cjs` taps through it and exports each screen as a phone-sized PNG to `screenshots/app/` (ready for a pitch deck). The rider, trips and balance are sample data, in `src/app/app.js`.

## App demo (`demo.html`)
A clickable demo of the app at `http://127.0.0.1:5190/demo.html`, linked from the example screen in the hero. On a laptop it shows a phone beside a panel; on a phone it fills the screen like the real app. Every screen has its own link (for example `demo.html#drive/request`), so you can send someone straight to one.

- **Ride:** where to, search (type to filter), choose a car (prices load first), finding a car, the car driving to you on the map, the trip with the route shrinking ahead of the car, arrival with the fare, the energy used and a star rating.
- **Drive:** offline with the battery and range, online, a trip request with a 15-second countdown (accept, decline, or let it time out), drive to the pickup, the trip, earnings, and **charging**: the car drives to the charger, the battery fills live to 80% with the range, energy added, cost so far and time left, then back online.
- **Teams:** the team overview (spend against budget, rides, people), booking a ride for a colleague (with form errors), and the booked car heading to the office. The new booking then appears on the overview.
- **Harder cases** in the side panel: no cars free nearby, a battery at 18% (with the nearest charger, one tap from charging), and the team failing to load.
- **Embed view:** `demo.html?embed` shows the phone and nothing else. The landing page uses it.

Files: `src/demo/data.js` (all the sample data in one place: names, places, prices, the driver's share), `src/demo/demo.js` (the screens), `src/demo/phonemap.js` (the map), `src/demo/demo.css`. The test `tests/demo.cjs` walks all three flows and saves `screenshots/demo-*.png`.

**Everything in the demo is sample data.** The prices use a made-up formula (₦500 plus ₦300 per km, times 1.3 for Comfort and 1.6 for XL), the driver keeps a made-up 80%, charging uses ₦225 a kWh at a 30 kW charger, and the 50 kWh battery, the people, the places and the company "Palmline Studio" are examples. Replace them in `data.js` once EVDrive sends the real ones.

## Needed from EVDrive before this goes live
- **Renew evdriveng.com** (see the heads-up at the top).
- **Photos of their drivers, riders and cars.** The page has no people in it, and that is the biggest gap. SheDrives (see `research/shedrivesng/review.md`) shows how much real driver photos carry a ride-hailing page. The design library had nothing suitable, and stock faces would be worse than none.
- **A WhatsApp booking number**, if they take bookings that way before the app ships. It is the fastest first step for Nigerian riders, and SheDrives books entirely through it.
- **App Store and Google Play links.** These are a dashed placeholder in the Ride door for now.
- **Where the two forms send to.** They are not connected. They say "Nothing was sent" and never pretend to succeed. Put the address in `data-endpoint` on each `<form>`.
- **Real app screenshots** to replace the example screen in the hero (`data-slot="app-screen"`).
- **Their own photographs** to replace the library photo (credit: Ivan Radic, CC BY 2.0).
- **The map is a made-up city.** If EVDrive launches in one city first, the map could be drawn from that city's real streets.
- **Check the step wording**, especially what drivers need to apply and what a team account includes. It is a starting draft.
- **Battery reuse and recycling.** If EVDrive has its own plan for old batteries, that section should say so instead of the general facts.
- **How fares and driver pay work**, the car types and the battery sizes, so the app demo can use the real ones.
- **Cities, prices and real numbers.** None are on the page because none were given. Nothing was invented.
