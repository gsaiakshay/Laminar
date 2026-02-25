import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Venue {
  id: string;
  name: string;
  location: string;
  location_lat: number;
  location_long: number;
  capacity: number;
  current_count: number;
  risk_level: "low" | "medium" | "high" | "critical";
  total_cameras: number;
  active_cameras: number;
  created_at: string;
  updated_at: string;
}

export function useVenues() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVenues = async () => {
    const { data, error } = await supabase
      .from("venues")
      .select("*")
      .order("name");
    if (!error && data) {
      setVenues(data as Venue[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchVenues();

    // Realtime subscription for venue updates
    const channel = supabase
      .channel("venues-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "venues" }, () => {
        fetchVenues();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const totalPeople = venues.reduce((s, v) => s + v.current_count, 0);
  const totalCameras = venues.reduce((s, v) => s + v.total_cameras, 0);
  const activeCameras = venues.reduce((s, v) => s + v.active_cameras, 0);

  return { venues, loading, totalPeople, totalCameras, activeCameras, refetch: fetchVenues };
}
