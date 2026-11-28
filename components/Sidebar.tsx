import Link from "next/link";

export default function Sidebar() {
  return (
    <aside className="w-full shrink-0 bg-slate-900 px-5 py-6 text-white md:w-64">
      <Link href="/admin" className="mb-8 block text-xl font-bold">
        Siaga BBM Admin
      </Link>
      <nav aria-label="Navigasi admin" className="flex gap-2 md:flex-col">
        <Link
          href="/admin"
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium"
        >
          Dashboard
        </Link>
        <Link
          href="/settings"
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium"
        >
          Pengaturan
        </Link>
        <Link
          href="/"
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          Kembali ke situs
        </Link>
      </nav>
    </aside>
  );
}
