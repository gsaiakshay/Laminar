import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface AuthContextType {
  user: string | null;
  token: string | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const API = import.meta.env.VITE_API_BASE + "/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("access_token")
  );
  const [user, setUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Decode token safely
  const decodeToken = (jwt: string) => {
    try {
      const payload = JSON.parse(atob(jwt.split(".")[1]));
      return payload.sub ?? null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (token) {
      const email = decodeToken(token);
      if (email) {
        setUser(email);
        localStorage.setItem("access_token", token);
      } else {
        localStorage.removeItem("access_token");
        setToken(null);
        setUser(null);
      }
    } else {
      localStorage.removeItem("access_token");
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  // ================= SIGN UP =================
  const signUp = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) return { error: data.detail || "Error" };

      setToken(data.access_token);
      return { error: null };
    } catch {
      return { error: "Server error" };
    }
  };

  // ================= SIGN IN =================
  const signIn = async (email: string, password: string) => {
    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) return { error: data.detail || "Invalid credentials" };

      setToken(data.access_token);
      return { error: null };
    } catch {
      return { error: "Server error" };
    }
  };

  const signOut = () => {
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
    window.location.href = "/login"; // Force redirect
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
