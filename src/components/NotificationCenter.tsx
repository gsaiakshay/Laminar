import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Volume2, VolumeX, BellOff, Trash2, CheckCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRealtimeAlerts, requestNotificationPermission } from "@/hooks/useRealtimeAlerts";

const NotificationCenter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    liveAlerts,
    acknowledgeAlert,
    dismissAlert,
    clearAll,
    soundEnabled,
    setSoundEnabled,
    pushEnabled,
    setPushEnabled,
  } = useRealtimeAlerts(true);

  const unacknowledged = liveAlerts.filter((a) => !a.acknowledged).length;

  const enablePush = async () => {
    await requestNotificationPermission();
    setPushEnabled(true);
  };

  return (
    <>
      {/* Bell trigger in header */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-muted transition-colors"
        whileTap={{ scale: 0.9 }}
      >
        <Bell className="w-5 h-5 text-muted-foreground" />
        {unacknowledged > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-danger text-danger-foreground text-[10px] font-bold flex items-center justify-center"
          >
            {unacknowledged > 9 ? "9+" : unacknowledged}
          </motion.span>
        )}
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute right-0 top-12 z-50 w-96 max-h-[500px] glass-strong rounded-xl border border-border overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="p-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-primary" />
                  <span className="text-sm font-display font-semibold text-foreground">Live Alerts</span>
                  {unacknowledged > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-danger/15 text-danger font-medium">
                      {unacknowledged} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-1.5 rounded hover:bg-muted transition-colors"
                    title={soundEnabled ? "Mute sounds" : "Enable sounds"}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 text-primary" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </button>
                  <button
                    onClick={pushEnabled ? () => setPushEnabled(false) : enablePush}
                    className="p-1.5 rounded hover:bg-muted transition-colors"
                    title={pushEnabled ? "Disable push" : "Enable push"}
                  >
                    {pushEnabled ? (
                      <Bell className="w-3.5 h-3.5 text-primary" />
                    ) : (
                      <BellOff className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </button>
                  {liveAlerts.length > 0 && (
                    <button onClick={clearAll} className="p-1.5 rounded hover:bg-muted transition-colors" title="Clear all">
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  )}
                </div>
              </div>

              {/* Alert list */}
              <div className="flex-1 overflow-auto max-h-[400px]">
                {liveAlerts.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No live alerts yet
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {liveAlerts.map((alert) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className={`p-3 flex items-start gap-3 hover:bg-muted/30 transition-colors ${
                          !alert.acknowledged ? "bg-muted/10" : ""
                        }`}
                      >
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          alert.severity === "critical" ? "bg-danger animate-pulse-glow" :
                          alert.severity === "warning" ? "bg-warning" : "bg-muted-foreground"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-foreground">{alert.venueName}</span>
                            <span className={`text-[9px] px-1 py-0.5 rounded ${
                              alert.severity === "critical" ? "bg-danger/15 text-danger" :
                              alert.severity === "warning" ? "bg-warning/15 text-warning" :
                              "bg-muted text-muted-foreground"
                            }`}>
                              {alert.severity}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{alert.message}</p>
                          <p className="text-[9px] text-muted-foreground mt-1">{alert.timestamp}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {!alert.acknowledged && (
                            <button onClick={() => acknowledgeAlert(alert.id)} className="p-1 rounded hover:bg-muted" title="Acknowledge">
                              <CheckCheck className="w-3 h-3 text-success" />
                            </button>
                          )}
                          <button onClick={() => dismissAlert(alert.id)} className="p-1 rounded hover:bg-muted" title="Dismiss">
                            <X className="w-3 h-3 text-muted-foreground" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default NotificationCenter;
