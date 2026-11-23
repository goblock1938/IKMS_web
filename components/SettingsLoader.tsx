"use client";

import { useEffect, useState } from "react";
import SettingsForm from "@/components/SettingsForm";
import type { Thresholds } from "@/lib/monitoring";

type SettingsPayload = {
  settings: Thresholds & { saved: boolean };
  tubes: { id: string; tube_code: string; location: string | null }[];
  baselines: Record<string, [number, number, number]>;
};

export default function SettingsLoader() {
  const [data, setData] = useState<SettingsPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as SettingsPayload & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Pengaturan gagal dimuat.");
        setData(result);
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "Pengaturan gagal dimuat."),
      );
  }, []);

  if (error) return <p className="report-error" role="alert">{error}</p>;
  if (!data) return <p className="panel-note">Memuat pengaturan…</p>;
  return (
    <SettingsForm
      settings={data.settings}
      baselines={data.baselines}
      tubes={data.tubes.map((tube) => ({
        id: tube.id,
        code: tube.tube_code,
        location: tube.location ?? "",
      }))}
    />
  );
}
