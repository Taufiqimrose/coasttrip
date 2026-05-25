import { NextRequest, NextResponse } from 'next/server';
import { after } from 'next/server';
import { runIncidentPipeline } from '@/lib/incident-pipeline';
import { classifySeverity } from '@/lib/severity';
import { sendPush } from '@/lib/push';
import { sql } from '@/lib/db';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const expected = `Bearer ${process.env.CRON_SECRET}`;

  if (!process.env.CRON_SECRET || authHeader !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await runIncidentPipeline();

  // Run LLM classification + push in background so the HTTP response returns fast
  after(async () => {
    const newIncidents = await sql`
      SELECT * FROM incidents
      WHERE severity IS NULL AND affects_trip = true
      ORDER BY first_seen_at DESC
      LIMIT 20
    `;

    let pushed = 0;

    for (const incident of newIncidents) {
      const raw = typeof incident.raw === 'string' ? JSON.parse(incident.raw) : incident.raw;
      const classification = await classifySeverity(raw);

      await sql`
        UPDATE incidents
        SET severity = ${classification.severity},
            llm_summary = ${classification.summary}
        WHERE id = ${incident.id}
      `;

      if (classification.severity === 'block' || classification.severity === 'warn') {
        const users = await sql`
          SELECT u.id, u.push_subscription FROM users u
          JOIN trip_members tm ON tm.user_id = u.id
          WHERE u.push_subscription IS NOT NULL
        `;

        for (const user of users) {
          const sub = typeof user.push_subscription === 'string'
            ? JSON.parse(user.push_subscription)
            : user.push_subscription;

          const title = classification.severity === 'block'
            ? `🚫 ${incident.route || 'Highway'} closure`
            : `⚠️ ${incident.route || 'Highway'} alert`;

          const ok = await sendPush(sub, {
            title,
            body: classification.summary,
            url: '/day/1',
            tag: `incident-${incident.id}`,
            renotify: true,
          });

          if (ok) {
            await sql`
              INSERT INTO notifications (user_id, incident_id, title, body, delivered)
              VALUES (${user.id}, ${incident.id}, ${title}, ${classification.summary}, ${true})
            `;
            pushed++;
          }
        }
      }
    }

    console.log(`[hwy1 cron] Classified ${newIncidents.length} incidents, pushed ${pushed} notifications`);
  });

  return NextResponse.json({
    checked: result.checked,
    new: result.newIncidents,
    updated: result.updatedIncidents,
  });
}
