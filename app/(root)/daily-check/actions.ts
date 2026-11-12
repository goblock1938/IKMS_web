"use server";

import { getSessionRole } from "@/lib/data";
import { FUEL_OPTIONS, jakartaDate } from "@/lib/monitoring";
import { createClient } from "@/lib/supabase/server";

export type ReportState = { status: "idle" | "success" | "error"; message?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SYMPTOMS: Record<string, string> = {
  Mbrebet: "symptom_mbrebet",
  Mogok: "symptom_mogok",
  "Susah hidup": "symptom_susah_hidup",
  "Tenaga turun": "symptom_tenaga_turun",
};
const PART_STATUS: Record<string, string> = {
  Normal: "normal",
  "Tidak normal": "tidak_normal",
};
const WATER_STATUS: Record<string, string> = {
  Ada: "ya",
  "Tidak ada": "tidak",
  "Tidak dicek": "tidak_dicek",
};

const fail = (message: string): ReportState => ({ status: "error", message });

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function count(formData: FormData, name: string) {
  const raw = text(formData, name);
  return /^\d{1,5}$/.test(raw) ? Number(raw) : NaN;
}

export async function submitReport(
  _previous: ReportState,
  formData: FormData,
): Promise<ReportState> {
  const supabase = await createClient();
  const session = await getSessionRole(supabase);

  if (!session || (session.role !== "petugas" && session.role !== "admin")) {
    return fail("Anda tidak memiliki izin untuk mengirim laporan.");
  }

  const workshopId = text(formData, "bengkel");
  const reportDate = text(formData, "tanggal");
  const checked = count(formData, "diperiksa");
  const symptomatic = count(formData, "bergejala");
  const fuelCode = text(formData, "bbm");
  const fuelOther = text(formData, "bbm_lainnya");
  const spark = PART_STATUS[text(formData, "kelistrikan_busi")];
  const coil = PART_STATUS[text(formData, "kelistrikan_koil")];
  const cdi = PART_STATUS[text(formData, "kelistrikan_cdi_ecu")];
  const battery = PART_STATUS[text(formData, "kelistrikan_aki")];
  const water = WATER_STATUS[text(formData, "air_endapan")];
  const photoUrl = text(formData, "foto_url");
  const spbu = text(formData, "spbu");
  let notes = text(formData, "catatan");

  if (!UUID.test(workshopId)) return fail("Pilih bengkel.");
  if (!DATE.test(reportDate) || Number.isNaN(Date.parse(reportDate))) {
    return fail("Tanggal laporan tidak valid.");
  }
  if (reportDate > jakartaDate()) return fail("Tanggal laporan tidak boleh di masa depan.");
  if (Number.isNaN(checked) || Number.isNaN(symptomatic)) {
    return fail("Jumlah kendaraan tidak valid.");
  }
  if (symptomatic > checked) {
    return fail("Jumlah kendaraan bergejala tidak boleh melebihi kendaraan yang diperiksa.");
  }
  if (!FUEL_OPTIONS.some((option) => option.value === fuelCode)) {
    return fail("Pilih jenis BBM.");
  }
  if (fuelCode === "lainnya" && (!fuelOther || fuelOther.length > 100)) {
    return fail("Tulis jenis BBM lainnya (maksimal 100 karakter).");
  }
  if (!spark || !coil || !cdi || !battery || !water) {
    return fail("Lengkapi pemeriksaan kelistrikan dan air/endapan.");
  }
  if (photoUrl) {
    let valid = photoUrl.length <= 2000;
    try {
      valid = valid && ["http:", "https:"].includes(new URL(photoUrl).protocol);
    } catch {
      valid = false;
    }
    if (!valid) return fail("Tautan foto harus berupa alamat http(s) yang valid.");
  }
  if (notes.length > 1000 || spbu.length > 120) {
    return fail("Catatan atau nama SPBU terlalu panjang.");
  }

  // Cocokkan SPBU dengan daftar terdaftar; bila tidak ada, simpan namanya di catatan.
  let fuelStationId: string | null = null;
  if (spbu) {
    const pattern = spbu.replace(/[\\%_]/g, (char) => `\\${char}`);
    const { data: station } = await supabase
      .from("fuel_stations")
      .select("id")
      .ilike("name", pattern)
      .limit(1)
      .maybeSingle();
    fuelStationId = station?.id ?? null;
    if (!fuelStationId) notes = notes ? `SPBU: ${spbu}\n${notes}` : `SPBU: ${spbu}`;
  }

  const symptomColumns = Object.fromEntries(
    Object.values(SYMPTOMS).map((column) => [column, false]),
  );
  for (const label of formData.getAll("gejala")) {
    if (typeof label === "string" && SYMPTOMS[label]) symptomColumns[SYMPTOMS[label]] = true;
  }
  if (symptomatic > 0 && !Object.values(symptomColumns).some(Boolean)) {
    return fail("Pilih minimal satu gejala yang ditemukan.");
  }

  const { error } = await supabase.from("daily_reports").insert({
    workshop_id: workshopId,
    fuel_station_id: fuelStationId,
    report_date: reportDate,
    vehicles_checked: checked,
    vehicles_symptomatic: symptomatic,
    ...symptomColumns,
    fuel_type: fuelCode,
    fuel_other: fuelCode === "lainnya" ? fuelOther : null,
    spark_plug_status: spark,
    coil_status: coil,
    cdi_ecu_status: cdi,
    battery_status: battery,
    water_sediment_status: water,
    photo_url: photoUrl || null,
    notes: notes || null,
  });

  if (error) {
    if (error.code === "23505") {
      return fail("Bengkel ini sudah mengirim laporan untuk tanggal tersebut.");
    }
    if (error.code === "42501") {
      return fail("Akun Anda belum terdaftar pada bengkel ini. Hubungi admin.");
    }
    console.error("submitReport failed", error);
    return fail("Laporan belum tersimpan. Coba lagi sebentar lagi.");
  }

  return { status: "success" };
}
