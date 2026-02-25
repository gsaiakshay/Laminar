import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, Loader2, TrendingUp, Users, ShieldAlert, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
// Venues will be fetched from API via getVenues()
import { getVenues, getAlerts } from "@/lib/api";
import ReactMarkdown from "react-markdown";

type AnalysisType = "risk_analysis" | "crowd_forecast" | "staff_recommendation" | "incident_report";

const analysisOptions: { type: AnalysisType; label: string; icon: any; description: string }[] = [
  { type: "risk_analysis", label: "Risk Analysis", icon: ShieldAlert, description: "AI assessment of current risk levels" },
  { type: "crowd_forecast", label: "Crowd Forecast", icon: TrendingUp, description: "Predict crowd levels for next 3 hours" },
  { type: "staff_recommendation", label: "Staff Deployment", icon: Briefcase, description: "Optimal staff allocation suggestions" },
  { type: "incident_report", label: "Incident Report", icon: Users, description: "Auto-generate incident report" },
];

const AIInsightsPanel = () => {
  const [loading, setLoading] = useState<AnalysisType | null>(null);
  const [results, setResults] = useState<Record<string, string>>({});

  const runAnalysis = async (type: AnalysisType) => {
    setLoading(type);
    try {
      let data: any;
      if (type === "risk_analysis") {
        const [venues, alerts] = await Promise.all([getVenues(), getAlerts(200)]);
        data = { venues, alerts };
      } else if (type === "crowd_forecast") {
        const venues = await getVenues();
        data = { timeline: [], venue: venues[0] ?? null };
      } else if (type === "staff_recommendation") {
        const venues = await getVenues();
        data = { venues };
      } else {
        const alerts = await getAlerts(200);
        data = alerts.filter((a: any) => a.severity === "critical");
      }

      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-analysis`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ type, data }),
      });

      if (!resp.ok) throw new Error("Analysis failed");
      const result = await resp.json();
      setResults((prev) => ({ ...prev, [type]: result.analysis }));
    } catch (e) {
      setResults((prev) => ({ ...prev, [type]: "Analysis failed. Please try again." }));
    }
    setLoading(null);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {analysisOptions.map((opt) => (
          <motion.div
            key={opt.type}
            className="glass rounded-xl p-5 border border-border"
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <opt.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-display font-semibold text-foreground">{opt.label}</h3>
                  <p className="text-xs text-muted-foreground">{opt.description}</p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => runAnalysis(opt.type)}
                disabled={loading === opt.type}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {loading === opt.type ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
              </Button>
            </div>

            {results[opt.type] && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-3 pt-3 border-t border-border"
              >
                <div className="prose prose-sm prose-invert max-w-none text-sm text-secondary-foreground [&_p]:my-1 [&_li]:my-0.5 [&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm max-h-64 overflow-auto">
                  <ReactMarkdown>{results[opt.type]}</ReactMarkdown>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
