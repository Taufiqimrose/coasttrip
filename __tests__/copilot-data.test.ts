import { describe, it, expect } from 'vitest';
import { transformGasResponse, transformFoodResponse, transformIncidents } from '../lib/copilot-data';

describe('transformGasResponse', () => {
  it('transforms valid gas agent response', () => {
    const data = {
      stops: [
        { name: 'Shell Monterey', lat: 36.6, lng: -121.9, brand: 'Shell', reason: 'Last before Big Sur' },
        { name: 'Chevron SLO', lat: 35.28, lng: -120.66, brand: 'Chevron', reason: 'Mid-trip fill' },
      ],
    };
    const entries = transformGasResponse(data, 1);
    expect(entries).toHaveLength(2);
    expect(entries[0].type).toBe('gas_warning');
    expect(entries[0].id).toBe('gas-1-0');
    expect(entries[0].radiusMi).toBe(2);
    expect(entries[0].priority).toBe(2);
    expect(entries[0].title).toBe('Shell Monterey');
    expect(entries[0].message).toBe('Last before Big Sur');
  });

  it('returns empty array for empty stops', () => {
    expect(transformGasResponse({ stops: [] }, 1)).toEqual([]);
  });

  it('returns empty array for missing stops field', () => {
    expect(transformGasResponse({} as never, 1)).toEqual([]);
  });

  it('returns empty array for null stops', () => {
    expect(transformGasResponse({ stops: null as never }, 1)).toEqual([]);
  });
});

describe('transformFoodResponse', () => {
  it('transforms valid food agent response', () => {
    const data = {
      options: [
        { name: 'Firestone Grill', lat: 35.28, lng: -120.66, why_recommend: 'Local favorite tri-tip' },
      ],
    };
    const entries = transformFoodResponse(data, 1);
    expect(entries).toHaveLength(1);
    expect(entries[0].type).toBe('food');
    expect(entries[0].radiusMi).toBe(2);
    expect(entries[0].priority).toBe(3);
    expect(entries[0].message).toBe('Local favorite tri-tip');
  });

  it('returns empty array for empty options', () => {
    expect(transformFoodResponse({ options: [] }, 1)).toEqual([]);
  });

  it('returns empty array for missing options field', () => {
    expect(transformFoodResponse({} as never, 1)).toEqual([]);
  });

  it('uses fallback message when why_recommend is missing', () => {
    const data = { options: [{ name: 'Taco Bell', lat: 35.0, lng: -120.0 }] };
    const entries = transformFoodResponse(data as never, 1);
    expect(entries[0].message).toBe('Recommended stop');
  });
});

describe('transformIncidents', () => {
  it('transforms incidents with lat/lng', () => {
    const incidents = [
      { id: 'inc-1', begin_lat: 35.5, begin_lng: -120.8, severity: 'block', llm_summary: 'Full closure CA-1', route: 'CA-1' },
      { id: 'inc-2', begin_lat: 36.0, begin_lng: -121.0, severity: 'warn', llm_summary: 'Lane reduction', route: 'CA-1' },
    ];
    const entries = transformIncidents(incidents);
    expect(entries).toHaveLength(2);
    expect(entries[0].type).toBe('incident');
    expect(entries[0].radiusMi).toBe(10);
    expect(entries[0].priority).toBe(1);
    expect(entries[0].title).toBe('Closure on CA-1');
    expect(entries[1].title).toBe('Alert on CA-1');
  });

  it('filters out incidents with null coordinates', () => {
    const incidents = [
      { id: 'inc-1', begin_lat: null, begin_lng: null, severity: 'block', llm_summary: 'Unknown location' },
      { id: 'inc-2', begin_lat: 35.0, begin_lng: -120.0, severity: 'info', llm_summary: 'Known location', route: 'US-101' },
    ];
    const entries = transformIncidents(incidents);
    expect(entries).toHaveLength(1);
    expect(entries[0].id).toBe('incident-inc-2');
  });

  it('returns empty array for empty input', () => {
    expect(transformIncidents([])).toEqual([]);
  });

  it('uses fallback message when llm_summary is missing', () => {
    const incidents = [{ id: 'inc-1', begin_lat: 35.0, begin_lng: -120.0, route: 'CA-1' }];
    const entries = transformIncidents(incidents as never);
    expect(entries[0].message).toBe('Highway incident ahead. Check conditions.');
  });
});
