"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard", cls: "bg-slate-800" },
  { href: "/settings", label: "Pengaturan", cls: "bg-slate-800" },
  {
    href: "/",
    label: "Kembali ke situs",
    cls: "text-slate-300 transition-colors hover:bg-slate-800 hover:text-white",
  },
];

const links = LINKS.map((l) => (
  <Link key={l.href} href={l.href} className={`rounded-lg px-4 py-2 text-sm font-medium ${l.cls}`}>
    {l.label}
  </Link>
));

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 z-20 w-full shrink-0 bg-slate-900 px-5 py-4 text-white md:static md:w-64 md:py-6">
      {/* Mobile: dropdown. key closes it after navigating. */}
      <details key={pathname} className="group md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-bold [&::-webkit-details-marker]:hidden">
          Siaga BBM Admin
          <span aria-hidden="true" className="text-sm transition-transform group-open:rotate-180">
            ▼
          </span>
        </summary>
        <nav aria-label="Navigasi admin" className="mt-3 flex flex-col gap-2">
          {links}
        </nav>
      </details>

      <div className="hidden md:block">
        <Link href="/admin" className="mb-8 block text-xl font-bold">
          Siaga BBM Admin
        </Link>
        <nav aria-label="Navigasi admin" className="flex flex-col gap-2">
          {links}
        </nav>
      </div>
    </aside>
  );
}
