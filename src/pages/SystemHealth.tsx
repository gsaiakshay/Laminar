import DashboardLayout from "@/components/DashboardLayout";
import { Activity, Cpu, HardDrive, Wifi, Clock, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

const services = [
  { name: "Detection Engine (YOLOv8)", status: "healthy", latency: "45ms", uptime: "99.9%", icon: Cpu },
  { name: "Prediction Engine (LSTM)", status: "healthy", latency: "120ms", uptime: "99.7%", icon: Activity },
  { name: "Risk Engine", status: "healthy", latency: "8ms", uptime: "99.99%", icon: AlertTriangle },
  { name: "Database (PostgreSQL)", status: "healthy", latency: "3ms", uptime: "99.99%", icon: HardDrive },
  { name: "Redis Cache", status: "healthy", latency: "1ms", uptime: "99.95%", icon: HardDrive },
  { name: "WebSocket Server", status: "healthy", latency: "12ms", uptime: "99.8%", icon: Wifi },
  { name: "Camera Adapter Layer", status: "degraded", latency: "250ms", uptime: "98.5%", icon: Wifi },
  { name: "Notification Service", status: "healthy", latency: "85ms", uptime: "99.6%", icon: Clock },
];

const statusIcon = {
  healthy: <CheckCircle2 className="w-4 h-4 text-success" />,
  degraded: <AlertTriangle className="w-4 h-4 text-warning" />,
  down: <XCircle className="w-4 h-4 text-danger" />,
};

const SystemHealth = () => {
  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">System Health</h1>
          <p className="text-sm text-muted-foreground">Infrastructure monitoring and service status</p>
        </div>

        {/* Overall status */}
        <div className="glass rounded-xl p-6 border border-border flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-success" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-foreground">System Operational</h2>
            <p className="text-sm text-muted-foreground">7 of 8 services healthy • 1 degraded • Overall uptime: 99.7%</p>
          </div>
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service, i) => (
            <motion.div
              key={service.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`glass rounded-xl p-5 border ${
                service.status === "degraded" ? "border-warning/30" : service.status === "down" ? "border-danger/30" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                    <service.icon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <h3 className="text-sm font-display font-semibold text-foreground">{service.name}</h3>
                </div>
                {statusIcon[service.status as keyof typeof statusIcon]}
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Latency</p>
                  <p className="text-sm font-display font-semibold text-foreground">{service.latency}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Uptime</p>
                  <p className="text-sm font-display font-semibold text-foreground">{service.uptime}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Metrics */}
        <div className="glass rounded-xl p-6 border border-border">
          <h3 className="font-display font-semibold text-foreground mb-4">Resource Utilization</h3>
          <div className="space-y-4">
            {[
              { label: "CPU Usage", value: 34, color: "bg-primary" },
              { label: "Memory", value: 62, color: "bg-accent" },
              { label: "Disk I/O", value: 18, color: "bg-success" },
              { label: "Network Bandwidth", value: 45, color: "bg-primary" },
              { label: "GPU (Detection)", value: 0, color: "bg-muted-foreground", note: "CPU Mode" },
            ].map((metric) => (
              <div key={metric.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-muted-foreground">{metric.label}</span>
                  <span className="text-xs font-medium text-foreground">
                    {metric.value}% {metric.note && <span className="text-muted-foreground">({metric.note})</span>}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${metric.color}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.value}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SystemHealth;
