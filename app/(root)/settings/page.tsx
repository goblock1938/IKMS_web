import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import SettingsLoader from "@/components/SettingsLoader";
import { getSessionRole } from "@/lib/auth";

export default function SettingsPage() {
  return (
    <main className="app-screen" data-ui="app">
      <div className="report-page">
        <header className="report-heading">
          <h1>Pengaturan</h1>
          <p>Parameter CUSUM, ambang sensor, dan baseline tabung. Khusus admin.</p>
        </header>
        <Suspense fallback={<p className="panel-note">Memuat pengaturan…</p>}>
          <SettingsGate />
        </Suspense>
      </div>
    </main>
  );
}

async function SettingsGate() {
  await connection();
  const session = await getSessionRole();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/stats");
  return <SettingsLoader />;
}
