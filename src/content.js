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
    secondary: ['Measure a trip', '#trip']
  },
  drive: {
    words: ['Drive', 'for', 'EVDrive', 'in', 'an', 'electric', 'car.'],
    line: 'Apply online and we will contact you about next steps.',
    primary: ['Apply to drive', '#start'],
    secondary: ['What happens after', '#steps']
  },
  teams: {
    words: ['Electric', 'rides', 'for', 'your', 'whole', 'team.'],
    line: 'Open a business account and book trips for your staff.',
    primary: ['Open a team account', '#start'],
    secondary: ['Measure a trip', '#trip']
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
  drive: { label: 'Request', trips: [[[12, 12], [11, 12], [11, 7]], [[11, 7], [12, 7], [12, 4], [15, 4]]], chain: true },
  teams: { label: 'Office', trips: [[[17, 4], [12, 4], [12, 8]], [[14, 12], [12, 12], [12, 8]], [[9, 11], [11, 11], [11, 8], [12, 8]]] }
};
