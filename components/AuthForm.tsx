"use client";

import { useEffect, useRef, useState } from "react";
import { signIn, signUp } from "@/app/(root)/actions";

type AuthFormProps = {
  initialMode?: "login" | "signup";
  loginError?: string;
  signupError?: string;
  notice?: string;
};

const errorMessages: Record<string, string> = {
  invalid: "Periksa kembali data yang Anda masukkan.",
  credentials: "Email atau kata sandi tidak sesuai.",
  registration: "Akun tidak dapat dibuat. Periksa data dan coba lagi.",
  confirmation: "Tautan verifikasi tidak valid atau sudah kedaluwarsa.",
};

function Feedback({ error, notice }: { error?: string; notice?: string }) {
  if (notice === "check-email") {
    return (
      <p className="auth-feedback auth-feedback-notice" role="status">
        Cek email Anda untuk menyelesaikan pendaftaran.
      </p>
    );
  }

  const message = errorMessages[error ?? ""];
  return message ? (
    <p className="auth-feedback auth-feedback-error" role="alert">
      {message}
    </p>
  ) : null;
}

export default function AuthForm({
  initialMode = "signup",
  loginError,
  signupError,
  notice,
}: AuthFormProps) {
  const [showLogin, setShowLogin] = useState(initialMode === "login");
  const previousMode = useRef(showLogin);
  const loginTitle = useRef<HTMLHeadingElement>(null);
  const signupTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (previousMode.current === showLogin) return;
    previousMode.current = showLogin;
    (showLogin ? loginTitle : signupTitle).current?.focus();
  }, [showLogin]);

  return (
    <main
      className="auth-page"
      data-mode={showLogin ? "login" : "signup"}
      data-ui="app"
    >
      <div className="auth-track">
        <section
          id="auth-login"
          className="auth-panel auth-panel-login"
          aria-labelledby="login-title"
          aria-hidden={!showLogin}
          inert={!showLogin}
          style={{
            transform: showLogin ? "translateX(0)" : "translateX(-100%)",
          }}
        >
          <div className="auth-content">
            <p className="auth-brand">IKMS</p>
            <h1 ref={loginTitle} id="login-title" tabIndex={-1}>
              Masuk ke akun
            </h1>
            <p className="auth-description">
              Lanjutkan pemantauan mutu BBM Anda.
            </p>
            <Feedback error={loginError} />
            <form action={signIn} className="auth-form">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
              <label htmlFor="login-password">Kata sandi</label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                maxLength={128}
                required
              />
              <button type="submit">Login</button>
            </form>
            <p className="auth-switch">
              Belum memiliki akun?{" "}
              <button
                type="button"
                aria-controls="auth-signup"
                onClick={() => setShowLogin(false)}
              >
                Klik di sini
              </button>
            </p>
          </div>
        </section>

        <section
          id="auth-signup"
          className="auth-panel auth-panel-signup"
          aria-labelledby="signup-title"
          aria-hidden={showLogin}
          inert={showLogin}
          style={{
            transform: showLogin ? "translateX(100%)" : "translateX(0)",
          }}
        >
          <div className="auth-content">
            <p className="auth-brand">IKMS</p>
            <h2 ref={signupTitle} id="signup-title" tabIndex={-1}>
              Buat akun baru
            </h2>
            <p className="auth-description">
              Daftar untuk mulai menggunakan IKMS.
            </p>
            <Feedback error={signupError} notice={notice} />
            <form action={signUp} className="auth-form">
              <label htmlFor="signup-name">Nama</label>
              <input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={100}
                required
              />
              <label htmlFor="signup-email">Email</label>
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
              <label htmlFor="signup-password">Kata sandi</label>
              <input
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
              />
              <button type="submit">Daftar</button>
            </form>
            <p className="auth-switch">
              Sudah memiliki akun?{" "}
              <button
                type="button"
                aria-controls="auth-login"
                onClick={() => setShowLogin(true)}
              >
                Klik di sini
              </button>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
