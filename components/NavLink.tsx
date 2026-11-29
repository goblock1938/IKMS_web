"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="relative inline-flex min-h-[42px] shrink-0 items-center justify-center text-sm font-medium text-muted no-underline transition-colors after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-text after:transition-transform after:duration-300 hover:text-text hover:after:scale-x-100 aria-[current=page]:text-text aria-[current=page]:after:scale-x-100 max-[720px]:text-[13px] max-[400px]:text-xs"
    >
      {children}
    </Link>
  );
}
