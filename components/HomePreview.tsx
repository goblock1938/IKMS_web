import {
  PROTOTIPE,
  SERI,
  bacaSensor,
  calcScenarioCusum,
  fmtId,
  hitungHari,
  sgnId,
} from "@/lib/siaga-data";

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

// Kondisi untuk beranda publik; seluruhnya mengikuti skenario hari ke-3 di timsiagabbm.github.io.
function getCondition(): {
  level: ConditionLevel;
  label: string;
  laporan: boolean;
  sensor: boolean;
} {
  const cusum = calcScenarioCusum(4);
  const laporan = cusum.S[3] > cusum.h;
  const sensor = false; // Bawaan skenario Normal (sesuai kasus 2025)
  if (laporan && sensor) {
    return { level: "merah", label: "Prioritas tinggi", laporan, sensor };
  }
  if (sensor) return { level: "kuning", label: "Periksa tangki", laporan, sensor };
  if (laporan) return { level: "kuning", label: "Waspada", laporan, sensor };
  return { level: "hijau", label: "Normal", laporan, sensor };
}

export function OverviewPreview() {
  const days = [-3, -2, -1, 0, 1, 2, 3];
  const counts = days.map((d) => hitungHari(d));
  const max = Math.max(...counts);
  const today = counts[counts.length - 1];
  const condition = getCondition();

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white p-[22px] text-[#111] max-[720px]:p-4 max-[400px]:p-3" data-ui="app">
      <div className={cx(previewHeading, "max-[400px]:gap-2")}>
        <div>
          <h2 className={previewTitle}>Pemantauan mutu BBM</h2>
          <p className={previewSubtitle}>Skenario 4 bengkel · simulasi</p>
        </div>
        <span className={cx(miniStatus, statusClass[condition.level])}>
          {condition.label}
        </span>
      </div>
      <div className="mt-7 grid grid-cols-[1.15fr_0.85fr] gap-5 max-[720px]:mt-5 max-[720px]:gap-3">
        <div className="grid gap-[5px]">
          <span className="text-xs text-muted max-[400px]:text-[11px]">Kendaraan bergejala hari ke-3</span>
          <strong className="tabular-nums text-[27px] font-medium tracking-[-0.04em] max-[720px]:text-[23px] max-[400px]:text-xl">{today}</strong>
        </div>
        <div className="grid gap-[5px]">
          <span className="text-xs text-muted max-[400px]:text-[11px]">Jaringan pantauan</span>
          <strong className="text-[27px] font-medium tracking-[-0.04em] max-[720px]:text-[23px] max-[400px]:text-xl">
            {SERI.bengkel.length} bengkel
          </strong>
        </div>
      </div>
      <div
        className="mt-6 flex h-[142px] items-end gap-[9px] border-b border-[#dfe3e8] px-[5px] pb-px max-[720px]:mt-[18px] max-[720px]:h-[108px] max-[720px]:gap-1.5 max-[400px]:h-[94px]"
        role="img"
        aria-label="Grafik simulasi 7 hari laporan bergejala sampai hari ke-3"
      >
        {counts.map((count, index) => (
          <div className="flex h-full flex-1 items-end" key={`${days[index]}-${count}`}>
            <span className="w-full bg-accent" style={{ height: `${Math.max(14, (count / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-[9px] flex justify-between text-[11px] text-muted max-[720px]:text-[10px]">
        <span>Hari -3</span>
        <span>Hari -1</span>
        <span>Hari 1</span>
        <span>Hari 3</span>
      </div>
    </div>
  );
}

export function SensorPreview() {
  const reading = bacaSensor("E10", 0.6, 0.5, 1);
  const label = reading.status === "lapisan" ? "Lapisan bawah" : "Normal";
  const tone: ConditionLevel = reading.status === "lapisan" ? "merah" : "hijau";

  return (
    <div className={previewCard} data-ui="app">
      <div className={previewHeading}>
        <div>
          <h3 className={previewTitle}>TB-03 · E10</h3>
          <p className={previewSubtitle}>90 mL Pertamax + 10 mL etanol 96%</p>
        </div>
        <span className={cx(miniStatus, statusClass[tone])}>{label}</span>
      </div>
      <div className="mt-[18px] grid gap-[9px]">
        {(["E1", "E2", "E3"] as const).map((el, index) => (
          <div className="flex justify-between gap-2.5 text-xs" key={el}>
            <span className="text-muted">
              {el} · {["bawah", "tengah", "atas"][index]}
            </span>
            <strong className="tabular-nums font-medium">
              {sgnId(reading.d[el], 1)}%
            </strong>
          </div>
        ))}
      </div>
      <p className="mt-[13px] text-xs text-muted">{fmtId(PROTOTIPE.suhu, 1)} °C · simulasi</p>
    </div>
  );
}

export function ReportPreview() {
  return (
    <div
      className={previewCard}
      data-ui="app"
      aria-label="Cuplikan formulir laporan mekanik"
    >
      <div className={previewHeading}>
        <div>
          <h3 className={previewTitle}>Laporan harian</h3>
          <p className={previewSubtitle}>Contoh isian · format B1–B4</p>
        </div>
        <span className={cx(miniStatus, statusClass.netral)}>Contoh</span>
      </div>
      <div className="mt-5 grid gap-[11px]">
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">Kode bengkel</span>
          <strong className="max-w-[62%] overflow-hidden text-ellipsis whitespace-nowrap text-right font-medium">B3</strong>
        </div>
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">Kendaraan bergejala</span>
          <strong className="max-w-[62%] overflow-hidden text-ellipsis whitespace-nowrap text-right font-medium">8</strong>
        </div>
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">BBM terakhir</span>
          <strong className="max-w-[62%] overflow-hidden text-ellipsis whitespace-nowrap text-right font-medium">Pertalite</strong>
        </div>
      </div>
      <p className="mt-[13px] text-xs text-muted">
        Tanpa nama pelanggan, nomor HP, pelat, atau nama SPBU.
      </p>
    </div>
  );
}

export function DecisionPreview() {
  const condition = getCondition();
  const activeCell =
    condition.sensor && condition.laporan
      ? "prioritas"
      : condition.laporan
        ? "waspada"
        : condition.sensor
          ? "periksa"
          : "normal";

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
        <div className={cx("min-h-14 bg-[#f5f6f7] p-2", activeCell === "normal" && "bg-[#e9eef6]")}>
          <span className="block text-[10px] leading-[1.3] text-muted">Normal + normal</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Normal</strong>
        </div>
        <div className={cx("min-h-14 bg-[#f5f6f7] p-2", activeCell === "periksa" && "bg-[#e9eef6]")}>
          <span className="block text-[10px] leading-[1.3] text-muted">Normal + lapisan</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Periksa tangki</strong>
        </div>
        <div className={cx("min-h-14 bg-[#f5f6f7] p-2", activeCell === "waspada" && "bg-[#e9eef6]")}>
          <span className="block text-[10px] leading-[1.3] text-muted">Alarm + normal</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Waspada</strong>
        </div>
        <div className={cx("min-h-14 bg-[#f5f6f7] p-2", activeCell === "prioritas" && "bg-[#e9eef6]")}>
          <span className="block text-[10px] leading-[1.3] text-muted">Alarm + lapisan</span>
          <strong className="mt-[5px] block text-[11px] font-medium leading-[1.3]">Prioritas tinggi</strong>
        </div>
      </div>
    </div>
  );
}
