import { useState, useEffect } from "react";
import { getVenues, getLatestCameraStates, subscribeToCrowdData } from "@/lib/api";

export interface LiveCamera {
  id: string;
  name: string;
  location: string;
  status: "online" | "offline";
  peopleCount: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  fps: number;
  detections: number;
  confidence: number;
  trend: "rising" | "falling" | "stable";
}
export function useLiveDetection() {
  const [cameras, setCameras] = useState<LiveCamera[]>([]);

  useEffect(() => {
    let mounted = true;

    // Load venues to map venue ids to names/capacities
    getVenues()
      .then((venues) => {
        if (!mounted) return;

        // Load latest camera states from recent crowd_data
        return getLatestCameraStates().then((states) => {
          if (!mounted) return;

          const mapped = states.map((s: any) => {
            const venue = venues.find((v: any) => v.id === s.venue_id);
            const cap = venue?.capacity ?? 500;
            const count = s.detected_count ?? 0;
            const ratio = cap > 0 ? count / cap : 0;
            const riskLevel: any = ratio > 0.9 ? "critical" : ratio > 0.7 ? "high" : ratio > 0.4 ? "medium" : "low";

            return {
              id: s.camera_id,
              name: s.camera_id,
              location: venue?.name ?? s.venue_id,
              status: "online",
              peopleCount: count,
              riskLevel,
              fps: 1,
              detections: count,
              confidence: s.confidence ?? 0.85,
              trend: "stable",
            } as LiveCamera;
          });

          setCameras(mapped);
        });
      })
      .catch(() => {});

    // Subscribe to live crowd data
    const unsub = subscribeToCrowdData((row: any) => {
      setCameras((prev) => {
        const found = prev.find((p) => p.id === row.camera_id);
        const count = row.detected_count ?? 0;
        const cap = prev.find((p) => p.id === row.camera_id)?.peopleCount ?? 500;
        const ratio = cap > 0 ? count / cap : 0;
        const riskLevel: any = ratio > 0.9 ? "critical" : ratio > 0.7 ? "high" : ratio > 0.4 ? "medium" : "low";

        if (found) {
          return prev.map((p) =>
            p.id === row.camera_id
              ? { ...p, peopleCount: count, detections: count, confidence: row.confidence ?? p.confidence, riskLevel, trend: count > p.peopleCount ? "rising" : count < p.peopleCount ? "falling" : "stable" }
              : p
          );
        }

        // New camera
        return [
          {
            id: row.camera_id,
            name: row.camera_id,
            location: row.venue_id ?? "unknown",
            status: "online",
            peopleCount: count,
            riskLevel,
            fps: 1,
            detections: count,
            confidence: row.confidence ?? 0.85,
            trend: "stable",
          },
          ...prev,
        ].slice(0, 200);
      });
    });

    return () => {
      mounted = false;
      unsub && unsub();
    };
  }, []);

  const totalDetections = cameras.reduce((s, c) => s + c.detections, 0);
  const onlineCount = cameras.filter((c) => c.status === "online").length;

  return { cameras, totalDetections, onlineCount, totalCameras: cameras.length };
}
