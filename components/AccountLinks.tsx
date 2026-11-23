"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import type { UserRole } from "@/lib/auth";

export default function AccountLinks() {
  const [account, setAccount] = useState<
    { status: "loading" } |
    { status: "guest" } |
    { status: "authenticated"; role: UserRole } |
    { status: "error" }
  >({ status: "loading" });

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          setAccount({ status: "guest" });
          return;
        }
        if (!response.ok) throw new Error("Sesi akun tidak dapat dimuat.");
        const result = (await response.json()) as { user?: { role: UserRole } };
        if (result.user) setAccount({ status: "authenticated", role: result.user.role });
        else setAccount({ status: "error" });
      })
      .catch(() => setAccount({ status: "error" }));
  }, []);

  if (account.status === "loading") return null;
  if (account.status === "error") {
    return <span className="site-nav-link" role="status">Akun tidak tersedia</span>;
  }
  if (account.status === "guest") {
    return (
      <Link href="/login" className="site-nav-action">
        Login
      </Link>
    );
  }

  return (
    <>
      <Link href="/stats" className="site-nav-link">Statistik</Link>
      {account.role !== "pelanggan" && (
        <Link href="/daily-check" className="site-nav-link">
          Input Checking Harian
        </Link>
      )}
      {account.role === "admin" && (
        <>
          <Link href="/settings" className="site-nav-link">Pengaturan</Link>
          <Link href="/admin" className="site-nav-link">Admin</Link>
        </>
      )}
      <LogoutButton />
    </>
  );
}
