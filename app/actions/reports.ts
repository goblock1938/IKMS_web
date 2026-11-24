"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getSessionRole } from "@/lib/auth";
import { FUEL_OPTIONS, jakartaDate } from "@/lib/monitoring";
import { store } from "@/lib/store";

type ReportInput = {
  workshopId?: unknown;
  date?: unknown;
  vehiclesChecked?: unknown;
  vehiclesSymptomatic?: unknown;
  symptoms?: unknown;
  fuelType?: unknown;
  fuelOther?: unknown;
  spbu?: unknown;
  sparkPlugStatus?: unknown;
  coilStatus?: unknown;
  cdiEcuStatus?: unknown;
  batteryStatus?: unknown;
  waterSedimentStatus?: unknown;
  photoUrl?: unknown;
  notes?: unknown;
};

const isString = (value: unknown): value is string => typeof value === "string";
const isPartStatus = (value: unknown) => value === "normal" || value === "tidak_normal";

export async function submitReport(
  body: ReportInput,
): Promise<{ id: string } | { error: string }> {
  const session = await getSessionRole();
  if (!session) return { error: "Autentikasi diperlukan." };
  if (session.role !== "admin" && session.role !== "petugas") {
    return { error: "Anda tidak memiliki izin untuk mengirim laporan." };
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: "Format data tidak valid." };
  }

  const {
    workshopId,
    date,
    vehiclesChecked,
    vehiclesSymptomatic,
    fuelType,
    fuelOther,
    spbu,
    sparkPlugStatus,
    coilStatus,
    cdiEcuStatus,
    batteryStatus,
    waterSedimentStatus,
    photoUrl,
    notes,
  } = body;
  const symptoms = Array.isArray(body.symptoms) ? body.symptoms : [];
  const allowedSymptoms = new Set(["mbrebet", "mogok", "susah_hidup", "tenaga_turun"]);
  const validDate =
    isString(date) &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
    new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;

  if (!isString(workshopId) || !/^[0-9a-f-]{36}$/i.test(workshopId)) {
    return { error: "Pilih bengkel." };
  }
  if (!validDate || date > jakartaDate()) {
    return { error: "Tanggal laporan tidak valid." };
  }
  if (
    typeof vehiclesChecked !== "number" ||
    !Number.isInteger(vehiclesChecked) ||
    typeof vehiclesSymptomatic !== "number" ||
    !Number.isInteger(vehiclesSymptomatic) ||
    vehiclesChecked < 0 ||
    vehiclesChecked > 99999 ||
    vehiclesSymptomatic < 0 ||
    vehiclesSymptomatic > vehiclesChecked
  ) {
    return { error: "Jumlah kendaraan tidak valid." };
  }
  if (
    !isString(fuelType) ||
    !FUEL_OPTIONS.some((option) => option.value === fuelType)
  ) {
    return { error: "Pilih jenis BBM." };
  }
  if (
    fuelType === "lainnya" &&
    (!isString(fuelOther) || !fuelOther.trim() || fuelOther.length > 100)
  ) {
    return { error: "Tulis jenis BBM lainnya (maksimal 100 karakter)." };
  }
  if (
    !isPartStatus(sparkPlugStatus) ||
    !isPartStatus(coilStatus) ||
    !isPartStatus(cdiEcuStatus) ||
    !isPartStatus(batteryStatus) ||
    !isString(waterSedimentStatus) ||
    !["ya", "tidak", "tidak_dicek"].includes(waterSedimentStatus)
  ) {
    return { error: "Lengkapi pemeriksaan kelistrikan dan air/endapan." };
  }
  if (
    symptoms.some((symptom) => !isString(symptom) || !allowedSymptoms.has(symptom)) ||
    (vehiclesSymptomatic > 0 && symptoms.length === 0)
  ) {
    return { error: "Pilih gejala yang valid." };
  }
  if (
    (spbu !== undefined && (!isString(spbu) || spbu.length > 120)) ||
    (notes !== undefined && (!isString(notes) || notes.length > 1000)) ||
    (photoUrl !== undefined && !isString(photoUrl))
  ) {
    return { error: "Catatan, SPBU, atau tautan foto tidak valid." };
  }

  let normalizedPhoto: string | null = null;
  if (isString(photoUrl) && photoUrl.trim()) {
    try {
      const parsed = new URL(photoUrl);
      if (!["http:", "https:"].includes(parsed.protocol) || photoUrl.length > 2000) {
        throw new Error();
      }
      normalizedPhoto = parsed.toString();
    } catch {
      return { error: "Tautan foto harus berupa alamat http(s) yang valid." };
    }
  }

  const workshop = store.workshops.find(
    (item) =>
      item.id === workshopId &&
      item.isActive &&
      (session.role === "admin" || item.memberIds.includes(session.user.id)),
  );
  if (!workshop) return { error: "Bengkel tidak tersedia untuk akun Anda." };

  let reportNotes = isString(notes) && notes.trim() ? notes.trim() : null;
  const stationName = isString(spbu) ? spbu.trim() : "";
  if (stationName) {
    reportNotes = reportNotes
      ? `SPBU: ${stationName}\n${reportNotes}`
      : `SPBU: ${stationName}`;
  }

  if (store.reports.some((report) => report.workshopId === workshopId && report.reportDate === date)) {
    return { error: "Bengkel ini sudah mengirim laporan untuk tanggal tersebut." };
  }

  const id = randomUUID();
  store.reports.push({
    id,
    workshopId,
    reportDate: date,
    vehiclesChecked,
    vehiclesSymptomatic,
    symptoms: symptoms as string[],
    fuelType,
    sparkPlugStatus,
    coilStatus,
    cdiEcuStatus,
    batteryStatus,
    waterSedimentStatus,
    photoUrl: normalizedPhoto,
    notes: reportNotes,
    createdBy: session.user.id,
    createdAt: new Date().toISOString(),
  });
  revalidatePath("/stats");
  return { id };
}
