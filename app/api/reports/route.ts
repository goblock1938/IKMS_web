import { randomUUID } from "node:crypto";
import { getSessionRole } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/http";
import { FUEL_OPTIONS, jakartaDate } from "@/lib/monitoring";
import { store } from "@/lib/store";

type ReportBody = {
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

export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const session = await getSessionRole();
  if (!session) return Response.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  if (session.role !== "admin" && session.role !== "petugas") {
    return Response.json({ error: "Anda tidak memiliki izin untuk mengirim laporan." }, { status: 403 });
  }

  let body: ReportBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format data tidak valid." }, { status: 400 });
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
    return Response.json({ error: "Pilih bengkel." }, { status: 400 });
  }
  if (!validDate || (date as string) > jakartaDate()) {
    return Response.json({ error: "Tanggal laporan tidak valid." }, { status: 400 });
  }
  if (
    !Number.isInteger(vehiclesChecked) ||
    !Number.isInteger(vehiclesSymptomatic) ||
    (vehiclesChecked as number) < 0 ||
    (vehiclesChecked as number) > 99999 ||
    (vehiclesSymptomatic as number) < 0 ||
    (vehiclesSymptomatic as number) > (vehiclesChecked as number)
  ) {
    return Response.json({ error: "Jumlah kendaraan tidak valid." }, { status: 400 });
  }
  if (
    typeof fuelType !== "string" ||
    !FUEL_OPTIONS.some((option) => option.value === fuelType)
  ) {
    return Response.json({ error: "Pilih jenis BBM." }, { status: 400 });
  }
  if (fuelType === "lainnya" && (!isString(fuelOther) || !fuelOther.trim() || fuelOther.length > 100)) {
    return Response.json({ error: "Tulis jenis BBM lainnya (maksimal 100 karakter)." }, { status: 400 });
  }
  if (
    !isPartStatus(sparkPlugStatus) ||
    !isPartStatus(coilStatus) ||
    !isPartStatus(cdiEcuStatus) ||
    !isPartStatus(batteryStatus) ||
    !["ya", "tidak", "tidak_dicek"].includes(String(waterSedimentStatus))
  ) {
    return Response.json({ error: "Lengkapi pemeriksaan kelistrikan dan air/endapan." }, { status: 400 });
  }
  if (
    symptoms.some((symptom) => !isString(symptom) || !allowedSymptoms.has(symptom)) ||
    ((vehiclesSymptomatic as number) > 0 && symptoms.length === 0)
  ) {
    return Response.json({ error: "Pilih gejala yang valid." }, { status: 400 });
  }
  if (
    (spbu !== undefined && (!isString(spbu) || spbu.length > 120)) ||
    (notes !== undefined && (!isString(notes) || notes.length > 1000)) ||
    (photoUrl !== undefined && !isString(photoUrl))
  ) {
    return Response.json({ error: "Catatan, SPBU, atau tautan foto tidak valid." }, { status: 400 });
  }

  let normalizedPhoto: string | null = null;
  if (isString(photoUrl) && photoUrl.trim()) {
    try {
      const parsed = new URL(photoUrl);
      if (!["http:", "https:"].includes(parsed.protocol) || photoUrl.length > 2000) throw new Error();
      normalizedPhoto = parsed.toString();
    } catch {
      return Response.json({ error: "Tautan foto harus berupa alamat http(s) yang valid." }, { status: 400 });
    }
  }

  const workshop = store.workshops.find(
    (item) =>
      item.id === workshopId &&
      item.isActive &&
      (session.role === "admin" || item.memberIds.includes(session.user.id)),
  );
  if (!workshop) {
    return Response.json({ error: "Bengkel tidak tersedia untuk akun Anda." }, { status: 403 });
  }
  let reportNotes = isString(notes) && notes.trim() ? notes.trim() : null;
  const stationName = isString(spbu) ? spbu.trim() : "";
  if (stationName) {
    reportNotes = reportNotes ? `SPBU: ${stationName}\n${reportNotes}` : `SPBU: ${stationName}`;
  }

  if (store.reports.some((report) => report.workshopId === workshopId && report.reportDate === date)) {
    return Response.json(
      { error: "Bengkel ini sudah mengirim laporan untuk tanggal tersebut." },
      { status: 409 },
    );
  }
  const id = randomUUID();
  store.reports.push({
    id,
    workshopId,
    reportDate: date as string,
    vehiclesChecked: vehiclesChecked as number,
    vehiclesSymptomatic: vehiclesSymptomatic as number,
    symptoms: symptoms as string[],
    fuelType: fuelType as string,
    sparkPlugStatus: sparkPlugStatus as string,
    coilStatus: coilStatus as string,
    cdiEcuStatus: cdiEcuStatus as string,
    batteryStatus: batteryStatus as string,
    waterSedimentStatus: waterSedimentStatus as string,
    photoUrl: normalizedPhoto,
    notes: reportNotes,
    createdBy: session.user.id,
    createdAt: new Date().toISOString(),
  });
  return Response.json({ id }, { status: 201 });
}
