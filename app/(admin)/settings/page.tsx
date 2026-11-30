import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import SettingsLoader from "@/components/SettingsLoader";
import { getSessionRole } from "@/lib/auth";

export default function SettingsPage() {
  return (
    <main className="flex-1 bg-background" data-ui="app">
      <div className="mx-auto w-[calc(100%-32px)] max-w-6xl py-[42px] pb-[72px]">
        <header className="mb-7">
          <h1 className="m-0 text-[27px] font-semibold leading-[1.2] max-[720px]:text-[23px] max-[400px]:text-xl tracking-[-0.04em]">
            Pengaturan
          </h1>
          <p className="mt-1.5 max-w-[580px] text-sm text-muted">
            Parameter CUSUM, ambang sensor, dan baseline tabung. Khusus admin.
          </p>
        </header>
        <Suspense
          fallback={
            <p className="mt-[9px] text-xs text-muted">Memuat pengaturan…</p>
          }
        >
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
