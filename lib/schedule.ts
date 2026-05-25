interface Stop {
  id: string;
  scheduled_start: string;
  duration_min: number;
  anchor_stop_id: string | null;
  offset_min: number | null;
}

export function recomputeSchedule(stops: Stop[]): Map<string, string> {
  const updates = new Map<string, string>();
  const byId = new Map(stops.map((s) => [s.id, s]));

  for (const stop of stops) {
    if (stop.anchor_stop_id && stop.offset_min != null) {
      const anchor = byId.get(stop.anchor_stop_id);
      if (anchor) {
        const anchorEnd = new Date(anchor.scheduled_start);
        anchorEnd.setMinutes(anchorEnd.getMinutes() + anchor.duration_min + stop.offset_min);
        const newStart = anchorEnd.toISOString();
        if (newStart !== stop.scheduled_start) {
          updates.set(stop.id, newStart);
          stop.scheduled_start = newStart;
        }
      }
    }
  }

  return updates;
}
