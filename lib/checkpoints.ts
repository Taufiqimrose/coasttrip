export interface Checkpoint {
  name: string;
  lat: number;
  lng: number;
  etaFromStart: string;
  distanceMi: number;
  note: string;
}

export const DAY1_CHECKPOINTS: Checkpoint[] = [
  {
    name: 'Santa Cruz',
    lat: 36.9741,
    lng: -122.0308,
    etaFromStart: '2h 45m',
    distanceMi: 130,
    note: 'Last big town before PCH begins. Coffee + gas top-up.',
  },
  {
    name: 'Monterey / Carmel',
    lat: 36.6002,
    lng: -121.8947,
    etaFromStart: '4h',
    distanceMi: 175,
    note: 'Gateway to Big Sur. Last reliable gas before 90-mi stretch.',
  },
  {
    name: 'San Luis Obispo',
    lat: 35.2828,
    lng: -120.6596,
    etaFromStart: '8h',
    distanceMi: 320,
    note: 'Mid-trip break. Bishop Peak, Madonna Inn. Gas + food.',
  },
  {
    name: 'Santa Barbara',
    lat: 34.4208,
    lng: -119.6982,
    etaFromStart: '10h',
    distanceMi: 410,
    note: 'Final breather. State St. ~1h 45m left to LA.',
  },
];

export const DAY3_CHECKPOINTS: Checkpoint[] = [
  {
    name: 'Santa Clarita / Castaic',
    lat: 34.4736,
    lng: -118.5276,
    etaFromStart: '45m',
    distanceMi: 40,
    note: 'Top of Grapevine. Pre-Tejon Pass gas if needed.',
  },
  {
    name: 'Buttonwillow',
    lat: 35.3989,
    lng: -119.4605,
    etaFromStart: '2h 15m',
    distanceMi: 140,
    note: 'Classic I-5 rest stop. In-N-Out, Chevron.',
  },
  {
    name: 'Kettleman City',
    lat: 35.9936,
    lng: -119.9635,
    etaFromStart: '3h',
    distanceMi: 180,
    note: 'Second In-N-Out / Bravo Farms. Halfway point.',
  },
  {
    name: 'Stockton',
    lat: 37.9577,
    lng: -121.2908,
    etaFromStart: '5h',
    distanceMi: 320,
    note: 'Last stop before Sacramento.',
  },
];

export function getCheckpointsForDay(dayIndex: number): Checkpoint[] {
  if (dayIndex === 1) return DAY1_CHECKPOINTS;
  if (dayIndex === 3) return DAY3_CHECKPOINTS;
  return [];
}
