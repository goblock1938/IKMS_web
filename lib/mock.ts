import { buildCusum, type Thresholds } from "@/lib/monitoring";

export const DEFAULTS: Thresholds = {
  kFactor: 0.5,
  hFactor: 4,
  waterThreshold: 1,
  layerThreshold: 5,
};

export const DAILY_COUNTS = [
  1, 0, 2, 1, 0, 1, 2, 1, 0, 2, 1, 1, 2, 0, 1, 2, 1, 2, 0, 1, 1, 2, 1, 2, 3, 5, 7, 9, 8, 12,
];

export const DISTRICTS = [
  { nama: "Tegalsari", kota: "Surabaya", laporan7: 8, bengkel7: 3 },
  { nama: "Wonokromo", kota: "Surabaya", laporan7: 6, bengkel7: 2 },
  { nama: "Gubeng", kota: "Surabaya", laporan7: 4, bengkel7: 2 },
  { nama: "Waru", kota: "Sidoarjo", laporan7: 9, bengkel7: 3 },
  { nama: "Taman", kota: "Sidoarjo", laporan7: 5, bengkel7: 2 },
  { nama: "Sidoarjo", kota: "Sidoarjo", laporan7: 2, bengkel7: 1 },
];

export const SENSORS = [
  {
    id: "T1",
    code: "T1",
    lokasi: "Laboratorium Surabaya",
    aktif: true,
    bbm: "E5" as const,
    frekuensi: [1020, 1018, 1017] as [number, number, number],
    baseline: [1024, 1024, 1024] as [number, number, number],
    suhu: 27.4,
    measuredAt: "2026-11-03T08:30:00+07:00",
  },
  {
    id: "T2",
    code: "T2",
    lokasi: "Laboratorium Sidoarjo",
    aktif: true,
    bbm: "E10" as const,
    frekuensi: [996, 980, 950] as [number, number, number],
    baseline: [1024, 1024, 1024] as [number, number, number],
    suhu: 28.1,
    measuredAt: "2026-11-03T08:25:00+07:00",
  },
  {
    id: "T3",
    code: "T3",
    lokasi: "Laboratorium Surabaya",
    aktif: true,
    bbm: "E0" as const,
    frekuensi: [1022, 1021, 1021] as [number, number, number],
    baseline: [1024, 1024, 1024] as [number, number, number],
    suhu: 27.8,
    measuredAt: "2026-11-03T08:20:00+07:00",
  },
];

export const REPORTS = [
  { tanggal: "03 Nov 2026", bengkel: "Bengkel Sumber Rejeki", bergejala: 4, bbm: "Pertalite" },
  { tanggal: "03 Nov 2026", bengkel: "Bengkel Maju Motor", bergejala: 3, bbm: "Pertamax" },
  { tanggal: "02 Nov 2026", bengkel: "Bengkel Waru Jaya", bergejala: 2, bbm: "Pertalite" },
];

export function sensorDelta(sensor: (typeof SENSORS)[number]) {
  return sensor.frekuensi.map(
    (frequency, index) => ((frequency - sensor.baseline[index]) / sensor.baseline[index]) * 100,
  );
}

export function sensorState(
  sensor: (typeof SENSORS)[number],
  thresholds: Thresholds = DEFAULTS,
) {
  if (!sensor.aktif) return "offline";
  const delta = sensorDelta(sensor) as [number, number, number];
  if (delta[2] - delta[0] > thresholds.layerThreshold) return "lapisan";
  return -(delta[0] + delta[1] + delta[2]) / 3 > thresholds.waterThreshold ? "ada-air" : "normal";
}

export function buildTrend() {
  const rows = DAILY_COUNTS.map((count, index) => {
    const date = new Date(Date.UTC(2026, 9, 5 + index)).toISOString().slice(0, 10);
    return { date, count };
  });
  const trend = buildCusum(rows, DEFAULTS);
  return { ...trend, rows: trend.points };
}
