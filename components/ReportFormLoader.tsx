"use client";

import { useEffect, useState } from "react";
import ReportForm, { type WorkshopOption } from "@/components/ReportForm";

export default function ReportFormLoader({ today }: { today: string }) {
  const [workshops, setWorkshops] = useState<WorkshopOption[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/workshops", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as {
          workshops?: WorkshopOption[];
          error?: string;
        };
        if (!response.ok) throw new Error(result.error ?? "Daftar bengkel gagal dimuat.");
        setWorkshops(result.workshops ?? []);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Daftar bengkel gagal dimuat."),
      );
  }, []);

  if (error) {
    return <p className="mx-auto max-w-xl rounded-xl bg-red-50 p-4 text-sm text-red-800" role="alert">{error}</p>;
  }
  if (!workshops) {
    return <p className="mx-auto max-w-xl p-4 text-sm text-zinc-500">Memuat daftar bengkel…</p>;
  }
  if (workshops.length === 0) {
    return (
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">
        <p className="rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
          Belum ada bengkel yang terhubung ke akun ini. Hubungi admin IKMS.
        </p>
      </main>
    );
  }
  return <ReportForm today={today} workshops={workshops} />;
}
