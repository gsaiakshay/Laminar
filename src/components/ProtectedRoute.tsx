import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Shield } from "lucide-react";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, token, loading } = useAuth();

  // Wait for auth initialization
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6 text-primary animate-pulse" />
          </div>

          <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />

          <p className="text-sm text-muted-foreground">
            Initializing Guardian AI...
          </p>
        </div>
      </div>
    );
  }

  // If no token OR no user → go to login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
