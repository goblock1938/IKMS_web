"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DERAU,
  calcScenarioCusum,
  derauRow,
  fmtId,
  pctId,
  saveSimSettings,
  type SimSettings,
} from "@/lib/siaga-data";
import { useSimSettings } from "@/lib/use-siaga-store";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export default function SimSettingsPanel({
  initialReportCount = 0,
}: {
  initialReportCount?: number;
}) {
  const settings = useSimSettings();
  const [reportCount, setReportCount] = useState(initialReportCount);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/daily-check", { cache: "no-store" });
        if (!active || !response.ok) return;
        const data = (await response.json()) as { summary?: { totalReports?: number } };
        if (active && typeof data.summary?.totalReports === "number") {
          setReportCount(data.summary.totalReports);
        }
      } catch {}
    };
    void load();
    const onUpdate = () => {
      void load();
    };
    window.addEventListener("siaga-reports-updated", onUpdate);
    return () => {
      active = false;
      window.removeEventListener("siaga-reports-updated", onUpdate);
    };
  }, []);

  const cusum = useMemo(() => calcScenarioCusum(settings.hMul), [settings.hMul]);
  const dr = useMemo(() => derauRow(settings.sigma), [settings.sigma]);
  const sigmaList = useMemo(() => DERAU.slice().sort((a, b) => b.sigma - a.sigma), []);

  function update(patch: Partial<SimSettings>) {
    saveSimSettings({ ...settings, ...patch });
  }

  async function clearReports() {
    setClearing(true);
    setClearError("");
    try {
      const response = await fetch("/api/daily-check?all=1", { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setClearError(data.error ?? "Gagal menghapus laporan.");
        return;
      }
      setReportCount(0);
      setConfirmClear(false);
      window.dispatchEvent(new Event("siaga-reports-updated"));
    } catch {
      setClearError("Tidak dapat terhubung ke server API.");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="mb-6 grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-semibold">Parameter CUSUM</h2>
          <p className="mt-1 text-xs text-muted">
            Pengaturan hanya mengubah tampilan simulasi di perangkat ini.
          </p>
          <div className="mt-4 divide-y divide-border text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0">
              <div>
                <p className="font-medium">Ambang h</p>
                <p className="text-xs text-muted">
                  Paper memakai 4σ dan memeriksa 5σ untuk menekan alarm palsu
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Ambang h"
                className="inline-flex rounded-md border border-control bg-zinc-100 p-0.5"
              >
                {([4, 5] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={settings.hMul === val}
                    onClick={() => update({ hMul: val })}
                    className={cx(
                      "cursor-pointer rounded px-2.5 py-1 text-xs font-semibold transition",
                      settings.hMul === val ? "bg-text text-white" : "text-muted hover:text-text",
                    )}
                  >
                    h = {val}σ
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 py-3">
              <div>
                <p className="font-medium">Kelonggaran k</p>
                <p className="text-xs text-muted">Tetap 0,5σ</p>
              </div>
              <span className="text-sm font-semibold tabular-nums">k = {fmtId(cusum.k, 2)}</span>
            </div>

            <div className="flex items-center justify-between gap-2 py-3">
              <div>
                <p className="font-medium">Periode normal</p>
                <p className="text-xs text-muted">Dipakai menghitung μ₀ dan σ</p>
              </div>
              <span className="text-sm font-semibold">28 hari</span>
            </div>

            <div className="pt-3">
              <p className="font-medium">Hasil pada contoh 4 bengkel</p>
              <p className="mt-1 text-xs text-muted tabular-nums">
                μ₀ = {fmtId(cusum.mu0, 2)}, σ = {fmtId(cusum.sd, 2)}, h = {fmtId(cusum.h, 2)}.
                Alarm pertama pada hari ke-{cusum.alarm === null ? "-" : cusum.alarm}.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-semibold">Derau sensor</h2>
          <p className="mt-1 text-xs text-muted">
            Dipakai panel tabung dan simulasi titrasi. Ambang A<sub>L</sub> mengikuti Tabel 6
            paper.
          </p>
          <div
            role="radiogroup"
            aria-label="Derau sensor"
            className="mt-4 flex flex-wrap gap-1.5 rounded-md border border-control bg-zinc-100 p-1"
          >
            {sigmaList.map((d) => {
              const active = Math.abs(d.sigma - settings.sigma) < 1e-9;
              return (
                <button
                  key={d.sigma}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => update({ sigma: d.sigma })}
                  className={cx(
                    "flex-1 cursor-pointer rounded px-2.5 py-1.5 text-xs font-semibold tabular-nums transition",
                    active ? "bg-text text-white" : "text-muted hover:text-text",
                  )}
                >
                  {fmtId(d.sigma, 1)}%
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted tabular-nums">
            Derau {fmtId(dr.sigma, 1)}%: ambang A<sub>L</sub> {fmtId(dr.a_l, 2)}%, akurasi seimbang{" "}
            {pctId(dr.ba[0])}%, sensitivitas E5 {pctId(dr.e5)}% (hasil simulasi).
          </p>

          <div className="mt-5 border-t border-border pt-4">
            <h3 className="text-sm font-semibold">Laporan Daily Check</h3>
            <p className="mt-1 text-xs text-muted">
              {reportCount > 0
                ? `${reportCount} laporan Daily Check tersimpan di backend API.`
                : "Belum ada laporan Daily Check di backend API."}
            </p>
            {clearError && (
              <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
                {clearError}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {confirmClear ? (
                <>
                  <span className="text-xs text-muted">
                    Hapus {reportCount} laporan Daily Check?
                  </span>
                  <button
                    type="button"
                    disabled={clearing}
                    onClick={clearReports}
                    className="cursor-pointer rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    {clearing ? "Menghapus…" : "Ya, hapus"}
                  </button>
                  <button
                    type="button"
                    disabled={clearing}
                    onClick={() => setConfirmClear(false)}
                    className="cursor-pointer rounded-md border border-control bg-white px-3 py-1.5 text-xs font-semibold hover:bg-zinc-50 disabled:opacity-50"
                  >
                    Batal
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={reportCount === 0}
                  onClick={() => setConfirmClear(true)}
                  className="cursor-pointer rounded-md border border-control bg-white px-3 py-2 text-xs font-semibold text-text transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Hapus semua laporan Daily Check
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-border bg-surface p-6">
        <h2 className="text-base font-semibold">Tentang data</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted">
          <li>
            Data asli: pembacaan frekuensi prototipe tanpa cairan 10 November 2026, foto
            dokumentasi, bukti pembelian bahan, wawancara empat mekanik di Surabaya 7 November
            2026, dan lini masa kasus 2025 dari berita.
          </li>
          <li>
            Hasil simulasi: titrasi 16 unit berbahan etanol 96% yang diulang 300 kali, perbandingan
            tabung dan Erlenmeyer, kinerja sensor terhadap derau, CUSUM jaringan bengkel, dan
            contoh seri empat bengkel di Dasbor.
          </li>
          <li>
            Literatur: toleransi air Amine dkk. (2018), fraksi etanol ke lapisan bawah 40-80%
            (Cim-Tek), permitivitas bahan (Engineering ToolBox), syarat etanol bahan bakar minimal
            99,5% (Kepdirjen Migas 23204.K/10/DJM.S/2008), dan ukuran Erlenmeyer (katalog DURAN).
          </li>
        </ul>
        <p className="mt-3 text-xs text-muted">
          Sumber angka: full paper &ldquo;Dari Tangki ke Bengkel: Rancangan dan Simulasi Sistem
          Peringatan Dini Dua Lapis untuk Gangguan Mutu BBM Beretanol Berbasis Sensor Kapasitif dan
          Kecerdasan Kolektif Mekanik&rdquo;, IKMS 2026.
        </p>
      </section>
    </div>
  );
}
