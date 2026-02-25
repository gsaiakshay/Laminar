import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
// alerts will be provided by realtime hook and backend API
import { Bell, CheckCircle2, AlertTriangle, XCircle, Volume2, VolumeX, Filter, X, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRealtimeAlerts } from "@/hooks/useRealtimeAlerts";
import { motion, AnimatePresence } from "framer-motion";

const severityConfig = {
  info: { icon: Bell, dotClass: "bg-muted-foreground", label: "Info" },
  warning: { icon: AlertTriangle, dotClass: "bg-warning", label: "Warning" },
  critical: { icon: XCircle, dotClass: "bg-danger animate-pulse-glow", label: "Critical" },
};

const Alerts = () => {
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all");
  const { liveAlerts, acknowledgeAlert, dismissAlert, clearAll, soundEnabled, setSoundEnabled } = useRealtimeAlerts(true);

  // Use live alerts from the realtime hook (initial load handled there)
  const allAlerts = [...liveAlerts];
  const filtered = filter === "all" ? allAlerts : allAlerts.filter((a) => a.severity === filter);

  const criticalCount = allAlerts.filter((a) => a.severity === "critical").length;
  const warningCount = allAlerts.filter((a) => a.severity === "warning").length;

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Live Alerts</h1>
            <p className="text-sm text-muted-foreground">
              Real-time incident feed • {liveAlerts.length} live alerts
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-danger animate-pulse-glow" /> {criticalCount} Critical
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-warning" /> {warningCount} Warning
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="border-border text-foreground"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </Button>
            {liveAlerts.length > 0 && (
              <Button size="sm" variant="outline" onClick={clearAll} className="border-border text-foreground">
                Clear Live
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {(["all", "critical", "warning", "info"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === f
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Alert list */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((alert) => {
              const config = severityConfig[alert.severity];
              const isLive = alert.id.startsWith("live-");
              return (
                <motion.div
                  key={alert.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  className={`glass rounded-xl p-5 border flex items-start gap-4 ${
                    alert.severity === "critical" && !alert.acknowledged
                      ? "border-danger/30 glow-danger"
                      : alert.severity === "warning" && !alert.acknowledged
                      ? "border-warning/30"
                      : "border-border"
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full mt-1 shrink-0 ${config.dotClass}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-foreground">{alert.venueName}</h3>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                        alert.severity === "critical" ? "bg-danger/15 text-danger" :
                        alert.severity === "warning" ? "bg-warning/15 text-warning" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {config.label}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
                        {alert.type.replace("_", " ")}
                      </span>
                      {isLive && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary flex items-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-glow" />
                          LIVE
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-2">{alert.timestamp}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {alert.acknowledged ? (
                      <CheckCircle2 className="w-4 h-4 text-success" />
                    ) : isLive ? (
                      <>
                        <button onClick={() => acknowledgeAlert(alert.id)} className="p-1.5 rounded hover:bg-muted" title="Acknowledge">
                          <CheckCheck className="w-4 h-4 text-success" />
                        </button>
                        <button onClick={() => dismissAlert(alert.id)} className="p-1.5 rounded hover:bg-muted" title="Dismiss">
                          <X className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </>
                    ) : null}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Alerts;
