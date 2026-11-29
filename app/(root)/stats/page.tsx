import { Suspense } from "react";
import { connection } from "next/server";
import DashboardClient from "@/components/DashboardClient";
import { listDailyCheckReports, toPublicReportSummary } from "@/lib/daily-check-store";
import { getSimulationPayload } from "@/lib/simulasi-backend";

export default function StatsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
          <p className="text-sm text-zinc-500">Memuat data pemantauan...</p>
        </main>
      }
    >
      <StatsGate />
    </Suspense>
  );
}

async function StatsGate() {
  await connection();
  // Redis down must not crash the page; DashboardClient refetches /api/daily-check on mount.
  const initialReports = (await listDailyCheckReports().catch(() => [])).map(toPublicReportSummary);
  const sim = getSimulationPayload();
  return (
    <DashboardClient
      initialReports={initialReports}
      initialSimulation={{
        source: sim.source,
        model: sim.model,
        derau: sim.derau,
        seri: sim.seri,
        form_url: sim.form_url,
      }}
    />
  );
}
