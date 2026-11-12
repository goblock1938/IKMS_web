import {
  DAILY_COUNTS,
  DEFAULTS,
  REPORTS,
  SENSORS,
  buildTrend,
  sensorDelta,
  sensorState,
} from "@/lib/mock";

// Kondisi untuk beranda publik; seluruhnya dari data simulasi di lib/mock.ts.
function getCondition() {
  const laporan = buildTrend().rows.at(-1)?.alarm ?? false;
  const sensor = SENSORS.some((item) => {
    const state = sensorState(item, DEFAULTS);
    return state === "ada-air" || state === "lapisan";
  });
  if (laporan && sensor) {
    return { level: "merah", label: "Prioritas tinggi", laporan, sensor };
  }
  if (sensor) return { level: "kuning", label: "Periksa tangki", laporan, sensor };
  if (laporan) return { level: "kuning", label: "Waspada", laporan, sensor };
  return { level: "hijau", label: "Normal", laporan, sensor };
}

export function OverviewPreview() {
  const counts = DAILY_COUNTS.slice(-7);
  const max = Math.max(...counts);
  const today = counts[counts.length - 1];
  const condition = getCondition();

  return (
    <div className="site-app-frame" data-ui="app">
      <div className="site-app-heading">
        <div>
          <h2>Pemantauan mutu BBM</h2>
          <p>Surabaya–Sidoarjo · simulasi</p>
        </div>
        <span className={`mini-status ${condition.level}`}>{condition.label}</span>
      </div>
      <div className="site-app-summary">
        <div>
          <span>Kendaraan bergejala hari ini</span>
          <strong className="tabular">{today}</strong>
        </div>
        <div>
          <span>Area pantauan</span>
          <strong>15 kecamatan</strong>
        </div>
      </div>
      <div className="site-app-chart" role="img" aria-label="Grafik simulasi 7 hari laporan bergejala">
        {counts.map((count, index) => (
          <div className="site-app-bar" key={`${index}-${count}`}>
            <span style={{ height: `${Math.max(14, (count / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="site-app-dates">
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
    <div className="sensor-preview" data-ui="app">
      <div className="preview-heading">
        <div>
          <h3>Tabung T2</h3>
          <p>{sensor.lokasi}</p>
        </div>
        <span className={`mini-status ${tone}`}>{label}</span>
      </div>
      <div className="electrode-readings">
        {delta.map((value, index) => (
          <div key={index}>
            <span>E{index + 1} · {["bawah", "tengah", "atas"][index]}</span>
            <strong className="tabular">{value > 0 ? "+" : ""}{value.toFixed(1)}%</strong>
          </div>
        ))}
      </div>
      <p className="sensor-preview-temperature">{sensor.suhu.toFixed(1)} °C</p>
    </div>
  );
}

export function ReportPreview() {
  const report = REPORTS[0];

  return (
    <div className="report-preview" data-ui="app" aria-label="Cuplikan formulir laporan mekanik">
      <div className="preview-heading">
        <div>
          <h3>Laporan harian</h3>
          <p>Contoh isian · {report.tanggal}</p>
        </div>
        <span className="mini-status netral">Contoh</span>
      </div>
      <div className="report-preview-fields">
        <div><span>Bengkel</span><strong>{report.bengkel}</strong></div>
        <div><span>Kendaraan bergejala</span><strong>{report.bergejala}</strong></div>
        <div><span>BBM terakhir</span><strong>{report.bbm}</strong></div>
      </div>
      <p className="preview-footnote">Tanpa nama, nomor telepon, atau pelat pelanggan.</p>
    </div>
  );
}

export function DecisionPreview() {
  const condition = getCondition();
  const activeCell = condition.sensor && condition.laporan ? "prioritas" : "pantau";

  return (
    <div className="decision-preview" data-ui="app">
      <div className="preview-heading">
        <div>
          <h3>Tabel keputusan</h3>
          <p>Laporan mekanik × sensor</p>
        </div>
        <span className={`mini-status ${condition.level}`}>{condition.label}</span>
      </div>
      <div className="decision-preview-grid">
        <div className={activeCell === "pantau" ? "is-current" : ""}>
          <span>Normal + normal</span>
          <strong>Normal</strong>
        </div>
        <div>
          <span>Normal + anomali</span>
          <strong>Periksa tangki</strong>
        </div>
        <div>
          <span>Waspada + normal</span>
          <strong>Waspada</strong>
        </div>
        <div className={activeCell === "prioritas" ? "is-current" : ""}>
          <span>Waspada + anomali</span>
          <strong>Prioritas tinggi</strong>
        </div>
      </div>
    </div>
  );
}
