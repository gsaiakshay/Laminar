import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Shield, ArrowRight, Activity, Eye, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import ParticleGrid from "@/components/ParticleGrid";
import FeatureGrid from "@/components/FeatureGrid";
import ArchitectureFlow from "@/components/ArchitectureFlow";
import { useAuth } from "@/hooks/useAuth";
import heroBg from "@/assets/hero-bg.jpg";

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-foreground">GUARDIAN AI</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/dashboard">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
        </div>
        <ParticleGrid />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8">
              <Radio className="w-3 h-3 text-success animate-pulse-glow" />
              <span className="text-xs text-muted-foreground font-medium">Production-Grade Crowd Intelligence</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight mb-6">
              <span className="text-foreground">AI-Powered</span><br />
              <span className="text-gradient-primary">Crowd Risk</span><br />
              <span className="text-foreground">Intelligence</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Universal, camera-agnostic platform that transforms any CCTV network into
              a predictive crowd safety system. Real-time detection, forecasting, and risk analysis.
            </p>

            <div className="flex items-center justify-center gap-4">
              <Link to={user ? "/dashboard" : "/auth"}>
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 px-8">
                  {user ? "Open Dashboard" : "Get Started"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-border text-foreground hover:bg-muted gap-2">
                <Eye className="w-4 h-4" />
                View Demo
              </Button>
            </div>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-20 glass rounded-2xl p-8 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { value: "152", label: "Cameras Connected" },
              { value: "44.9K", label: "People Monitored" },
              { value: "99.7%", label: "System Uptime" },
              { value: "<2s", label: "Alert Latency" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-display font-bold text-gradient-primary">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <FeatureGrid />
      <ArchitectureFlow />

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl font-display font-bold text-foreground mb-4">Ready to Deploy?</h2>
            <p className="text-muted-foreground text-lg mb-8">Connect your cameras and start monitoring in minutes.</p>
            <Link to={user ? "/dashboard" : "/auth"}>
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 px-10">
                {user ? "Open Dashboard" : "Get Started Free"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground font-display">GUARDIAN AI</span>
          </div>
          <p className="text-xs text-muted-foreground">Production-Grade Crowd Intelligence Platform</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
