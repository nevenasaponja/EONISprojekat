import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { cleanToken, getRoleFromToken } from "../utils/auth";

type LoginResponse =
  | { token?: string; jwt?: string; accessToken?: string; user?: any }
  | any;

function pickToken(data: any): string | null {
  return data?.token ?? data?.jwt ?? data?.accessToken ?? null;
}

export default function LoginForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", lozinka: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // sigurnosna provjera – ako .env nije učitan, odmah javi
      if (!api.defaults.baseURL) {
        throw new Error("API base URL nije postavljen (provjeri VITE_API_BASE_URL).");
      }

      // VAŽNO: s obzirom da je VITE_API_BASE_URL=http://localhost:5136,
      // ovdje IDE /api/... (jer backend rute jesu /api/Auth/login)
      const res = await api.post<LoginResponse>("/api/Auth/login", {
        Email: form.email,
        Lozinka: form.lozinka,
      });

      const raw = cleanToken(pickToken(res.data));
      if (!raw) throw new Error("Nevalidan token u odgovoru servera.");

      // upiši pod oba naziva – neke tvoje komponente čitaju 'auth_token'
      localStorage.setItem("token", raw);
      localStorage.setItem("auth_token", raw);

      const role = getRoleFromToken(raw) || "Customer";
      navigate(role === "Admin" ? "/admin" : "/customer", { replace: true });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Greška pri prijavi.";
      setError(msg);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="form authForm">
      <h2>Welcome back</h2>



      <label htmlFor="login-email">Email</label>
      <input
        id="login-email"
        name="email"
        type="email"
        value={form.email}
        onChange={onChange}
        required
        placeholder="eg customer@domain.com"
      />

      <label htmlFor="login-pass">Password</label>
      <input
        id="login-pass"
        name="lozinka"
        type="password"
        value={form.lozinka}
        onChange={onChange}
        required
        placeholder="Enter password"
      />

      {loading && (
        <span role="status" aria-live="polite" className="srOnly">
          Processing application…
        </span>
      )}
      {error && (
        <p className="msgError" role="status" aria-live="polite">
          {error}
        </p>
      )}

      <button disabled={loading}>{loading ? "Sending…" : "Login"}</button>
    </form>
  );
}
