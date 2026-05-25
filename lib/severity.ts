import { generateObject } from 'ai';
import { gateway } from '@ai-sdk/gateway';
import { z } from 'zod/v4';

const SeveritySchema = z.object({
  severity: z.enum(['block', 'warn', 'info']),
  summary: z.string(),
  recommended_action: z.string(),
});

export type SeverityResult = z.infer<typeof SeveritySchema>;

export async function classifySeverity(
  incidentRaw: Record<string, unknown>
): Promise<SeverityResult> {
  try {
    const { object } = await generateObject({
      model: gateway('anthropic/claude-sonnet-4-5'),
      schema: SeveritySchema,
      prompt: `Given a Caltrans/CHP incident and a planned trip (Sacramento→LA on Jun 29 via SR-1, LA→Sacramento on Jul 1 via I-5), classify severity:
- block: full closure overlapping a trip day window, no quick alternate
- warn: 1-way control, lane closure, or full closure with <30 min detour
- info: minor or outside trip window

Return severity, a 1-sentence human-readable summary, and recommended_action.

Incident data:
${JSON.stringify(incidentRaw, null, 2)}`,
    });

    return object;
  } catch {
    return {
      severity: 'info',
      summary: 'Could not classify — treating as informational.',
      recommended_action: 'Monitor manually.',
    };
  }
}
