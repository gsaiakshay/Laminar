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

const StatusBadge = forwardRef<HTMLSpanElement, any>(
  ({ status = "low", className, ...props }, ref) => {
    const config =
      statusConfig[status as keyof typeof statusConfig] ??
      statusConfig["low"];

    return (
      <span
        ref={ref}
        className={cn(
          "text-xs px-2 py-1 rounded-full font-medium",
          config.className,
          className
        )}
        {...props}
      >
        {config.label}
      </span>
    );
  }
);


StatusBadge.displayName = "StatusBadge";

export default StatusBadge;
