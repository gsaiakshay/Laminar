import { useEffect, useState, useCallback } from "react";
import {
  getAlerts,
  acknowledgeAlert as apiAcknowledge,
  dismissAlert as apiDismiss,
} from "@/lib/api";

export interface DbAlert {
  id: number;
  venue_id: number;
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
    try {
      const data = await getAlerts();
      setAlerts(data);
    } catch (error) {
      console.error("Error fetching alerts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const acknowledgeAlert = useCallback(async (id: number) => {
    try {
      await apiAcknowledge(String(id));
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, acknowledged: true } : a
        )
      );
    } catch (error) {
      console.error("Error acknowledging alert:", error);
    }
  }, []);

  const dismissAlert = useCallback(async (id: number) => {
    try {
      await apiDismiss(String(id));
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (error) {
      console.error("Error dismissing alert:", error);
    }
  }, []);

  return {
    alerts,
    loading,
    acknowledgeAlert,
    dismissAlert,
    refetch: fetchAlerts,
  };
}
