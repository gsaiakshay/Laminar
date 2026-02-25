import { useEffect, useRef } from "react";
import type { Venue } from "@/hooks/useVenues";

const RISK_COLORS: Record<string, string> = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#3b82f6",
  low: "#22c55e",
};

interface VenueMapProps {
  venues: Venue[];
}

const VenueMap = ({ venues }: VenueMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    let mounted = true;

    const initMap = async () => {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");

      if (!mounted || !mapRef.current || mapInstanceRef.current) return;

      const map = L.map(mapRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([20.5937, 78.9629], 5); // Center of India

      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;

      // Add venue markers
      venues.forEach((venue) => {
        if (!venue.location_lat || !venue.location_long) return;

        const color = RISK_COLORS[venue.risk_level] || "#22c55e";
        const utilization = Math.round((venue.current_count / venue.capacity) * 100);

        const icon = L.divIcon({
          className: "custom-marker",
          html: `
            <div style="
              width: 32px; height: 32px; border-radius: 50%;
              background: ${color}33; border: 2px solid ${color};
              display: flex; align-items: center; justify-content: center;
              color: ${color}; font-size: 10px; font-weight: bold;
              font-family: monospace; box-shadow: 0 0 12px ${color}66;
            ">${utilization}%</div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        L.marker([venue.location_lat, venue.location_long], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family: sans-serif; font-size: 12px; min-width: 180px;">
              <strong>${venue.name}</strong><br/>
              <span style="color: #888;">${venue.location}</span><br/><br/>
              <span>Crowd: <strong>${venue.current_count.toLocaleString()} / ${venue.capacity.toLocaleString()}</strong></span><br/>
              <span>Risk: <strong style="color: ${color};">${venue.risk_level.toUpperCase()}</strong></span><br/>
              <span>Cameras: ${venue.active_cameras}/${venue.total_cameras} active</span>
            </div>
          `);
      });
    };

    initMap();

    return () => {
      mounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [venues]);

  return (
    <div
      ref={mapRef}
      className="w-full h-[400px] rounded-xl overflow-hidden border border-border"
      style={{ background: "hsl(222 47% 6%)" }}
    />
  );
};

export default VenueMap;
