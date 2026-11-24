import Link from "next/link";
import HomeDistrictDemo from "@/components/HomeDistrictDemo";
import {
  DecisionPreview,
  OverviewPreview,
  ReportPreview,
  SensorPreview,
} from "@/components/HomePreview";
import SiteMotion from "@/components/SiteMotion";
import { DAILY_COUNTS, DISTRICTS, SENSORS } from "@/lib/mock";

const SECTION =
  "mx-auto w-[calc(100%-64px)] max-w-[1280px] max-[1000px]:w-[calc(100%-40px)] max-[720px]:w-[calc(100%-36px)]";

export default function Home() {
  const reportsToday = DAILY_COUNTS.at(-1) ?? 0;
  const workshopsLast7Days = DISTRICTS.reduce(
    (sum, district) => sum + district.bengkel7,
    0,
  );
  const activeSensors = SENSORS.filter((sensor) => sensor.aktif).length;

  return (
    <main className="w-full overflow-hidden bg-background">
      <section
        className={`${SECTION} grid min-h-[640px] grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] items-center gap-9 py-8 pb-[74px] max-[1000px]:min-h-[570px] max-[1000px]:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] max-[1000px]:gap-5 max-[720px]:min-h-0 max-[720px]:grid-cols-1 max-[720px]:gap-[34px] max-[720px]:py-[38px] max-[720px]:pb-[50px]`}
        aria-labelledby="home-title"
      >
        <div className="relative z-[1] max-w-[570px]">
          <h1
            id="home-title"
            className="m-0 max-w-[620px] text-[clamp(54px,6.4vw,88px)] font-semibold leading-[0.98] tracking-[-0.065em] max-[1000px]:text-[clamp(52px,7vw,72px)] max-[720px]:text-[clamp(48px,11vw,72px)] max-[720px]:leading-[0.99]"
          >
            Pantau mutu
            <br />
            BBM lebih awal
          </h1>
          <p className="mt-[30px] max-w-[510px] text-[clamp(17px,1.55vw,20px)] leading-[1.55] text-[#343a40] max-[720px]:mt-5 max-[720px]:text-[17px]">
            Gabungkan laporan bengkel dan pembacaan sensor untuk menandai risiko
            BBM di Surabaya–Sidoarjo.
          </p>
          <div className="mt-8 flex items-center gap-6 max-[720px]:mt-[22px] max-[720px]:flex-wrap max-[720px]:gap-x-5 max-[720px]:gap-y-2.5">
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-text px-5 text-[15px] font-semibold text-white no-underline transition hover:-translate-y-px hover:bg-[#34383d] max-[720px]:min-h-[46px]"
              href="/stats"
            >
              Masuk ke statistik data
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center text-[15px] font-semibold text-text no-underline transition-colors hover:text-accent max-[720px]:min-h-[46px]"
              href="#sistem"
            >
              Lihat cara kerja
            </Link>
          </div>
          <p className="mt-4 text-[13px] text-muted max-[720px]:mt-[9px]">
            Prototipe · data simulasi
          </p>
        </div>
        <div
          className="relative min-h-[478px] overflow-hidden bg-accent max-[1000px]:min-h-[420px] max-[720px]:min-h-[360px] max-[400px]:min-h-[320px]"
          aria-label="Pratinjau dashboard simulasi"
        >
          <div
            className="absolute top-[-118px] right-[6%] h-[690px] w-[196px] rounded-[100px_100px_64px_64px] border-[22px] border-white/25 opacity-[0.72] max-[720px]:top-[-132px] max-[720px]:right-[-14px] max-[720px]:h-[590px] max-[720px]:w-[140px] max-[720px]:border-4"
            aria-hidden="true"
          ></div>
          <div
            className="absolute top-1/2 left-[7%] w-[min(84%,570px)] -translate-y-1/2 max-[1000px]:left-[5%] max-[1000px]:w-[90%] max-[720px]:left-[4%] max-[720px]:w-[92%]"
            data-reveal
          >
            <OverviewPreview />
          </div>
        </div>
      </section>

      <section
        className={`${SECTION} grid min-h-[248px] grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] items-center gap-12 bg-[#101820] px-[52px] py-[42px] text-white max-[1000px]:grid-cols-[1fr_0.8fr] max-[1000px]:gap-7 max-[1000px]:p-9 max-[720px]:min-h-0 max-[720px]:grid-cols-1 max-[720px]:gap-6 max-[720px]:px-6 max-[720px]:py-[30px]`}
        aria-labelledby="site-statement-title"
        data-reveal
      >
        <h2 className="sr-only" id="site-statement-title">
          Dua sumber pemantauan
        </h2>
        <p className="m-0 max-w-[760px] text-[clamp(26px,3.2vw,42px)] font-medium leading-[1.17] tracking-[-0.04em] max-[720px]:text-[clamp(25px,7vw,34px)]">
          Keluhan bengkel memberi konteks. Sensor tiga tingkat menambah bukti.
          Tim melihat keduanya sebelum menentukan tindak lanjut.
        </p>
        <div
          className="grid w-full max-w-[340px] justify-self-end gap-3.5 max-[720px]:w-full max-[720px]:justify-self-start max-[720px]:gap-1"
          aria-label="Elektroda E1 di bawah, E2 di tengah, dan E3 di atas"
        >
          <span className="flex min-h-9 items-center gap-3 text-sm before:h-[3px] before:w-11 before:shrink-0 before:bg-[#7eb1f4] before:content-[''] max-[720px]:min-h-8 max-[720px]:text-[13px]">
            E1 · bawah
          </span>
          <span className="flex min-h-9 items-center gap-3 text-sm before:h-[3px] before:w-11 before:shrink-0 before:bg-[#7eb1f4] before:content-[''] max-[720px]:min-h-8 max-[720px]:text-[13px]">
            E2 · tengah
          </span>
          <span className="flex min-h-9 items-center gap-3 text-sm before:h-[3px] before:w-11 before:shrink-0 before:bg-[#7eb1f4] before:content-[''] max-[720px]:min-h-8 max-[720px]:text-[13px]">
            E3 · atas
          </span>
        </div>
      </section>

      <section
        className={`${SECTION} grid grid-cols-[minmax(250px,0.78fr)_minmax(0,1.22fr)] items-start gap-[8%] py-[150px] max-[1000px]:gap-9 max-[720px]:grid-cols-1 max-[720px]:gap-7 max-[720px]:py-[88px]`}
        id="sistem"
        aria-labelledby="district-title"
      >
        <div className="max-w-[440px] pt-3" data-reveal>
          <h2
            id="district-title"
            className="m-0 text-[clamp(34px,4vw,52px)] font-semibold leading-[1.05] tracking-[-0.055em] max-[720px]:text-[clamp(34px,9vw,44px)]"
          >
            Keluhan punya alamat
          </h2>
          <p className="mt-[22px] text-[17px] leading-[1.55] text-[#343a40] max-[720px]:mt-3.5 max-[720px]:text-base">
            Bandingkan laporan dari kecamatan di Surabaya dan Sidoarjo. Pilih
            wilayah untuk melihat sebaran contoh tujuh hari terakhir.
          </p>
          <p className="mt-[22px] text-[13px] text-muted max-[720px]:mt-3.5">
            Angka pada halaman ini adalah data simulasi, bukan laporan lapangan.
          </p>
        </div>
        <div data-reveal>
          <HomeDistrictDemo />
        </div>
      </section>

      <section
        className={`${SECTION} border-t border-[#dfe3e8] py-[104px] pb-36 max-[720px]:py-[78px] max-[720px]:pb-[84px]`}
        aria-labelledby="workflow-title"
      >
        <div
          className="mb-[54px] flex items-end justify-between gap-10 max-[720px]:mb-[30px] max-[720px]:flex-col max-[720px]:items-start max-[720px]:gap-[15px]"
          data-reveal
        >
          <h2
            id="workflow-title"
            className="m-0 max-w-[600px] text-[clamp(34px,4vw,52px)] font-semibold leading-[1.05] tracking-[-0.055em] max-[720px]:text-[clamp(34px,9vw,44px)]"
          >
            Dua sumber. Satu arah tindakan.
          </h2>
          <p className="m-0 mb-1.5 max-w-[390px] text-base leading-6 text-[#343a40] max-[720px]:text-[15px]">
            Data harian membantu tim bergerak dari gejala ke pemeriksaan yang
            tepat.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-6 max-[1000px]:gap-3.5 max-[720px]:grid-cols-1 max-[720px]:gap-[34px]">
          <article className="min-w-0" data-reveal>
            <div className="flex min-h-[250px] items-center bg-[#e9edf2] p-[18px] max-[1000px]:min-h-[230px] max-[1000px]:p-3 max-[720px]:min-h-[220px] max-[720px]:p-4 [&>*]:w-full">
              <ReportPreview />
            </div>
            <h3 className="mt-[23px] text-xl font-semibold tracking-[-0.025em] max-[720px]:mt-3.5">
              Laporan mekanik
            </h3>
            <p className="mt-2 max-w-[360px] text-sm text-[#343a40]">
              Catat gejala kendaraan, BBM terakhir, dan pemeriksaan kelistrikan.
            </p>
          </article>
          <article className="min-w-0" data-reveal>
            <div className="flex min-h-[250px] items-center bg-[#e9edf2] p-[18px] max-[1000px]:min-h-[230px] max-[1000px]:p-3 max-[720px]:min-h-[220px] max-[720px]:p-4 [&>*]:w-full">
              <SensorPreview />
            </div>
            <h3 className="mt-[23px] text-xl font-semibold tracking-[-0.025em] max-[720px]:mt-3.5">
              Pembacaan sensor
            </h3>
            <p className="mt-2 max-w-[360px] text-sm text-[#343a40]">
              Bandingkan frekuensi E1, E2, dan E3 terhadap baseline tabung.
            </p>
          </article>
          <article className="min-w-0" data-reveal>
            <div className="flex min-h-[250px] items-center bg-[#e9edf2] p-[18px] max-[1000px]:min-h-[230px] max-[1000px]:p-3 max-[720px]:min-h-[220px] max-[720px]:p-4 [&>*]:w-full">
              <DecisionPreview />
            </div>
            <h3 className="mt-[23px] text-xl font-semibold tracking-[-0.025em] max-[720px]:mt-3.5">
              Tindak lanjut
            </h3>
            <p className="mt-2 max-w-[360px] text-sm text-[#343a40]">
              Gabungkan alarm keluhan dan temuan sensor untuk menentukan
              prioritas.
            </p>
          </article>
        </div>
      </section>

      <section
        className={`${SECTION} grid grid-cols-[0.8fr_1.2fr] items-center gap-[7%] bg-[#e5ebf2] px-[52px] py-16 max-[720px]:grid-cols-1 max-[720px]:gap-6 max-[720px]:px-5 max-[720px]:py-7`}
        id="data"
        aria-labelledby="data-title"
      >
        <div data-reveal>
          <h2
            id="data-title"
            className="m-0 max-w-[430px] text-[clamp(32px,3.6vw,46px)] font-semibold leading-[1.05] tracking-[-0.055em] max-[720px]:text-[clamp(34px,9vw,44px)]"
          >
            Contoh data yang dibaca
          </h2>
          <p className="mt-4 max-w-[380px] text-sm text-[#343a40] max-[720px]:mt-[11px]">
            Semua angka berikut berasal dari dataset simulasi di prototipe.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5 max-[720px]:grid-cols-1 max-[720px]:gap-2">
          <article
            className="flex min-h-[146px] flex-col justify-between bg-white p-[17px_15px] max-[720px]:min-h-[95px] max-[720px]:flex-row max-[720px]:items-center max-[720px]:gap-4 max-[720px]:p-3.5"
            data-reveal
          >
            <strong className="tabular-nums text-[clamp(29px,3vw,42px)] font-medium tracking-[-0.045em] max-[720px]:min-w-[84px] max-[720px]:text-[34px]">
              {reportsToday}
            </strong>
            <span className="max-w-40 text-xs leading-[1.4] text-[#343a40] max-[720px]:ml-auto max-[720px]:max-w-[190px] max-[720px]:text-right max-[720px]:text-[13px]">
              Kendaraan bergejala pada 03 Nov 2026
            </span>
          </article>
          <article
            className="flex min-h-[146px] flex-col justify-between bg-[#101820] p-[17px_15px] text-white max-[720px]:min-h-[95px] max-[720px]:flex-row max-[720px]:items-center max-[720px]:gap-4 max-[720px]:p-3.5"
            data-reveal
          >
            <strong className="tabular-nums text-[clamp(29px,3vw,42px)] font-medium tracking-[-0.045em] max-[720px]:min-w-[84px] max-[720px]:text-[34px]">
              {workshopsLast7Days}
            </strong>
            <span className="max-w-40 text-xs leading-[1.4] text-[#e0e5eb] max-[720px]:ml-auto max-[720px]:max-w-[190px] max-[720px]:text-right max-[720px]:text-[13px]">
              Bengkel melapor dalam tujuh hari
            </span>
          </article>
          <article
            className="flex min-h-[146px] flex-col justify-between bg-[#d5e4f7] p-[17px_15px] max-[720px]:min-h-[95px] max-[720px]:flex-row max-[720px]:items-center max-[720px]:gap-4 max-[720px]:p-3.5"
            data-reveal
          >
            <strong className="tabular-nums text-[clamp(29px,3vw,42px)] font-medium tracking-[-0.045em] max-[720px]:min-w-[84px] max-[720px]:text-[34px]">
              {activeSensors}/{SENSORS.length}
            </strong>
            <span className="max-w-40 text-xs leading-[1.4] text-[#343a40] max-[720px]:ml-auto max-[720px]:max-w-[190px] max-[720px]:text-right max-[720px]:text-[13px]">
              Tabung sensor aktif pada contoh ini
            </span>
          </article>
        </div>
      </section>

      <Link
        className={`${SECTION} mt-[120px] mb-[30px] grid min-h-[170px] grid-cols-[1fr_auto_44px] items-center gap-6 bg-[#101820] px-12 py-[34px] text-white no-underline transition-colors hover:bg-[#202c38] max-[720px]:mt-[72px] max-[720px]:mb-[18px] max-[720px]:min-h-[130px] max-[720px]:grid-cols-[1fr_36px] max-[720px]:gap-2 max-[720px]:px-[22px] max-[720px]:py-[22px]`}
        href="/login"
      >
        <span className="max-w-[640px] text-[clamp(22px,3vw,36px)] font-medium leading-[1.15] tracking-[-0.035em] max-[720px]:col-span-full max-[720px]:text-[27px]">
          Masuk untuk melihat dashboard dan laporan berizin.
        </span>
        <strong className="text-base font-medium max-[720px]:text-sm">
          Masuk
        </strong>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path
            d="M10 38 38 10M13 10h25v25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
        </svg>
      </Link>
      <SiteMotion />
    </main>
  );
}
