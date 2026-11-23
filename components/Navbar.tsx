import Link from "next/link";
import AccountLinks from "@/components/AccountLinks";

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
            <AccountLinks />
          </div>
        </div>
      </nav>
    </header>
  );
}
