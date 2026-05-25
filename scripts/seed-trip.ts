import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

async function seed() {
  const [owner] = await sql`SELECT id FROM users WHERE username = 'mohammad'`;
  if (!owner) throw new Error('Run seed-users.ts first');

  const [trip] = await sql`
    INSERT INTO trips (name, origin, destination, created_by)
    VALUES ('PCH June 2026', 'Sacramento, CA', 'Los Angeles, CA', ${owner.id})
    ON CONFLICT DO NOTHING
    RETURNING id
  `;

  const tripId = trip?.id;
  if (!tripId) {
    console.log('Trip already exists');
    return;
  }

  const days = [
    { index: 1, date: '2026-06-29', label: 'Sac → LA via PCH', routeSummary: 'CA-1, ~500 mi', startLat: 38.5816, startLng: -121.4944, endLat: 34.0522, endLng: -118.2437, arrival: '22:00' },
    { index: 2, date: '2026-06-30', label: 'LA Day', routeSummary: 'Los Angeles activities', startLat: 34.0522, startLng: -118.2437, endLat: 34.0522, endLng: -118.2437, arrival: null },
    { index: 3, date: '2026-07-01', label: 'LA → Sac via I-5 (you wrote Jun 31)', routeSummary: 'I-5, ~380 mi', startLat: 34.0522, startLng: -118.2437, endLat: 38.5816, endLng: -121.4944, arrival: '20:00' },
  ];

  for (const d of days) {
    await sql`
      INSERT INTO days (trip_id, day_index, date, label, route_summary, start_lat, start_lng, end_lat, end_lng, target_arrival_local)
      VALUES (${tripId}, ${d.index}, ${d.date}, ${d.label}, ${d.routeSummary}, ${d.startLat}, ${d.startLng}, ${d.endLat}, ${d.endLng}, ${d.arrival})
    `;
  }

  const allUsers = await sql`SELECT id FROM users`;
  for (const u of allUsers) {
    await sql`
      INSERT INTO trip_members (trip_id, user_id, role)
      VALUES (${tripId}, ${u.id}, ${u.id === owner.id ? 'owner' : 'editor'})
    `;
  }

  console.log('Seeded trip with 3 days and 3 members.');
}

seed().catch(console.error);
