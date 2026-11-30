"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminReportsTable from "@/components/AdminReportsTable";
import {
  ActivityIcon,
  ClipboardListIcon,
  FlaskIcon,
  TrendingUpIcon,
  WrenchIcon,
} from "@/components/Icons";
import {
  BLENDS,
  SERI,
  bacaSensor,
  calcScenarioCusum,
  fmtId,
  hitungBengkelHari,
  type SimulationDashboardPayload,
} from "@/lib/siaga-data";
import type { DailyCheckReport } from "@/lib/store";

export default function AdminDashboardClient({
  initialReports,
  initialSimulation,
  adminName,
}: {
  initialReports: DailyCheckReport[];
  initialSimulation?: SimulationDashboardPayload;
  adminName: string;
}) {
  const [reports, setReports] = useState<DailyCheckReport[]>(initialReports);
  const [simSeri, setSimSeri] = useState(initialSimulation?.seri ?? SERI);
  const [simSource, setSimSource] = useState(initialSimulation?.source ?? "SIAGA_BBM_simulasi");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [reportsRes, simRes] = await Promise.all([
        fetch("/api/daily-check", { cache: "no-store" }),
        fetch("/api/simulation?section=dashboard", { cache: "no-store" }),
      ]);
      if (!reportsRes.ok) {
        const body = (await reportsRes.json().catch(() => ({}))) as { error?: string };
        setError(body.error ?? "Gagal memuat laporan dari API.");
        return;
      }
      const data = (await reportsRes.json()) as { reports?: DailyCheckReport[] };
      if (Array.isArray(data.reports)) {
        setReports(data.reports);
      }
      if (simRes.ok) {
        const simData = (await simRes.json()) as Partial<SimulationDashboardPayload>;
        if (simData.seri) setSimSeri(simData.seri);
        if (simData.source) setSimSource(simData.source);
      }
    } catch {
      setError("Tidak dapat terhubung ke server API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const onUpdate = () => {
      void refreshReports();
    };
    window.addEventListener("siaga-reports-updated", onUpdate);
    return () => window.removeEventListener("siaga-reports-updated", onUpdate);
  }, [refreshReports]);

  async function handleDelete(id: string) {
    setError("");
    const response = await fetch(`/api/daily-check/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Gagal menghapus laporan.");
      return;
    }
    setReports((prev) => prev.filter((item) => item.id !== id));
  }

  const summary = useMemo(() => {
    const totalChecked = reports.reduce((sum, item) => sum + item.periksa, 0);
    const totalSymptomatic = reports.reduce((sum, item) => sum + item.gejala, 0);
    const workshopsActive = new Set(reports.map((item) => item.kode)).size;
    return { totalChecked, totalSymptomatic, workshopsActive };
  }, [reports]);

  // Baseline simulation state (Day 3, h = 4 sigma, 0.6% added water, 0.5% noise) from SIAGA_BBM_simulasi
  const sim = useMemo(() => {
    const cusum = calcScenarioCusum(4, simSeri);
    const day = 3;
    const score = cusum.S[day];
    const tubes = BLENDS.map((b) => bacaSensor(b, 0.6, 0.5, 1));
    const layerCount = tubes.filter((t) => t.status === "lapisan").length;
    const scenarioStatus = score > cusum.h ? "WASPADA" : "NORMAL";
    return { cusum, day, score, tubes, layerCount, scenarioStatus };
  }, [simSeri]);

  return (
    <main className="flex-1 bg-background" data-ui="app">
      <div className="mx-auto w-[calc(100%-32px)] max-w-6xl space-y-6 py-8 pb-16">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="m-0 text-[27px] font-semibold leading-[1.2] max-[720px]:text-[23px] max-[400px]:text-xl tracking-[-0.04em] text-zinc-900">
              Dashboard Admin
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Selamat datang, {adminName}. Pantau laporan Daily Check yang masuk ke API dan status
              simulasi SIAGA BBM.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              API &amp; Simulasi Aktif
            </span>
            <Link
              href="/settings"
              className="inline-flex min-h-9 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 no-underline hover:bg-zinc-50"
            >
              Pengaturan
            </Link>
          </div>
        </header>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        <section aria-label="Ringkasan admin" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-zinc-500">
              <ClipboardListIcon className="h-4 w-4" />
              <span className="text-[11px] font-semibold tracking-wider uppercase">
                Laporan Daily Check
              </span>
            </div>
            <p className="mt-2 text-2xl max-[720px]:text-xl leading-none font-black text-zinc-900 tabular-nums">
              {reports.length}
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">
              {summary.workshopsActive} kode bengkel melapor
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-zinc-500">
              <WrenchIcon className="h-4 w-4" />
              <span className="text-[11px] font-semibold tracking-wider uppercase">
                Kendaraan Diperiksa
              </span>
            </div>
            <p className="mt-2 text-2xl max-[720px]:text-xl leading-none font-black text-zinc-900 tabular-nums">
              {summary.totalChecked}
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">akumulasi seluruh laporan masuk</p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-zinc-500">
              <ActivityIcon className="h-4 w-4" />
              <span className="text-[11px] font-semibold tracking-wider uppercase">
                Bergejala BBM
              </span>
            </div>
            <p
              className={`mt-2 text-2xl max-[720px]:text-xl leading-none font-black tabular-nums ${
                summary.totalSymptomatic > 0 ? "text-amber-600" : "text-zinc-900"
              }`}
            >
              {summary.totalSymptomatic}
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">
              {summary.totalChecked > 0
                ? `${fmtId((summary.totalSymptomatic / summary.totalChecked) * 100, 1)}% dari diperiksa`
                : "belum ada kendaraan diperiksa"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 text-zinc-500">
              <TrendingUpIcon className="h-4 w-4" />
              <span className="text-[11px] font-semibold tracking-wider uppercase">
                Simulasi CUSUM (H+{sim.day})
              </span>
            </div>
            <p className="mt-2 text-2xl max-[720px]:text-xl leading-none font-black text-orange-600 tabular-nums">
              {fmtId(sim.score, 1)}
              <span className="ml-1.5 text-xs font-semibold text-zinc-400">
                / h = {fmtId(sim.cusum.h, 2)}
              </span>
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">
              Status skenario: <b>{sim.scenarioStatus}</b> · {sim.layerCount}/4 tabung berlapis
            </p>
          </div>
        </section>

        <AdminReportsTable
          reports={reports}
          loading={loading}
          onRefresh={refreshReports}
          onDelete={handleDelete}
        />

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900">
                <WrenchIcon className="h-4 w-4 text-zinc-700" />
                Data Simulasi Bengkel (S1–S4)
              </h2>
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                {simSource}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Pola harian dari skenario backend pada hari ke-{sim.day} (μ₀ ={" "}
              {fmtId(sim.cusum.mu0, 2)}, σ = {fmtId(sim.cusum.sd, 2)}).
            </p>
            <div className="mt-3 overflow-x-auto rounded-lg border border-zinc-200">
              <table className="w-full text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] text-zinc-600">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Kode</th>
                    <th className="px-3 py-2 text-right font-semibold">Hari ke-{sim.day}</th>
                    <th className="px-3 py-2 text-right font-semibold">7 Hari</th>
                    <th className="px-3 py-2 text-left font-semibold">Pola Wawancara</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {simSeri.bengkel.map((b) => {
                    const todayVal = hitungBengkelHari(b, sim.day);
                    let tot7 = 0;
                    for (let d = sim.day - 6; d <= sim.day; d++) tot7 += hitungBengkelHari(b, d);
                    return (
                      <tr key={b.kode}>
                        <td className="px-3 py-2 font-bold text-zinc-900">{b.kode}</td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums">
                          {todayVal}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{tot7}</td>
                        <td className="px-3 py-2 text-zinc-600">{b.pola}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900">
                <FlaskIcon className="h-4 w-4 text-zinc-700" />
                Sensor Tabung Simulasi (Air 0,6% · σ 0,5%)
              </h2>
              <Link
                href="/stats"
                className="text-xs font-semibold text-accent no-underline hover:underline"
              >
                Buka Statistik
              </Link>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Pembacaan model fisik backend untuk E0–E20 terhadap{" "}
              <span className="whitespace-nowrap">
                ambang A<sub>L</sub> = {fmtId(sim.tubes[0].AL, 2)}%
              </span>
              .
            </p>
            <div className="mt-3 overflow-x-auto rounded-lg border border-zinc-200">
              <table className="w-full text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] text-zinc-600">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold">Tabung</th>
                    <th className="px-3 py-2 text-left font-semibold">Kondisi</th>
                    <th className="px-3 py-2 text-right font-semibold">Selisih Δf</th>
                    <th className="px-3 py-2 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {sim.tubes.map((t, idx) => (
                    <tr key={t.blend}>
                      <td className="px-3 py-2 font-bold text-zinc-900">
                        TB-{String(idx + 1).padStart(2, "0")} · {t.blend}
                      </td>
                      <td className="px-3 py-2 text-zinc-600">
                        {t.kond}
                        {(t.status === "lapisan") !==
                          (t.kond === "berlapis" || t.kond === "air bebas") && (
                          <span className="font-semibold text-red-600"> · sensor meleset</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums">
                        {fmtId(t.sel, 2)}%
                      </td>
                      <td className="px-3 py-2 text-right">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold ${
                            t.status === "lapisan"
                              ? "bg-red-600 text-white"
                              : "bg-emerald-600 text-white"
                          }`}
                        >
                          {t.status === "lapisan" ? "LAPISAN BAWAH" : "NORMAL"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
