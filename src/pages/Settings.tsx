import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Bell, Camera, Shield, Sliders, Save, Mail, MessageSquare, Smartphone } from "lucide-react";

const Settings = () => {
  const [thresholds, setThresholds] = useState({
    warningCapacity: 70,
    criticalCapacity: 90,
    growthRateAlert: 200,
    detectionFPS: 1,
    frameSize: 640,
  });

  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
    dashboard: true,
    emailAddress: "admin@guardian-ai.com",
    phone: "",
  });

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">Configure system behavior and alert thresholds</p>
        </div>

        {/* Alert Thresholds */}
        <div className="glass rounded-xl p-6 border border-border">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-warning/10 flex items-center justify-center">
              <Sliders className="w-4 h-4 text-warning" />
            </div>
            <h2 className="font-display font-semibold text-foreground">Alert Thresholds</h2>
          </div>

          <div className="space-y-5">
            {[
              { key: "warningCapacity", label: "Warning Capacity (%)", min: 50, max: 95, desc: "Trigger warning when venue reaches this % of capacity" },
              { key: "criticalCapacity", label: "Critical Capacity (%)", min: 70, max: 100, desc: "Trigger critical alert at this % capacity" },
              { key: "growthRateAlert", label: "Growth Rate Alert (people/min)", min: 50, max: 500, desc: "Alert when crowd grows faster than this rate" },
            ].map((item) => (
              <div key={item.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-foreground">{item.label}</label>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <span className="text-sm font-display font-bold text-primary">
                    {thresholds[item.key as keyof typeof thresholds]}
                  </span>
                </div>
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  value={thresholds[item.key as keyof typeof thresholds]}
                  onChange={(e) => setThresholds((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))}
                  className="w-full accent-primary h-2 rounded-lg appearance-none bg-muted"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Detection Settings */}
        <div className="glass rounded-xl p-6 border border-border">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Camera className="w-4 h-4 text-primary" />
            </div>
            <h2 className="font-display font-semibold text-foreground">Detection Engine</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Frame Sample Rate (FPS)</label>
              <select
                value={thresholds.detectionFPS}
                onChange={(e) => setThresholds((prev) => ({ ...prev, detectionFPS: Number(e.target.value) }))}
                className="w-full bg-muted text-foreground rounded-lg px-3 py-2 text-sm border border-border"
              >
                <option value={0.5}>0.5 FPS (Low CPU)</option>
                <option value={1}>1 FPS (Recommended)</option>
                <option value={2}>2 FPS (High Accuracy)</option>
                <option value={5}>5 FPS (Real-time)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Frame Resize</label>
              <select
                value={thresholds.frameSize}
                onChange={(e) => setThresholds((prev) => ({ ...prev, frameSize: Number(e.target.value) }))}
                className="w-full bg-muted text-foreground rounded-lg px-3 py-2 text-sm border border-border"
              >
                <option value={320}>320px (Fastest)</option>
                <option value={640}>640px (Balanced)</option>
                <option value={1280}>1280px (Best Detection)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="glass rounded-xl p-6 border border-border">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
              <Bell className="w-4 h-4 text-success" />
            </div>
            <h2 className="font-display font-semibold text-foreground">Notifications</h2>
          </div>

          <div className="space-y-4">
            {[
              { key: "dashboard", label: "Dashboard Alerts", icon: Shield, desc: "Show alerts in command center" },
              { key: "email", label: "Email Notifications", icon: Mail, desc: "Send alerts via email" },
              { key: "sms", label: "SMS Alerts", icon: MessageSquare, desc: "Send critical alerts via SMS" },
              { key: "push", label: "Push Notifications", icon: Smartphone, desc: "Browser push notifications" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
                <button
                  onClick={() => setNotifications((prev) => ({ ...prev, [item.key]: !prev[item.key as keyof typeof notifications] }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    notifications[item.key as keyof typeof notifications] ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-foreground transition-transform ${
                      notifications[item.key as keyof typeof notifications] ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}

            {notifications.email && (
              <div className="pt-2 space-y-2">
                <label className="text-sm font-medium text-foreground">Email Address</label>
                <input
                  type="email"
                  value={notifications.emailAddress}
                  onChange={(e) => setNotifications((prev) => ({ ...prev, emailAddress: e.target.value }))}
                  className="w-full bg-muted text-foreground rounded-lg px-3 py-2 text-sm border border-border focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            )}
          </div>
        </div>

        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
          <Save className="w-4 h-4" /> Save Configuration
        </Button>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
