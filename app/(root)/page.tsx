import Link from "next/link";
import HomeDistrictDemo from "@/components/HomeDistrictDemo";
import {
  DecisionPreview,
  OverviewPreview,
  ReportPreview,
  SensorPreview,
} from "@/components/HomePreview";
import SiteMotion from "@/components/SiteMotion";
import {
  DAILY_COUNTS,
  DISTRICTS,
  SENSORS,
} from "@/lib/mock";

export default function Home() {
  const reportsToday = DAILY_COUNTS.at(-1) ?? 0;
  const workshopsLast7Days = DISTRICTS.reduce(
    (sum, district) => sum + district.bengkel7,
    0,
  );
  const activeSensors = SENSORS.filter((sensor) => sensor.aktif).length;

  return (
    <main className="site-home">
      <section className="site-hero" aria-labelledby="home-title">
        <div className="site-hero-copy">
          <h1 id="home-title">
            Pantau mutu
            <br />
            BBM lebih awal
          </h1>
          <p>
            Gabungkan laporan bengkel dan pembacaan sensor untuk menandai risiko
            BBM di Surabaya–Sidoarjo.
          </p>
          <div className="site-hero-actions">
            <Link className="site-button" href="/login">Masuk ke dashboard</Link>
            <Link className="site-text-link" href="#sistem">Lihat cara kerja</Link>
          </div>
          <p className="site-demo-note">Prototipe · data simulasi</p>
        </div>
        <div className="site-hero-visual" aria-label="Pratinjau dashboard simulasi">
          <div className="site-hero-probe" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="site-hero-preview" data-reveal>
            <OverviewPreview />
          </div>
        </div>
      </section>

      <section
        className="site-statement"
        aria-labelledby="site-statement-title"
        data-reveal
      >
        <h2 className="sr-only" id="site-statement-title">Dua sumber pemantauan</h2>
        <p>
          Keluhan bengkel memberi konteks. Sensor tiga tingkat menambah bukti.
          Tim melihat keduanya sebelum menentukan tindak lanjut.
        </p>
        <div className="statement-electrodes" aria-label="Elektroda E1 di bawah, E2 di tengah, dan E3 di atas">
          <span>E1 · bawah</span>
          <span>E2 · tengah</span>
          <span>E3 · atas</span>
        </div>
      </section>

      <section className="site-district-section" id="sistem" aria-labelledby="district-title">
        <div className="site-section-copy" data-reveal>
          <h2 id="district-title">Keluhan punya alamat</h2>
          <p>
            Bandingkan laporan dari kecamatan di Surabaya dan Sidoarjo. Pilih
            wilayah untuk melihat sebaran contoh tujuh hari terakhir.
          </p>
          <p className="site-section-note">
            Angka pada halaman ini adalah data simulasi, bukan laporan lapangan.
          </p>
        </div>
        <div data-reveal>
          <HomeDistrictDemo />
        </div>
      </section>

      <section className="site-workflow" aria-labelledby="workflow-title">
        <div className="workflow-heading" data-reveal>
          <h2 id="workflow-title">Dua sumber. Satu arah tindakan.</h2>
          <p>
            Data harian membantu tim bergerak dari gejala ke pemeriksaan yang
            tepat.
          </p>
        </div>
        <div className="workflow-stages">
          <article className="workflow-stage workflow-stage-report" data-reveal>
            <div className="workflow-stage-visual">
              <ReportPreview />
            </div>
            <h3>Laporan mekanik</h3>
            <p>Catat gejala kendaraan, BBM terakhir, dan pemeriksaan kelistrikan.</p>
          </article>
          <article className="workflow-stage workflow-stage-sensor" data-reveal>
            <div className="workflow-stage-visual">
              <SensorPreview />
            </div>
            <h3>Pembacaan sensor</h3>
            <p>Bandingkan frekuensi E1, E2, dan E3 terhadap baseline tabung.</p>
          </article>
          <article className="workflow-stage workflow-stage-decision" data-reveal>
            <div className="workflow-stage-visual">
              <DecisionPreview />
            </div>
            <h3>Tindak lanjut</h3>
            <p>Gabungkan alarm keluhan dan temuan sensor untuk menentukan prioritas.</p>
          </article>
        </div>
      </section>

      <section className="site-data-section" id="data" aria-labelledby="data-title">
        <div className="site-data-heading" data-reveal>
          <h2 id="data-title">Contoh data yang dibaca</h2>
          <p>Semua angka berikut berasal dari dataset simulasi di prototipe.</p>
        </div>
        <div className="site-data-tiles">
          <article className="site-data-tile site-data-tile-primary" data-reveal>
            <strong className="tabular">{reportsToday}</strong>
            <span>Kendaraan bergejala pada 03 Nov 2026</span>
          </article>
          <article className="site-data-tile site-data-tile-dark" data-reveal>
            <strong className="tabular">{workshopsLast7Days}</strong>
            <span>Bengkel melapor dalam tujuh hari</span>
          </article>
          <article className="site-data-tile site-data-tile-muted" data-reveal>
            <strong className="tabular">{activeSensors}/{SENSORS.length}</strong>
            <span>Tabung sensor aktif pada contoh ini</span>
          </article>
        </div>
      </section>

      <Link className="site-cta-band" href="/login">
        <span>Masuk untuk melihat dashboard dan laporan berizin.</span>
        <strong>Masuk</strong>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M10 38 38 10M13 10h25v25" fill="none" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </Link>
      <SiteMotion />
    </main>
  );
}
