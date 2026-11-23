"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginResponse = {
  user?: { role: "admin" | "petugas" | "pelanggan" };
  error?: string;
};

export default function AuthForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: formData.get("password"),
        }),
      });
      const result = (await response.json()) as LoginResponse;
      if (!response.ok || !result.user) {
        setError(result.error ?? "Login gagal. Periksa kembali data Anda.");
        return;
      }
      router.replace(result.user.role === "admin" ? "/admin" : "/stats");
      router.refresh();
    } catch {
      setError("Server tidak dapat dijangkau. Coba lagi sebentar.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page" data-ui="app">
      <section className="auth-panel auth-panel-login" aria-labelledby="login-title">
        <div className="auth-content">
          <p className="auth-brand">IKMS</p>
          <h1 id="login-title">Masuk ke dashboard</h1>
          <p className="auth-description">Masukkan kata sandi akses untuk melanjutkan.</p>
          <form onSubmit={submit} className="auth-form">
            <label htmlFor="login-password">Kata sandi</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              maxLength={128}
              required
            />
            {error && (
              <p className="auth-feedback auth-feedback-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={pending}>
              {pending ? "Memeriksa…" : "Login"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
