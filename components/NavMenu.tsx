"use client";

import { useState, type ReactNode } from "react";

// Desktop: inline row. Mobile (≤720px): toggle button + dropdown panel.
export default function NavMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="nav-menu"
        aria-label={open ? "Tutup menu" : "Buka menu"}
        onClick={() => setOpen((o) => !o)}
        className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-xl text-text hover:bg-border/50 max-[720px]:inline-flex"
      >
        {open ? "✕" : "☰"}
      </button>
      <div
        id="nav-menu"
        // Any tap inside (link, logout) closes the menu.
        onClick={() => setOpen(false)}
        className={`flex items-center gap-6 max-[1000px]:gap-4 max-[720px]:absolute max-[720px]:inset-x-0 max-[720px]:top-full max-[720px]:flex-col max-[720px]:items-start max-[720px]:gap-1 max-[720px]:border-b max-[720px]:border-border/70 max-[720px]:bg-background max-[720px]:px-[18px] max-[720px]:pb-4 max-[720px]:pt-2 max-[720px]:shadow-md ${open ? "" : "max-[720px]:hidden"}`}
      >
        {children}
      </div>
    </>
  );
}
