import { Users, Camera, AlertTriangle, Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/StatCard";
import RiskGauge from "@/components/RiskGauge";
import StatusBadge from "@/components/StatusBadge";
import { useVenues } from "@/hooks/useVenues";
import { useAlerts } from "@/hooks/useAlerts";
import { Skeleton } from "@/components/ui/skeleton";
import { useCrowdTimeline } from "@/hooks/useCrowdTimeline";

const Dashboard = () => {
  const { venues, loading: venuesLoading, totalPeople, totalCameras, activeCameras } = useVenues();
  const { alerts, loading: alertsLoading } = useAlerts();
  const { timeline, loading: timelineLoading } = useCrowdTimeline(12);

  const criticalAlerts = alerts.filter((a) => a.severity === "critical").length;

  // Risk gauges from live venue data
  const riskVenues = [...venues]
    .sort((a, b) => {
      const order = { critical: 4, high: 3, medium: 2, low: 1 };
      return (order[b.risk_level] || 0) - (order[a.risk_level] || 0);
    })
    .slice(0, 4);

  const riskToScore = (v: typeof venues[0]) => Math.round((v.current_count / v.capacity) * 100);

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Command Center</h1>
            <p className="text-sm text-muted-foreground">Real-time crowd intelligence overview</p>
          </div>
          <div className="flex items-center gap-2 glass rounded-lg px-3 py-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse-glow" />
            <span className="text-xs text-muted-foreground">Live • Real-time</span>
          </div>
        </div>

        {/* Stats */}
        {venuesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Users} label="People Monitored" value={totalPeople.toLocaleString()} subtitle="Across all venues" variant="primary" />
            <StatCard icon={Camera} label="Active Cameras" value={`${activeCameras}/${totalCameras}`} subtitle={`${totalCameras > 0 ? ((activeCameras / totalCameras) * 100).toFixed(1) : 0}% online`} variant="success" />
            <StatCard icon={AlertTriangle} label="Alerts Today" value={alerts.length} subtitle={`${criticalAlerts} critical`} variant="warning" />
            <StatCard icon={Activity} label="Venues Monitored" value={venues.length} subtitle="Active locations" variant="danger" />
          </div>
        )}

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart */}
          <div className="lg:col-span-2 glass rounded-xl p-6 border border-border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display font-semibold text-foreground">Crowd Timeline</h3>
                <p className="text-xs text-muted-foreground">
                  {venues[0]?.name || "Loading..."} — Today
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-primary rounded" />
                  <span className="text-muted-foreground">Actual</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-accent rounded" />
                  <span className="text-muted-foreground">Predicted</span>
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={timeline}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(187, 90%, 52%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(187, 90%, 52%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(38, 95%, 55%)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(38, 95%, 55%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                <XAxis dataKey="time" stroke="hsl(215, 20%, 55%)" fontSize={11} />
                <YAxis stroke="hsl(215, 20%, 55%)" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(222, 40%, 10%)", border: "1px solid hsl(222, 30%, 20%)", borderRadius: "8px", fontSize: "12px" }} />
                <Area type="monotone" dataKey="count" stroke="hsl(187, 90%, 52%)" fill="url(#colorCount)" strokeWidth={2} />
                <Area type="monotone" dataKey="predicted" stroke="hsl(38, 95%, 55%)" fill="url(#colorPredicted)" strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Risk Gauges */}
          <div className="glass rounded-xl p-6 border border-border">
            <h3 className="font-display font-semibold text-foreground mb-6">Risk Overview</h3>
            {venuesLoading ? (
              <div className="grid grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                {riskVenues.map((v) => (
                  <RiskGauge key={v.id} value={riskToScore(v)} label={v.name.split(" ").slice(0, 2).join(" ")} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Venues + Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Venues */}
          <div className="glass rounded-xl p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-foreground">Active Venues</h3>
              <span className="text-xs text-muted-foreground">{venues.length} venues</span>
            </div>
            <div className="space-y-3">
              {venuesLoading ? (
                [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)
              ) : (
                venues.slice(0, 4).map((venue) => (
                  <div key={venue.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{venue.name}</p>
                      <p className="text-xs text-muted-foreground">{venue.location}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-3">
                      <div className="text-right">
                        <p className="text-sm font-display font-semibold text-foreground">
                          {Math.round((venue.current_count / venue.capacity) * 100)}%
                        </p>
                      </div>
                      <StatusBadge status={venue.risk_level} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="glass rounded-xl p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-foreground">Recent Alerts</h3>
              <span className="text-xs text-muted-foreground">{alerts.length} alerts</span>
            </div>
            <div className="space-y-3">
              {alertsLoading ? (
                [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)
              ) : (
                alerts.slice(0, 4).map((alert) => (
                  <div key={alert.id} className="flex gap-3 p-3 rounded-lg bg-muted/30">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      alert.severity === "critical" ? "bg-danger animate-pulse-glow" :
                      alert.severity === "warning" ? "bg-warning" : "bg-muted-foreground"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{alert.venue_name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {new Date(alert.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
