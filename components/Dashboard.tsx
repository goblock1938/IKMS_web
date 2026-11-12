import type { ReactNode } from "react";
import CusumChart from "@/components/CusumChart";
import {
  ActivityIcon,
  CircleDotIcon,
  ClipboardListIcon,
  ClockIcon,
  FlaskIcon,
  InfoIcon,
  MapPinIcon,
  ThermometerIcon,
  TrendingUpIcon,
  WrenchIcon,
} from "@/components/Icons";
import RefreshButton from "@/components/RefreshButton";
import type { DashboardData } from "@/lib/data";
import {
  formatDate,
  formatNumber,
  formatWibFromIso,
  type CombinedStatus,
  type SensorAnalysis,
  type SensorStatus,
} from "@/lib/monitoring";

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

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

const EXPLANATION: Record<CombinedStatus["status"], string> = {
  NORMAL: "Keluhan bengkel dalam batas wajar dan tabung uji bersih. Lanjutkan pemantauan rutin.",
  "PERIKSA TANGKI":
    "Sensor tabung uji mendeteksi air, tetapi keluhan bengkel masih normal. Kuras air sebelum keluhan muncul.",
  WASPADA:
    "Keluhan bengkel meningkat (alarm CUSUM), tetapi tabung uji normal. Kemungkinan penyebab bukan mutu BBM — periksa kelistrikan kendaraan.",
  "PRIORITAS TINGGI":
    "Keluhan bengkel meningkat DAN sensor mendeteksi air. Indikasi kuat gangguan mutu BBM — uji sampel SPBU terkait.",
};

const STATUS_STYLE = {
  merah: {
    lamp: "bg-red-600",
    glow: "shadow-[0_0_70px_-8px_rgba(220,38,38,0.75)]",
    text: "text-red-700",
    card: "bg-red-50 border-red-200",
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

export function StatusCard({ data }: { data: DashboardData }) {
  const { combined, sensors, cusum, updatedAt } = data;
  const style = STATUS_STYLE[combined.color];
  const abnormal = sensors.filter((s) => s.status === "ada-air" || s.status === "lapisan");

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
            <p className="text-xs font-medium tracking-wider text-zinc-500 uppercase">Status saat ini</p>
            <p className={cx("text-2xl leading-tight font-black", style.text)}>{combined.status}</p>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="hidden text-xs font-medium tracking-wider text-zinc-500 uppercase sm:block">
            Status gabungan (bengkel × sensor) · diperbarui {updatedAt} WIB
          </p>
          <p className={cx("hidden text-3xl leading-tight font-black sm:block", style.text)}>
            {combined.status}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">
            {EXPLANATION[combined.status]}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span
              className={cx(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                combined.workshopStatus === "waspada"
                  ? "bg-amber-400 text-amber-950"
                  : "bg-emerald-600 text-white",
              )}
            >
              <WrenchIcon className="h-3.5 w-3.5" />
              Bengkel: {combined.workshopStatus === "waspada" ? "WASPADA" : "NORMAL"}
              {combined.workshopStatus === "waspada" && cusum.firstAlarmDate
                ? ` sejak ${formatDate(cusum.firstAlarmDate)}`
                : ""}
            </span>
            <span
              className={cx(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                abnormal.length ? "bg-red-600 text-white" : "bg-emerald-600 text-white",
              )}
            >
              <FlaskIcon className="h-3.5 w-3.5" />
              Sensor: {abnormal.length ? `${abnormal.length} tabung terdeteksi air` : "semua normal"}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2">
          <RefreshButton />
        </div>
      </div>

      {combined.status !== "NORMAL" && combined.actions.length > 0 && (
        <div className="mt-4 rounded-xl border border-white/60 bg-white/70 p-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-zinc-500 uppercase">
            <TrendingUpIcon className="h-3.5 w-3.5" /> Tindakan yang disarankan
          </p>
          <ul className="space-y-1">
            {combined.actions.map((action) => (
              <li key={action} className="flex items-start gap-2 text-sm text-zinc-800">
                <span className={cx("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", style.lamp)} />
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/* ---------- Ringkasan ---------- */

function SummaryItem({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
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
          "mt-2 text-2xl leading-none font-black tabular-nums",
          accent === "merah" ? "text-red-600" : accent === "hijau" ? "text-emerald-600" : "text-zinc-900",
        )}
      >
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-snug text-zinc-500">{sub}</p>
    </div>
  );
}

export function SummaryCards({ data }: { data: DashboardData }) {
  const { cusum, sensors } = data;
  const abnormal = sensors.filter((s) => s.status === "ada-air" || s.status === "lapisan").length;
  const progress = cusum.h > 0 ? Math.min(1, cusum.scoreNow / cusum.h) : 0;
  const icon = "h-4 w-4";

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      <SummaryItem
        label="Bergejala hari ini"
        value={formatNumber(data.todaySymptomatic)}
        sub={`${formatNumber(data.todayWorkshops)} bengkel sudah melapor · ${formatDate(data.today)}`}
        icon={<ClipboardListIcon className={icon} />}
        accent={data.todaySymptomatic > 1.5 * cusum.mu0 && data.hasReports ? "merah" : undefined}
      />
      <SummaryItem
        label="Rata-rata normal μ₀"
        value={formatNumber(cusum.mu0, 1)}
        sub={`laporan bergejala/hari · ${cusum.points.length > 0 ? "14 hari pertama" : "-"}`}
        icon={<ActivityIcon className={icon} />}
      />
      <SummaryItem
        label="Bengkel melapor"
        value={`${formatNumber(data.workshopsReporting7)}/${data.workshopsTotal || "-"}`}
        sub="7 hari terakhir"
        icon={<WrenchIcon className={icon} />}
      />
      <SummaryItem
        label="Tabung sensor"
        value={formatNumber(sensors.length)}
        sub={abnormal ? `${abnormal} terdeteksi air/lapisan` : "semua normal"}
        icon={<FlaskIcon className={icon} />}
        accent={sensors.length === 0 ? undefined : abnormal ? "merah" : "hijau"}
      />
      <SummaryItem
        label="Skor CUSUM (S)"
        value={
          <span className="flex items-end gap-2">
            {formatNumber(cusum.scoreNow, 1)}
            <span className="mb-0.5 text-xs font-semibold text-zinc-400">
              / h = {formatNumber(cusum.h, 1)}
            </span>
          </span>
        }
        sub={
          <span className="flex items-center gap-1.5">
            <span className="relative inline-block h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200">
              <span
                className={cx(
                  "absolute inset-y-0 left-0 rounded-full",
                  cusum.alarmActive ? "bg-red-500" : "bg-emerald-500",
                )}
                style={{ width: `${Math.max(4, progress * 100)}%` }}
              />
            </span>
            {cusum.alarmActive ? "alarm aktif" : "di bawah ambang"}
          </span>
        }
        icon={<TrendingUpIcon className={icon} />}
        accent={cusum.alarmActive ? "merah" : "hijau"}
      />
    </div>
  );
}

/* ---------- Tren ---------- */

export function TrendCard({ data }: { data: DashboardData }) {
  const { cusum } = data;
  const visible = cusum.points.slice(-data.trendDays);
  const firstAlarm = cusum.firstAlarmDate;

  return (
    <Card
      title="Tren laporan bergejala & skor CUSUM — 30 hari"
      description={`μ₀ = ${formatNumber(cusum.mu0, 1)} · σ = ${formatNumber(cusum.sigma, 1)} · k = ${formatNumber(cusum.k, 2)} · h = ${formatNumber(cusum.h, 1)} laporan/hari`}
      aside={
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500">
          <li className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Laporan bergejala/hari
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-red-600" /> Skor CUSUM (S)
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-0 w-4 border-t-2 border-dashed border-red-800" /> Ambang h
          </li>
        </ul>
      }
    >
      <CusumChart
        label="Laporan bergejala dan skor CUSUM selama 30 hari"
        points={visible}
        h={cusum.h}
        highlightAlarm
        markers={
          firstAlarm && visible.some((p) => p.date === firstAlarm)
            ? [{ date: firstAlarm, color: "#dc2626", label: "alarm pertama", align: "start" }]
            : []
        }
      />
      <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-zinc-500">
        <InfoIcon className="mt-0.5 h-3 w-3 shrink-0" />
        CUSUM menghitung akumulasi lonjakan di atas rata-rata normal (μ₀ + k). Skor S yang melewati
        ambang h = {formatNumber(cusum.h, 1)} memicu status WASPADA — biasanya beberapa hari lebih
        awal daripada laporan puncak.
      </p>
    </Card>
  );
}

/* ---------- Sebaran wilayah ---------- */

const MAP_COLORS = (n: number) =>
  n > 10 ? "#dc2626" : n >= 6 ? "#f97316" : n >= 1 ? "#fbbf24" : "#d4d4d8";

function DistrictTiles({ title, items }: { title: string; items: DashboardData["districts"] }) {
  return (
    <div>
      <p className="mb-2 text-xs font-bold tracking-wider text-zinc-500 uppercase">{title}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((item) => {
          const n = item.symptomatic7;
          return (
            <div
              key={`${item.city}-${item.district}`}
              className={cx(
                "rounded-lg px-2.5 py-2 leading-tight",
                n > 20
                  ? "bg-red-600 text-white"
                  : n >= 11
                    ? "bg-orange-500 text-white"
                    : n >= 6
                      ? "bg-orange-200 text-orange-900"
                      : n >= 1
                        ? "bg-amber-100 text-amber-900"
                        : "bg-zinc-100 text-zinc-500",
              )}
            >
              <p className="truncate text-xs font-bold" title={item.district}>
                {item.district}
              </p>
              <p className="mt-0.5 text-[10px] opacity-90">
                {formatNumber(n)} bergejala · {item.workshopsReporting7}/{item.workshopsTotal} bengkel
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SchematicMap({ points }: { points: DashboardData["mapPoints"] }) {
  return (
    <div>
      <svg
        viewBox="0 0 360 500"
        role="img"
        aria-label="Peta sebaran bengkel Surabaya dan Sidoarjo"
        className="mx-auto h-auto w-full max-w-[340px]"
      >
        <rect x="0" y="0" width="360" height="42" fill="#bae6fd" rx="8" />
        <text x="180" y="26" textAnchor="middle" fontSize="11" fill="#0369a1" fontStyle="italic">
          Selat Madura
        </text>
        <path
          d="M 62 30 C 120 18, 210 22, 262 36 C 318 50, 350 78, 342 116 C 336 152, 302 178, 252 190 C 202 200, 148 206, 108 210 C 66 214, 26 196, 20 152 C 14 106, 26 44, 62 30 Z"
          fill="#fef9c3"
          stroke="#d6d3d1"
          strokeWidth="1.5"
        />
        <text x="185" y="72" textAnchor="middle" fontSize="15" fontWeight="800" fill="#a8a29e" letterSpacing="2">
          SURABAYA
        </text>
        <path
          d="M 84 242 C 140 226, 225 232, 292 248 C 332 258, 348 292, 338 332 C 328 376, 296 412, 248 436 C 200 460, 148 472, 110 458 C 68 442, 38 400, 34 352 C 30 302, 44 258, 84 242 Z"
          fill="#dcfce7"
          stroke="#d6d3d1"
          strokeWidth="1.5"
        />
        <text x="190" y="330" textAnchor="middle" fontSize="14" fontWeight="800" fill="#a8a29e" letterSpacing="2">
          SIDOARJO
        </text>
        <path
          d="M 60 226 C 140 214, 250 222, 322 238"
          fill="none"
          stroke="#a8a29e"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
        {points.map((point) => (
          <circle
            key={point.id}
            cx={((point.lng - 112.59) / 0.23) * 360}
            cy={-(500 * ((point.lat + 7.2) / 0.3))}
            r={4 + Math.min(5, point.symptomatic7 / 3)}
            fill={MAP_COLORS(point.symptomatic7)}
            stroke="#ffffff"
            strokeWidth="1.2"
            opacity="0.95"
          >
            <title>{`${point.name} (${point.district}) — ${point.symptomatic7} kendaraan bergejala, 7 hari terakhir`}</title>
          </circle>
        ))}
      </svg>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-zinc-500">
        {[
          ["bg-zinc-300", "0"],
          ["bg-amber-400", "1–5"],
          ["bg-orange-500", "6–10"],
          ["bg-red-600", ">10 bergejala"],
        ].map(([color, text]) => (
          <span key={text} className="flex items-center gap-1.5">
            <span className={cx("h-2.5 w-2.5 rounded-full", color)} /> {text}
          </span>
        ))}
      </div>
    </div>
  );
}

export function RegionCard({ data }: { data: DashboardData }) {
  const known = ["Surabaya", "Sidoarjo"];
  const others = [...new Set(data.districts.map((d) => d.city))].filter((c) => !known.includes(c));
  const groups = [
    { city: "Surabaya", title: "Kota Surabaya" },
    { city: "Sidoarjo", title: "Kabupaten Sidoarjo" },
    ...others.map((city) => ({ city, title: city })),
  ];

  return (
    <Card
      title={
        <>
          <MapPinIcon className="h-4 w-4" /> Sebaran wilayah — 7 hari terakhir
        </>
      }
      description="Peta skematik (bukan batas resmi). Ukuran & warna titik = jumlah kendaraan bergejala per bengkel; kotak = rekap per kecamatan. Arahkan kursor ke titik untuk detail."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_1fr] lg:gap-8">
        <SchematicMap points={data.mapPoints} />
        <div className="space-y-5">
          {groups.map((group) => {
            const items = data.districts.filter((d) => d.city === group.city);
            return items.length ? <DistrictTiles key={group.city} title={group.title} items={items} /> : null;
          })}
          {data.districts.length === 0 && (
            <p className="text-sm text-zinc-500">Belum ada data bengkel.</p>
          )}
        </div>
      </div>
    </Card>
  );
}

/* ---------- Sensor ---------- */

const SENSOR_BADGE: Record<SensorStatus, { label: string; cls: string }> = {
  normal: { label: "NORMAL", cls: "bg-emerald-600 text-white" },
  "ada-air": { label: "ADA AIR", cls: "bg-amber-400 text-amber-950" },
  lapisan: { label: "LAPISAN BAWAH", cls: "bg-red-600 text-white" },
  offline: { label: "NONAKTIF", cls: "bg-zinc-300 text-zinc-700" },
  "tanpa-data": { label: "BELUM ADA DATA", cls: "bg-zinc-300 text-zinc-700" },
};

const BLEND_BADGE: Record<string, string> = {
  E0: "bg-zinc-700 text-white",
  E5: "bg-emerald-700 text-white",
  E10: "bg-amber-600 text-white",
  E20: "bg-orange-700 text-white",
};

function TubeIllustration({ status, code }: { status: SensorStatus; code: string }) {
  const layer = status === "lapisan" ? 34 : status === "ada-air" ? 12 : 0;
  return (
    <svg viewBox="0 0 72 128" className="h-32 w-[72px] shrink-0" role="img" aria-label={`Ilustrasi tabung ${code}`}>
      <rect x="24" y="4" width="24" height="8" rx="3" fill="#52525b" />
      <rect x="18" y="12" width="36" height="106" rx="10" fill="#fafaf9" stroke="#a1a1aa" strokeWidth="2" />
      <path
        d="M 20 40 L 52 40 L 52 108 Q 52 116 44 116 L 28 116 Q 20 116 20 108 Z"
        fill={status === "ada-air" ? "#d9f99d" : "#fef08a"}
        opacity="0.9"
      />
      {layer > 0 && (
        <rect x="21" y={116 - layer} width="30" height={layer - 1} rx="6" fill="#38bdf8" opacity="0.85" />
      )}
      {[
        { y: 46, label: "E3" },
        { y: 78, label: "E2" },
        { y: 104, label: "E1" },
      ].map((probe) => (
        <g key={probe.label}>
          <line x1="52" y1={probe.y} x2="62" y2={probe.y} stroke="#71717a" strokeWidth="1.5" />
          <circle cx="57" cy={probe.y} r="2" fill="#71717a" />
          <text x="66" y={probe.y + 3} fontSize="9" fontWeight="700" fill="#71717a">
            {probe.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function SensorCard({ sensor, waterThreshold }: { sensor: SensorAnalysis; waterThreshold: number }) {
  const badge = SENSOR_BADGE[sensor.status];
  return (
    <div className="flex gap-3 rounded-xl border border-zinc-200 p-3.5">
      <TubeIllustration status={sensor.status} code={sensor.code} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-extrabold">{sensor.code}</span>
          {sensor.blend && (
            <span className={cx("rounded px-1.5 py-0.5 text-[10px] font-bold", BLEND_BADGE[sensor.blend])}>
              {sensor.blend}
            </span>
          )}
          <span className={cx("ml-auto rounded px-2 py-0.5 text-[10px] font-bold", badge.cls)}>
            {badge.label}
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-[11px] text-zinc-500" title={sensor.location}>
          {sensor.location || "—"}
        </p>

        {sensor.delta && sensor.freq ? (
          <>
            <div className="mt-2 grid grid-cols-3 gap-1 text-center">
              {sensor.delta.map((value, index) => (
                <div key={index} className="rounded-md bg-zinc-50 py-1">
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase">ΔE{index + 1}</p>
                  <p
                    className={cx(
                      "text-xs font-bold tabular-nums",
                      value <= -waterThreshold
                        ? "text-red-600"
                        : value <= -0.3
                          ? "text-amber-600"
                          : "text-zinc-500",
                    )}
                  >
                    {value > 0 ? "+" : ""}
                    {formatNumber(value, 2)}%
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-2 space-y-1 text-[11px] text-zinc-600">
              <p className="tabular-nums">
                Frekuensi: {formatNumber(sensor.freq[0])} / {formatNumber(sensor.freq[1])} /{" "}
                {formatNumber(sensor.freq[2])} Hz
              </p>
              <p className="flex items-center gap-2">
                {sensor.temperature !== null && (
                  <span className="flex items-center gap-1">
                    <ThermometerIcon className="h-3 w-3" /> {formatNumber(sensor.temperature, 1)}°C
                  </span>
                )}
                {sensor.measuredAt && (
                  <span className="flex items-center gap-1 text-zinc-400">
                    <ClockIcon className="h-3 w-3" /> {formatWibFromIso(sensor.measuredAt)}
                  </span>
                )}
              </p>
            </div>
            <p className="mt-2 border-t border-zinc-100 pt-1.5 text-[10px] leading-snug text-zinc-400">
              {sensor.status === "lapisan"
                ? `ΔE3−ΔE1 = ${formatNumber(sensor.layerDelta, 2)}% > ambang → air mengendap di bawah`
                : sensor.status === "ada-air"
                  ? `Rata-rata ΔE1–ΔE3 = −${formatNumber(sensor.averageDrop, 2)}% > ambang → air terlarut`
                  : "Tidak ada penurunan signifikan"}
            </p>
          </>
        ) : (
          <p className="mt-3 text-xs text-zinc-500">
            {sensor.status === "offline"
              ? "Tabung nonaktif."
              : sensor.freq
                ? "Baseline belum diatur — isi di halaman Pengaturan."
                : "Belum ada bacaan sensor."}
          </p>
        )}
      </div>
    </div>
  );
}

export function SensorPanelCard({ data }: { data: DashboardData }) {
  return (
    <Card
      title={
        <>
          <FlaskIcon className="h-4 w-4" /> Panel sensor tabung uji (ESP32)
        </>
      }
      description="ΔE% = perubahan frekuensi elektroda terhadap baseline. Frekuensi turun (ΔE negatif) menandakan adanya air."
    >
      {data.sensors.length === 0 ? (
        <p className="text-sm text-zinc-500">Belum ada tabung sensor terdaftar.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.sensors.map((sensor) => (
            <SensorCard key={sensor.id} sensor={sensor} waterThreshold={data.settings.waterThreshold} />
          ))}
        </div>
      )}
    </Card>
  );
}

/* ---------- Tabel keputusan ---------- */

const DECISION = [
  [
    { key: "nn", status: "NORMAL", color: "hijau", action: "Pantau rutin" },
    { key: "na", status: "PERIKSA TANGKI", color: "kuning", action: "Kuras air sebelum keluhan muncul" },
  ],
  [
    { key: "wn", status: "WASPADA", color: "kuning", action: "Cek kelistrikan & sebaran wilayah" },
    { key: "wa", status: "PRIORITAS TINGGI", color: "merah", action: "Uji sampel SPBU, kabari bengkel sekitar" },
  ],
] as const;

const DECISION_STYLE = {
  hijau: { box: "bg-emerald-50 border-emerald-200 text-emerald-900", dot: "bg-emerald-500" },
  kuning: { box: "bg-amber-50 border-amber-300 text-amber-900", dot: "bg-amber-400" },
  merah: { box: "bg-red-50 border-red-200 text-red-900", dot: "bg-red-600" },
} as const;

export function DecisionCard({ combined }: { combined: CombinedStatus }) {
  const current =
    (combined.workshopStatus === "waspada" ? "w" : "n") +
    (combined.sensorStatus === "abnormal" ? "a" : "n");
  const header =
    "rounded-lg bg-zinc-100 px-2 py-2 text-[11px] font-bold text-zinc-600";

  return (
    <Card
      title="Tabel keputusan status gabungan"
      description="Kombinasi status sumber bengkel (CUSUM) × status sensor tabung uji menentukan status akhir."
      className="h-full"
    >
      <div className="grid grid-cols-[minmax(90px,0.8fr)_1fr_1fr] gap-2 text-center">
        <div />
        <div className={header}>Sensor: NORMAL</div>
        <div className={header}>Sensor: ADA AIR / LAPISAN</div>
        {DECISION.map((row, index) => (
          <DecisionRow key={index} label={index === 0 ? "Bengkel: NORMAL" : "Bengkel: WASPADA"} row={row} current={current} headerClass={header} />
        ))}
      </div>
    </Card>
  );
}

function DecisionRow({
  label,
  row,
  current,
  headerClass,
}: {
  label: string;
  row: (typeof DECISION)[number];
  current: string;
  headerClass: string;
}) {
  return (
    <>
      <div className={cx("flex items-center justify-center", headerClass)}>{label}</div>
      {row.map((cell) => {
        const active = cell.key === current;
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
            {active && (
              <span className="absolute -top-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-zinc-900 px-2 py-0.5 text-[9px] font-bold whitespace-nowrap text-white">
                <CircleDotIcon className="h-2.5 w-2.5" /> KONDISI SAAT INI
              </span>
            )}
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-black uppercase sm:text-xs">
              <span className={cx("h-2 w-2 rounded-full", style.dot)} />
              {cell.status}
            </p>
            <p className="mt-1 text-[10px] leading-tight opacity-80 sm:text-[11px]">{cell.action}</p>
          </div>
        );
      })}
    </>
  );
}

/* ---------- Laporan terbaru ---------- */

export function RecentReportsCard({ reports }: { reports: DashboardData["recent"] }) {
  const th = "h-10 px-2 text-left align-middle text-[11px] font-medium whitespace-nowrap";
  const td = "p-2 align-middle whitespace-nowrap text-xs";

  return (
    <Card title="Laporan bengkel terbaru" className="h-full">
      {reports.length === 0 ? (
        <p className="text-sm text-zinc-500">Belum ada laporan mekanik.</p>
      ) : (
        <div className="max-h-[420px] overflow-auto rounded-lg border border-zinc-200 [scrollbar-width:thin]">
          <table className="w-full caption-bottom text-sm">
            <thead className="sticky top-0 z-10 bg-white">
              <tr className="border-b border-zinc-200">
                <th className={th}>Tanggal</th>
                <th className={th}>Bengkel</th>
                <th className={cx(th, "hidden sm:table-cell")}>Kecamatan</th>
                <th className={cx(th, "text-right")}>Periksa</th>
                <th className={cx(th, "text-right")}>Bergejala</th>
                <th className={cx(th, "hidden md:table-cell")}>BBM terakhir</th>
                <th className={cx(th, "hidden md:table-cell")}>Kelistrikan</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report, index) => (
                <tr
                  key={`${report.date}-${report.workshop}-${index}`}
                  className={cx(
                    "border-b border-zinc-100 transition-colors last:border-0 hover:bg-zinc-50",
                    report.isNew && "bg-emerald-50/50",
                  )}
                >
                  <td className={cx(td, "tabular-nums")}>
                    {formatDate(report.date)}
                    {report.isNew && (
                      <span className="ml-1.5 rounded bg-emerald-100 px-1 py-0.5 text-[9px] font-bold text-emerald-700">
                        BARU
                      </span>
                    )}
                  </td>
                  <td className={cx(td, "max-w-[160px] truncate font-medium")} title={report.workshop}>
                    {report.workshop}
                  </td>
                  <td className={cx(td, "hidden text-zinc-500 sm:table-cell")}>
                    {report.district}
                    <span className="ml-1 text-zinc-300">·</span>
                    {report.city === "Sidoarjo" ? "Sdj" : "Sby"}
                  </td>
                  <td className={cx(td, "text-right tabular-nums")}>{formatNumber(report.checked)}</td>
                  <td
                    className={cx(
                      td,
                      "text-right font-bold tabular-nums",
                      report.symptomatic >= 3
                        ? "text-red-600"
                        : report.symptomatic >= 1
                          ? "text-amber-600"
                          : "text-zinc-400",
                    )}
                  >
                    {formatNumber(report.symptomatic)}
                  </td>
                  <td className={cx(td, "hidden md:table-cell")}>{report.fuel}</td>
                  <td className={cx(td, "hidden md:table-cell")}>
                    <span
                      className={cx(
                        "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                        report.electricalOk ? "bg-emerald-50 text-emerald-700" : "bg-amber-100 text-amber-800",
                      )}
                    >
                      {report.electricalOk
                        ? "Normal"
                        : `Ada masalah (${report.badParts.join(", ")})`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-[11px] text-zinc-500">
        Menampilkan {reports.length} laporan terakhir. Form tidak mengumpulkan data pribadi pelanggan.
      </p>
    </Card>
  );
}
