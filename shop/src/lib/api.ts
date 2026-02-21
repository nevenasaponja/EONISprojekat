import axios, { AxiosHeaders, InternalAxiosRequestConfig } from "axios";

// Baza — čita iz Vite .env (npr. VITE_API_BASE_URL=http://localhost:5136)
export const API_BASE =
  (import.meta as any).env?.VITE_API_BASE_URL ||
  (typeof window !== "undefined" ? window.location.origin : "");

// Axios instance
const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000, // 15s – po želji
});

if (typeof window !== "undefined") {
  console.log("[api] baseURL =", api.defaults.baseURL);
}

// Bearer token interceptor
api.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
  if (typeof window === "undefined") return cfg;
  const token =
    localStorage.getItem("token") || localStorage.getItem("auth_token");
  if (token) {
    if (!cfg.headers || !(cfg.headers instanceof AxiosHeaders)) {
      cfg.headers = new AxiosHeaders(cfg.headers);
    }
    (cfg.headers as AxiosHeaders).set("Authorization", `Bearer ${token}`);
  }
  return cfg;
});

// Globalni response interceptor: 401/403 -> logout & login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    if (typeof window !== "undefined" && (status === 401 || status === 403)) {
      localStorage.removeItem("token");
      localStorage.removeItem("auth_token");
      // Ako nisi na /login, pošalji korisnika tamo
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

// Helper: relativni -> apsolutni URL (korisno za slike iz /uploads)
export function makeAbsolute(url?: string | null) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return url.startsWith("/") ? `${API_BASE}${url}` : `${API_BASE}/${url}`;
}

export default api;
