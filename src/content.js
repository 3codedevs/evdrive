/* Everything that changes with the seat the visitor picks.
   Copy marked DRAFT in the handoff is a starting point for EVDrive to confirm. */

export const SEATS = [
  { id: 'ride', label: 'Ride' },
  { id: 'drive', label: 'Drive' },
  { id: 'teams', label: 'Teams' }
];

export const HERO = {
  ride: {
    words: ['Every', 'EVDrive', 'car', 'runs', 'on', 'a', 'battery.'],
    line: 'Book a ride and an electric car comes to you.',
    primary: ['Get the app', '#start'],
    secondary: ['Try the app', '#try']
  },
  drive: {
    words: ['Drive', 'for', 'EVDrive', 'in', 'an', 'electric', 'car.'],
    line: 'Apply online and we will contact you about next steps.',
    primary: ['Apply to drive', '#start'],
    secondary: ['Count your savings', '#trip']
  },
  teams: {
    words: ['Electric', 'rides', 'for', 'your', 'whole', 'team.'],
    line: 'Open a business account and book trips for your staff.',
    primary: ['Open a team account', '#start'],
    secondary: ['Try the app', '#try']
  }
};

/* The sample app screen in the hero. Every value is an example, not a claim. */
export const SCREEN = {
  ride: {
    status: 'Your car is on the way',
    big: '4 min',
    rows: [['Pickup', 'Example Street'], ['Drop-off', 'Example Office'], ['Car', 'Electric hatchback'], ['Battery', '78%']],
    action: 'Share trip',
    charge: 0.78
  },
  drive: {
    status: 'New trip request',
    big: '9 km',
    rows: [['Pickup', '1.2 km away'], ['Rider', 'Example rider'], ['Your battery', '64%'], ['After this trip', 'About 62%']],
    action: 'Accept trip',
    charge: 0.64
  },
  teams: {
    status: 'Team trips this week',
    big: '3 trips',
    rows: [['Office to airport', '24 km'], ['Client visit', '8 km'], ['Late shift home', '13 km'], ['Paid by', 'Example Ltd']],
    action: 'Book for someone',
    charge: null
  }
};

/* The sideways trip: four stops per seat, and the example battery reading the car carries across them */
export const STEPS = {
  ride: {
    head: 'One trip, start to finish',
    battery: [78, 71],
    items: [
      ['Request', 'Set your drop-off and see which electric car is coming.'],
      ['Pickup', 'Check the plate and the driver, then get in.'],
      ['Ride', 'No engine noise, no fumes, a cabin that stays quiet.'],
      ['Arrive', 'Rate the trip and the car moves on to its next rider.']
    ]
  },
  drive: {
    head: 'From applying to your first trip',
    battery: [64, 90],
    items: [
      ['Apply', 'Your name, phone and city, in one short form.'],
      ['Checks', 'We look at your licence and ID before any trip.'],
      ['Accept', 'See the pickup, the distance and your battery first.'],
      ['Charge', 'Top up between trips and head out again.']
    ]
  },
  teams: {
    head: 'How a team account runs',
    battery: [82, 76],
    items: [
      ['Open', 'Your company name and a work email to start.'],
      ['Add people', 'Staff book for themselves, or you book for them.'],
      ['Ride', 'Every trip in an electric car, no fuel receipts.'],
      ['Review', 'One list of who rode where, ready for your accounts.']
    ]
  }
};

/* The hero map: the highlighted trips for each seat, as street paths between grid corners.
   They run through the open strip between the headline and the app screen. */
export const MAP = {
  ride: { label: 'You', trips: [[[16, 4], [12, 4], [12, 9]]] },
  drive: { labels: ['Pickup', 'Drop-off'], trips: [[[13, 12], [12, 12], [12, 7]], [[12, 7], [12, 4], [15, 4]]], chain: true },
  // Three team trips leave the office one after another, like the card beside it: airport, client visit, home
  teams: { from: 'Office', labels: ['Airport', 'Client', 'Home'], trips: [[[12, 8], [12, 4], [15, 4]], [[12, 8], [10, 8], [10, 10]], [[12, 8], [12, 12], [11, 12]]] }
};

/* The live app demo on the page: the moments called out around the phone, [title, line, demo route] */
export const TRY = {
  ride: [
    ['Where to?', 'Type a place, see it on the map.', 'ride/search'],
    ['Choose a car', 'Three electric cars, priced before you book.', 'ride/choose'],
    ['Your car is coming', 'Watch it drive to you, battery and plate shown.', 'ride/matched'],
    ['On the trip', 'The route shrinks as you go.', 'ride/ontrip'],
    ['Arrive', 'The fare, the energy used, a rating.', 'ride/done'],
    ['Saved places', 'Home and work, one tap away.', 'ride/home']
  ],
  drive: [
    ['Before you start', 'Battery and range, before you go online.', 'drive/offline'],
    ['A trip request', 'Fifteen seconds to take it.', 'drive/request'],
    ['To the pickup', 'The road to your rider, minute by minute.', 'drive/pickup'],
    ['On the trip', 'Drop off and end the trip.', 'drive/trip'],
    ['What you made', 'Earnings, and what is left in the battery.', 'drive/earned'],
    ['Charge', 'Back to 80% between trips.', 'drive/charge']
  ],
  teams: [
    ['The team', 'Spend against budget, everyone’s rides.', 'teams/overview'],
    ['Book for someone', 'A colleague, a guest, the late shift.', 'teams/book'],
    ['The car comes', 'Straight to the office.', 'teams/booked']
  ]
};

/* The meter: one trip in energy, or a driver's day in naira.
   Prices are public figures the visitor can change: NNPC Lagos pump prices went from about
   ₦1,130 (March 2026) to over ₦1,350 a litre during 2026, and ₦225 a kWh is the grid's Band A rate (NERC, 2024). */
export const METER = {
  trip: {
    title: 'Your trip, in kilowatt‑hours',
    line: 'Slide to your usual distance and see what an electric car spends, and what a petrol one would have burned.',
    label: 'Trip length', min: 1, max: 60, step: 1, value: 12
  },
  day: {
    title: 'A driver’s day, in naira',
    line: 'Slide to the kilometres you drive in a day and set the petrol bill against the charging bill.',
    label: 'Kilometres a day', min: 40, max: 300, step: 10, value: 160
  },
  petrol: 1300,       // naira a litre, the default; the visitor can change it
  electricity: 225,   // naira a kWh, the default; the visitor can change it
  workDays: 26
};
