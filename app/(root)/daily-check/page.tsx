import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import ReportFormLoader from "@/components/ReportFormLoader";
import { getSessionRole } from "@/lib/auth";
import { jakartaDate } from "@/lib/monitoring";

export default function DailyCheckPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">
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
  const session = await getSessionRole();
  if (!session) redirect("/login");
  if (session.role === "pelanggan") redirect("/stats");
  return <ReportFormLoader today={jakartaDate()} />;
}
