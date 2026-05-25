import { sql } from './db';
import { fetchLcs, filterByRoute, type LcsRecord } from './caltrans';
import { fetchChpKml, filterByBbox, TRIP_BBOX, type ChpIncident } from './chp';

const TRIP_ROUTES = ['1', '5', '101'];
const ROUTE_DISTRICTS: Record<string, number[]> = {
  '1': [4, 5, 7],
  '5': [3, 6, 7, 10],
  '101': [4, 5, 7],
};

interface PipelineResult {
  checked: number;
  newIncidents: number;
  updatedIncidents: number;
}

export async function runIncidentPipeline(): Promise<PipelineResult> {
  let checked = 0;
  let newIncidents = 0;
  let updatedIncidents = 0;

  // Fetch Caltrans LCS from all relevant districts
  const districtSet = new Set<number>();
  for (const route of TRIP_ROUTES) {
    for (const d of ROUTE_DISTRICTS[route] || []) districtSet.add(d);
  }

  const lcsPromises = [...districtSet].map((d) => fetchLcs(d));
  const lcsResults = await Promise.all(lcsPromises);
  const allLcs = lcsResults.flat();
  const routeLcs = filterByRoute(allLcs, TRIP_ROUTES);
  checked += routeLcs.length;

  for (const record of routeLcs) {
    const result = await upsertLcsIncident(record);
    if (result === 'new') newIncidents++;
    else if (result === 'updated') updatedIncidents++;
  }

  // Fetch CHP KML
  const chpIncidents = await fetchChpKml();
  const tripChp = filterByBbox(chpIncidents, TRIP_BBOX);
  checked += tripChp.length;

  for (const incident of tripChp) {
    const result = await upsertChpIncident(incident);
    if (result === 'new') newIncidents++;
    else if (result === 'updated') updatedIncidents++;
  }

  return { checked, newIncidents, updatedIncidents };
}

async function upsertLcsIncident(record: LcsRecord): Promise<'new' | 'updated' | 'unchanged'> {
  const id = record.closureID;
  const beginLat = record.beginLatitude ? Number(record.beginLatitude) : null;
  const beginLng = record.beginLongitude ? Number(record.beginLongitude) : null;
  const endLat = record.endLatitude ? Number(record.endLatitude) : null;
  const endLng = record.endLongitude ? Number(record.endLongitude) : null;

  const startEpoch = record.closureStartEpoch ? Number(record.closureStartEpoch) * 1000 : null;
  const endEpoch = record.closureEndEpoch ? Number(record.closureEndEpoch) * 1000 : null;

  const existing = await sql`SELECT id, last_seen_at FROM incidents WHERE id = ${id}`;

  if (existing.length === 0) {
    await sql`
      INSERT INTO incidents (id, source, district, route, begin_lat, begin_lng, end_lat, end_lng,
        type_of_closure, type_of_work, lanes_closed, start_at, end_at, raw, affects_trip)
      VALUES (${id}, 'caltrans_lcs', ${null}, ${record.beginRoute},
        ${beginLat}, ${beginLng}, ${endLat}, ${endLng},
        ${record.typeOfClosure || null}, ${record.typeOfWork || null}, ${record.lanesClosed || null},
        ${startEpoch ? new Date(startEpoch).toISOString() : null},
        ${endEpoch ? new Date(endEpoch).toISOString() : null},
        ${JSON.stringify(record)}, ${true})
    `;
    return 'new';
  }

  await sql`UPDATE incidents SET last_seen_at = now() WHERE id = ${id}`;
  return 'updated';
}

async function upsertChpIncident(incident: ChpIncident): Promise<'new' | 'updated' | 'unchanged'> {
  const id = `chp-${incident.id}`;

  const existing = await sql`SELECT id FROM incidents WHERE id = ${id}`;

  if (existing.length === 0) {
    await sql`
      INSERT INTO incidents (id, source, route, begin_lat, begin_lng,
        type_of_closure, raw, affects_trip)
      VALUES (${id}, 'chp_chin', ${''}, ${incident.lat}, ${incident.lng},
        ${incident.type}, ${JSON.stringify(incident)}, ${true})
    `;
    return 'new';
  }

  await sql`UPDATE incidents SET last_seen_at = now() WHERE id = ${id}`;
  return 'updated';
}
