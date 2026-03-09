import { useEffect, useState } from "react";
import { getVenues } from "@/lib/api";

export interface Venue {
  id: number;
  name: string;
  location: string;
  capacity: number;
  current_count: number;
  risk_level: "low" | "medium" | "high" | "critical";
  total_cameras: number;
  active_cameras: number;
}

export function useVenues() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVenues = async () => {
    try {
      const data = await getVenues();
      setVenues(data);
    } catch (error) {
      console.error("Error fetching venues:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const totalPeople = venues.reduce((s, v) => s + (v.current_count || 0), 0);
  const totalCameras = venues.reduce((s, v) => s + (v.total_cameras || 0), 0);
  const activeCameras = venues.reduce((s, v) => s + (v.active_cameras || 0), 0);

  return {
    venues,
    loading,
    totalPeople,
    totalCameras,
    activeCameras,
    refetch: fetchVenues,
  };
}
