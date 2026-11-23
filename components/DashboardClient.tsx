"use client";

import { useEffect, useState } from "react";
import {
  DecisionCard,
  RecentReportsCard,
  RegionCard,
  SensorPanelCard,
  StatusCard,
  SummaryCards,
  TrendCard,
} from "@/components/Dashboard";
import { TriangleAlertIcon } from "@/components/Icons";
import type { DashboardData } from "@/lib/data";

type DashboardResponse = DashboardData;

const SHELL = "mx-auto w-full max-w-7xl flex-1 px-4 py-6";

export default function DashboardClient() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as DashboardResponse & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Data dashboard gagal dimuat.");
        return result;
      })
      .then((result) => {
        if (active && result) setData(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Data dashboard gagal dimuat.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <main className={SHELL}>
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          {error}
        </p>
      </main>
    );
  }
  if (!data) {
    return (
      <main className={SHELL}>
        <p className="text-sm text-zinc-500">Memuat data pemantauan…</p>
      </main>
    );
  }

  return (
    <main className={SHELL} data-ui="app">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-black tracking-tight sm:text-2xl">Dasbor Pemantauan</h1>
            <p className="text-sm text-zinc-500">
              Sistem peringatan dini gangguan mutu BBM — Surabaya &amp; Sidoarjo
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
            Sumber: REST API
          </span>
        </div>

        {!data.hasReports && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
          >
            <TriangleAlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            Belum ada laporan mekanik. Status dan grafik akan terisi setelah laporan pertama masuk
            (idealnya ≥ 14 hari data agar baseline CUSUM akurat).
          </div>
        )}

        <StatusCard data={data} />
        <SummaryCards data={data} />
        <TrendCard data={data} />
        <RegionCard data={data} />
        <SensorPanelCard data={data} />
        <div className="grid gap-5 xl:grid-cols-5">
          <div className="min-w-0 xl:col-span-2">
            <DecisionCard combined={data.combined} />
          </div>
          <div className="min-w-0 xl:col-span-3">
            <RecentReportsCard reports={data.recent} />
          </div>
        </div>
      </div>
    </main>
  );
}
