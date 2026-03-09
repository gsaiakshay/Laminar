import DashboardLayout from "@/components/DashboardLayout";
import StatusBadge from "@/components/StatusBadge";
import VenueMap from "@/components/VenueMap";
import { useVenues } from "@/hooks/useVenues";
import { Camera, MapPin, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const Venues = () => {
  const { venues, loading } = useVenues();

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Venues</h1>
          <p className="text-sm text-muted-foreground">Monitor all connected locations</p>
        </div>

        {/* Map */}
        {!loading && venues.length > 0 && <VenueMap venues={venues} />}

        {/* Venue cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-48 rounded-xl" />)
          ) : (
            venues.map((venue) => {
              const utilization = Math.round((venue.current_count / venue.capacity) * 100);
              return (
                <div key={venue.id} className="glass rounded-xl p-6 border border-border hover:glow-primary transition-shadow duration-500">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-display font-semibold text-foreground">{venue.name}</h3>
                      <div className="flex items-center gap-1.5 mt-1">
                        <MapPin className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{venue.location}</span>
                      </div>
                    </div>
                    <StatusBadge status={venue.risk_level} />
                  </div>

                  {/* Utilization bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-muted-foreground">Capacity</span>
                      <span className="text-xs font-medium text-foreground">{utilization}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          utilization > 90 ? "bg-danger" :
                          utilization > 70 ? "bg-warning" :
                          utilization > 50 ? "bg-accent" : "bg-success"
                        }`}
                        style={{ width: `${Math.min(100, utilization)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-xs">
                      <Users className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {(venue.current_count ?? 0).toLocaleString()} / {(venue.capacity ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Camera className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {(venue.active_cameras ?? 0) / (venue.total_cameras ?? 0)} active
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Venues;
