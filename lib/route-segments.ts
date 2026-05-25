export interface RouteSegment {
  id: string;
  dayIndex: number;
  name: string;
  startLabel: string;
  endLabel: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  distanceMi: number;
  estimatedDrive: string;
}

const DAY1_SEGMENTS: RouteSegment[] = [
  {
    id: 'day1-sac-santacruz',
    dayIndex: 1,
    name: 'Sacramento to Santa Cruz',
    startLabel: 'Sacramento',
    endLabel: 'Santa Cruz',
    startLat: 38.5816, startLng: -121.4944,
    endLat: 36.9741, endLng: -122.0308,
    distanceMi: 130,
    estimatedDrive: '2h 45m',
  },
  {
    id: 'day1-santacruz-slo',
    dayIndex: 1,
    name: 'Santa Cruz to SLO',
    startLabel: 'Santa Cruz',
    endLabel: 'San Luis Obispo',
    startLat: 36.9741, startLng: -122.0308,
    endLat: 35.2828, endLng: -120.6596,
    distanceMi: 190,
    estimatedDrive: '5h (Big Sur)',
  },
  {
    id: 'day1-slo-santabarbara',
    dayIndex: 1,
    name: 'SLO to Santa Barbara',
    startLabel: 'San Luis Obispo',
    endLabel: 'Santa Barbara',
    startLat: 35.2828, startLng: -120.6596,
    endLat: 34.4208, endLng: -119.6982,
    distanceMi: 90,
    estimatedDrive: '2h',
  },
  {
    id: 'day1-santabarbara-la',
    dayIndex: 1,
    name: 'Santa Barbara to LA',
    startLabel: 'Santa Barbara',
    endLabel: 'Los Angeles',
    startLat: 34.4208, startLng: -119.6982,
    endLat: 34.0500, endLng: -118.2400,
    distanceMi: 95,
    estimatedDrive: '1h 45m',
  },
];

const DAY2_SEGMENTS: RouteSegment[] = [
  {
    id: 'day2-la',
    dayIndex: 2,
    name: 'Los Angeles',
    startLabel: 'Downtown LA',
    endLabel: 'LA Metro',
    startLat: 34.0500, startLng: -118.2400,
    endLat: 34.0500, endLng: -118.2400,
    distanceMi: 0,
    estimatedDrive: 'Metro area',
  },
];

const DAY3_SEGMENTS: RouteSegment[] = [
  {
    id: 'day3-la-buttonwillow',
    dayIndex: 3,
    name: 'LA to Buttonwillow',
    startLabel: 'Los Angeles',
    endLabel: 'Buttonwillow',
    startLat: 34.0500, startLng: -118.2400,
    endLat: 35.3989, endLng: -119.4605,
    distanceMi: 140,
    estimatedDrive: '2h 15m',
  },
  {
    id: 'day3-buttonwillow-kettleman',
    dayIndex: 3,
    name: 'Buttonwillow to Kettleman City',
    startLabel: 'Buttonwillow',
    endLabel: 'Kettleman City',
    startLat: 35.3989, startLng: -119.4605,
    endLat: 35.9936, endLng: -119.9635,
    distanceMi: 40,
    estimatedDrive: '45m',
  },
  {
    id: 'day3-kettleman-stockton',
    dayIndex: 3,
    name: 'Kettleman City to Stockton',
    startLabel: 'Kettleman City',
    endLabel: 'Stockton',
    startLat: 35.9936, startLng: -119.9635,
    endLat: 37.9577, endLng: -121.2908,
    distanceMi: 140,
    estimatedDrive: '2h',
  },
  {
    id: 'day3-stockton-sac',
    dayIndex: 3,
    name: 'Stockton to Sacramento',
    startLabel: 'Stockton',
    endLabel: 'Sacramento',
    startLat: 37.9577, startLng: -121.2908,
    endLat: 38.5816, endLng: -121.4944,
    distanceMi: 50,
    estimatedDrive: '45m',
  },
];

export function getSegmentsForDay(dayIndex: number): RouteSegment[] {
  if (dayIndex === 1) return DAY1_SEGMENTS;
  if (dayIndex === 2) return DAY2_SEGMENTS;
  if (dayIndex === 3) return DAY3_SEGMENTS;
  return [];
}

export function getSegmentById(id: string): RouteSegment | undefined {
  const all = [...DAY1_SEGMENTS, ...DAY2_SEGMENTS, ...DAY3_SEGMENTS];
  return all.find((s) => s.id === id);
}
