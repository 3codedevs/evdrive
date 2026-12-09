# EVDrive landing page

All-electric ride-hailing. One page that rewrites itself for three readers: riders, drivers and businesses ("Teams").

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
| `research/` | The 10 reference sites (`shots/`), side-by-side sheets (`contact-1.jpg`, `contact-2.jpg`), what was taken from each (`notes.md`), and the capture script |
| `src/` | `content.js` (all the copy that changes per seat), `main.js` (GSAP seat switch, trip meter, forms), `styles.css`, `tokens.css` (colours, fonts, sizes) |
| `screenshots/` | Each seat on desktop and phone, the form check, full pages |
| `tests/` | `seats.cjs`, `v3.cjs` and `mobile.cjs` drive the page in a real browser (seats, map, ride, pause button, phone width) and save the screenshots |
| `.hallmark/` | Design-check screenshots and the build log |

## Colour
Bottle green (recycled glass) for the hero, the energy loop and the footer. Sea-glass green for the page. Charge lime only for what is live: the main button on green, the battery bars, the energy pulses.

## Sections
1. **Hero on a live city map**: an animated night map (drawn in code, `src/map.js`) fills the hero. Electric cars drive the streets and chargers pulse. Each seat plays its own scene on the map: a car coming to pick you up (Ride), a request and then a trip (Drive), or three cars arriving at one office (Teams). The seat switch in the nav (a sliding green pill) swaps the headline word by word, the buttons and the example app screen. There is a "Pause the map" button, and the map stops on its own once it is off screen.
2. **Word band**: two huge rows ("No petrol, No exhaust, No engine noise..." and "No oil changes, Just a plug") slide in opposite directions as you scroll, and lean with scroll speed.
3. **One trip, start to finish**: four steps for the chosen seat on a sideways track. On laptops it pins and scrolls sideways while a car drives along the road and the example battery drains or charges. On phones the steps stack.
4. **Photo**: the charging photograph opens from a frame as you scroll, then slowly zooms.
5. **Trip meter**: slide a distance and see the kWh used, the petrol a typical car would burn and the CO2 it would emit. The figures count up the first time they are seen.
6. **Energy loop**: regenerative braking, pinned while you scroll on laptops. Energy flows out to the wheels, then back into the battery as the car slows.
7. **Where an EV battery goes next**: on the road, a second life, taken apart. A line draws across as you scroll. These are general EV facts, not claims about EVDrive.
8. **Three doors**: Ride (app links), Drive (application form), Teams (account form). The chosen seat is open.
9. **Footer**: the EVDrive wordmark set huge, rising letter by letter.

All motion is GSAP (with ScrollTrigger) and switches off for anyone whose device asks for reduced motion.

## App demo (`demo.html`)
A clickable demo of the app at `http://127.0.0.1:5190/demo.html`, linked from the example screen in the hero. On a laptop it shows a phone beside a panel; on a phone it fills the screen like the real app. Every screen has its own link (for example `demo.html#drive/request`), so you can send someone straight to one.

- **Ride:** where to, search (type to filter), choose a car (prices load first), finding a car, the car driving to you on the map, the trip with the route shrinking ahead of the car, arrival with the fare, the energy used and a star rating.
- **Drive:** offline with the battery and range, online, a trip request with a 15-second countdown (accept, decline, or let it time out), drive to the pickup, the trip, earnings.
- **Teams:** the team overview (spend against budget, rides, people), booking a ride for a colleague (with form errors), and the booked car heading to the office. The new booking then appears on the overview.
- **Harder cases** in the side panel: no cars free nearby, a battery at 18% (with the nearest charger and its route), and the team failing to load.

Files: `src/demo/data.js` (all the sample data in one place: names, places, prices, the driver's share), `src/demo/demo.js` (the screens), `src/demo/phonemap.js` (the map), `src/demo/demo.css`. The test `tests/demo.cjs` walks all three flows and saves `screenshots/demo-*.png`.

**Everything in the demo is sample data.** The prices use a made-up formula (₦500 plus ₦300 per km, times 1.3 for Comfort and 1.6 for XL), the driver keeps a made-up 80%, and the 50 kWh battery, the people, the places and the company "Palmline Studio" are examples. Replace them in `data.js` once EVDrive sends the real ones.

## Needed from EVDrive before this goes live
- **App Store and Google Play links.** These are a dashed placeholder in the Ride door for now.
- **Where the two forms send to.** They are not connected. They say "Nothing was sent" and never pretend to succeed. Put the address in `data-endpoint` on each `<form>`.
- **Real app screenshots** to replace the example screen in the hero (`data-slot="app-screen"`).
- **Their own photographs** to replace the library photo (credit: Ivan Radic, CC BY 2.0).
- **The map is a made-up city.** If EVDrive launches in one city first, the map could be drawn from that city's real streets.
- **Check the step wording**, especially what drivers need to apply and what a team account includes. It is a starting draft.
- **Battery reuse and recycling.** If EVDrive has its own plan for old batteries, that section should say so instead of the general facts.
- **How fares and driver pay work**, the car types and the battery sizes, so the app demo can use the real ones.
- **Cities, prices and real numbers.** None are on the page because none were given. Nothing was invented.
