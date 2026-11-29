import "server-only";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DailyCheckReport } from "@/lib/store";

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

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const REDIS_KEY = "daily-check-reports";

// Upstash REST sometimes drops, hangs or rate-limits (429/5xx); retry those with a timeout instead of failing the page.
// GET and SET of the whole key are idempotent, so retrying cannot duplicate data.
async function redis(command: string, body?: string): Promise<Response> {
  let last: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 300 * attempt));
    try {
      const res = await fetch(`${REDIS_URL}/${command}/${REDIS_KEY}`, {
        method: body === undefined ? "GET" : "POST",
        headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok || (res.status !== 429 && res.status < 500)) return res;
      last = new Error(`Redis ${res.status}`);
    } catch (error) {
      last = error;
    }
  }
  throw new Error(`Redis tidak dapat dihubungi: ${String(last)}`);
}

// Netlify functions have a read-only, per-instance filesystem, so production must use Redis; the file is for local dev.
async function loadReports(): Promise<DailyCheckReport[]> {
  if (REDIS_URL && REDIS_TOKEN) {
    const res = await redis("get");
    if (!res.ok) throw new Error(`Gagal membaca laporan dari Redis (${res.status}).`);
    const { result } = (await res.json()) as { result: string | null };
    if (!result) return [];
    // Throw instead of returning [] so the next save cannot overwrite the existing data.
    let parsed: unknown;
    try {
      parsed = JSON.parse(result);
    } catch {
      parsed = null;
    }
    if (!Array.isArray(parsed)) throw new Error("Data laporan di Redis rusak (bukan JSON array).");
    return parsed;
  }
  if (!existsSync(REPORTS_FILE)) return [];
  const parsed = JSON.parse(readFileSync(REPORTS_FILE, "utf8"));
  return Array.isArray(parsed) ? parsed : [];
}

// Throws on failure so the API reports an error instead of a fake success.
async function saveReports(reports: DailyCheckReport[]) {
  if (REDIS_URL && REDIS_TOKEN) {
    const res = await redis("set", JSON.stringify(reports));
    if (!res.ok) throw new Error(`Gagal menyimpan laporan ke Redis (${res.status}).`);
    return;
  }
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(REPORTS_FILE, JSON.stringify(reports, null, 2), "utf8");
}

export async function listDailyCheckReports(): Promise<DailyCheckReport[]> {
  const reports = await loadReports();
  return reports.sort((a, b) => b.tgl.localeCompare(a.tgl) || b.createdAt.localeCompare(a.createdAt));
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

// shortcut: read-modify-write of one key, two reports sent in the same instant can overwrite each other; use one key per report if traffic grows.
export async function addDailyCheckReport(
  input: Omit<DailyCheckReport, "id" | "createdAt">,
): Promise<DailyCheckReport> {
  const reports = await loadReports();
  const report: DailyCheckReport = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  reports.push(report);
  await saveReports(reports);
  return report;
}

export async function deleteDailyCheckReport(id: string): Promise<boolean> {
  const reports = await loadReports();
  const remaining = reports.filter((item) => item.id !== id);
  if (remaining.length === reports.length) return false;
  await saveReports(remaining);
  return true;
}

export async function clearDailyCheckReports(): Promise<number> {
  const reports = await loadReports();
  await saveReports([]);
  return reports.length;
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
