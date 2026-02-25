import { motion } from "framer-motion";

const architectureSteps = [
  { label: "Camera Network", color: "primary" },
  { label: "Adapter Layer", color: "primary" },
  { label: "YOLO Detection", color: "accent" },
  { label: "Prediction Engine", color: "accent" },
  { label: "Risk Engine", color: "destructive" },
  { label: "Alert System", color: "destructive" },
  { label: "Dashboard", color: "primary" },
];

const ArchitectureFlow = () => {
  return (
    <section className="py-24 px-6 relative overflow-hidden">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-display font-bold mb-4 text-foreground">
            System <span className="text-gradient-accent">Architecture</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            End-to-end pipeline from camera feed to actionable intelligence.
          </p>
        </motion.div>

        <div className="flex flex-col items-center gap-2">
          {architectureSteps.map((step, i) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 w-full max-w-md"
            >
              <div className={`w-3 h-3 rounded-full bg-${step.color} shrink-0`} />
              <div className="glass rounded-lg px-6 py-3 flex-1 text-center">
                <span className="font-display font-medium text-foreground text-sm">
                  {step.label}
                </span>
              </div>
              {i < architectureSteps.length - 1 && (
                <div className="absolute left-1/2 -translate-x-1/2" />
              )}
            </motion.div>
          ))}
          {/* Connecting line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/0 via-primary/20 to-primary/0 -translate-x-[calc(50%+8rem)]" />
        </div>
      </div>
    </section>
  );
};

export default ArchitectureFlow;
