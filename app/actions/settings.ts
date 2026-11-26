"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getSessionRole } from "@/lib/auth";
import { BLENDS, type Blend, type Thresholds } from "@/lib/monitoring";
import { seedStoreFromSimulation } from "@/lib/simulasi-backend";
import { store } from "@/lib/store";

type SettingsState = { status: "success" | "error"; message: string } | null;

export async function saveSettings(
  _previousState: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const session = await getSessionRole();
  if (!session) return { status: "error", message: "Autentikasi diperlukan." };
  if (session.role !== "admin") return { status: "error", message: "Akses ditolak." };
  if (!(formData instanceof FormData)) {
    return { status: "error", message: "Format data tidak valid." };
  }

  const values = ["kFactor", "hFactor", "waterThreshold", "layerThreshold"].map((key) => {
    const raw = formData.get(key);
    return typeof raw === "string" && raw.trim() ? Number(raw) : Number.NaN;
  });
  const [kFactor, hFactor, waterThreshold, layerThreshold] = values;
  const blend = formData.get("blend");
  if (
    !Number.isFinite(kFactor) ||
    !Number.isFinite(hFactor) ||
    kFactor <= 0 ||
    hFactor <= 0 ||
    !Number.isFinite(waterThreshold) ||
    !Number.isFinite(layerThreshold) ||
    waterThreshold < 0 ||
    layerThreshold < 0 ||
    values.some((value) => value > 1_000_000) ||
    typeof blend !== "string" ||
    !(BLENDS as readonly string[]).includes(blend)
  ) {
    return { status: "error", message: "Nilai pengaturan tidak valid." };
  }

  seedStoreFromSimulation(store);
  const parsedBaselines: { tubeId: string; e: [number, number, number] }[] = [];
  for (const tube of store.tubes.filter((item) => item.isActive)) {
    const raw = [1, 2, 3].map((n) => formData.get(`baseline-${tube.id}-e${n}`));
    if (raw.every((value) => value === null || (typeof value === "string" && !value.trim()))) {
      continue;
    }
    const frequencies = raw.map((value) =>
      typeof value === "string" && value.trim() ? Number(value) : Number.NaN,
    );
    if (
      frequencies.some((value) => !Number.isFinite(value) || value <= 0) ||
      parsedBaselines.some((item) => item.tubeId === tube.id)
    ) {
      return { status: "error", message: "Baseline E1–E3 atau ID tabung tidak valid." };
    }
    parsedBaselines.push({
      tubeId: tube.id,
      e: frequencies as [number, number, number],
    });
  }

  const nextSettings: Thresholds = { kFactor, hFactor, waterThreshold, layerThreshold };
  const previous = store.settings;
  const changed =
    !previous ||
    previous.kFactor !== kFactor ||
    previous.hFactor !== hFactor ||
    previous.waterThreshold !== waterThreshold ||
    previous.layerThreshold !== layerThreshold;
  if (changed) store.settings = nextSettings;

  let baselineChanges = 0;
  const validFrom = new Date().toISOString();
  for (const { tubeId, e } of parsedBaselines) {
    const open = store.baselines.find(
      (baseline) =>
        baseline.tubeId === tubeId &&
        baseline.fuelBlend === blend &&
        baseline.validTo === null,
    );
    if (open && open.e1Hz === e[0] && open.e2Hz === e[1] && open.e3Hz === e[2]) continue;
    if (open) open.validTo = validFrom;
    store.baselines.push({
      id: randomUUID(),
      tubeId,
      fuelBlend: blend as Blend,
      e1Hz: e[0],
      e2Hz: e[1],
      e3Hz: e[2],
      validFrom,
      validTo: null,
      createdBy: session.user.id,
    });
    baselineChanges += 1;
  }

  revalidatePath("/stats");
  revalidatePath("/settings");
  return {
    status: "success",
    message: !changed && baselineChanges === 0 ? "Tidak ada perubahan." : "Pengaturan tersimpan.",
  };
}
