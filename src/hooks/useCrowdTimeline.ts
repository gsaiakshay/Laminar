import { useEffect, useState } from "react";
import { getRecentCrowdData } from "@/lib/api";

export interface TimelinePoint {
  time: string;
  count: number;
  predicted: number;
}

export function useCrowdTimeline(points = 12) {
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const rows = await getRecentCrowdData(points * 5);
        if (!mounted) return;

        // Aggregate by minute buckets (most recent first)
        const byTime: Record<string, number[]> = {};
        for (const r of rows) {
          const t = r.recorded_at ? new Date(r.recorded_at) : new Date();
          const key = `${t.getHours().toString().padStart(2, "0")}:${t.getMinutes().toString().padStart(2, "0")}`;
          byTime[key] = byTime[key] || [];
          byTime[key].push(r.detected_count || 0);
        }

        const keys = Object.keys(byTime).slice(0, points).reverse();
        const result = keys.map((k) => {
          const arr = byTime[k] || [0];
          const avg = Math.round(arr.reduce((s, v) => s + v, 0) / arr.length);
          // naive predicted value: avg plus small random uplift
          const predicted = Math.round(avg * (1 + (Math.random() - 0.45) * 0.08));
          return { time: k, count: avg, predicted };
        });

        setTimeline(result.length ? result : Array.from({ length: points }).map((_, i) => ({ time: `${i}:00`, count: 0, predicted: 0 })));
      } catch {
        setTimeline(Array.from({ length: points }).map((_, i) => ({ time: `${i}:00`, count: 0, predicted: 0 })));
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, [points]);

  return { timeline, loading };
}

export default null;
