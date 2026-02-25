import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { getAlerts, subscribeToAlerts, acknowledgeAlert as apiAcknowledge, dismissAlert as apiDismiss } from "@/lib/api";

const alertTemplates = [
  { type: "overcrowding" as const, severity: "critical" as const, msg: (v: string) => `${v} has exceeded safe capacity. Immediate crowd control required.` },
  { type: "rapid_increase" as const, severity: "warning" as const, msg: (v: string) => `Rapid crowd influx detected at ${v}. Rate: ${Math.floor(200 + Math.random() * 300)} people/min.` },
  { type: "anomaly" as const, severity: "warning" as const, msg: (v: string) => `Unusual crowd movement pattern detected at ${v}. AI analysis triggered.` },
  { type: "threshold_breach" as const, severity: "critical" as const, msg: (v: string) => `${v} has breached ${Math.floor(85 + Math.random() * 15)}% capacity threshold.` },
  { type: "camera_offline" as const, severity: "info" as const, msg: (v: string) => `Camera CAM-${Math.floor(Math.random() * 48)} at ${v} went offline. Auto-reconnect initiated.` },
];

// Notification sound using Web Audio API
const playAlertSound = (severity: "info" | "warning" | "critical") => {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (severity === "critical") {
      osc.frequency.value = 880;
      osc.type = "square";
      gain.gain.value = 0.15;
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.value = 660;
        osc2.type = "square";
        gain2.gain.value = 0.15;
        osc2.start();
        osc2.stop(ctx.currentTime + 0.15);
      }, 200);
    } else if (severity === "warning") {
      osc.frequency.value = 660;
      osc.type = "triangle";
      gain.gain.value = 0.1;
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else {
      osc.frequency.value = 520;
      osc.type = "sine";
      gain.gain.value = 0.08;
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    }
  } catch {}
};

// Request browser push notification permission
export const requestNotificationPermission = async () => {
  if ("Notification" in window && Notification.permission === "default") {
    await Notification.requestPermission();
  }
};

const sendBrowserNotification = (title: string, body: string, severity: string) => {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, {
      body,
      icon: severity === "critical" ? "🚨" : severity === "warning" ? "⚠️" : "ℹ️",
      tag: `guardian-${Date.now()}`,
    });
  }
};

export function useRealtimeAlerts(enabled = true) {
  const [liveAlerts, setLiveAlerts] = useState<any[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(false);
  const counterRef = useRef(100);

  const acknowledgeAlert = useCallback((id: string) => {
    setLiveAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
    apiAcknowledge(id).catch(() => {});
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setLiveAlerts((prev) => prev.filter((a) => a.id !== id));
    apiDismiss(id).catch(() => {});
  }, []);

  const clearAll = useCallback(() => {
    setLiveAlerts([]);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Load initial alerts from Supabase
    let mounted = true;
    getAlerts()
      .then((rows) => {
        if (!mounted) return;
        setLiveAlerts(rows as Alert[]);
      })
      .catch(() => {});

    // Subscribe to realtime inserts
    const unsub = subscribeToAlerts((row) => {
      const newAlert = row as Alert;
      setLiveAlerts((prev) => [newAlert, ...prev].slice(0, 100));

      // Notifications
      if (newAlert.severity === "critical") toast.error(newAlert.message, { description: newAlert.venueName, duration: 6000 });
      else if (newAlert.severity === "warning") toast.warning(newAlert.message, { description: newAlert.venueName, duration: 4000 });
      else toast.info(newAlert.message, { description: newAlert.venueName, duration: 3000 });

      if (soundEnabled) playAlertSound(newAlert.severity);
      if (pushEnabled) sendBrowserNotification(`Guardian AI — ${newAlert.severity.toUpperCase()}`, newAlert.message, newAlert.severity);
    });

    return () => {
      mounted = false;
      unsub && unsub();
    };
  }, [enabled, soundEnabled, pushEnabled]);

  return {
    liveAlerts,
    acknowledgeAlert,
    dismissAlert,
    clearAll,
    soundEnabled,
    setSoundEnabled,
    pushEnabled,
    setPushEnabled,
  };
}
