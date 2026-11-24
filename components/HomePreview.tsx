import {
  DAILY_COUNTS,
  DEFAULTS,
  REPORTS,
  SENSORS,
  buildTrend,
  sensorDelta,
  sensorState,
} from "@/lib/mock";

const cx = (...classes: (string | false)[]) => classes.filter(Boolean).join(" ");
const statusClass: Record<"hijau" | "kuning" | "merah" | "netral", string> = {
  hijau: "bg-positive-bg text-positive-ink",
  kuning: "bg-warning-bg text-warning-ink",
  merah: "bg-negative-bg text-negative-ink",
  netral: "bg-neutral-bg text-neutral-ink",
};
type ConditionLevel = keyof typeof statusClass;
const previewCard = "min-h-[190px] rounded-lg border border-border bg-surface p-[22px] max-[720px]:p-4";
const previewHeading = "flex items-start justify-between gap-4 max-[400px]:gap-2";
const previewTitle = "m-0 text-[17px] font-medium tracking-[-0.02em] max-[720px]:text-[15px] max-[400px]:text-sm";
const previewSubtitle = "mt-1 text-[13px] text-muted max-[400px]:text-[11px]";
const miniStatus = "inline-flex min-h-[23px] shrink-0 items-center rounded px-2 py-0.5 text-xs font-medium leading-[1.3] whitespace-nowrap max-[400px]:text-[10px]";

// Kondisi untuk beranda publik; seluruhnya dari data simulasi di lib/mock.ts.
function getCondition(): {
  level: ConditionLevel;
  label: string;
  laporan: boolean;
  sensor: boolean;
} {
  const laporan = buildTrend().rows.at(-1)?.alarm ?? false;
  const sensor = SENSORS.some((item) => {
    const state = sensorState(item, DEFAULTS);
    return state === "ada-air" || state === "lapisan";
  });
  if (laporan && sensor) {
    return { level: "merah", label: "Prioritas tinggi", laporan, sensor };
  }
  if (sensor)
    return { level: "kuning", label: "Periksa tangki", laporan, sensor };
  if (laporan) return { level: "kuning", label: "Waspada", laporan, sensor };
  return { level: "hijau", label: "Normal", laporan, sensor };
}

export function OverviewPreview() {
  const counts = DAILY_COUNTS.slice(-7);
  const max = Math.max(...counts);
  const today = counts[counts.length - 1];
  const condition = getCondition();

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white p-[22px] text-[#111] max-[720px]:p-4 max-[400px]:p-3" data-ui="app">
      <div className={cx(previewHeading, "max-[400px]:gap-2")}>
        <div>
          <h2 className={previewTitle}>Pemantauan mutu BBM</h2>
          <p className={previewSubtitle}>Surabaya–Sidoarjo · simulasi</p>
        </div>
        <span className={cx(miniStatus, statusClass[condition.level])}>
          {condition.label}
        </span>
      </div>
      <div className="mt-7 grid grid-cols-[1.15fr_0.85fr] gap-5 max-[720px]:mt-5 max-[720px]:gap-3">
        <div className="grid gap-[5px]">
          <span className="text-xs text-muted max-[400px]:text-[11px]">Kendaraan bergejala hari ini</span>
          <strong className="tabular-nums text-[27px] font-medium tracking-[-0.04em] max-[720px]:text-[23px] max-[400px]:text-xl">{today}</strong>
        </div>
        <div className="grid gap-[5px]">
          <span className="text-xs text-muted max-[400px]:text-[11px]">Area pantauan</span>
          <strong className="text-[27px] font-medium tracking-[-0.04em] max-[720px]:text-[23px] max-[400px]:text-xl">15 kecamatan</strong>
        </div>
      </div>
      <div
        className="mt-6 flex h-[142px] items-end gap-[9px] border-b border-[#dfe3e8] px-[5px] pb-px max-[720px]:mt-[18px] max-[720px]:h-[108px] max-[720px]:gap-1.5 max-[400px]:h-[94px]"
        role="img"
        aria-label="Grafik simulasi 7 hari laporan bergejala"
      >
        {counts.map((count, index) => (
          <div className="flex h-full flex-1 items-end" key={`${index}-${count}`}>
            <span className="w-full bg-accent" style={{ height: `${Math.max(14, (count / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-[9px] flex justify-between text-[11px] text-muted max-[720px]:text-[10px]">
        <span>28 Okt</span>
        <span>30 Okt</span>
        <span>01 Nov</span>
        <span>03 Nov</span>
      </div>
    </div>
  );
}

export function SensorPreview() {
  const sensor = SENSORS[1];
  const delta = sensorDelta(sensor);
  const state = sensorState(sensor, DEFAULTS);
  const label =
    state === "lapisan"
      ? "Lapisan bawah"
      : state === "ada-air"
        ? "Ada air"
        : state === "offline"
          ? "Offline"
          : "Normal";
  const tone =
    state === "lapisan"
      ? "merah"
      : state === "ada-air"
        ? "kuning"
        : state === "offline"
          ? "netral"
          : "hijau";

  return (
    <div className={previewCard} data-ui="app">
      <div className={previewHeading}>
        <div>
          <h3 className={previewTitle}>Tabung T2</h3>
          <p className={previewSubtitle}>{sensor.lokasi}</p>
        </div>
        <span className={cx(miniStatus, statusClass[tone])}>{label}</span>
      </div>
      <div className="mt-[18px] grid gap-[9px]">
        {delta.map((value, index) => (
          <div className="flex justify-between gap-2.5 text-xs" key={index}>
            <span className="text-muted">
              E{index + 1} · {["bawah", "tengah", "atas"][index]}
            </span>
            <strong className="tabular-nums font-medium">
              {value > 0 ? "+" : ""}
              {value.toFixed(1)}%
            </strong>
          </div>
        ))}
      </div>
      <p className="mt-[13px] text-xs text-muted">{sensor.suhu.toFixed(1)} °C</p>
    </div>
  );
}

export function ReportPreview() {
  const report = REPORTS[0];

  return (
    <div
      className={previewCard}
      data-ui="app"
      aria-label="Cuplikan formulir laporan mekanik"
    >
      <div className={previewHeading}>
        <div>
          <h3 className={previewTitle}>Laporan harian</h3>
          <p className={previewSubtitle}>Contoh isian · {report.tanggal}</p>
        </div>
        <span className={cx(miniStatus, statusClass.netral)}>Contoh</span>
      </div>
      <div className="mt-5 grid gap-[11px]">
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">Bengkel</span>
          <strong className="max-w-[62%] overflow-hidden text-ellipsis whitespace-nowrap text-right font-medium">{report.bengkel}</strong>
        </div>
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">Kendaraan bergejala</span>
          <strong className="max-w-[62%] overflow-hidden text-ellipsis whitespace-nowrap text-right font-medium">{report.bergejala}</strong>
        </div>
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">BBM terakhir</span>
          <strong className="max-w-[62%] overflow-hidden text-ellipsis whitespace-nowrap text-right font-medium">{report.bbm}</strong>
        </div>
      </div>
      <p className="mt-[13px] text-xs text-muted">
        Tanpa nama, nomor telepon, atau pelat pelanggan.
      </p>
    </div>
  );
}

export function DecisionPreview() {
  const condition = getCondition();
  const activeCell =
    condition.sensor && condition.laporan ? "prioritas" : "pantau";

  return (
    <div className={previewCard} data-ui="app">
      <div className={previewHeading}>
        <div>
          <h3 className={previewTitle}>Tabel keputusan</h3>
          <p className={previewSubtitle}>Laporan mekanik × sensor</p>
        </div>
        <span className={cx(miniStatus, statusClass[condition.level])}>
          {condition.label}
        </span>
      </div>
      <div className="mt-[18px] grid grid-cols-2 gap-2">
        <div className={cx("min-h-14 bg-[#f5f6f7] p-2", activeCell === "pantau" && "bg-[#e9eef6]")}>
          <span className="block text-[10px] leading-[1.3] text-muted">Normal + normal</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Normal</strong>
        </div>
        <div className="min-h-14 bg-[#f5f6f7] p-2">
          <span className="block text-[10px] leading-[1.3] text-muted">Normal + anomali</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Periksa tangki</strong>
        </div>
        <div className="min-h-14 bg-[#f5f6f7] p-2">
          <span className="block text-[10px] leading-[1.3] text-muted">Waspada + normal</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Waspada</strong>
        </div>
        <div className={cx("min-h-14 bg-[#f5f6f7] p-2", activeCell === "prioritas" && "bg-[#e9eef6]")}>
          <span className="block text-[10px] leading-[1.3] text-muted">Waspada + anomali</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Prioritas tinggi</strong>
        </div>
      </div>
    </div>
  );
}
