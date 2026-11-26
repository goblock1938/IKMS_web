import "server-only";
import type { Session } from "@/lib/auth";
import { seedStoreFromSimulation } from "@/lib/simulasi-backend";
import { store } from "@/lib/store";
import {
  buildCusum,
  getSensorDelta,
  getSensorStatus,
  jakartaDate,
  normalizeCity,
  normalizeDistrict,
  type CombinedStatus,
  type SensorAnalysis,
  type Thresholds,
} from "@/lib/monitoring";

export type DashboardData = {
  combined: CombinedStatus;
  sensors: SensorAnalysis[];
  cusum: ReturnType<typeof buildCusum>;
  updatedAt: string;
  today: string;
  todaySymptomatic: number;
  todayWorkshops: number;
  workshopsReporting7: number;
  workshopsTotal: number;
  trendDays: number;
  hasReports: boolean;
  districts: {
    city: string;
    district: string;
    symptomatic7: number;
    workshopsReporting7: number;
    workshopsTotal: number;
  }[];
  mapPoints: {
    id: string;
    name: string;
    district: string;
    lat: number;
    lng: number;
    symptomatic7: number;
  }[];
  recent: {
    date: string;
    workshop: string;
    district: string;
    city: string;
    checked: number;
    symptomatic: number;
    fuel: string;
    electricalOk: boolean;
    badParts: string[];
    isNew: boolean;
  }[];
  settings: Thresholds & { saved: boolean };
};

const DEFAULT_SETTINGS: Thresholds & { saved: boolean } = {
  kFactor: 0.5,
  hFactor: 4,
  waterThreshold: 1,
  layerThreshold: 5,
  saved: false,
};

const dateOffset = (date: string, days: number) => {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};

export function getAlarmSettings() {
  seedStoreFromSimulation(store);
  return store.settings ? { ...store.settings, saved: true } : { ...DEFAULT_SETTINGS };
}

export function getTubes() {
  seedStoreFromSimulation(store);
  return store.tubes
    .filter((tube) => tube.isActive)
    .sort((a, b) => a.tubeCode.localeCompare(b.tubeCode))
    .map((tube) => ({ id: tube.id, tube_code: tube.tubeCode, location: tube.location }));
}

export function getSettingsData() {
  seedStoreFromSimulation(store);
  const baselines: Record<string, [number, number, number]> = {};
  for (const baseline of store.baselines) {
    if (baseline.validTo === null) {
      baselines[`${baseline.tubeId}:${baseline.fuelBlend}`] = [
        baseline.e1Hz,
        baseline.e2Hz,
        baseline.e3Hz,
      ];
    }
  }
  return { settings: getAlarmSettings(), tubes: getTubes(), baselines };
}

export function getWorkshopsForUser(session: Session) {
  return store.workshops
    .filter(
      (workshop) =>
        workshop.isActive &&
        (session.role === "admin" || workshop.memberIds.includes(session.user.id)),
    )
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((workshop) => ({
      id: workshop.id,
      name: workshop.name,
      district: normalizeDistrict(workshop.district),
      city: normalizeCity(workshop.city),
    }));
}

export function getDashboardData(): DashboardData {
  const today = jakartaDate();
  const startDate = dateOffset(today, -29);
  const weekStart = dateOffset(today, -6);
  const activeWorkshops = store.workshops.filter((workshop) => workshop.isActive);
  const recentReports = store.reports
    .filter((report) => report.reportDate >= weekStart)
    .sort((a, b) => b.reportDate.localeCompare(a.reportDate) || b.createdAt.localeCompare(a.createdAt));
  const points = Array.from({ length: 30 }, (_, index) => {
    const date = dateOffset(startDate, index);
    return {
      date,
      count: store.reports
        .filter((report) => report.reportDate === date)
        .reduce((sum, report) => sum + report.vehiclesSymptomatic, 0),
    };
  });
  const settings = getAlarmSettings();
  const cusum = buildCusum(points, settings);
  const todayReports = store.reports.filter((report) => report.reportDate === today);
  const reporting7 = new Set(recentReports.map((report) => report.workshopId));
  const districts = new Map<string, DashboardData["districts"][number]>();

  for (const workshop of activeWorkshops) {
    const city = normalizeCity(workshop.city);
    const district = normalizeDistrict(workshop.district);
    const key = `${city}\u0000${district}`;
    const item = districts.get(key) ?? {
      city,
      district,
      symptomatic7: 0,
      workshopsReporting7: 0,
      workshopsTotal: 0,
    };
    item.workshopsTotal += 1;
    const reports = recentReports.filter((report) => report.workshopId === workshop.id);
    item.symptomatic7 += reports.reduce((sum, report) => sum + report.vehiclesSymptomatic, 0);
    if (reports.length) item.workshopsReporting7 += 1;
    districts.set(key, item);
  }

  const mapPoints = activeWorkshops.flatMap((workshop) => {
    if (workshop.latitude === null || workshop.longitude === null) return [];
    return [{
      id: workshop.id,
      name: workshop.name,
      district: normalizeDistrict(workshop.district),
      lat: workshop.latitude,
      lng: workshop.longitude,
      symptomatic7: recentReports
        .filter((report) => report.workshopId === workshop.id)
        .reduce((sum, report) => sum + report.vehiclesSymptomatic, 0),
    }];
  });

  const sensors: SensorAnalysis[] = store.tubes
    .slice()
    .sort((a, b) => a.tubeCode.localeCompare(b.tubeCode))
    .map((tube) => {
      const reading = store.readings
        .filter((item) => item.tubeId === tube.id)
        .sort((a, b) => b.measuredAt.localeCompare(a.measuredAt))[0];
      const baseline = reading
        ? store.baselines.find(
            (item) =>
              item.tubeId === tube.id &&
              item.fuelBlend === reading.fuelBlend &&
              item.validTo === null,
          )
        : undefined;
      const freq = reading ? [reading.e1Hz, reading.e2Hz, reading.e3Hz] as [number, number, number] : null;
      const base = baseline
        ? [baseline.e1Hz, baseline.e2Hz, baseline.e3Hz] as [number, number, number]
        : null;
      const delta = freq && base ? getSensorDelta(freq, base) : null;
      return {
        id: tube.id,
        code: tube.tubeCode,
        location: tube.location ?? "",
        blend: reading?.fuelBlend ?? null,
        status: !tube.isActive
          ? "offline"
          : !delta
            ? "tanpa-data"
            : getSensorStatus(delta, settings),
        delta,
        freq,
        temperature: reading?.temperatureC ?? null,
        measuredAt: reading?.measuredAt ?? null,
        layerDelta: delta ? delta[2] - delta[0] : 0,
        averageDrop: delta ? -(delta[0] + delta[1] + delta[2]) / 3 : 0,
      };
    });

  const sensorAbnormal = sensors.some(
    (sensor) => sensor.status === "ada-air" || sensor.status === "lapisan",
  );
  const workshopWarning = cusum.alarmActive;
  const status = workshopWarning
    ? sensorAbnormal
      ? "PRIORITAS TINGGI"
      : "WASPADA"
    : sensorAbnormal
      ? "PERIKSA TANGKI"
      : "NORMAL";
  const combined: CombinedStatus = {
    status,
    color: status === "PRIORITAS TINGGI" ? "merah" : status === "NORMAL" ? "hijau" : "kuning",
    actions:
      status === "PRIORITAS TINGGI"
        ? ["Uji sampel SPBU terkait.", "Kabari bengkel di sekitar lokasi."]
        : status === "WASPADA"
          ? ["Periksa kelistrikan kendaraan.", "Tinjau sebaran keluhan."]
          : status === "PERIKSA TANGKI"
            ? ["Kuras air dari tangki sebelum keluhan muncul."]
            : ["Lanjutkan pemantauan rutin."],
    workshopStatus: workshopWarning ? "waspada" : "normal",
    sensorStatus: sensorAbnormal ? "abnormal" : "normal",
  };
  const recent = store.reports
    .slice()
    .sort((a, b) => b.reportDate.localeCompare(a.reportDate) || b.createdAt.localeCompare(a.createdAt))
    .flatMap((report) => {
      const workshop = store.workshops.find((item) => item.id === report.workshopId);
      if (!workshop) return [];
      const badParts = [
        report.sparkPlugStatus !== "normal" ? "Busi" : null,
        report.coilStatus !== "normal" ? "Koil" : null,
        report.cdiEcuStatus !== "normal" ? "CDI/ECU" : null,
        report.batteryStatus !== "normal" ? "Aki" : null,
      ].filter((part): part is string => part !== null);
      return [{
        date: report.reportDate,
        workshop: workshop.name,
        district: normalizeDistrict(workshop.district),
        city: normalizeCity(workshop.city),
        checked: report.vehiclesChecked,
        symptomatic: report.vehiclesSymptomatic,
        fuel: report.fuelType.replaceAll("_", " "),
        electricalOk: badParts.length === 0,
        badParts,
        isNew: report.reportDate === today,
      }];
    })
    .slice(0, 20);

  return {
    combined,
    sensors,
    cusum,
    updatedAt: new Date().toISOString(),
    today,
    todaySymptomatic: todayReports.reduce((sum, report) => sum + report.vehiclesSymptomatic, 0),
    todayWorkshops: new Set(todayReports.map((report) => report.workshopId)).size,
    workshopsReporting7: reporting7.size,
    workshopsTotal: activeWorkshops.length,
    trendDays: 30,
    hasReports: store.reports.length > 0,
    districts: [...districts.values()].sort(
      (a, b) => a.city.localeCompare(b.city) || a.district.localeCompare(b.district),
    ),
    mapPoints,
    recent,
    settings,
  };
}
