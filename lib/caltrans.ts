import { z } from 'zod/v4';

const LcsRecordSchema = z.object({
  closureID: z.string(),
  logNumber: z.string().optional(),
  beginRoute: z.string(),
  beginRouteSuffix: z.string().optional(),
  beginPostmilePrefix: z.string().optional(),
  beginPostmile: z.union([z.string(), z.number()]).optional(),
  beginLatitude: z.union([z.string(), z.number()]).optional(),
  beginLongitude: z.union([z.string(), z.number()]).optional(),
  beginLocationName: z.string().optional(),
  beginNearbyPlace: z.string().optional(),
  endLatitude: z.union([z.string(), z.number()]).optional(),
  endLongitude: z.union([z.string(), z.number()]).optional(),
  closureStartDate: z.string().optional(),
  closureStartTime: z.string().optional(),
  closureStartEpoch: z.union([z.string(), z.number()]).optional(),
  closureEndDate: z.string().optional(),
  closureEndTime: z.string().optional(),
  closureEndEpoch: z.union([z.string(), z.number()]).optional(),
  isClosureEndIndefinite: z.union([z.string(), z.boolean()]).optional(),
  facility: z.string().optional(),
  typeOfClosure: z.string().optional(),
  typeOfWork: z.string().optional(),
  lanesClosed: z.string().optional(),
  totalExistingLanes: z.union([z.string(), z.number()]).optional(),
  travelFlowDirection: z.string().optional(),
  isChinReportable: z.union([z.string(), z.boolean()]).optional(),
});

export type LcsRecord = z.infer<typeof LcsRecordSchema>;

const DISTRICT_URLS: Record<number, string> = {
  3: 'https://cwwp2.dot.ca.gov/data/d3/lcs/lcsStatusD03.json',
  4: 'https://cwwp2.dot.ca.gov/data/d4/lcs/lcsStatusD04.json',
  5: 'https://cwwp2.dot.ca.gov/data/d5/lcs/lcsStatusD05.json',
  6: 'https://cwwp2.dot.ca.gov/data/d6/lcs/lcsStatusD06.json',
  7: 'https://cwwp2.dot.ca.gov/data/d7/lcs/lcsStatusD07.json',
  10: 'https://cwwp2.dot.ca.gov/data/d10/lcs/lcsStatusD10.json',
};

export async function fetchLcs(district: number): Promise<LcsRecord[]> {
  const url = DISTRICT_URLS[district];
  if (!url) return [];

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) return [];

  const data = await res.json();

  const closures = data?.closures || data?.data || data;
  if (!Array.isArray(closures)) return [];

  const results: LcsRecord[] = [];
  for (const raw of closures) {
    const parsed = LcsRecordSchema.safeParse(raw);
    if (parsed.success) results.push(parsed.data);
  }

  return results;
}

export function filterByRoute(records: LcsRecord[], routes: string[]): LcsRecord[] {
  const routeSet = new Set(routes.map((r) => r.toUpperCase().replace('SR-', '').replace('I-', '')));
  return records.filter((r) => {
    const route = r.beginRoute.toUpperCase().replace('SR-', '').replace('I-', '');
    return routeSet.has(route);
  });
}

export { DISTRICT_URLS };
