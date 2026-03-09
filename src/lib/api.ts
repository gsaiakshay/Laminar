const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

function handleUnauthorized(res: Response) {
  if (res.status === 401) {
    localStorage.removeItem("access_token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
}
// ==========================
// Helper: Attach JWT token
// ==========================
function authHeaders() {
  const token = localStorage.getItem("access_token");

  if (!token) {
    console.warn("⚠ No access_token found");
  }

  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

// ==========================
// Generic Fetch Helper
// ==========================
async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...authHeaders(),
      ...options.headers,
    },
  });

  if (!res.ok) {
    console.error("API Error:", res.status);
    throw new Error(`API Error: ${res.status}`);
  }

  return res.json();
}

// ==========================
// VENUES
// ==========================
export function getVenues() {
  return apiFetch("/api/venues");
}

// ==========================
// ALERTS
// ==========================
export function getAlerts(limit = 100) {
  return apiFetch(`/api/alerts?limit=${limit}`);
}

export function acknowledgeAlert(id: string) {
  return apiFetch(`/api/alerts/${id}/ack`, {
    method: "POST",
  });
}

export function dismissAlert(id: string) {
  return apiFetch(`/api/alerts/${id}`, {
    method: "DELETE",
  });
}

// ==========================
// CROWD DATA
// ==========================
export function getCrowdData() {
  return apiFetch("/api/crowd");
}

export function getRecentCrowdData(limit = 100) {
  return apiFetch(`/api/crowd?limit=${limit}`);
}

// ==========================
// CAMERAS
// ==========================
export function getLatestCameraStates() {
  return apiFetch("/api/cameras");
}

// ==========================
// DETECTION
// ==========================
export function startDetection(cameraId: number) {
  return apiFetch(`/api/detect/${cameraId}`, {
    method: "POST",
  });
}

export function getDetectionStatus(taskId: string) {
  return apiFetch(`/api/detect/status/${taskId}`);
}

// ==========================
// SSE STREAMS (Auth-safe version)
// ==========================
export function subscribeToAlerts(onMessage: (row: any) => void) {
  const token = localStorage.getItem("access_token");

  const es = new EventSource(
    `${API_BASE}/api/alerts/stream?token=${token}`
  );

  es.onmessage = (e) => {
    try {
      onMessage(JSON.parse(e.data));
    } catch {}
  };

  es.onerror = () => es.close();

  return () => es.close();
}

export function subscribeToCrowdData(onMessage: (row: any) => void) {
  const token = localStorage.getItem("access_token");

  const es = new EventSource(
    `${API_BASE}/api/crowd/stream?token=${token}`
  );

  es.onmessage = (e) => {
    try {
      onMessage(JSON.parse(e.data));
    } catch {}
  };

  es.onerror = () => es.close();

  return () => es.close();
}

export function getCameraStreamUrl() {
  const token = localStorage.getItem("access_token");
  return `${API_BASE}/api/stream/camera?token=${token}`;
} 

export function getRisk(){
  return apiFetch("/api/risk");
}

export function getSystemHealth(){
  return apiFetch("/health");
}

export function getLiveDetection(){
  return apiFetch("/api/detect/latest");
}

export function subscribeToLiveDetection(onMessage: (data: any) => void) {
  const token = localStorage.getItem("access_token");

  const es = new EventSource(
    `${API_BASE}/api/detect/live?token=${token}`
  );

  es.onmessage = (e) => {
    try {
      onMessage(JSON.parse(e.data));
    } catch {}
  };

  es.onerror = () => es.close();

  return () => es.close();
}

export function subscribeToAnalytics(onMessage: (data: any) => void) {
  const token = localStorage.getItem("access_token");

  const es = new EventSource(
    `${API_BASE}/api/detect/analytics/live?token=${token}`
  );

  es.onmessage = (e) => {
    try {
      onMessage(JSON.parse(e.data));
    } catch {}
  };

  es.onerror = () => es.close();

  return () => es.close();
}
