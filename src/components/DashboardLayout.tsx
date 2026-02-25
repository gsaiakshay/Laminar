import { Link, useLocation, useNavigate } from "react-router-dom";
import { Shield, LayoutDashboard, MapPin, Bell, BarChart3, Settings, Radio, Camera, FileText, Activity, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import NotificationCenter from "@/components/NotificationCenter";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/venues", label: "Venues", icon: MapPin },
  { path: "/cameras", label: "Cameras", icon: Camera },
  { path: "/analytics", label: "Analytics", icon: BarChart3 },
  { path: "/alerts", label: "Alerts", icon: Bell },
  { path: "/reports", label: "Reports", icon: FileText },
  { path: "/system-health", label: "System Health", icon: Activity },
  { path: "/settings", label: "Settings", icon: Settings },
];

import { forwardRef } from "react";

const DashboardLayout = forwardRef<HTMLDivElement, { children: React.ReactNode }>(({ children }, ref) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <div ref={ref} className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card/50 flex flex-col shrink-0">
        <div className="p-6 border-b border-border">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display font-bold text-foreground text-sm">GUARDIAN AI</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Command Center</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 space-y-3 border-t border-border">
          {/* User info */}
          {user && (
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{user.email}</p>
                <p className="text-[10px] text-muted-foreground">Operator</p>
              </div>
              <button onClick={handleSignOut} className="p-2 rounded-lg hover:bg-muted transition-colors" title="Sign out">
                <LogOut className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          )}
          <div className="glass rounded-lg p-3 flex items-center gap-3">
            <Radio className="w-4 h-4 text-success animate-pulse-glow" />
            <div>
              <p className="text-xs font-medium text-foreground">System Online</p>
              <p className="text-[10px] text-muted-foreground">Real-time monitoring active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {/* Top bar with notifications */}
        <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border px-6 py-2 flex items-center justify-end">
          <div className="relative">
            <NotificationCenter />
          </div>
        </div>
        {children}
      </main>
    </div>
  );
});

DashboardLayout.displayName = "DashboardLayout";

export default DashboardLayout;
