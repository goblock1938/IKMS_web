import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import SettingsForm from "@/components/SettingsForm";
import { getAlarmSettings, getSessionRole, getTubes } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export default function SettingsPage() {
  return (
    <main className="app-screen" data-ui="app">
      <div className="report-page">
        <header className="report-heading">
          <h1>Pengaturan</h1>
          <p>Parameter CUSUM, ambang sensor, dan baseline tabung. Khusus admin.</p>
        </header>
        <Suspense fallback={<p className="panel-note">Memuat pengaturan…</p>}>
          <SettingsLoader />
        </Suspense>
      </div>
    </main>
  );
}

async function SettingsLoader() {
  await connection();
  const supabase = await createClient();
  const session = await getSessionRole(supabase);

  if (!session) redirect("/auth");
  if (session.role !== "admin") redirect("/stats");

  const [settings, tubes, baselineRes] = await Promise.all([
    getAlarmSettings(supabase),
    getTubes(supabase),
    supabase
      .from("sensor_baselines")
      .select("tube_id, fuel_blend, e1_hz, e2_hz, e3_hz")
      .is("valid_to", null),
  ]);
  if (baselineRes.error) throw baselineRes.error;

  const baselines: Record<string, [number, number, number]> = {};
  for (const row of baselineRes.data ?? []) {
    baselines[`${row.tube_id}:${row.fuel_blend}`] = [
      Number(row.e1_hz),
      Number(row.e2_hz),
      Number(row.e3_hz),
    ];
  }

  return (
    <SettingsForm
      settings={settings}
      baselines={baselines}
      tubes={tubes.map((tube) => ({
        id: tube.id,
        code: tube.tube_code,
        location: tube.location ?? "",
      }))}
    />
  );
}
