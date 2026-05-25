import { describe, it, expect } from 'vitest';
import { haversine, sortByPriority, findNearestCheckpoint } from '../lib/copilot';
import type { CopilotAlert, CopilotEntry } from '../lib/copilot';

describe('haversine', () => {
  it('returns 0 for the same point', () => {
    expect(haversine(36.97, -122.03, 36.97, -122.03)).toBe(0);
  });

  it('computes SF to LA as ~340-380 miles', () => {
    const dist = haversine(37.7749, -122.4194, 34.0522, -118.2437);
    expect(dist).toBeGreaterThan(340);
    expect(dist).toBeLessThan(380);
  });

  it('computes Monterey to SLO as ~120-150 miles', () => {
    const dist = haversine(36.6002, -121.8947, 35.2828, -120.6596);
    expect(dist).toBeGreaterThan(100);
    expect(dist).toBeLessThan(150);
  });

  it('computes short distances correctly (~5 mi)', () => {
    // Sacramento downtown to Arden Fair (~5 miles)
    const dist = haversine(38.5816, -121.4944, 38.5998, -121.4408);
    expect(dist).toBeGreaterThan(2);
    expect(dist).toBeLessThan(8);
  });

  it('handles antipodal points', () => {
    const dist = haversine(0, 0, 0, 180);
    expect(dist).toBeGreaterThan(12400);
    expect(dist).toBeLessThan(12500);
  });
});

describe('sortByPriority', () => {
  const makeAlert = (type: string, priority: number, distanceMi: number): CopilotAlert => ({
    id: `${type}-1`,
    type: type as CopilotAlert['type'],
    title: type,
    message: '',
    lat: 0,
    lng: 0,
    radiusMi: 5,
    priority,
    distanceMi,
  });

  it('sorts by priority (lower number = higher priority)', () => {
    const alerts = [
      makeAlert('narration', 4, 2),
      makeAlert('incident', 1, 5),
      makeAlert('gas_warning', 2, 3),
    ];
    const sorted = sortByPriority(alerts);
    expect(sorted[0].type).toBe('incident');
    expect(sorted[1].type).toBe('gas_warning');
    expect(sorted[2].type).toBe('narration');
  });

  it('breaks ties by distance (nearer first)', () => {
    const alerts = [
      makeAlert('narration', 4, 5),
      makeAlert('narration', 4, 2),
      makeAlert('narration', 4, 8),
    ];
    const sorted = sortByPriority(alerts);
    expect(sorted[0].distanceMi).toBe(2);
    expect(sorted[1].distanceMi).toBe(5);
    expect(sorted[2].distanceMi).toBe(8);
  });

  it('returns empty array for empty input', () => {
    expect(sortByPriority([])).toEqual([]);
  });
});

describe('findNearestCheckpoint', () => {
  const entries: CopilotEntry[] = [
    { id: 'cp1', type: 'narration', title: 'Santa Cruz', message: '', lat: 36.9741, lng: -122.0308, radiusMi: 5, priority: 4 },
    { id: 'cp2', type: 'narration', title: 'Monterey', message: '', lat: 36.6002, lng: -121.8947, radiusMi: 5, priority: 4 },
    { id: 'gas1', type: 'gas_warning', title: 'Chevron', message: '', lat: 36.5, lng: -121.8, radiusMi: 2, priority: 2 },
  ];

  it('returns the nearest checkpoint (not gas/food)', () => {
    const result = findNearestCheckpoint(entries, 36.65, -121.9);
    expect(result).not.toBeNull();
    expect(result!.name).toBe('Monterey');
  });

  it('includes distance in miles', () => {
    const result = findNearestCheckpoint(entries, 36.9741, -122.0308);
    expect(result!.distanceMi).toBe(0);
  });

  it('returns null when no checkpoints exist', () => {
    const gasOnly = entries.filter((e) => e.type !== 'narration');
    expect(findNearestCheckpoint(gasOnly, 36.5, -121.8)).toBeNull();
  });
});
