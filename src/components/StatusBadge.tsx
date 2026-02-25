import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "low" | "medium" | "high" | "critical";
  className?: string;
}

const statusConfig = {
  low: { label: "Low", className: "bg-success/15 text-success" },
  medium: { label: "Medium", className: "bg-warning/15 text-warning" },
  high: { label: "High", className: "bg-accent/15 text-accent" },
  critical: { label: "Critical", className: "bg-danger/15 text-danger animate-pulse-glow" },
};

const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(({ status, className }, ref) => {
  const config = statusConfig[status];
  return (
    <span ref={ref} className={cn("text-xs font-semibold px-2.5 py-1 rounded-full", config.className, className)}>
      {config.label}
    </span>
  );
});

StatusBadge.displayName = "StatusBadge";

export default StatusBadge;
