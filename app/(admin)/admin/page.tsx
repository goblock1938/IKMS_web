import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AdminDashboardClient from "@/components/AdminDashboardClient";
import { getSessionRole } from "@/lib/auth";
import { listDailyCheckReports } from "@/lib/daily-check-store";
import { getSimulationPayload } from "@/lib/simulasi-backend";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-background p-8 text-sm text-muted">
          Memuat dashboard…
        </main>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  await connection();
  const session = await getSessionRole();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/stats");

  // Redis down must not crash the page; AdminDashboardClient refetches /api/daily-check on mount.
  const reports = await listDailyCheckReports().catch(() => []);
  const sim = getSimulationPayload();
  return (
    <AdminDashboardClient
      initialReports={reports}
      initialSimulation={{
        source: sim.source,
        model: sim.model,
        derau: sim.derau,
        seri: sim.seri,
        form_url: sim.form_url,
      }}
      adminName={session.user.displayName}
    />
  );
}
