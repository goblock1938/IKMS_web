"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        setError("Sesi belum berhasil diakhiri.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Server tidak dapat dijangkau. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button className="site-nav-link" type="button" onClick={logout} disabled={pending}>
        {pending ? "Keluar…" : "Keluar"}
      </button>
      {error && <span role="alert" className="site-nav-link">{error}</span>}
    </>
  );
}
