import type { Thresholds } from "@/lib/monitoring";
import type { UserRole } from "@/lib/auth";
import type { TrialReport } from "@/lib/siaga-data";

export type DailyCheckReport = TrialReport & {
  id: string;
  createdAt: string;
};

export type Profile = {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  role: UserRole;
  isActive: boolean;
};

export type Workshop = {
  id: string;
  name: string;
  vehicleType: "motor" | "mobil" | "keduanya";
  district: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  memberIds: string[];
  isActive: boolean;
};

export type DailyReport = {
  id: string;
  workshopId: string;
  reportDate: string;
  vehiclesChecked: number;
  vehiclesSymptomatic: number;
  symptoms: string[];
  fuelType: string;
  sparkPlugStatus: string;
  coilStatus: string;
  cdiEcuStatus: string;
  batteryStatus: string;
  waterSedimentStatus: string;
  photoUrl: string | null;
  notes: string | null;
  createdBy: string;
  createdAt: string;
};

export type SensorTube = {
  id: string;
  tubeCode: string;
  location: string | null;
  isActive: boolean;
};

export type SensorReading = {
  id: string;
  tubeId: string;
  measuredAt: string;
  fuelBlend: "E0" | "E5" | "E10" | "E20";
  e1Hz: number;
  e2Hz: number;
  e3Hz: number;
  temperatureC: number;
  observationLabel: string | null;
};

export type SensorBaseline = {
  id: string;
  tubeId: string;
  fuelBlend: "E0" | "E5" | "E10" | "E20";
  e1Hz: number;
  e2Hz: number;
  e3Hz: number;
  validFrom: string;
  validTo: string | null;
  createdBy: string;
};

export type MemoryStore = {
  profiles: Profile[];
  sessions: { sessionId: string; userId: string; expiresAt: number }[];
  workshops: Workshop[];
  reports: DailyReport[];
  tubes: SensorTube[];
  readings: SensorReading[];
  baselines: SensorBaseline[];
  settings: Thresholds | null;
  dailyCheckReports: DailyCheckReport[];
  seeded: boolean;
};

const globalForStore = globalThis as typeof globalThis & { ikmsStore?: MemoryStore };

// shortcut: process memory only; use a persistent backend when data must survive restarts or multiple server instances.
export const store = (globalForStore.ikmsStore ??= {
  profiles: [],
  sessions: [],
  workshops: [],
  reports: [],
  tubes: [],
  readings: [],
  baselines: [],
  settings: null,
  dailyCheckReports: [],
  seeded: false,
});
