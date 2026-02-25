import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface DbAlert {
  id: string;
  venue_id: string;
  type: string;
  severity: string;
  message: string;
  acknowledged: boolean;
  created_at: string;
  venue_name?: string;
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<DbAlert[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    const { data, error } = await supabase
      .from("alerts")
      .select("*, venues(name)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (!error && data) {
      setAlerts(
        data.map((a: any) => ({
          ...a,
          venue_name: a.venues?.name || "Unknown",
        }))
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAlerts();

    const channel = supabase
      .channel("alerts-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "alerts" }, () => {
        fetchAlerts();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const acknowledgeAlert = useCallback(async (id: string) => {
    await supabase.from("alerts").update({ acknowledged: true }).eq("id", id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
  }, []);

  return { alerts, loading, acknowledgeAlert, refetch: fetchAlerts };
}
