import "server-only";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { store, type DailyCheckReport } from "@/lib/store";

const DATA_DIR = path.join(process.cwd(), ".data");
const REPORTS_FILE = path.join(DATA_DIR, "daily-check-reports.json");

const KELISTRIKAN_PARTS = [
  "Busi",
  "Koil dan kabel busi",
  "CDI atau ECU",
  "Aki dan pengisian",
  "Filter dan pompa BBM",
] as const;

const KELISTRIKAN_VALUES = new Set(["Bagus", "Bermasalah", "Tidak dicek"]);

let loadedFromDisk = false;

function ensureLoaded() {
  if (loadedFromDisk) return;
  loadedFromDisk = true;
  try {
    if (!existsSync(REPORTS_FILE)) return;
    const raw = readFileSync(REPORTS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      store.dailyCheckReports = parsed;
    }
  } catch {
    // Keep in-memory store if file does not exist or is unreadable.
  }
}

function persistReports() {
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(REPORTS_FILE, JSON.stringify(store.dailyCheckReports, null, 2), "utf8");
  } catch {
    // shortcut: fallback to in-memory storage if filesystem is read-only.
  }
}

export function listDailyCheckReports(): DailyCheckReport[] {
  ensureLoaded();
  return store.dailyCheckReports
    .slice()
    .sort((a, b) => b.tgl.localeCompare(a.tgl) || b.createdAt.localeCompare(a.createdAt));
}

export function toPublicReportSummary(report: DailyCheckReport) {
  return {
    id: report.id,
    kode: report.kode,
    tgl: report.tgl,
    periksa: report.periksa,
    gejala: report.gejala,
    bbm: report.bbm,
    kec: report.kec,
    kel: report.kel,
    botol: report.botol,
    createdAt: report.createdAt,
  };
}

export function addDailyCheckReport(input: Omit<DailyCheckReport, "id" | "createdAt">): DailyCheckReport {
  ensureLoaded();
  const report: DailyCheckReport = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  store.dailyCheckReports.push(report);
  persistReports();
  return report;
}

export function deleteDailyCheckReport(id: string): boolean {
  ensureLoaded();
  const before = store.dailyCheckReports.length;
  store.dailyCheckReports = store.dailyCheckReports.filter((item) => item.id !== id);
  if (store.dailyCheckReports.length === before) return false;
  persistReports();
  return true;
}

export function clearDailyCheckReports(): number {
  ensureLoaded();
  const count = store.dailyCheckReports.length;
  store.dailyCheckReports = [];
  persistReports();
  return count;
}

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function sanitizeStringList(value: unknown, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim().slice(0, maxLen))
    .slice(0, 10);
}

export function parseDailyCheckPayload(
  body: unknown,
): { data: Omit<DailyCheckReport, "id" | "createdAt"> } | { error: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { error: "Format data laporan tidak valid." };
  }
  const raw = body as Record<string, unknown>;

  const kode = typeof raw.kode === "string" ? raw.kode.trim().toUpperCase() : "";
  if (!kode || kode.length > 20) {
    return { error: "Pilih atau tulis kode bengkel." };
  }

  if (!isValidIsoDate(raw.tgl)) {
    return { error: "Isi tanggal laporan yang valid." };
  }

  const periksa = Number(raw.periksa);
  const gejala = Number(raw.gejala);
  if (
    !Number.isInteger(periksa) ||
    !Number.isInteger(gejala) ||
    periksa < 0 ||
    periksa > 999 ||
    gejala < 0
  ) {
    return { error: "Jumlah kendaraan tidak valid." };
  }
  if (gejala > periksa) {
    return { error: "Jumlah bergejala tidak boleh lebih besar dari jumlah kendaraan yang diperiksa." };
  }

  const bbm = typeof raw.bbm === "string" ? raw.bbm.trim().slice(0, 40) : "";
  if (gejala > 0 && !bbm) {
    return { error: "Pilih BBM terakhir kendaraan bergejala." };
  }

  const kec = typeof raw.kec === "string" ? raw.kec.trim().slice(0, 40) : "";

  const rawKel =
    typeof raw.kel === "object" && raw.kel !== null && !Array.isArray(raw.kel)
      ? (raw.kel as Record<string, unknown>)
      : {};
  const kel: Record<string, string> = {};
  for (const part of KELISTRIKAN_PARTS) {
    const val = rawKel[part];
    if (typeof val === "string" && KELISTRIKAN_VALUES.has(val)) {
      kel[part] = val;
    }
  }
  if (gejala > 0 && Object.keys(kel).length < KELISTRIKAN_PARTS.length) {
    return { error: "Lengkapi cek kelistrikan, satu pilihan untuk setiap bagian." };
  }

  const botol = typeof raw.botol === "string" ? raw.botol.trim().slice(0, 60) : "";
  if (gejala > 0 && !botol) {
    return { error: "Pilih kondisi BBM di botol bening." };
  }

  const keluhan = sanitizeStringList(raw.keluhan, 60);
  const tindakan = sanitizeStringList(raw.tindakan, 60);
  const catatan = typeof raw.catatan === "string" ? raw.catatan.trim().slice(0, 300) : "";

  return {
    data: {
      kode,
      tgl: raw.tgl,
      periksa,
      gejala,
      bbm,
      kec,
      keluhan,
      kel,
      botol,
      tindakan,
      catatan,
    },
  };
}
