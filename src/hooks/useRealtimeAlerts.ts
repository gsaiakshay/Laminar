import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  getAlerts,
  subscribeToAlerts,
  acknowledgeAlert as apiAcknowledge,
  dismissAlert as apiDismiss,
} from "@/lib/api";

interface Alert {
  id: number;
  venue_id: number;
  message: string;
  created_at: string;
  severity?: "info" | "warning" | "critical";
  acknowledged?: boolean;
}

export const requestNotificationPermission = async () => {
  if ("Notification" in window && Notification.permission === "default") {
    await Notification.requestPermission();
  }
};

export function useRealtimeAlerts(enabled = true) {
  const [liveAlerts, setLiveAlerts] = useState<Alert[]>([]);

  const acknowledgeAlert = useCallback(async (id: number) => {
    try {
      await apiAcknowledge(String(id));
      setLiveAlerts((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, acknowledged: true } : a
        )
      );
    } catch {}
  }, []);

  const dismissAlert = useCallback(async (id: number) => {
    try {
      await apiDismiss(String(id));
      setLiveAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch {}
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let mounted = true;

    getAlerts()
      .then((rows) => {
        if (!mounted) return;
        setLiveAlerts(rows as Alert[]);
      })
      .catch(() => {});

    const unsub = subscribeToAlerts((row: any) => {
      const newAlert: Alert = {
        id: row.id,
        venue_id: row.venue_id,
        message: row.message,
        created_at: row.created_at,
        severity: row.severity ?? "info",
      };

      setLiveAlerts((prev) => [newAlert, ...prev].slice(0, 100));

      if (newAlert.severity === "critical")
        toast.error(newAlert.message);
      else if (newAlert.severity === "warning")
        toast.warning(newAlert.message);
      else toast.info(newAlert.message);
    });

    return () => {
      mounted = false;
      unsub && unsub();
    };
  }, [enabled]);

  return {
    liveAlerts,
    acknowledgeAlert,
    dismissAlert,
  };
}
