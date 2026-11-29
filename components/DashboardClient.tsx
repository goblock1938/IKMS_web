"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Card,
  DecisionCard,
  RecentReportsCard,
  SensorPanelCard,
  StatusCard,
  SummaryCards,
  TrendCard,
  WorkshopNetworkCard,
  cx,
} from "@/components/Dashboard";
import {
  BLENDS,
  DERAU,
  SERI,
  bacaSensor,
  calcScenarioCusum,
  derauRow,
  saveSimSettings,
  type ScenarioStatusKey,
  type SimulationDashboardPayload,
  type TrialReport,
} from "@/lib/siaga-data";
import { useSimSettings } from "@/lib/use-siaga-store";

const SHELL = "mx-auto w-full max-w-7xl flex-1 px-4 py-6";

type PublicReportItem = Pick<
  TrialReport,
  "tgl" | "kode" | "kec" | "periksa" | "gejala" | "bbm" | "kel" | "botol"
> & { id?: string; createdAt?: string };

export default function DashboardClient({
  initialReports = [],
  initialSimulation,
}: {
  initialReports?: PublicReportItem[];
  initialSimulation?: SimulationDashboardPayload;
}) {
  const settings = useSimSettings();
  const [reports, setReports] = useState<PublicReportItem[]>(initialReports);
  const [simDerau, setSimDerau] = useState(initialSimulation?.derau ?? DERAU);
  const [simSeri, setSimSeri] = useState(initialSimulation?.seri ?? SERI);
  const [day, setDay] = useState(3);
  const [air, setAir] = useState(0.6);
  const [seed, setSeed] = useState(1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [reportsRes, simRes] = await Promise.all([
          fetch("/api/daily-check", { cache: "no-store" }),
          fetch("/api/simulation?section=dashboard", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (reportsRes.ok) {
          const data = (await reportsRes.json()) as {
            reports?: PublicReportItem[];
          };
          if (active && Array.isArray(data.reports)) setReports(data.reports);
        }
        if (simRes.ok) {
          const simData =
            (await simRes.json()) as Partial<SimulationDashboardPayload>;
          if (
            active &&
            Array.isArray(simData.derau) &&
            simData.derau.length > 0
          ) {
            setSimDerau(simData.derau);
          }
          if (active && simData.seri) setSimSeri(simData.seri);
        }
      } catch {}
    };
    void load();
    const onUpdate = () => {
      void load();
    };
    window.addEventListener("siaga-reports-updated", onUpdate);
    return () => {
      active = false;
      window.removeEventListener("siaga-reports-updated", onUpdate);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setDay((prev) => {
        if (prev >= 14) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(timer);
  }, [playing]);

  const cusum = useMemo(
    () => calcScenarioCusum(settings.hMul, simSeri),
    [settings.hMul, simSeri],
  );
  const dr = useMemo(
    () => derauRow(settings.sigma, simDerau),
    [settings.sigma, simDerau],
  );
  const tubes = useMemo(
    () => BLENDS.map((b) => bacaSensor(b, air, settings.sigma, seed)),
    [air, settings.sigma, seed],
  );

  const alarm = day >= 0 && cusum.S[day] > cusum.h;
  let sejak: number | null = null;
  if (alarm) {
    sejak = day;
    while (sejak - 1 >= 0 && cusum.S[sejak - 1] > cusum.h) {
      sejak--;
    }
  }
  const statusKey = ((alarm ? "A" : "N") +
    (settings.sensor === "lapisan" ? "L" : "N")) as ScenarioStatusKey;

  const dayHint =
    day === 0
      ? "Hari ke-0 adalah hari kasus pertama di wilayah. Pada lini masa 2025 setara 24 Oktober."
      : day < 0
        ? "Periode normal. Kasus harian dipakai menghitung rata-rata normal."
        : day === 4
          ? "Pada lini masa 2025, posko pengaduan dibuka pada hari ke-4 (28 Oktober)."
          : day <= 3
            ? "Alarm paling lambat hari ke-3 berarti tanda muncul sebelum posko dibuka."
            : "Setelah posko dibuka pada hari ke-4.";

  function updateSensorMode(nextSensor: "normal" | "lapisan") {
    saveSimSettings({ ...settings, sensor: nextSensor });
  }

  return (
    <main className={SHELL} data-ui="app">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-black tracking-tight sm:text-2xl">
              Dasbor Pemantauan
            </h1>
            <p className="text-sm text-zinc-500">
              Skenario simulasi jaringan empat bengkel. Semua angka di halaman
              ini sama dengan full paper IKMS 2026 dan bukan data lapangan.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            Sumber: HASIL SIMULASI
          </span>
        </div>

        <Card>
          <div className="space-y-3" aria-label="Kontrol skenario">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (playing) {
                    setPlaying(false);
                  } else {
                    setDay(-7);
                    setPlaying(true);
                  }
                }}
                className="cursor-pointer rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
              >
                {playing ? "Jeda" : "Putar dari awal"}
              </button>
              <label
                htmlFor="daySlider"
                className="text-sm font-semibold text-zinc-800"
              >
                Hari ke-<b className="tabular-nums">({day})</b>
              </label>
              <input
                id="daySlider"
                type="range"
                min={-7}
                max={14}
                step={1}
                value={day}
                onChange={(e) => {
                  setPlaying(false);
                  setDay(Number(e.target.value));
                }}
                className="min-w-[160px] flex-1 accent-zinc-900"
              />
            </div>
            <p className="text-xs text-zinc-500">{dayHint}</p>
            <div className="flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-3">
              <span
                id="lblSensor"
                className="text-xs font-semibold text-zinc-700"
              >
                Hasil uji sampel tangki SPBU
              </span>
              <div
                role="radiogroup"
                aria-labelledby="lblSensor"
                className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5"
              >
                {(
                  [
                    { value: "normal", label: "Normal" },
                    { value: "lapisan", label: "Ada lapisan bawah" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={settings.sensor === opt.value}
                    onClick={() => updateSensorMode(opt.value)}
                    className={cx(
                      "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition",
                      settings.sensor === opt.value
                        ? "bg-zinc-900 text-white"
                        : "text-zinc-600 hover:text-zinc-900",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-zinc-500">
                Bawaannya Normal, sesuai kasus 2025 ketika uji di dua SPBU tidak
                menemukan air.
              </span>
            </div>
          </div>
        </Card>

        <StatusCard
          day={day}
          alarm={alarm}
          sejak={sejak}
          sensorMode={settings.sensor}
          statusKey={statusKey}
        />

        <SummaryCards day={day} cusum={cusum} tubes={tubes} />

        <TrendCard day={day} cusum={cusum} />

        <WorkshopNetworkCard day={day} />

        <SensorPanelCard
          air={air}
          onAirChange={setAir}
          onReread={() => setSeed((s) => s + 1)}
          sigma={settings.sigma}
          alThreshold={dr.a_l}
          tubes={tubes}
        />

        <div className="grid gap-5 xl:grid-cols-5">
          <div className="min-w-0 xl:col-span-2">
            <DecisionCard currentKey={statusKey} />
          </div>
          <div className="min-w-0 xl:col-span-3">
            <RecentReportsCard reports={reports} />
          </div>
        </div>
      </div>
    </main>
  );
}
