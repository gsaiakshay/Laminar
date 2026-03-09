import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import CameraFeed from "@/components/CameraFeed";
import { Button } from "@/components/ui/button";
import { Camera, Grid3X3, LayoutGrid, Video, Activity, Users, TrendingUp, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { useLiveDetection } from "@/hooks/useLiveDetection";
import { motion } from "framer-motion";
import { getCameraStreamUrl } from "@/lib/api";

const Cameras = () => {
  const [gridCols, setGridCols] = useState(3);
  const [useWebcam, setUseWebcam] = useState(false);
  const { cameras, totalDetections, onlineCount, totalCameras } = useLiveDetection();

  const trendIcon = { rising: ArrowUp, falling: ArrowDown, stable: Minus };
  const trendColor = { rising: "text-danger", falling: "text-success", stable: "text-muted-foreground" };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Camera Network</h1>
            <p className="text-sm text-muted-foreground">
              {onlineCount}/{totalCameras} cameras online • {totalDetections.toLocaleString()} people detected
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={useWebcam ? "default" : "outline"}
              onClick={() => setUseWebcam(!useWebcam)}
              className={useWebcam ? "bg-primary text-primary-foreground" : "border-border text-foreground"}
            >
              <Video className="w-4 h-4 mr-1" />
              {useWebcam ? "Webcam On" : "Use Webcam"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setGridCols(gridCols === 3 ? 2 : 3)} className="border-border text-foreground">
              {gridCols === 3 ? <Grid3X3 className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Live detection stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Detections", value: totalDetections.toLocaleString(), icon: Users, color: "text-primary" },
            { label: "Active Feeds", value: `${onlineCount}/${totalCameras}`, icon: Camera, color: "text-success" },
            { label: "Avg Confidence", value: `${Math.round(cameras.filter(c => c.status === "online").reduce((s, c) => s + c.confidence, 0) / onlineCount * 100)}%`, icon: Activity, color: "text-accent" },
            { label: "High Risk Feeds", value: cameras.filter(c => c.riskLevel === "high" || c.riskLevel === "critical").length.toString(), icon: TrendingUp, color: "text-danger" },
          ].map((stat) => (
            <motion.div key={stat.label} className="glass rounded-lg p-3 border border-border flex items-center gap-3" whileHover={{ scale: 1.02 }}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <div>
                <p className="text-lg font-display font-bold text-foreground">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Camera grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 ${gridCols === 3 ? "xl:grid-cols-3" : "xl:grid-cols-2"} gap-4`}>
          {cameras.map((cam) => {
            const TrendIcon = trendIcon[cam.trend];
            return (
              <div key={cam.id} className="relative">
                <CameraFeed
                  name={cam.name}
                  location={cam.location}
                  status={cam.status}
                  peopleCount={cam.peopleCount}
                  riskLevel={cam.riskLevel}
                  useWebcam={useWebcam && cam.status === "online"}
                  confidence={cam.confidence}
                  streamUrl={getCameraStreamUrl()}
                />
                {/* Live detection overlay info */}
                {cam.status === "online" && (
                  <div className="absolute top-2 right-2 glass rounded-lg px-2 py-1 flex items-center gap-2">
                    <span className="text-[10px] font-mono text-foreground">{(cam.confidence * 100).toFixed(0)}%</span>
                    <TrendIcon className={`w-3 h-3 ${trendColor[cam.trend]}`} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Cameras;
