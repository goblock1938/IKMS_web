"use server";

import { revalidatePath } from "next/cache";
import { getAlarmSettings, getSessionRole } from "@/lib/data";
import { BLENDS } from "@/lib/monitoring";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { status: "idle" | "success" | "error"; message?: string };

const fail = (message: string): SettingsState => ({ status: "error", message });

function positive(formData: FormData, name: string, allowZero = false) {
  const raw = formData.get(name);
  if (typeof raw !== "string" || raw.trim() === "") return NaN;
  const value = Number(raw);
  if (!Number.isFinite(value) || value > 1_000_000) return NaN;
  return allowZero ? (value >= 0 ? value : NaN) : value > 0 ? value : NaN;
}

export async function saveSettings(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const supabase = await createClient();
  const session = await getSessionRole(supabase);

  if (session?.role !== "admin") return fail("Hanya admin yang dapat mengubah pengaturan.");

  const kFactor = positive(formData, "kFactor");
  const hFactor = positive(formData, "hFactor");
  const waterThreshold = positive(formData, "waterThreshold", true);
  const layerThreshold = positive(formData, "layerThreshold", true);
  const blend = formData.get("blend");

  if ([kFactor, hFactor, waterThreshold, layerThreshold].some(Number.isNaN)) {
    return fail("Faktor k dan h harus lebih dari 0; ambang tidak boleh negatif.");
  }
  if (typeof blend !== "string" || !(BLENDS as readonly string[]).includes(blend)) {
    return fail("Pilih campuran BBM yang valid.");
  }

  const { data: tubes, error: tubesError } = await supabase
    .from("sensor_tubes")
    .select("id");
  if (tubesError) {
    console.error("saveSettings: tubes", tubesError);
    return fail("Pengaturan belum tersimpan. Coba lagi.");
  }

  // Validasi semua baseline sebelum menulis apa pun.
  const submitted: { tubeId: string; e: [number, number, number] }[] = [];
  for (const tube of tubes ?? []) {
    const e = [1, 2, 3].map((n) => positive(formData, `baseline-${tube.id}-e${n}`));
    if (e.every(Number.isNaN)) continue; // dikosongkan = tidak diubah
    if (e.some(Number.isNaN)) return fail("Baseline E1–E3 harus berupa angka lebih dari 0.");
    submitted.push({ tubeId: tube.id, e: e as [number, number, number] });
  }

  const userId = session.user.id;

  // 1. Pengaturan alarm: simpan versi baru hanya bila ada perubahan.
  const current = await getAlarmSettings(supabase);
  const changed =
    !current.saved ||
    current.kFactor !== kFactor ||
    current.hFactor !== hFactor ||
    current.waterThreshold !== waterThreshold ||
    current.layerThreshold !== layerThreshold;

  if (changed) {
    const { error } = await supabase.from("alarm_settings").insert({
      k_multiplier: kFactor,
      h_multiplier: hFactor,
      water_threshold_pct: waterThreshold,
      layer_threshold_pct: layerThreshold,
      changed_by: userId,
    });
    if (error) {
      console.error("saveSettings: alarm_settings", error);
      return fail("Pengaturan alarm belum tersimpan. Coba lagi.");
    }
  }

  // 2. Baseline: tambah versi baru, lalu tutup versi lama (jangan ditimpa).
  let baselineChanges = 0;
  for (const { tubeId, e } of submitted) {
    const { data: open, error: openError } = await supabase
      .from("sensor_baselines")
      .select("e1_hz, e2_hz, e3_hz")
      .eq("tube_id", tubeId)
      .eq("fuel_blend", blend)
      .is("valid_to", null)
      .order("valid_from", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (openError) {
      console.error("saveSettings: read baseline", openError);
      return fail("Baseline belum tersimpan. Coba lagi.");
    }

    const same =
      open &&
      Number(open.e1_hz) === e[0] &&
      Number(open.e2_hz) === e[1] &&
      Number(open.e3_hz) === e[2];
    if (same) continue;

    const now = new Date().toISOString();
    const { error: insertError } = await supabase.from("sensor_baselines").insert({
      tube_id: tubeId,
      fuel_blend: blend,
      e1_hz: e[0],
      e2_hz: e[1],
      e3_hz: e[2],
      valid_from: now,
      created_by: userId,
    });
    if (insertError) {
      console.error("saveSettings: insert baseline", insertError);
      return fail("Baseline belum tersimpan. Coba lagi.");
    }

    const { error: closeError } = await supabase
      .from("sensor_baselines")
      .update({ valid_to: now })
      .eq("tube_id", tubeId)
      .eq("fuel_blend", blend)
      .is("valid_to", null)
      .lt("valid_from", now);
    if (closeError) {
      console.error("saveSettings: close baseline", closeError);
      return fail("Baseline baru tersimpan, tetapi versi lama belum ditutup. Hubungi pengembang.");
    }
    baselineChanges += 1;
  }

  revalidatePath("/settings");
  revalidatePath("/stats");

  if (!changed && baselineChanges === 0) {
    return { status: "success", message: "Tidak ada perubahan." };
  }
  return { status: "success", message: "Pengaturan tersimpan." };
}
