import { motion } from "framer-motion";
import { Shield, Activity, Eye, Bell, BarChart3, Zap } from "lucide-react";

const features = [
  {
    icon: Eye,
    title: "Universal Camera Support",
    description: "Works with any USB, IP, RTSP, or mobile camera. Zero vendor lock-in.",
  },
  {
    icon: Activity,
    title: "Real-Time Detection",
    description: "YOLOv8-powered people counting at 1 FPS with CPU-optimized inference.",
  },
  {
    icon: BarChart3,
    title: "Predictive Forecasting",
    description: "LSTM/TCN models predict crowd levels 15, 30, and 60 minutes ahead.",
  },
  {
    icon: Shield,
    title: "Dynamic Risk Scoring",
    description: "Multi-factor risk engine using density, growth rate, weather, and events.",
  },
  {
    icon: Bell,
    title: "Instant Alerts",
    description: "WebSocket-powered alerts via dashboard, email, SMS, and push notifications.",
  },
  {
    icon: Zap,
    title: "Failsafe Architecture",
    description: "CSV fallbacks, circuit breakers, and auto-reconnect. System never dies.",
  },
];

const FeatureGrid = () => {
  return (
    <section className="py-24 px-6 relative">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-display font-bold mb-4 text-foreground">
            Production-Grade <span className="text-gradient-primary">Intelligence</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Built for real CCTV environments with resilience, fallback, and scalability.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-6 hover:glow-primary transition-shadow duration-500 group"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureGrid;
