import Link from "next/link";
import { Suspense } from "react";
import AccountLinks from "@/components/AccountLinks";

export default function Navbar() {
  return (
    <header className="relative z-[3] bg-background">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex min-h-[76px] w-full max-w-[1344px] items-center justify-between gap-7 px-8 max-[1000px]:gap-5 max-[720px]:min-h-[66px] max-[720px]:gap-4 max-[720px]:px-[18px] max-[400px]:gap-[10px] max-[400px]:px-3"
      >
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-[-0.04em] text-text no-underline max-[720px]:gap-[7px] max-[720px]:text-lg max-[400px]:text-base"
        >
          <span
            className="relative flex h-[38px] w-6 items-center justify-evenly overflow-hidden rounded-t-[12px] rounded-b-[7px] border-2 border-accent max-[720px]:h-[34px] max-[720px]:w-[21px]"
            aria-hidden="true"
          >
            <span className="absolute left-[-2px] top-[10px] h-0.5 w-6 bg-accent max-[720px]:top-[9px] max-[720px]:w-[21px]" />
            <span className="absolute left-[-2px] top-[18px] h-0.5 w-6 bg-accent max-[720px]:top-4 max-[720px]:w-[21px]" />
            <span className="absolute left-[-2px] top-[26px] h-0.5 w-6 bg-accent max-[720px]:top-[23px] max-[720px]:w-[21px]" />
          </span>
          <span>Siaga BBM</span>
        </Link>
        <div className="flex items-center gap-6 max-[1000px]:gap-4 max-[720px]:max-w-[calc(100vw-106px)] max-[720px]:gap-[15px] max-[720px]:overflow-x-auto max-[400px]:max-w-[calc(100vw-91px)] max-[400px]:gap-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            href="/"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs"
          >
            Beranda
          </Link>
          <Link
            href="/about"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs"
          >
            Tentang
          </Link>
          <Link
            href="/stats"
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors hover:text-text max-[720px]:text-[13px] max-[400px]:text-xs"
          >
            Statistik
          </Link>
          <div className="flex items-center gap-6 max-[1000px]:gap-4 max-[720px]:gap-3">
            <Suspense fallback={null}>
              <AccountLinks />
            </Suspense>
          </div>
        </div>
      </nav>
    </header>
  );
}
