import { useEffect, useState } from "react";
import { startDetection, getDetectionStatus, subscribeToLiveDetection } from "@/lib/api";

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

  const [cameras, setCameras] = useState<LiveCamera[]>([
    {
      id: "1",
      name: "Entrance Camera",
      location: "Gate",
      status: "online",
      peopleCount: 0,
      riskLevel: "low",
      fps: 1,
      detections: 0,
      confidence: 0.9,
      trend: "stable",
    },
    {
      id: "2",
      name: "Lobby Camera",
      location: "Main Hall",
      status: "online",
      peopleCount: 0,
      riskLevel: "low",
      fps: 1,
      detections: 0,
      confidence: 0.9,
      trend: "stable",
    },
    {
      id: "3",
      name: "Parking Camera",
      location: "Parking",
      status: "online",
      peopleCount: 0,
      riskLevel: "low",
      fps: 1,
      detections: 0,
      confidence: 0.9,
      trend: "stable",
    }
  ]);

  async function runDetection(cameraId: number) {
    try {

      const { task_id } = await startDetection(cameraId);

      const interval = setInterval(async () => {

        const status = await getDetectionStatus(task_id);

        if (status.status === "completed") {

          clearInterval(interval);

          const result = status?.result || {};

          console.log("Detection result:", result);

          const count = result.people_detected ?? 0;

          const riskLevel =
            count > 500
              ? "critical"
              : count > 300
              ? "high"
              : count > 150
              ? "medium"
              : "low";

          setCameras((prev) =>
            prev.map((c) =>
              c.id === String(cameraId)
                ? {
                    ...c,
                    peopleCount: count,
                    detections: count,
                    confidence: 0.9,
                    riskLevel,
                    trend:
                      count > c.peopleCount
                        ? "rising"
                        : count < c.peopleCount
                        ? "falling"
                        : "stable"
                  }
                : c
            )
          );

        }

        if (status.status === "failed") {
          clearInterval(interval);
        }

      }, 2000);

    } catch (err) {
      console.error("Detection failed:", err);
    }
  }

  useEffect(() => {

    const unsubscribe = subscribeToLiveDetection((data) => {

      console.log("Live detection update:", data);

      const count = data?.people_detected ?? 0;

      if (data?.alert) {
        console.warn("🚨 ALERT:", data.alert);
      }

      setCameras((prev) =>
        prev.map((cam) =>
          cam.id === "1"
            ? {
                ...cam,
                peopleCount: count,
                detections: count,
                riskLevel: (data?.risk_level ?? "LOW").toLowerCase() as
                  "low" | "medium" | "high" | "critical",
                trend: count > cam.peopleCount ? "rising" : "stable"
              }
            : cam
        )
      );

    });

    return () => unsubscribe();

  }, []);

  const totalDetections = cameras.reduce(
    (sum, cam) => sum + (cam.peopleCount || 0),
    0
  );

  const onlineCount = cameras.filter((c) => c.status === "online").length;

  return {
    cameras,
    totalDetections,
    onlineCount,
    totalCameras: cameras.length,
    runDetection
  };
}
