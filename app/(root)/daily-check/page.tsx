import { Suspense } from "react";
import { connection } from "next/server";
import ReportFormLoader from "@/components/ReportFormLoader";
import { jakartaDate } from "@/lib/monitoring";

export default function DailyCheckPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
          <p className="text-sm text-zinc-500">Memuat formulir…</p>
        </main>
      }
    >
      <ReportGate />
    </Suspense>
  );
}

async function ReportGate() {
  await connection();
  return <ReportFormLoader today={jakartaDate()} />;
}
