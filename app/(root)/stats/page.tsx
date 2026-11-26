import { Suspense } from "react";
import DashboardClient from "@/components/DashboardClient";

export default function StatsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
          <p className="text-sm text-zinc-500">Memuat data pemantauan...</p>
        </main>
      }
    >
      <DashboardClient />
    </Suspense>
  );
}
