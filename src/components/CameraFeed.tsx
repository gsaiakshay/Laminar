import { useState, useEffect, useRef, forwardRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Camera, Video, VideoOff, RefreshCw, Maximize2, Users, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import { getCameraStreamUrl } from "@/lib/api";

interface CameraFeedProps {
  name: string;
  location: string;
  status: "online" | "offline";
  peopleCount: number;
  riskLevel: "low" | "medium" | "high" | "critical";
  useWebcam?: boolean;
  confidence?: number;
  streamUrl?: string;
}

const RISK_COLORS: Record<string, string> = {
  critical: "#ef4444",
  high: "#f59e0b",
  medium: "#3b82f6",
  low: "#22d3ee",
};

const CameraFeed = forwardRef<HTMLDivElement, CameraFeedProps>(
  ({ name, location, status, peopleCount, riskLevel, useWebcam = false, confidence = 0.88,streamUrl }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animFrameRef = useRef<number>(0);
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const startWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsStreaming(true);
          setError(null);
        }
      } catch (e) {
        setError("Camera access denied");
      }
    };

    const stopWebcam = useCallback(() => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = null;
        setIsStreaming(false);
      }
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    }, []);

    const drawOverlay = useCallback(() => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const color = RISK_COLORS[riskLevel] || "#22d3ee";

      const draw = () => {
        if (!video.srcObject) return;
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // YOLO-style bounding boxes
        const boxCount = Math.min(peopleCount, 12);
        for (let i = 0; i < boxCount; i++) {
          const seed = i * 137.5;
          const x = 30 + ((seed * 7.3) % (canvas.width - 100));
          const y = 60 + ((seed * 3.7) % (canvas.height - 160));
          const w = 35 + (seed % 20);
          const h = 70 + (seed % 30);
          const conf = (0.72 + (seed % 28) / 100).toFixed(2);

          // Box
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.setLineDash([]);
          ctx.strokeRect(x, y, w, h);

          // Label background
          const label = `person ${conf}`;
          ctx.font = "bold 10px monospace";
          const textW = ctx.measureText(label).width + 8;
          ctx.fillStyle = color;
          ctx.fillRect(x, y - 16, textW, 16);
          ctx.fillStyle = "#000";
          ctx.fillText(label, x + 4, y - 4);

          // Corner markers (YOLO style)
          const cornerLen = 8;
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          // top-left
          ctx.beginPath(); ctx.moveTo(x, y + cornerLen); ctx.lineTo(x, y); ctx.lineTo(x + cornerLen, y); ctx.stroke();
          // top-right
          ctx.beginPath(); ctx.moveTo(x + w - cornerLen, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + cornerLen); ctx.stroke();
          // bottom-left
          ctx.beginPath(); ctx.moveTo(x, y + h - cornerLen); ctx.lineTo(x, y + h); ctx.lineTo(x + cornerLen, y + h); ctx.stroke();
          // bottom-right
          ctx.beginPath(); ctx.moveTo(x + w - cornerLen, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - cornerLen); ctx.stroke();
        }

        // HUD top bar
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, canvas.width, 30);
        ctx.fillStyle = "#22d3ee";
        ctx.font = "bold 11px monospace";
        ctx.fillText(`▶ YOLOv8 | ${name}`, 8, 19);
        ctx.fillStyle = "#aaa";
        ctx.fillText(new Date().toLocaleTimeString(), canvas.width - 80, 19);

        // Recording indicator
        const pulse = Math.sin(Date.now() / 500) > 0;
        if (pulse) {
          ctx.fillStyle = "#ef4444";
          ctx.beginPath(); ctx.arc(canvas.width - 90, 14, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#ef4444";
        ctx.font = "bold 10px monospace";
        ctx.fillText("REC", canvas.width - 82, 19);

        // HUD bottom bar
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, canvas.height - 32, canvas.width, 32);
        ctx.fillStyle = color;
        ctx.font = "bold 11px monospace";
        ctx.fillText(`PEOPLE: ${peopleCount}`, 8, canvas.height - 10);
        ctx.fillStyle = "#fff";
        ctx.fillText(`RISK: ${riskLevel.toUpperCase()}`, 180, canvas.height - 10);
        ctx.fillText(`CONF: ${(confidence * 100).toFixed(0)}%`, canvas.width - 100, canvas.height - 10);

        // Grid overlay
        ctx.strokeStyle = "rgba(34,211,238,0.05)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 8]);
        for (let gx = 0; gx < canvas.width; gx += 80) {
          ctx.beginPath(); ctx.moveTo(gx, 30); ctx.lineTo(gx, canvas.height - 32); ctx.stroke();
        }
        for (let gy = 30; gy < canvas.height - 32; gy += 80) {
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
        }
        ctx.setLineDash([]);

        animFrameRef.current = requestAnimationFrame(draw);
      };
      animFrameRef.current = requestAnimationFrame(draw);
    }, [name, peopleCount, riskLevel, confidence]);

    useEffect(() => {
      if (useWebcam && status === "online") {
        startWebcam();
      }
      return () => stopWebcam();
    }, [useWebcam, stopWebcam]);

    useEffect(() => {
      if (isStreaming) drawOverlay();
      return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
    }, [isStreaming, drawOverlay]);

    // Simulated feed overlay (non-webcam)
    const SimulatedFeed = () => (
      <div className="absolute inset-0 bg-gradient-to-br from-background/90 to-background/70 flex flex-col items-center justify-center gap-2">
        <div className="relative">
          <Video className="w-8 h-8 text-primary animate-pulse-glow" />
          <Eye className="w-3 h-3 text-primary absolute -top-1 -right-1" />
        </div>
        <span className="text-[10px] text-muted-foreground font-mono tracking-wider">YOLOv8 RTSP STREAM</span>
        
        {/* Simulated YOLO detection info */}
        <div className="absolute top-0 left-0 right-0 bg-background/80 px-2 py-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse-glow" />
            <span className="text-[9px] text-foreground font-mono">LIVE</span>
          </div>
          <span className="text-[9px] text-muted-foreground font-mono">YOLOv8n · 1 FPS</span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 bg-background/80 px-2 py-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Users className="w-3 h-3 text-primary" />
            <span className="text-[10px] text-foreground font-mono font-bold">{peopleCount} detected</span>
          </div>
          <span className="text-[10px] font-mono" style={{ color: RISK_COLORS[riskLevel] }}>
            {riskLevel.toUpperCase()}
          </span>
        </div>

        {Array.from({ length: Math.min(3, peopleCount) }, (_, i) => (
          <div
            key={i}
            className="absolute border border-primary/30 rounded-sm"
            style={{
              width: `${14 + i * 2}%`,
              height: `${28 + i * 4}%`,
              left: `${15 + i * 22}%`,
              top: `${20 + i * 8}%`,
            }}
          >
            <span className="absolute -top-3.5 left-0 text-[8px] font-mono px-1 bg-primary/80 text-primary-foreground rounded-sm">
              person {(0.82 + i * 0.05).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    );

    return (
      <motion.div
        ref={ref}
        className="glass rounded-xl border border-border overflow-hidden"
        whileHover={{ scale: 1.01 }}
      >
        <div className="relative aspect-video bg-background/80">
          {status === "offline" ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              <VideoOff className="w-8 h-8 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Camera Offline</span>
            </div>
          ) : useWebcam ? (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
              {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/80">
                  <Camera className="w-8 h-8 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{error}</span>
                  <Button size="sm" variant="outline" onClick={startWebcam}>
                    <RefreshCw className="w-3 h-3 mr-1" /> Retry
                  </Button>
                </div>
              )}
            </>
          ) : (
            <img
              src={getCameraStreamUrl()}
              className="w-full h-full object-cover"
              alt="Live Camera Stream"
            />
          )}
        </div>

        <div className="p-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">{name}</p>
            <p className="text-xs text-muted-foreground">{location}</p>
          </div>
          <StatusBadge status={riskLevel} />
        </div>
      </motion.div>
    );
  }
);

CameraFeed.displayName = "CameraFeed";

export default CameraFeed;
  