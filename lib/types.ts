export interface Stop {
  id: string;
  kind: string;
  name: string;
  lat: number;
  lng: number;
  scheduled_start: string;
  duration_min: number;
  metadata: Record<string, unknown>;
  created_by: string | null;
}

export interface MarkerData {
  id?: string;
  lat: number;
  lng: number;
  label: string;
  kind: string;
}
