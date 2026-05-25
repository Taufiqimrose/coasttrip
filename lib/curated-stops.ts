export interface CuratedStop {
  name: string;
  lat: number;
  lng: number;
  kind: 'stop' | 'view' | 'food' | 'gas';
  note: string;
  drone_allowed?: 'yes' | 'restricted' | 'no';
}

const DAY1_CURATED: CuratedStop[] = [
  // Views
  { name: 'Bixby Bridge Vista', lat: 36.3714, lng: -121.9016, kind: 'view', note: 'Iconic PCH bridge overlook. Best light in the morning.', drone_allowed: 'restricted' },
  { name: 'McWay Falls Overlook', lat: 36.1575, lng: -121.6725, kind: 'view', note: '80-ft waterfall onto a pristine beach. Short walk from parking.', drone_allowed: 'no' },
  { name: 'Point Sur Lightstation', lat: 36.3060, lng: -121.8990, kind: 'view', note: 'Historic lighthouse on a volcanic rock. Tours available.', drone_allowed: 'no' },
  { name: 'Ragged Point', lat: 35.7838, lng: -121.3305, kind: 'view', note: 'Cliffside viewpoint, gateway between Big Sur and SLO.', drone_allowed: 'yes' },
  { name: 'Pfeiffer Beach', lat: 36.2380, lng: -121.8150, kind: 'view', note: 'Purple sand beach with keyhole rock arch. Narrow road in.', drone_allowed: 'no' },
  { name: 'Morro Rock', lat: 35.3680, lng: -120.8680, kind: 'view', note: '576-ft volcanic plug in Morro Bay. No climbing but great photos.', drone_allowed: 'restricted' },
  { name: 'Pismo Beach Pier', lat: 35.1428, lng: -120.6432, kind: 'view', note: 'Classic California beach pier. Good sunset spot.', drone_allowed: 'yes' },
  { name: 'Gaviota State Beach', lat: 34.4710, lng: -120.2280, kind: 'view', note: 'Wind caves trail and secluded beach. Drone-friendly airspace.', drone_allowed: 'yes' },
  // Food
  { name: 'Nepenthe', lat: 36.2125, lng: -121.7720, kind: 'food', note: 'Legendary Big Sur restaurant. Ambrosia burger with Pacific views.' },
  { name: 'Big Sur Bakery', lat: 36.2485, lng: -121.7880, kind: 'food', note: 'Wood-fired pizzas and fresh pastries in a rustic setting.' },
  { name: 'Splash Cafe (SLO)', lat: 35.1435, lng: -120.6430, kind: 'food', note: 'Famous clam chowder in a bread bowl. Pismo Beach institution.' },
  { name: "McConnell's Fine Ice Creams", lat: 34.4164, lng: -119.6910, kind: 'food', note: 'Santa Barbara craft ice cream since 1949. Try the Eureka Lemon.' },
  { name: 'La Super-Rica Taqueria', lat: 34.4268, lng: -119.7100, kind: 'food', note: 'Julia Child\'s favorite taco stand. Cash only, worth the wait.' },
  // Gas
  { name: 'Chevron Monterey', lat: 36.6020, lng: -121.8960, kind: 'gas', note: 'Last reliable gas before 90-mile Big Sur stretch.' },
  { name: 'Chevron Morro Bay', lat: 35.3700, lng: -120.8500, kind: 'gas', note: 'Good stop after Big Sur. Competitive prices.' },
  { name: 'Shell Santa Barbara', lat: 34.4200, lng: -119.6950, kind: 'gas', note: 'Top up before the final push to LA.' },
];

const DAY2_CURATED: CuratedStop[] = [
  { name: 'Griffith Observatory', lat: 34.1184, lng: -118.3004, kind: 'view', note: 'Iconic LA landmark. Hollywood sign views. Free admission.', drone_allowed: 'no' },
  { name: 'Getty Center', lat: 34.0780, lng: -118.4741, kind: 'view', note: 'World-class art museum with stunning architecture. Free entry.', drone_allowed: 'no' },
  { name: 'Santa Monica Pier', lat: 34.0094, lng: -118.4973, kind: 'view', note: 'End of Route 66. Ferris wheel, arcade, ocean views.', drone_allowed: 'restricted' },
  { name: 'Grand Central Market', lat: 34.0505, lng: -118.2488, kind: 'food', note: 'Downtown food hall since 1917. Eggslut, Tacos Tumbras, and more.' },
  { name: 'Olvera Street', lat: 34.0567, lng: -118.2375, kind: 'food', note: 'Historic Mexican marketplace. Authentic street food and culture.' },
];

const DAY3_CURATED: CuratedStop[] = [
  { name: 'In-N-Out (Tejon Ranch)', lat: 34.9870, lng: -118.9450, kind: 'food', note: 'Classic pit stop at the Grapevine. Animal Style, obviously.' },
  { name: 'Fort Tejon State Historic Park', lat: 34.8750, lng: -118.8960, kind: 'view', note: 'Military outpost from the 1850s. Quick history break.', drone_allowed: 'yes' },
  { name: 'Bravo Farms (Kettleman City)', lat: 35.9930, lng: -119.9630, kind: 'food', note: 'Cheese, jerky, and the world\'s largest belt buckle. I-5 icon.' },
  { name: 'In-N-Out (Buttonwillow)', lat: 35.3980, lng: -119.4600, kind: 'food', note: 'Halfway point refuel — body and car.' },
  { name: 'Chevron Castaic', lat: 34.4730, lng: -118.5270, kind: 'gas', note: 'Fill up before hitting LA traffic or the Grapevine climb.' },
  { name: 'Arco Kettleman City', lat: 35.9925, lng: -119.9615, kind: 'gas', note: 'Cheapest gas on the I-5 corridor.' },
  { name: 'Shell Stockton', lat: 37.9570, lng: -121.2900, kind: 'gas', note: 'Last fill-up before Sacramento.' },
  { name: 'Bass Pro Shops (Manteca)', lat: 37.8130, lng: -121.2180, kind: 'stop', note: 'Stretch your legs. Huge store with aquarium and wildlife displays.' },
];

export function getCuratedStopsForDay(dayIndex: number): CuratedStop[] {
  if (dayIndex === 1) return DAY1_CURATED;
  if (dayIndex === 2) return DAY2_CURATED;
  if (dayIndex === 3) return DAY3_CURATED;
  return [];
}
