import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

async function AccountLinks() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError && authError.name !== "AuthSessionMissingError") {
    throw authError;
  }

  if (!user) {
    return (
      <Link href="/auth" className="site-nav-action">
        Login / Daftar
      </Link>
    );
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (profile?.role === "admin" || profile?.role === "petugas") {
    return (
      <>
        <Link href="/stats" className="site-nav-link">
          Statistik
        </Link>
        <Link
          href="/daily-check"
          className="site-nav-link"
        >
          Input Checking Harian
        </Link>
        {profile.role === "admin" && (
          <>
            <Link
              href="/settings"
              className="site-nav-link"
            >
              Pengaturan
            </Link>
            <Link
              href="/admin"
              className="site-nav-link"
            >
              Admin
            </Link>
          </>
        )}
      </>
    );
  }

  return null;
}

export default function Navbar() {
  return (
    <header className="site-header">
      <nav
        aria-label="Navigasi utama"
        className="site-nav"
      >
        <Link href="/" className="site-brand">
          <span className="site-brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>IKMS</span>
        </Link>
        <div className="site-nav-links">
          <Link href="/" className="site-nav-link">
            Beranda
          </Link>
          <Link
            href="/about"
            className="site-nav-link"
          >
            Tentang
          </Link>
          <div className="site-nav-account-links">
            <Suspense fallback={null}>
              <AccountLinks />
            </Suspense>
          </div>
        </div>
      </nav>
    </header>
  );
}
