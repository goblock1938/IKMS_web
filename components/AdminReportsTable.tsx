"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { ClipboardListIcon, RefreshIcon } from "@/components/Icons";
import { formatWibFromIso } from "@/lib/monitoring";
import { formatShortIdDate, kelistrikanSummary } from "@/lib/siaga-data";
import type { DailyCheckReport } from "@/lib/store";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const KNOWN_CODES = ["B1", "B2", "B3", "B4"] as const;
const BOTOL_FILTERS = [
  "Bening, normal",
  "Keruh",
  "Ada lapisan atau air di bawah",
  "Ada kotoran atau endapan",
  "Tidak dicek",
] as const;

export default function AdminReportsTable({
  reports,
  loading,
  onRefresh,
  onDelete,
}: {
  reports: DailyCheckReport[];
  loading: boolean;
  onRefresh: () => void;
  onDelete: (id: string) => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [kodeFilter, setKodeFilter] = useState<string>("all");
  const [botolFilter, setBotolFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (kodeFilter === "lain" && (KNOWN_CODES as readonly string[]).includes(r.kode)) {
        return false;
      }
      if (kodeFilter !== "all" && kodeFilter !== "lain" && r.kode !== kodeFilter) {
        return false;
      }
      if (botolFilter !== "all" && r.botol !== botolFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.kode.toLowerCase().includes(q) ||
        r.kec.toLowerCase().includes(q) ||
        r.bbm.toLowerCase().includes(q) ||
        r.botol.toLowerCase().includes(q) ||
        r.catatan.toLowerCase().includes(q)
      );
    });
  }, [reports, query, kodeFilter, botolFilter]);

  async function handleConfirmDelete(id: string) {
    setDeletingId(id);
    try {
      await onDelete(id);
      if (expandedId === id) setExpandedId(null);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 px-5 py-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900">
            <ClipboardListIcon className="h-4 w-4 text-zinc-700" />
            Data Laporan Daily Check
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Menampilkan seluruh laporan harian bengkel yang dikirim melalui formulir Daily Check ke
            backend API.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
          >
            <RefreshIcon className={cx("h-3.5 w-3.5", loading && "animate-spin")} />
            {loading ? "Memuat…" : "Muat ulang"}
          </button>
          <Link
            href="/daily-check"
            className="inline-flex min-h-10 items-center rounded-lg bg-zinc-900 px-3.5 text-xs font-semibold text-white no-underline transition hover:bg-zinc-800"
          >
            + Input Daily Check
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-100 bg-zinc-50/70 px-5 py-3">
        <label className="min-w-[200px] flex-1">
          <span className="sr-only">Cari laporan</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode, kecamatan, BBM, botol, atau catatan…"
            className="min-h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:border-accent"
          />
        </label>

        <div className="flex items-center gap-2">
          <label htmlFor="admin-kode-filter" className="text-xs font-semibold text-zinc-600">
            Bengkel:
          </label>
          <select
            id="admin-kode-filter"
            value={kodeFilter}
            onChange={(e) => setKodeFilter(e.target.value)}
            className="min-h-10 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800"
          >
            <option value="all">Semua</option>
            {KNOWN_CODES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
            <option value="lain">Kode lain</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="admin-botol-filter" className="text-xs font-semibold text-zinc-600">
            Botol bening:
          </label>
          <select
            id="admin-botol-filter"
            value={botolFilter}
            onChange={(e) => setBotolFilter(e.target.value)}
            className="min-h-10 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-800"
          >
            <option value="all">Semua</option>
            {BOTOL_FILTERS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs font-medium text-zinc-500 tabular-nums">
          {filtered.length} dari {reports.length} laporan
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <p className="text-sm font-medium text-zinc-700">
            {reports.length === 0
              ? "Belum ada laporan Daily Check yang masuk ke API."
              : "Tidak ada laporan yang cocok dengan filter pencarian."}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {reports.length === 0
              ? "Kirim laporan melalui halaman Daily Check untuk melihat datanya di tabel ini."
              : "Ubah kata kunci pencarian atau pilih filter bengkel lainnya."}
          </p>
          {reports.length === 0 && (
            <Link
              href="/daily-check"
              className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-zinc-900 px-4 text-xs font-semibold text-white no-underline hover:bg-zinc-800"
            >
              Isi Form Daily Check
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-semibold tracking-wide text-zinc-600 uppercase">
              <tr>
                <th className="px-4 py-3 whitespace-nowrap">Tanggal</th>
                <th className="px-4 py-3 whitespace-nowrap">Kode</th>
                <th className="px-4 py-3 whitespace-nowrap">Kecamatan</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Diperiksa</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Bergejala</th>
                <th className="px-4 py-3 whitespace-nowrap">BBM Terakhir</th>
                <th className="px-4 py-3 whitespace-nowrap">Kelistrikan</th>
                <th className="px-4 py-3 whitespace-nowrap">Botol Bening</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {filtered.map((r) => {
                const kelSummary = kelistrikanSummary(r);
                const isExpanded = expandedId === r.id;
                const isConfirmingDelete = confirmDeleteId === r.id;
                const kelClass =
                  kelSummary === "Bagus semua"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : kelSummary === "Ada bermasalah"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "bg-amber-50 text-amber-800 border-amber-200";

                return (
                  <Fragment key={r.id}>
                    <tr className="transition-colors hover:bg-zinc-50/80">
                      <td className="px-4 py-3 font-medium whitespace-nowrap text-zinc-800 tabular-nums">
                        {formatShortIdDate(r.tgl)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex rounded-md border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-bold text-zinc-900">
                          {r.kode}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-zinc-600">
                        {r.kec || "-"}
                      </td>
                      <td className="px-4 py-3 text-right font-medium whitespace-nowrap text-zinc-700 tabular-nums">
                        {r.periksa}
                      </td>
                      <td
                        className={cx(
                          "px-4 py-3 text-right font-bold whitespace-nowrap tabular-nums",
                          r.gejala >= 3
                            ? "text-red-600"
                            : r.gejala >= 1
                              ? "text-amber-600"
                              : "text-zinc-400",
                        )}
                      >
                        {r.gejala}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-zinc-700">
                        {r.bbm || "-"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cx(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            kelClass,
                          )}
                        >
                          {kelSummary}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-zinc-700">
                        {r.botol || "-"}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : r.id)}
                            aria-expanded={isExpanded}
                            className="min-h-8 cursor-pointer rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-semibold text-zinc-700 transition hover:bg-zinc-100"
                          >
                            {isExpanded ? "Tutup" : "Detail"}
                          </button>
                          {isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                disabled={deletingId === r.id}
                                onClick={() => handleConfirmDelete(r.id)}
                                className="min-h-8 cursor-pointer rounded-md border border-red-300 bg-red-600 px-2.5 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                {deletingId === r.id ? "Menghapus…" : "Ya"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-8 cursor-pointer rounded-md border border-zinc-200 bg-white px-2 text-[11px] font-semibold text-zinc-600 hover:bg-zinc-100"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(r.id)}
                              className="min-h-8 cursor-pointer rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-zinc-50/70">
                        <td colSpan={9} className="px-5 py-4">
                          <div className="grid gap-4 md:grid-cols-3">
                            <div>
                              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                                Keluhan &amp; Tindakan
                              </p>
                              <p className="mt-1 text-xs text-zinc-800">
                                <b>Keluhan:</b>{" "}
                                {r.keluhan.length > 0 ? r.keluhan.join(", ") : "Tidak ada"}
                              </p>
                              <p className="mt-1 text-xs text-zinc-800">
                                <b>Tindakan:</b>{" "}
                                {r.tindakan.length > 0 ? r.tindakan.join(", ") : "Tidak ada"}
                              </p>
                              <p className="mt-1 text-xs text-zinc-800">
                                <b>Catatan:</b> {r.catatan || "-"}
                              </p>
                            </div>

                            <div className="md:col-span-2">
                              <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                                Pemeriksaan Kelistrikan (5 Bagian)
                              </p>
                              {Object.keys(r.kel).length === 0 ? (
                                <p className="mt-1 text-xs text-zinc-500">
                                  Tidak ada pemeriksaan kelistrikan tercatat.
                                </p>
                              ) : (
                                <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                                  {Object.entries(r.kel).map(([part, val]) => (
                                    <div
                                      key={part}
                                      className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2"
                                    >
                                      <p className="text-[10px] font-medium text-zinc-500">
                                        {part}
                                      </p>
                                      <p
                                        className={cx(
                                          "mt-0.5 text-xs font-bold",
                                          val === "Bagus"
                                            ? "text-emerald-700"
                                            : val === "Bermasalah"
                                              ? "text-red-600"
                                              : "text-amber-700",
                                        )}
                                      >
                                        {val}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <p className="mt-2 text-[11px] text-zinc-400">
                                Dikirim pada {formatShortIdDate(r.createdAt.slice(0, 10))} ·{" "}
                                {formatWibFromIso(r.createdAt)} WIB
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
