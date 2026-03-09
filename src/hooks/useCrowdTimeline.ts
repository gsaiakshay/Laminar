import { useEffect, useState } from "react";
import { subscribeToAnalytics } from "@/lib/api";

export interface TimelinePoint {
  time: string;
  count: number;
  predicted: number;
}

export function useCrowdTimeline(points = 12) {

  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const unsubscribe = subscribeToAnalytics((data: any[]) => {

      const result = data.slice(-points).map((r, i) => ({
        time: `T-${points - i}`,
        count: r.count ?? 0,
        predicted: r.count ?? 0
      }));

      setTimeline(result);
      setLoading(false);

    });

    return () => unsubscribe();

  }, [points]);

  return { timeline, loading };

}
