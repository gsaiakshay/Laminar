const API_BASE = import.meta.env.VITE_API_BASE ?? '';

export async function getVenues() {
  const res = await fetch(`${API_BASE}/api/venues`);
  if (!res.ok) return [];
  return res.json();
}

export async function getAlerts(limit = 100) {
  const res = await fetch(`${API_BASE}/api/alerts?limit=${limit}`);
  if (!res.ok) return [];
  return res.json();
}

export async function acknowledgeAlert(id: string) {
  await fetch(`${API_BASE}/api/alerts/${id}/ack`, { method: 'POST' });
}

export async function dismissAlert(id: string) {
  await fetch(`${API_BASE}/api/alerts/${id}`, { method: 'DELETE' });
}

// Lightweight SSE subscribe helper (returns unsubscribe function)
export function subscribeToAlerts(onMessage: (row: any) => void) {
  try {
    const es = new EventSource(`${API_BASE}/api/alerts/stream`);
    es.onmessage = (e) => {
      try { onMessage(JSON.parse(e.data)); } catch { }
    };
    es.onerror = () => es.close();
    return () => es.close();
  } catch {
    return () => {};
  }
}

export default { getVenues, getAlerts, acknowledgeAlert, dismissAlert, subscribeToAlerts };
import { supabase } from "@/lib/supabaseClient";
import { VenueRow, AlertRow, CrowdDataRow } from "@/types";

export async function getVenues(): Promise<VenueRow[]> {
  const { data, error } = await supabase.from("venues").select("*");
  if (error) throw error;
  return (data || []) as VenueRow[];
}

export async function getAlerts(limit = 100): Promise<AlertRow[]> {
  const { data, error } = await supabase.from("alerts").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data || []) as AlertRow[];
}

export async function getCrowdData(limit = 1000): Promise<CrowdDataRow[]> {
  const { data, error } = await supabase.from("crowd_data").select("*").order("recorded_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data || []) as CrowdDataRow[];
}
