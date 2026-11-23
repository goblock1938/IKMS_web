export const BLENDS = ["E0", "E5", "E10", "E20"] as const;

export const FUEL_OPTIONS = [
  { value: "pertalite", short: "Pertalite", ron: "RON 90" },
  { value: "pertamax", short: "Pertamax", ron: "RON 92" },
  { value: "pertamax_green_95", short: "Green 95", ron: "RON 95" },
  { value: "pertamax_turbo", short: "Turbo", ron: "RON 98" },
  { value: "lainnya", short: "Lainnya", ron: "" },
  { value: "tidak_tahu", short: "Tidak tahu", ron: "" },
] as const;

export type Blend = (typeof BLENDS)[number];
export type Thresholds = {
  kFactor: number;
  hFactor: number;
  waterThreshold: number;
  layerThreshold: number;
};

export type SensorStatus = "normal" | "ada-air" | "lapisan" | "offline" | "tanpa-data";
export type CusumPoint = { date: string; count: number; s: number; alarm: boolean };
export type CombinedStatus = {
  status: "NORMAL" | "PERIKSA TANGKI" | "WASPADA" | "PRIORITAS TINGGI";
  color: "hijau" | "kuning" | "merah";
  actions: string[];
  workshopStatus: "normal" | "waspada";
  sensorStatus: "normal" | "abnormal";
};
export type SensorAnalysis = {
  id: string;
  code: string;
  location: string;
  blend: Blend | null;
  status: SensorStatus;
  delta: [number, number, number] | null;
  freq: [number, number, number] | null;
  temperature: number | null;
  measuredAt: string | null;
  layerDelta: number;
  averageDrop: number;
};

export function jakartaDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

export function normalizeDistrict(value: string) {
  return value.trim().replace(/^(Kecamatan|Kec\.)\s*/i, "");
}

export function normalizeCity(value: string) {
  const city = value.trim().replace(/^(Kota|Kabupaten)\s*/i, "");
  return city.toLowerCase() === "sidoarjo" ? "Sidoarjo" : city;
}

export function formatDate(value: string, long = false) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00Z`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: long ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatWibFromIso(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function getSensorDelta(
  frequency: [number, number, number],
  baseline: [number, number, number],
): [number, number, number] {
  return frequency.map((value, index) => ((value - baseline[index]) / baseline[index]) * 100) as [
    number,
    number,
    number,
  ];
}

export function getSensorStatus(
  delta: [number, number, number],
  thresholds: Pick<Thresholds, "waterThreshold" | "layerThreshold">,
): SensorStatus {
  if (delta[2] - delta[0] > thresholds.layerThreshold) return "lapisan";
  const averageDrop = -(delta[0] + delta[1] + delta[2]) / 3;
  return averageDrop > thresholds.waterThreshold ? "ada-air" : "normal";
}

export function buildCusum(
  rows: { date: string; count: number }[],
  thresholds: Pick<Thresholds, "kFactor" | "hFactor">,
) {
  const baseline = rows.slice(0, 14).map((row) => row.count);
  const mu0 = baseline.length ? baseline.reduce((sum, value) => sum + value, 0) / baseline.length : 0;
  const variance = baseline.length
    ? baseline.reduce((sum, value) => sum + (value - mu0) ** 2, 0) / baseline.length
    : 0;
  const sigma = Math.sqrt(variance) || 1;
  const k = thresholds.kFactor * sigma;
  const h = thresholds.hFactor * sigma;
  let score = 0;
  let firstAlarmDate: string | null = null;
  const points = rows.map(({ date, count }, index) => {
    if (index > 0) score = Math.max(0, score + count - mu0 - k);
    const alarm = score > h;
    if (alarm && !firstAlarmDate) firstAlarmDate = date;
    return { date, count, s: score, alarm };
  });
  return {
    points,
    mu0,
    sigma,
    k,
    h,
    scoreNow: points.at(-1)?.s ?? 0,
    alarmActive: (points.at(-1)?.s ?? 0) > h,
    firstAlarmDate,
  };
}
