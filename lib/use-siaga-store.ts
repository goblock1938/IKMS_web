"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_SIM_SETTINGS,
  SIM_SETTINGS_KEY,
  TRIAL_REPORTS_KEY,
  loadSimSettings,
  loadTrialReports,
  type SimSettings,
  type TrialReport,
} from "@/lib/siaga-data";

const EMPTY_REPORTS: TrialReport[] = [];

let cachedSettingsRaw: string | null = null;
let cachedSettings: SimSettings = DEFAULT_SIM_SETTINGS;

let cachedReportsRaw: string | null = null;
let cachedReports: TrialReport[] = EMPTY_REPORTS;

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener("siaga-storage", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("siaga-storage", handler);
  };
}

function getSettingsSnapshot(): SimSettings {
  try {
    const raw = window.localStorage.getItem(SIM_SETTINGS_KEY);
    if (raw !== cachedSettingsRaw) {
      cachedSettingsRaw = raw;
      cachedSettings = loadSimSettings();
    }
  } catch {}
  return cachedSettings;
}

function getReportsSnapshot(): TrialReport[] {
  try {
    const raw = window.localStorage.getItem(TRIAL_REPORTS_KEY);
    if (raw !== cachedReportsRaw) {
      cachedReportsRaw = raw;
      cachedReports = loadTrialReports();
    }
  } catch {}
  return cachedReports;
}

export function useSimSettings(): SimSettings {
  return useSyncExternalStore(subscribe, getSettingsSnapshot, () => DEFAULT_SIM_SETTINGS);
}

export function useTrialReports(): TrialReport[] {
  return useSyncExternalStore(subscribe, getReportsSnapshot, () => EMPTY_REPORTS);
}
