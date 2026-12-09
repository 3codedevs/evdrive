/* Sample data for the app demo. Every name, place, price and figure here is an example:
   EVDrive has not given real cities, prices or people yet. Swap them in this file. */

// Map grid: places sit on street corners [column, row]
export const PICKUP = { name: '14 Palm Avenue', note: 'Your location', node: [1, 4] };

export const PLACES = [
  { id: 'station', name: 'Central Station', street: 'Market Square', node: [4, 2] },
  { id: 'work', name: 'Glassworks Hub', street: 'Harbour Road', node: [5, 1] },
  { id: 'mall', name: 'Riverside Mall', street: 'Riverside Drive', node: [2, 1] },
  { id: 'park', name: 'Harbour Park', street: 'Pier Street', node: [5, 3] },
  { id: 'hospital', name: 'Lakeside Hospital', street: 'Lake Road', node: [3, 1] },
  { id: 'market', name: 'Old Market', street: 'Cloth Lane', node: [3, 3] }
];
export const place = (id) => PLACES.find((p) => p.id === id);

export const CLASSES = [
  { id: 'go', name: 'EV Go', car: 'Electric hatchback', seats: 4, away: 3, factor: 1 },
  { id: 'comfort', name: 'EV Comfort', car: 'Electric saloon, more legroom', seats: 4, away: 5, factor: 1.3 },
  { id: 'xl', name: 'EV XL', car: 'Electric six-seater', seats: 6, away: 8, factor: 1.6 }
];

export const DRIVER = { name: 'Tunde A.', initials: 'TA', rating: '4.9', car: 'Green electric hatchback', plate: 'EVD 482 KJ', battery: 78 };

export const PAYMENT = { card: 'Card ending 4242', cash: 'Cash' };

// Rough figures, the same ones the landing page's trip meter uses
export const KM_PER_BLOCK = 1.1;
export const KWH_PER_KM = 0.17;     // a typical electric car
export const LITRES_PER_KM = 0.08;  // a typical petrol car
export const PACK_KWH = 50;         // an example battery size

// Charging price: Nigeria's Band A grid rate per kWh, as an example. A charging hub sets its own price.
export const CHARGE_RATE = 225;

export const fare = (km, factor = 1) => Math.round((500 + 300 * km) * factor / 50) * 50;
export const minutes = (km) => Math.max(3, Math.round(km * 2.4));
export const rangeKm = (pct) => Math.round((pct / 100) * PACK_KWH / KWH_PER_KM);
export const naira = (n) => '₦' + n.toLocaleString('en-NG');

/* The driver's side */
export const SHIFT = {
  start: [4, 4],
  battery: 64,
  lowBattery: 18,
  today: { trips: 4, earned: 9800 },
  rider: { name: 'Ada O.', rating: '4.8' },
  pickup: { name: 'Old Market', street: 'Cloth Lane', node: [2, 3] },
  dropoff: { name: 'Glassworks Hub', street: 'Harbour Road', node: [5, 1] },
  share: 0.8, // the driver's share of the fare
  charger: { name: 'Charging point', street: 'Pier Street', node: [3, 5], free: 4, total: 6, kw: 30 }
};

/* The team account */
export const TEAM = {
  company: 'Palmline Studio',
  office: { name: 'Palmline Studio', street: 'Harbour Road', node: [3, 2] },
  budget: 300000,
  spent: 184500,
  rides: 46,
  km: 418,
  billTo: ['Design', 'Sales', 'Studio'],
  people: [
    { id: 'chidi', name: 'Chidi E.', team: 'Design', rides: 14, spent: 52300 },
    { id: 'amaka', name: 'Amaka N.', team: 'Sales', rides: 17, spent: 71200 },
    { id: 'femi', name: 'Femi B.', team: 'Sales', rides: 9, spent: 38600 },
    { id: 'zainab', name: 'Zainab M.', team: 'Studio', rides: 6, spent: 22400 }
  ],
  times: ['17:30', '18:00', '18:30', '19:00']
};
