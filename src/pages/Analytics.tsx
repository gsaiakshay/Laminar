import DashboardLayout from "@/components/DashboardLayout";
import AIInsightsPanel from "@/components/AIInsightsPanel";
import PredictionPanel from "@/components/PredictionPanel";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { useVenues } from "@/hooks/useVenues";
import { useAlerts } from "@/hooks/useAlerts";
import { useCrowdTimeline } from "@/hooks/useCrowdTimeline";
import { Brain } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const weeklyData = [
  { day: "Mon", crowd: 32000, alerts: 8, risk: 45 },
  { day: "Tue", crowd: 28000, alerts: 5, risk: 38 },
  { day: "Wed", crowd: 35000, alerts: 12, risk: 55 },
  { day: "Thu", crowd: 31000, alerts: 7, risk: 42 },
  { day: "Fri", crowd: 42000, alerts: 18, risk: 68 },
  { day: "Sat", crowd: 55000, alerts: 25, risk: 78 },
  { day: "Sun", crowd: 48000, alerts: 15, risk: 62 },
];

const riskDistribution = [
  { name: "Low", value: 35, color: "hsl(152, 70%, 45%)" },
  { name: "Medium", value: 30, color: "hsl(38, 95%, 55%)" },
  { name: "High", value: 25, color: "hsl(25, 90%, 55%)" },
  { name: "Critical", value: 10, color: "hsl(0, 72%, 55%)" },
];

const Analytics = () => {
  const { venues, loading } = useVenues();
  const { timeline } = useCrowdTimeline(12);

  const venueComparison = venues.map((v) => ({
    name: v.name.split(" ").slice(0, 2).join(" "),
    utilization: Math.round((v.current_count / v.capacity) * 100),
    capacity: v.capacity,
    current: v.current_count,
  }));

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">Trends, predictions, and AI-powered insights</p>
        </div>

        {/* AI Insights */}
        <div className="glass rounded-xl p-6 border border-border">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Brain className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-foreground">AI Intelligence</h2>
              <p className="text-xs text-muted-foreground">Powered by Guardian AI</p>
            </div>
          </div>
          <AIInsightsPanel />
        </div>

        <PredictionPanel />

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass rounded-xl p-6 border border-border">
            <h3 className="font-display font-semibold text-foreground mb-4">Weekly Crowd Trends</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="weekCrowd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(187, 90%, 52%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(187, 90%, 52%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                <XAxis dataKey="day" stroke="hsl(215, 20%, 55%)" fontSize={11} />
                <YAxis stroke="hsl(215, 20%, 55%)" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(222, 40%, 10%)", border: "1px solid hsl(222, 30%, 20%)", borderRadius: "8px", fontSize: "12px" }} />
                <Area type="monotone" dataKey="crowd" stroke="hsl(187, 90%, 52%)" fill="url(#weekCrowd)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="glass rounded-xl p-6 border border-border">
            <h3 className="font-display font-semibold text-foreground mb-4">Risk Distribution</h3>
            <div className="flex items-center">
              <ResponsiveContainer width="60%" height={250}>
                <PieChart>
                  <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                    {riskDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "hsl(222, 40%, 10%)", border: "1px solid hsl(222, 30%, 20%)", borderRadius: "8px", fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {riskDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                    <span className="text-xs font-semibold text-foreground ml-auto">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Venue comparison from real DB */}
        <div className="glass rounded-xl p-6 border border-border">
          <h3 className="font-display font-semibold text-foreground mb-4">Venue Utilization (Live)</h3>
          {loading ? (
            <Skeleton className="h-[300px] rounded-lg" />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={venueComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                <XAxis dataKey="name" stroke="hsl(215, 20%, 55%)" fontSize={10} />
                <YAxis stroke="hsl(215, 20%, 55%)" fontSize={11} />
                <Tooltip contentStyle={{ background: "hsl(222, 40%, 10%)", border: "1px solid hsl(222, 30%, 20%)", borderRadius: "8px", fontSize: "12px" }} />
                <Bar dataKey="utilization" fill="hsl(187, 90%, 52%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Weekly Risk */}
        <div className="glass rounded-xl p-6 border border-border">
          <h3 className="font-display font-semibold text-foreground mb-4">Weekly Risk Score & Alerts</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
              <XAxis dataKey="day" stroke="hsl(215, 20%, 55%)" fontSize={11} />
              <YAxis stroke="hsl(215, 20%, 55%)" fontSize={11} />
              <Tooltip contentStyle={{ background: "hsl(222, 40%, 10%)", border: "1px solid hsl(222, 30%, 20%)", borderRadius: "8px", fontSize: "12px" }} />
              <Line type="monotone" dataKey="risk" stroke="hsl(0, 72%, 55%)" strokeWidth={2} dot={{ r: 4, fill: "hsl(0, 72%, 55%)" }} />
              <Line type="monotone" dataKey="alerts" stroke="hsl(38, 95%, 55%)" strokeWidth={2} dot={{ r: 4, fill: "hsl(38, 95%, 55%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
