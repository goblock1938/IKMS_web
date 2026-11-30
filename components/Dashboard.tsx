import type { ReactNode } from "react";
import Link from "next/link";
import { useState } from "react";
import {
  ActivityIcon,
  CircleDotIcon,
  ClipboardListIcon,
  FlaskIcon,
  InfoIcon,
  TrendingUpIcon,
  WrenchIcon,
} from "@/components/Icons";
import TubeGraphic from "@/components/TubeGraphic";
import {
  BLENDS,
  ELECTRODES,
  SERI,
  STATUS_INFO,
  fmtId,
  formatShortIdDate,
  hitungBengkelHari,
  hitungHari,
  kelistrikanSummary,
  sgnId,
  type ScenarioStatusKey,
  type TrialReport,
  type TubeReading,
} from "@/lib/siaga-data";

export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(" ");

export function Card({
  title,
  description,
  aside,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("rounded-xl border border-zinc-200 bg-white shadow-sm", className)}>
      {(title || description) && (
        <header className="flex flex-wrap items-start justify-between gap-2 px-5 pt-5 pb-2">
          <div className="min-w-0">
            {title && <h2 className="flex items-center gap-2 text-base font-semibold">{title}</h2>}
            {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
          </div>
          {aside}
        </header>
      )}
      <div className="px-5 pt-3 pb-5">{children}</div>
    </section>
  );
}

/* ---------- Status gabungan ---------- */

const STATUS_STYLE = {
  merah: {
    lamp: "bg-red-600",
    glow: "shadow-[0_0_70px_-8px_rgba(220,38,38,0.75)]",
    text: "text-red-700",
    card: "bg-red-50 border-red-200",
  },
  orange: {
    lamp: "bg-orange-500",
    glow: "shadow-[0_0_70px_-8px_rgba(234,88,12,0.75)]",
    text: "text-orange-700",
    card: "bg-orange-50 border-orange-200",
  },
  kuning: {
    lamp: "bg-amber-400",
    glow: "shadow-[0_0_70px_-8px_rgba(245,158,11,0.75)]",
    text: "text-amber-700",
    card: "bg-amber-50 border-amber-200",
  },
  hijau: {
    lamp: "bg-emerald-600",
    glow: "shadow-[0_0_70px_-8px_rgba(5,150,105,0.7)]",
    text: "text-emerald-700",
    card: "bg-emerald-50 border-emerald-200",
  },
} as const;

export function StatusCard({
  day,
  alarm,
  sejak,
  sensorMode,
  statusKey,
}: {
  day: number;
  alarm: boolean;
  sejak: number | null;
  sensorMode: "normal" | "lapisan";
  statusKey: ScenarioStatusKey;
}) {
  const info = STATUS_INFO[statusKey];
  const style = STATUS_STYLE[info.color];

  return (
    <section className={cx("rounded-xl border p-5 shadow-sm sm:p-6", style.card)}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4 sm:gap-5">
          <div
            aria-hidden="true"
            className={cx("h-20 w-20 shrink-0 rounded-full sm:h-24 sm:w-24", style.lamp, style.glow)}
          >
            <div className="h-full w-full rounded-full bg-gradient-to-br from-white/40 to-transparent" />
          </div>
          <div className="sm:hidden">
            <p className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
              Status saat ini · hari ke-{day}
            </p>
            <p className={cx("text-2xl max-[720px]:text-xl leading-tight font-black", style.text)}>{info.nama}</p>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="hidden text-xs font-medium tracking-wider text-zinc-500 uppercase sm:block">
            Status gabungan (bengkel × sensor) · hari ke-{day} · simulasi
          </p>
          <p className={cx("hidden text-3xl leading-tight font-black sm:block", style.text)}>
            {info.nama}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">{info.desc}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span
              className={cx(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                alarm
                  ? statusKey === "AL"
                    ? "bg-red-600 text-white"
                    : "bg-orange-500 text-white"
                  : "bg-emerald-600 text-white",
              )}
            >
              <WrenchIcon className="h-3.5 w-3.5" />
              {alarm
                ? `Bengkel: ALARM CUSUM sejak hari ke-${sejak}`
                : `Bengkel: normal${day < 0 ? " (periode normal)" : ""}`}
            </span>
            <span
              className={cx(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                sensorMode === "lapisan" ? "bg-red-600 text-white" : "bg-emerald-600 text-white",
              )}
            >
              <FlaskIcon className="h-3.5 w-3.5" />
              {sensorMode === "lapisan" ? "Sensor: ada lapisan bawah" : "Sensor: normal"}
            </span>
          </div>
        </div>

        <div className="shrink-0 rounded-xl border border-white/60 bg-white/75 p-3 sm:max-w-[210px]">
          <p className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
            Dugaan tersingkir
          </p>
          <p className="mt-1 text-2xl max-[720px]:text-xl leading-none font-black tabular-nums text-zinc-900">
            {info.elim}
          </p>
          <p className="mt-1 text-xs text-zinc-600">{info.elimT}</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/60 bg-white/70 p-3">
        <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-zinc-500 uppercase">
          <TrendingUpIcon className="h-3.5 w-3.5" /> Tindakan yang disarankan
        </p>
        <ul className="space-y-1">
          {info.act.map((action) => (
            <li key={action} className="flex items-start gap-2 text-sm text-zinc-800">
              <span className={cx("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", style.lamp)} />
              {action}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Ringkasan KPI ---------- */

function SummaryItem({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: ReactNode;
  value: ReactNode;
  sub: ReactNode;
  icon: ReactNode;
  accent?: "merah" | "hijau";
}) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-zinc-500">
        {icon}
        <span className="text-[11px] font-semibold tracking-wider uppercase">{label}</span>
      </div>
      <p
        className={cx(
          "mt-2 text-2xl max-[720px]:text-xl leading-none font-black tabular-nums",
          accent === "merah"
            ? "text-red-600"
            : accent === "hijau"
              ? "text-emerald-600"
              : "text-zinc-900",
        )}
      >
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-snug text-zinc-500">{sub}</p>
    </div>
  );
}

export function SummaryCards({
  day,
  cusum,
  tubes,
}: {
  day: number;
  cusum: { mu0: number; sd: number; k: number; h: number; S: number[] };
  tubes: TubeReading[];
}) {
  const xt = hitungHari(day);
  const nLap = tubes.filter((r) => r.status === "lapisan").length;
  const sNow = day >= 0 ? cusum.S[day] : null;
  const sExceeds = sNow !== null && sNow > cusum.h;
  const progress = sNow !== null && cusum.h > 0 ? Math.min(1, sNow / cusum.h) : 0;
  const icon = "h-4 w-4";

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      <SummaryItem
        label="Bergejala hari ini"
        value={xt}
        sub={`total 4 bengkel, hari ke-${day}`}
        icon={<ClipboardListIcon className={icon} />}
      />
      <SummaryItem
        label={<>Rata-rata normal <span className="normal-case">μ₀</span></>}
        value={fmtId(cusum.mu0, 2)}
        sub="kendaraan per hari · 28 hari normal"
        icon={<ActivityIcon className={icon} />}
      />
      <SummaryItem
        label="Bengkel melapor"
        value={
          <>
            4<span className="text-sm font-semibold text-zinc-400">/4</span>
          </>
        }
        sub="semua bengkel simulasi melapor"
        icon={<WrenchIcon className={icon} />}
      />
      <SummaryItem
        label="Tabung sensor"
        value="4"
        sub={
          <>
            {nLap} terbaca lapisan bawah
            <span className="mt-1 block w-fit rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
              Demo titrasi lab, beda dengan uji tangki SPBU
            </span>
          </>
        }
        icon={<FlaskIcon className={icon} />}
        accent={nLap > 0 ? "merah" : "hijau"}
      />
      <SummaryItem
        label="Skor CUSUM (S)"
        value={
          sNow === null ? (
            "-"
          ) : (
            <span className="flex items-end gap-1.5">
              {fmtId(sNow, 1)}
              <span className="mb-0.5 text-xs font-semibold text-zinc-400">
                / h = {fmtId(cusum.h, 2)}
              </span>
            </span>
          )
        }
        sub={
          sNow === null ? (
            "pemantauan mulai hari ke-0"
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="relative inline-block h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200">
                <span
                  className={cx(
                    "absolute inset-y-0 left-0 rounded-full",
                    sExceeds ? "bg-red-500" : "bg-emerald-500",
                  )}
                  style={{ width: `${Math.max(4, progress * 100)}%` }}
                />
              </span>
              {sExceeds ? "alarm aktif" : "di bawah ambang"}
            </span>
          )
        }
        icon={<TrendingUpIcon className={icon} />}
        accent={sNow === null ? undefined : sExceeds ? "merah" : "hijau"}
      />
    </div>
  );
}

/* ---------- Tren & Grafik CUSUM 30 hari (Hari -15 s.d. 14) ---------- */

export function TrendCard({
  day,
  cusum,
}: {
  day: number;
  cusum: { mu0: number; sd: number; k: number; h: number; S: number[] };
}) {
  const [hoverDay, setHoverDay] = useState<number | null>(null);
  const days = Array.from({ length: 30 }, (_, i) => -15 + i);

  const W = 760;
  const L = 42;
  const R = 70;
  const T = 20;
  const topH = 180;
  const gap = 34;
  const botH = 92;
  const B = 30;
  const H = T + topH + gap + botH + B;
  const x0 = L;
  const x1 = W - R;
  const bw = (x1 - x0) / days.length;
  const ymax = Math.max(10, Math.ceil(Math.max(...days.map(hitungHari)) / 5) * 5);
  const yT = (v: number) => T + topH - (v / ymax) * topH;
  const sMax = 6 * cusum.h;
  const yB0 = T + topH + gap;
  const yB = (v: number) => yB0 + botH - (Math.min(v, sMax) / sMax) * botH;
  const yBl = (v: number) => yB0 + botH - (v / sMax) * botH;

  const polylinePts: string[] = [];
  if (day >= 0) {
    for (let d = 0; d <= day; d++) {
      const i = days.indexOf(d);
      polylinePts.push(`${(x0 + i * bw + bw / 2).toFixed(1)},${yBl(cusum.S[d]).toFixed(1)}`);
    }
    if (polylinePts.length === 1) {
      const i0 = days.indexOf(0);
      polylinePts.unshift(`${(x0 + i0 * bw + bw * 0.15).toFixed(1)},${yBl(cusum.S[0]).toFixed(1)}`);
    }
  }

  const hoveredIdx = hoverDay !== null ? days.indexOf(hoverDay) : -1;
  const hoveredCount = hoverDay !== null ? hitungHari(hoverDay) : 0;
  const hoveredS = hoverDay !== null && hoverDay >= 0 ? cusum.S[hoverDay] : null;
  const hoveredAlarm = hoveredS !== null && hoveredS > cusum.h;

  return (
    <Card
      title="Tren kendaraan bergejala dan skor CUSUM, 30 hari"
      description={`μ₀ = ${fmtId(cusum.mu0, 2)} · σ = ${fmtId(cusum.sd, 2)} · k = ${fmtId(cusum.k, 2)} · h = ${fmtId(cusum.h, 2)} kendaraan per hari`}
      aside={
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500">
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-200" /> Periode normal
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Kendaraan bergejala/hari
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-500" /> Hari dengan alarm
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-red-600" /> Skor CUSUM S
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-0 w-4 border-t-2 border-dashed border-zinc-600" /> Ambang h
          </li>
        </ul>
      }
    >
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Grafik batang kendaraan bergejala per hari dan garis skor CUSUM sampai hari ke-${day}`}
          className="h-auto w-full"
          onMouseLeave={() => setHoverDay(null)}
        >
          <defs>
            <clipPath id="clipCusumScore">
              <rect x={x0} y={yB0 - 1} width={x1 - x0} height={botH + 2} />
            </clipPath>
          </defs>

          {Array.from({ length: Math.floor(ymax / 5) + 1 }, (_, idx) => idx * 5).map((v) => (
            <g key={v}>
              <line x1={x0} x2={x1} y1={yT(v)} y2={yT(v)} stroke="#e4e4e7" strokeDasharray="3 3" />
              <text x={x0 - 6} y={yT(v) + 4} textAnchor="end" fontSize="11" fill="#71717a">
                {v}
              </text>
            </g>
          ))}
          <text x={x0} y={T - 6} fontSize="11" fill="#71717a">
            kendaraan per hari
          </text>

          {days.map((d, i) => {
            if (d > day) return null;
            const v = hitungHari(d);
            const alarm = d >= 0 && cusum.S[d] > cusum.h;
            const x = x0 + i * bw + bw * 0.14;
            const wb = bw * 0.72;
            const fill = d < 0 ? "#fde68a" : alarm ? "#ef4444" : "#fbbf24";
            return (
              <g key={d}>
                {v > 0 && (
                  <rect
                    x={x}
                    y={yT(v)}
                    width={wb}
                    height={topH - (yT(v) - T)}
                    rx={2}
                    fill={fill}
                    opacity={hoverDay === null || hoverDay === d ? 1 : 0.65}
                  />
                )}
                {d === day && (
                  <text
                    x={x + wb / 2}
                    y={yT(v) - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#18181b"
                  >
                    {v}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={x0} x2={x1} y1={T + topH} y2={T + topH} stroke="#a1a1aa" strokeWidth="1" />

          {/* Panel skor CUSUM */}
          <text x={x0} y={yB0 - 8} fontSize="11" fill="#71717a">
            skor CUSUM S
          </text>
          <line x1={x0} x2={x1} y1={yB(sMax)} y2={yB(sMax)} stroke="#e4e4e7" strokeDasharray="3 3" />
          <text x={x0 - 6} y={yB(sMax) + 4} textAnchor="end" fontSize="11" fill="#71717a">
            {fmtId(sMax, 0)}
          </text>
          <text x={x0 - 6} y={yB(0) + 4} textAnchor="end" fontSize="11" fill="#71717a">
            0
          </text>
          <line
            x1={x0}
            x2={x1}
            y1={yB(cusum.h)}
            y2={yB(cusum.h)}
            stroke="#52525b"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          <text x={x1 + 6} y={yB(cusum.h) + 4} fontSize="11" fontWeight="700" fill="#27272a">
            h = {fmtId(cusum.h, 2)}
          </text>
          <line x1={x0} x2={x1} y1={yB(0)} y2={yB(0)} stroke="#a1a1aa" strokeWidth="1" />

          {day >= 0 && (
            <polyline
              clipPath="url(#clipCusumScore)"
              points={polylinePts.join(" ")}
              fill="none"
              stroke="#dc2626"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}
          {day >= 0 && cusum.S[day] > sMax && (
            <text x={x1 + 6} y={yB0 + 10} fontSize="11" fontWeight="700" fill="#dc2626">
              S {fmtId(cusum.S[day], 0)}
            </text>
          )}

          {days.map(
            (d, i) =>
              d % 5 === 0 && (
                <text
                  key={`ax-${d}`}
                  x={x0 + i * bw + bw / 2}
                  y={H - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#71717a"
                >
                  {d}
                </text>
              ),
          )}
          <text x={x1} y={H - 10} textAnchor="end" fontSize="11" fill="#71717a">
            hari ke-
          </text>

          {days.map(
            (d, i) =>
              d <= day && (
                <rect
                  key={`hit-${d}`}
                  x={x0 + i * bw}
                  y={T}
                  width={bw}
                  height={topH + gap + botH}
                  fill="transparent"
                  onMouseEnter={() => setHoverDay(d)}
                />
              ),
          )}
        </svg>

        {hoverDay !== null && hoveredIdx >= 0 && (
          <div
            className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-lg"
            style={{
              left: `${Math.min(88, Math.max(12, ((x0 + hoveredIdx * bw + bw / 2) / W) * 100))}%`,
            }}
          >
            <p className="mb-1 font-bold">Hari ke-{hoverDay}</p>
            <p>
              Kendaraan bergejala: <b>{hoveredCount}</b>
            </p>
            {hoveredS !== null ? (
              <>
                <p>
                  Skor CUSUM: <b>{fmtId(hoveredS, 1)}</b>
                </p>
                <p className={hoveredAlarm ? "mt-1 font-semibold text-red-600" : "mt-1 text-emerald-600"}>
                  {hoveredAlarm ? "⚠ S > h — ALARM" : "S ≤ h — normal"}
                </p>
              </>
            ) : (
              <p className="mt-1 text-zinc-500">Periode normal (baseline)</p>
            )}
          </div>
        )}
      </div>

      <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-zinc-500">
        <InfoIcon className="mt-0.5 h-3 w-3 shrink-0" />
        CUSUM menjumlahkan kelebihan kasus harian di atas μ₀ + k. Alarm berbunyi ketika S melewati
        h. Pemantauan dimulai hari ke-0 setelah 28 hari periode normal dipakai untuk menghitung μ₀
        dan σ. Sumbu skor dipotong pada 6h agar ambang tetap terlihat.
      </p>
    </Card>
  );
}

/* ---------- Jaringan bengkel dalam skenario ---------- */

export function WorkshopNetworkCard({ day }: { day: number }) {
  return (
    <Card
      title={
        <>
          <WrenchIcon className="h-4 w-4" /> Jaringan bengkel dalam skenario
        </>
      }
      description="Bengkel simulasi S1-S4, pola puncaknya mengikuti keterangan mekanik B1-B4"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SERI.bengkel.map((b) => {
          const v = hitungBengkelHari(b, day);
          let tot7 = 0;
          for (let d = day - 6; d <= day; d++) tot7 += hitungBengkelHari(b, d);
          const naik = b.puncak > b.lam0 + 0.5;
          const mulai = naik && day >= b.tunda;
          const chip = !naik
            ? { label: "tidak melonjak", cls: "bg-emerald-100 text-emerald-800" }
            : day < 0
              ? { label: "normal", cls: "bg-emerald-100 text-emerald-800" }
              : mulai
                ? { label: `naik sejak hari ke-${b.tunda}`, cls: "bg-orange-100 text-orange-800" }
                : { label: "belum naik", cls: "bg-emerald-100 text-emerald-800" };

          const spW = 150;
          const spH = 34;
          const bw = spW / 14;
          let mx = 4;
          for (let d = day - 13; d <= day; d++) mx = Math.max(mx, hitungBengkelHari(b, d));
          const bars = Array.from({ length: 14 }, (_, j) => {
            const d = day - 13 + j;
            const val = hitungBengkelHari(b, d);
            return { d, j, val };
          });

          const refKet = b.pola.split("seperti keterangan ")[1] ?? "";

          return (
            <div key={b.kode} className="rounded-xl border border-zinc-200 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-extrabold">{b.kode}</span>
                <span className={cx("rounded-full px-2.5 py-0.5 text-[11px] font-bold", chip.cls)}>
                  {chip.label}
                </span>
              </div>
              <p className="mt-2 text-2xl max-[720px]:text-xl font-black tabular-nums">
                {v}{" "}
                <span className="text-xs font-medium text-zinc-500">kendaraan hari ini</span>
              </p>
              <svg
                viewBox={`0 0 ${spW} ${spH}`}
                className="mt-2 h-9 w-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line x1="0" x2={spW} y1={spH} y2={spH} stroke="#d4d4d8" strokeWidth="1" />
                {bars.map(
                  ({ d, j, val }) =>
                    val > 0 && (
                      <rect
                        key={d}
                        x={j * bw + 1}
                        y={spH - (val / mx) * spH}
                        width={bw - 2}
                        height={(val / mx) * spH}
                        rx={1}
                        fill={d === day ? "#3f3f46" : "#fbbf24"}
                      />
                    ),
                )}
              </svg>
              <p className="mt-2 text-xs text-zinc-600">{tot7} kendaraan dalam 7 hari terakhir</p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                Puncak rata-rata {fmtId(b.puncak, b.puncak < 1 ? 1 : 0)} per hari, mengikuti
                keterangan {refKet}
                {naik ? "" : " (jarang)"}
              </p>
            </div>
          );
        })}
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-zinc-500">
        <InfoIcon className="mt-0.5 h-3 w-3 shrink-0" />
        Peta sebaran per kecamatan dikosongkan sampai ada laporan asli, karena data lokasi kasus
        belum ada.
      </p>
    </Card>
  );
}

/* ---------- Panel sensor tabung uji ---------- */

const KOMPOSISI: Record<string, string> = {
  E0: "100 mL Pertamax",
  E5: "95 mL Pertamax + 5 mL etanol 96%",
  E10: "90 mL Pertamax + 10 mL etanol 96%",
  E20: "80 mL Pertamax + 20 mL etanol 96%",
};

export function SensorPanelCard({
  air,
  onAirChange,
  onReread,
  sigma,
  alThreshold,
  tubes,
}: {
  air: number;
  onAirChange: (next: number) => void;
  onReread: () => void;
  sigma: number;
  alThreshold: number;
  tubes: TubeReading[];
}) {
  return (
    <Card
      title={
        <>
          <FlaskIcon className="h-4 w-4" /> Panel sensor tabung uji
        </>
      }
      description="Demo titrasi lab, beda dengan uji tangki SPBU. Simulasi titrasi: 100 mL sampel berbahan etanol 96%, tabung berdiameter dalam 27 mm, 25 °C"
    >
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
        <label htmlFor="airSlider" className="text-xs font-semibold text-zinc-700">
          Air ditambahkan: <b className="tabular-nums">{fmtId(air, 1)}</b>% volume
        </label>
        <input
          id="airSlider"
          type="range"
          min={0}
          max={1.5}
          step={0.1}
          value={air}
          onChange={(e) => onAirChange(Math.round(Number(e.target.value) * 10) / 10)}
          className="min-w-[160px] flex-1 accent-zinc-900"
        />
        <button
          type="button"
          onClick={onReread}
          className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100"
        >
          Baca ulang
        </button>
        <span className="text-xs text-zinc-500">
          Derau {fmtId(sigma, 1)}% · <span className="whitespace-nowrap">ambang A<sub>L</sub> {fmtId(alThreshold, 2)}%</span>
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tubes.map((r, i) => {
          const b = BLENDS[i];
          const lapis = r.status === "lapisan";
          const harus = r.kond === "berlapis" || r.kond === "air bebas";
          const cocok = lapis === harus;

          return (
            <div key={b} className="flex gap-3 rounded-xl border border-zinc-200 p-3.5">
              <TubeGraphic
                reading={r}
                idSuffix={`dash_${b}`}
                scale={1}
                className="h-36 w-[76px] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-extrabold">
                    TB-{String(i + 1).padStart(2, "0")} · {b}
                  </span>
                  <span
                    className={cx(
                      "ml-auto rounded px-2 py-0.5 text-[10px] font-bold",
                      lapis ? "bg-red-600 text-white" : "bg-emerald-600 text-white",
                    )}
                  >
                    {lapis ? "LAPISAN BAWAH" : "NORMAL"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-zinc-500">{KOMPOSISI[b]}</p>

                <div className="mt-2 grid grid-cols-3 gap-1 text-center">
                  {ELECTRODES.map((el) => (
                    <div key={el} className="rounded-md bg-zinc-50 py-1">
                      <p className="text-[10px] font-semibold text-zinc-400 uppercase">Δf {el}</p>
                      <p
                        className={cx(
                          "text-xs font-bold tabular-nums",
                          r.d[el] < -0.5 ? "text-red-600" : "text-zinc-700",
                        )}
                      >
                        {sgnId(r.d[el])}%
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-2 text-[11px] text-zinc-600 tabular-nums">
                  f: {ELECTRODES.map((el) => fmtId(r.f[el], 0)).join(" / ")} Hz
                </p>
                <p className="mt-1.5 border-t border-zinc-100 pt-1.5 text-[10px] leading-snug text-zinc-500">
                  Selisih {fmtId(r.sel, 2)}% · kondisi sebenarnya <b>{r.kond}</b>
                  {r.lap ? `, lapisan ${fmtId(r.h, 1)} mm` : ""}.{" "}
                  <span className={cocok ? "font-semibold text-emerald-700" : "font-semibold text-red-600"}>
                    {cocok ? "Sensor sesuai" : "Sensor meleset"}
                  </span>
                  {cocok
                    ? ""
                    : harus
                      ? b === "E0"
                        ? " Air bebas masih terlalu tipis untuk terbaca E1."
                        : " Derau menutupi sinyal."
                      : " Derau memicu alarm palsu."}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug text-zinc-500">
        <InfoIcon className="mt-0.5 h-3 w-3 shrink-0" />
        Status sensor: LAPISAN BAWAH jika selisih <span className="whitespace-nowrap">Δf<sub>E3</sub> − Δf<sub>E1</sub></span> lebih besar
        dari <span className="whitespace-nowrap">ambang A<sub>L</sub></span>. Frekuensi dihitung dari model fisik di paper dengan kapasitansi
        parasit hasil uji prototipe, lalu diberi derau acak sesuai pengaturan. Cp E2 memakai nilai
        tengah E1 dan E3 karena bacaan E2 di uji awal tidak wajar.
      </p>
    </Card>
  );
}

/* ---------- Tabel keputusan status gabungan ---------- */

const DECISION_MATRIX: readonly [
  { key: ScenarioStatusKey; color: keyof typeof DECISION_STYLE },
  { key: ScenarioStatusKey; color: keyof typeof DECISION_STYLE },
][] = [
  [
    { key: "NN", color: "hijau" },
    { key: "NL", color: "kuning" },
  ],
  [
    { key: "AN", color: "orange" },
    { key: "AL", color: "merah" },
  ],
];

const DECISION_STYLE = {
  hijau: { box: "bg-emerald-50 border-emerald-200 text-emerald-900", dot: "bg-emerald-500" },
  kuning: { box: "bg-amber-50 border-amber-300 text-amber-900", dot: "bg-amber-400" },
  orange: { box: "bg-orange-50 border-orange-300 text-orange-900", dot: "bg-orange-500" },
  merah: { box: "bg-red-50 border-red-200 text-red-900", dot: "bg-red-600" },
} as const;

export function DecisionCard({ currentKey }: { currentKey: ScenarioStatusKey }) {
  const header = "rounded-lg bg-zinc-100 px-2 py-2 text-[11px] font-bold text-zinc-600";

  return (
    <Card
      title="Tabel keputusan status gabungan"
      description="Status bengkel (CUSUM) dan status sensor sampel tangki menentukan status akhir. Angka kecil menunjukkan dugaan penyebab yang tersingkir dari empat dugaan."
      className="h-full"
    >
      <div className="grid grid-cols-[minmax(90px,0.8fr)_1fr_1fr] gap-2 text-center">
        <div />
        <div className={header}>Sensor: normal</div>
        <div className={header}>Sensor: ada air atau lapisan bawah</div>
        {DECISION_MATRIX.map((row, rowIdx) => (
          <DecisionRow
            key={rowIdx}
            label={rowIdx === 0 ? "Bengkel: normal" : "Bengkel: alarm CUSUM"}
            row={row}
            currentKey={currentKey}
            headerClass={header}
          />
        ))}
      </div>
    </Card>
  );
}

function DecisionRow({
  label,
  row,
  currentKey,
  headerClass,
}: {
  label: string;
  row: (typeof DECISION_MATRIX)[number];
  currentKey: ScenarioStatusKey;
  headerClass: string;
}) {
  return (
    <>
      <div className={cx("flex items-center justify-center", headerClass)}>{label}</div>
      {row.map((cell) => {
        const info = STATUS_INFO[cell.key];
        const active = cell.key === currentKey;
        const style = DECISION_STYLE[cell.color];
        return (
          <div
            key={cell.key}
            aria-current={active ? "true" : undefined}
            className={cx(
              "relative rounded-lg border p-2.5 transition-all",
              style.box,
              active && "ring-4 ring-zinc-900/70 ring-offset-1",
            )}
          >
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-black uppercase sm:text-xs">
              <span className={cx("h-2 w-2 rounded-full", style.dot)} />
              {info.nama}
            </p>
            <p className="mt-1 text-[10px] leading-tight opacity-85 sm:text-[11px]">
              {info.act[0]}
            </p>
            <p className="mt-1 text-[10px] font-semibold opacity-75">
              Dugaan tersingkir: {info.elim}
            </p>
            {active && (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-zinc-900 px-1.5 py-px text-[8px] font-bold whitespace-nowrap text-white">
                <CircleDotIcon className="h-2 w-2" /> KONDISI SAAT INI
              </span>
            )}
          </div>
        );
      })}
    </>
  );
}

/* ---------- Laporan Daily Check ---------- */

type SummaryReportRow = Pick<
  TrialReport,
  "tgl" | "kode" | "kec" | "periksa" | "gejala" | "bbm" | "kel" | "botol"
> & { id?: string; createdAt?: string };

export function RecentReportsCard({ reports }: { reports: SummaryReportRow[] }) {
  const th = "h-10 px-2 text-left align-middle text-[11px] font-medium whitespace-nowrap";
  const td = "p-2 align-middle whitespace-nowrap text-xs";
  const visible = reports.slice(0, 12);

  return (
    <Card
      title="Laporan Daily Check"
      aside={
        <Link
          href="/daily-check"
          className="text-xs font-semibold text-accent no-underline hover:underline"
        >
          Isi Form Laporan
        </Link>
      }
      className="h-full"
    >
      {visible.length === 0 ? (
        <p className="text-sm text-zinc-500">
          Belum ada laporan Daily Check yang masuk ke backend API. Isi form Daily Check untuk
          mengirim laporan baru. Laporan bengkel tidak mengubah skenario simulasi di atas.
        </p>
      ) : (
        <>
          <div className="max-h-[420px] overflow-auto rounded-lg border border-zinc-200 [scrollbar-width:thin]">
            <table className="w-full caption-bottom text-sm">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b border-zinc-200">
                  <th className={th}>Tanggal</th>
                  <th className={th}>Kode</th>
                  <th className={cx(th, "hidden sm:table-cell")}>Kecamatan</th>
                  <th className={cx(th, "text-right")}>Periksa</th>
                  <th className={cx(th, "text-right")}>Bergejala</th>
                  <th className={cx(th, "hidden md:table-cell")}>BBM terakhir</th>
                  <th className={cx(th, "hidden md:table-cell")}>Kelistrikan</th>
                  <th className={cx(th, "hidden lg:table-cell")}>Botol bening</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r, index) => (
                  <tr
                    key={r.id ?? `${r.tgl}-${r.kode}-${index}`}
                    className="border-b border-zinc-100 transition-colors last:border-0 hover:bg-zinc-50"
                  >
                    <td className={cx(td, "tabular-nums")}>{formatShortIdDate(r.tgl)}</td>
                    <td className={cx(td, "font-bold")}>{r.kode}</td>
                    <td className={cx(td, "hidden text-zinc-500 sm:table-cell")}>
                      {r.kec || "-"}
                    </td>
                    <td className={cx(td, "text-right tabular-nums")}>{r.periksa}</td>
                    <td
                      className={cx(
                        td,
                        "text-right font-bold tabular-nums",
                        r.gejala >= 3
                          ? "text-red-600"
                          : r.gejala >= 1
                            ? "text-amber-600"
                            : "text-zinc-400",
                      )}
                    >
                      {r.gejala}
                    </td>
                    <td className={cx(td, "hidden md:table-cell")}>{r.bbm || "-"}</td>
                    <td className={cx(td, "hidden md:table-cell")}>
                      {kelistrikanSummary(r)}
                    </td>
                    <td className={cx(td, "hidden lg:table-cell")}>{r.botol || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500">
            {reports.length} laporan Daily Check tersimpan di backend API. Laporan harian tidak ikut
            dihitung dalam skenario simulasi.
          </p>
        </>
      )}
    </Card>
  );
}
