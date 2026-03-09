import { motion } from "framer-motion";

interface RiskGaugeProps {
  value?: number;   // make optional
  label: string;
  size?: number;
}

const RiskGauge = ({ value = 0, label, size = 120 }: RiskGaugeProps) => {
  // 🔒 Safety: ensure number and clamp 0–100
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  const getColor = (v: number) => {
    if (v < 30) return "hsl(152, 70%, 45%)";
    if (v < 60) return "hsl(38, 95%, 55%)";
    if (v < 80) return "hsl(25, 90%, 55%)";
    return "hsl(0, 72%, 55%)";
  };

  const getLabel = (v: number) => {
    if (v < 30) return "Low";
    if (v < 60) return "Medium";
    if (v < 80) return "High";
    return "Critical";
  };

  const circumference = Math.PI * (size - 16);
  const strokeDashoffset =
    circumference - (safeValue / 100) * circumference;

  const color = getColor(safeValue);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative"
        style={{ width: size, height: size / 2 + 16 }}
      >
        <svg
          width={size}
          height={size / 2 + 16}
          viewBox={`0 0 ${size} ${size / 2 + 16}`}
        >
          {/* Background arc */}
          <path
            d={`M 8 ${size / 2 + 8} A ${size / 2 - 8} ${
              size / 2 - 8
            } 0 0 1 ${size - 8} ${size / 2 + 8}`}
            fill="none"
            stroke="hsl(222, 30%, 18%)"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Value arc */}
          <motion.path
            d={`M 8 ${size / 2 + 8} A ${size / 2 - 8} ${
              size / 2 - 8
            } 0 0 1 ${size - 8} ${size / 2 + 8}`}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span className="text-2xl font-display font-bold text-foreground">
            {safeValue}
          </span>
        </div>
      </div>

      <div className="text-center">
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: `${color}20`, color }}
        >
          {getLabel(safeValue)}
        </span>

        <p className="text-xs text-muted-foreground mt-1">
          {label}
        </p>
      </div>
    </div>
  );
};

export default RiskGauge;
