
-- ============================================
-- GUARDIAN AI - Core Database Schema
-- ============================================

-- 1. PROFILES (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'operator', 'viewer')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. VENUES
CREATE TABLE public.venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  location_lat DOUBLE PRECISION DEFAULT 0,
  location_long DOUBLE PRECISION DEFAULT 0,
  capacity INTEGER NOT NULL DEFAULT 1000,
  current_count INTEGER NOT NULL DEFAULT 0,
  risk_level TEXT NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  total_cameras INTEGER NOT NULL DEFAULT 0,
  active_cameras INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Venues are viewable by authenticated users" ON public.venues FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can insert venues" ON public.venues FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can update venues" ON public.venues FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can delete venues" ON public.venues FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);

-- 3. CAMERAS
CREATE TABLE public.cameras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  stream_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'online' CHECK (status IN ('online', 'offline', 'maintenance')),
  fps DOUBLE PRECISION DEFAULT 1,
  resolution TEXT DEFAULT '640x640',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cameras ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cameras viewable by authenticated users" ON public.cameras FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage cameras" ON public.cameras FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);

-- 4. CROWD_DATA (time-series detection data)
CREATE TABLE public.crowd_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  camera_id UUID REFERENCES public.cameras(id) ON DELETE SET NULL,
  detected_count INTEGER NOT NULL DEFAULT 0,
  confidence DOUBLE PRECISION DEFAULT 0.85,
  model_type TEXT DEFAULT 'yolov8n',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.crowd_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Crowd data viewable by authenticated users" ON public.crowd_data FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "System can insert crowd data" ON public.crowd_data FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE INDEX idx_crowd_data_venue_time ON public.crowd_data(venue_id, recorded_at DESC);

-- 5. PREDICTIONS
CREATE TABLE public.predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  predicted_count INTEGER NOT NULL,
  confidence DOUBLE PRECISION DEFAULT 0.8,
  future_timestamp TIMESTAMPTZ NOT NULL,
  model_type TEXT NOT NULL DEFAULT 'arima',
  trend TEXT DEFAULT 'stable' CHECK (trend IN ('rising', 'falling', 'stable')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Predictions viewable by authenticated users" ON public.predictions FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "System can insert predictions" ON public.predictions FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE INDEX idx_predictions_venue_time ON public.predictions(venue_id, future_timestamp DESC);

-- 6. RISK_SCORES
CREATE TABLE public.risk_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  score INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'low' CHECK (category IN ('low', 'medium', 'high', 'critical')),
  density_ratio DOUBLE PRECISION DEFAULT 0,
  growth_rate DOUBLE PRECISION DEFAULT 0,
  capacity_factor DOUBLE PRECISION DEFAULT 0,
  weather_factor DOUBLE PRECISION DEFAULT 1.0,
  holiday_factor DOUBLE PRECISION DEFAULT 1.0,
  explanation TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.risk_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Risk scores viewable by authenticated users" ON public.risk_scores FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "System can insert risk scores" ON public.risk_scores FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE INDEX idx_risk_scores_venue_time ON public.risk_scores(venue_id, created_at DESC);

-- 7. ALERTS
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id UUID NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('overcrowding', 'rapid_increase', 'anomaly', 'camera_offline', 'threshold_breach')),
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  message TEXT NOT NULL,
  acknowledged BOOLEAN NOT NULL DEFAULT false,
  acknowledged_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Alerts viewable by authenticated users" ON public.alerts FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert alerts" ON public.alerts FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update alerts" ON public.alerts FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE INDEX idx_alerts_venue_time ON public.alerts(venue_id, created_at DESC);
CREATE INDEX idx_alerts_severity ON public.alerts(severity, acknowledged);

-- 8. AUDIT_LOGS
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view audit logs" ON public.audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "System can insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Enable realtime for live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.crowd_data;
ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.risk_scores;

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_venues_updated_at BEFORE UPDATE ON public.venues FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_cameras_updated_at BEFORE UPDATE ON public.cameras FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed venues with real Indian locations
INSERT INTO public.venues (name, location, location_lat, location_long, capacity, current_count, risk_level, total_cameras, active_cameras) VALUES
  ('Central Railway Station', 'Mumbai', 18.9402, 72.8356, 5000, 3420, 'medium', 24, 22),
  ('Kashi Vishwanath Temple', 'Varanasi', 25.3109, 83.0107, 2000, 1850, 'high', 16, 16),
  ('Phoenix Mall', 'Chennai', 13.0116, 80.2209, 8000, 2100, 'low', 32, 30),
  ('Wankhede Stadium', 'Mumbai', 18.9389, 72.8258, 33000, 28500, 'high', 48, 45),
  ('Connaught Place', 'New Delhi', 28.6315, 77.2167, 15000, 6200, 'low', 20, 18),
  ('Tirumala Temple', 'Tirupati', 13.6833, 79.3472, 3000, 2900, 'critical', 12, 12);
