import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { FileText, Download, Loader2, Calendar, Brain } from "lucide-react";
import ReactMarkdown from "react-markdown";

const Reports = () => {
  const [generating, setGenerating] = useState<string | null>(null);
  const [reports, setReports] = useState<{ id: string; title: string; content: string; date: string }[]>([]);

  const generateReport = async (type: string) => {
    setGenerating(type);
    try {
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-analysis`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          type: "incident_report",
          data: {
            reportType: type,
            date: new Date().toISOString(),
            venues: [
              { name: "Central Railway Station", avgCrowd: 3200, peakCrowd: 4500, riskEvents: 3, peakTime: "17:30" },
              { name: "Tirumala Temple", avgCrowd: 2600, peakCrowd: 2900, riskEvents: 8, peakTime: "10:00" },
              { name: "Wankhede Stadium", avgCrowd: 25000, peakCrowd: 28500, riskEvents: 5, peakTime: "19:45" },
            ],
            totalAlerts: 23,
            criticalAlerts: 3,
            anomalies: 2,
          },
        }),
      });

      if (!resp.ok) throw new Error("Failed");
      const result = await resp.json();
      setReports((prev) => [
        {
          id: Date.now().toString(),
          title: type === "daily" ? "Daily Operations Report" : type === "weekly" ? "Weekly Trend Analysis" : "Incident Report",
          content: result.analysis,
          date: new Date().toLocaleDateString(),
        },
        ...prev,
      ]);
    } catch {
      // ignore
    }
    setGenerating(null);
  };

  const downloadReport = (report: { title: string; content: string; date: string }) => {
    const blob = new Blob([`# ${report.title}\nDate: ${report.date}\n\n${report.content}`], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.title.replace(/\s+/g, "-").toLowerCase()}-${report.date}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Reports</h1>
            <p className="text-sm text-muted-foreground">AI-generated operational reports</p>
          </div>
        </div>

        {/* Generate buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { type: "daily", label: "Daily Report", desc: "Today's operations summary" },
            { type: "weekly", label: "Weekly Analysis", desc: "7-day trend analysis" },
            { type: "incident", label: "Incident Report", desc: "Critical event documentation" },
          ].map((item) => (
            <button
              key={item.type}
              onClick={() => generateReport(item.type)}
              disabled={generating === item.type}
              className="glass rounded-xl p-6 border border-border text-left hover:glow-primary transition-shadow duration-500 disabled:opacity-50"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  {generating === item.type ? (
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  ) : (
                    <Brain className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground text-sm">{item.label}</h3>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <p className="text-xs text-primary mt-2">
                {generating === item.type ? "Generating with AI..." : "Click to generate →"}
              </p>
            </button>
          ))}
        </div>

        {/* Generated reports */}
        {reports.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-display font-semibold text-foreground">Generated Reports</h2>
            {reports.map((report) => (
              <div key={report.id} className="glass rounded-xl p-6 border border-border">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <div>
                      <h3 className="font-display font-semibold text-foreground text-sm">{report.title}</h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {report.date}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => downloadReport(report)} className="border-border text-foreground">
                    <Download className="w-4 h-4 mr-1" /> Export
                  </Button>
                </div>
                <div className="prose prose-sm prose-invert max-w-none text-sm text-secondary-foreground [&_p]:my-1 [&_li]:my-0.5 [&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm max-h-96 overflow-auto border-t border-border pt-4">
                  <ReactMarkdown>{report.content}</ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        )}

        {reports.length === 0 && (
          <div className="glass rounded-xl p-12 border border-border text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No reports generated yet. Click above to create one with AI.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Reports;
