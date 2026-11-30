"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Card, cx } from "@/components/Dashboard";
import { BookOpenIcon, FlaskIcon, InfoIcon, TrendingUpIcon } from "@/components/Icons";
import TubeGraphic from "@/components/TubeGraphic";
import {
  BIAYA,
  BLENDS,
  CUSUM_NET,
  DERAU,
  type DerauRow,
  LINI_MASA,
  MODEL,
  PROTOTIPE,
  SINYAL,
  TEORI,
  TOL_GESER,
  WADAH,
  bacaSensor,
  cxSemua,
  derauRow,
  fmtId,
  formatNewsDate,
  freq,
  langkahPisah,
  pctId,
  sgnId,
  type Blend,
  type SimulationFullPayload,
} from "@/lib/siaga-data";
import { useSimSettings } from "@/lib/use-siaga-store";

const SHELL = "mx-auto w-full max-w-7xl flex-1 px-4 py-6";
const TH = "px-3 py-2 text-left text-[11px] font-semibold text-zinc-600 whitespace-nowrap";
const THR = "px-3 py-2 text-right text-[11px] font-semibold text-zinc-600 whitespace-nowrap";
const TD = "px-3 py-2 text-xs whitespace-nowrap";
const TDR = "px-3 py-2 text-right text-xs tabular-nums whitespace-nowrap";

function LabCurveChart({ b, AL, labAir }: { b: Blend; AL: number; labAir: number }) {
  const W = 560;
  const L = 40;
  const R = 16;
  const T = 26;
  const Hp = 150;
  const B = 30;
  const H = T + Hp + B;

  const xs = Array.from({ length: 16 }, (_, s) => s);
  const vals = xs.map((s) => {
    const r = cxSemua(b, MODEL.W0[b] + s * MODEL.LANGKAH, s >= langkahPisah(b), MODEL.M);
    const c0 = cxSemua(b, MODEL.W0[b], false, MODEL.M).c;
    const d1 = ((freq("E1", r.c.E1) - freq("E1", c0.E1)) / freq("E1", c0.E1)) * 100;
    const d3 = ((freq("E3", r.c.E3) - freq("E3", c0.E3)) / freq("E3", c0.E3)) * 100;
    return d3 - d1;
  });

  const ymax = Math.max(4, Math.ceil(Math.max(...vals, AL) / 2) * 2);
  const x0 = L;
  const x1 = W - R;
  const X = (s: number) => x0 + (s / 15) * (x1 - x0);
  const Y = (v: number) => T + Hp - (Math.max(0, v) / ymax) * Hp;
  const stepY = ymax > 8 ? 4 : 2;
  const sNow = Math.round(labAir / MODEL.LANGKAH);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Kurva selisih frekuensi terhadap air untuk ${b}`}
      className="h-auto w-full"
    >
      {Array.from({ length: Math.floor(ymax / stepY) + 1 }, (_, i) => i * stepY).map((v) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e4e4e7" strokeDasharray="3 3" />
          <text x={x0 - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="#71717a">
            {v}
          </text>
        </g>
      ))}
      <rect x={X(sNow) - 7} y={T} width={14} height={Hp} fill="#dbeafe" />
      <line
        x1={x0}
        x2={x1}
        y1={Y(AL)}
        y2={Y(AL)}
        stroke="#52525b"
        strokeWidth="1.2"
        strokeDasharray="5 4"
      />
      <text x={x1} y={Y(AL) - 5} textAnchor="end" fontSize="11" fontWeight="700" fill="#27272a">
        <tspan>A</tspan><tspan fontSize="8" dy="3">L</tspan>
        <tspan dy="-3"> {fmtId(AL, 2)}%</tspan>
      </text>
      <polyline
        points={xs.map((s) => `${X(s).toFixed(1)},${Y(vals[s]).toFixed(1)}`).join(" ")}
        fill="none"
        stroke="#1d5fbf"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <line x1={x0} x2={x1} y1={T + Hp} y2={T + Hp} stroke="#a1a1aa" strokeWidth="1" />
      {[0, 5, 10, 15].map((s) => (
        <text key={s} x={X(s)} y={H - 10} textAnchor="middle" fontSize="11" fill="#71717a">
          {fmtId(s * MODEL.LANGKAH, 1)}
        </text>
      ))}
      <text x={x0} y={T - 12} fontSize="11" fill="#71717a">
        selisih (%)
      </text>
    </svg>
  );
}

function DerauChart({ derauList }: { derauList: readonly DerauRow[] }) {
  const W = 440;
  const L = 40;
  const R = 14;
  const T = 26;
  const Hp = 170;
  const B = 34;
  const H = T + Hp + B;
  const D = derauList.slice().sort((a, b) => a.sigma - b.sigma);
  const lx = (v: number) => Math.log10(v);
  const xa = lx(0.09);
  const xb = lx(5.6);
  const x0 = L;
  const x1 = W - R;
  const X = (v: number) => x0 + ((lx(v) - xa) / (xb - xa)) * (x1 - x0);
  const Y = (v: number) => T + Hp - ((v - 40) / 60) * Hp;

  const up = D.map((d) => `${X(d.sigma).toFixed(1)},${Y(d.ba[2] * 100).toFixed(1)}`);
  const lo = D.slice()
    .reverse()
    .map((d) => `${X(d.sigma).toFixed(1)},${Y(d.ba[1] * 100).toFixed(1)}`);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Akurasi seimbang turun dari ${pctId(D[0].ba[0], 0)}% pada derau 0,1% menjadi ${pctId(D[D.length - 1].ba[0], 0)}% pada derau 5%`}
      className="h-auto w-full"
    >
      {[40, 60, 80, 100].map((v) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e4e4e7" strokeDasharray="3 3" />
          <text x={x0 - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="#71717a">
            {v}
          </text>
        </g>
      ))}
      <rect x={X(4)} y={T} width={X(5.3) - X(4)} height={Hp} fill="#f4f4f5" />
      <polygon points={up.concat(lo).join(" ")} fill="#d4d4d8" opacity={0.75} />
      <polyline
        points={D.map((d) => `${X(d.sigma).toFixed(1)},${Y(d.ba[0] * 100).toFixed(1)}`).join(" ")}
        fill="none"
        stroke="#18181b"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <line x1={x0} x2={x1} y1={T + Hp} y2={T + Hp} stroke="#a1a1aa" strokeWidth="1" />
      {[0.1, 0.2, 0.5, 1, 2, 5].map((v) => (
        <text
          key={v}
          x={X(v)}
          y={T + Hp + 16}
          textAnchor="middle"
          fontSize="11"
          fill="#71717a"
        >
          {fmtId(v, v < 1 ? 1 : 0)}
        </text>
      ))}
      <text x={(x0 + x1) / 2} y={H - 2} textAnchor="middle" fontSize="11" fill="#71717a">
        derau pembacaan σ (% frekuensi)
      </text>
      <text x={x0} y={T - 12} fontSize="11" fill="#71717a">
        akurasi (%)
      </text>
    </svg>
  );
}

function NetCusumChart({ cusumList }: { cusumList: readonly (typeof CUSUM_NET)[number][] }) {
  const W = 420;
  const L = 36;
  const R = 10;
  const T = 34;
  const Hp = 170;
  const B = 36;
  const H = T + Hp + B;
  const x0 = L;
  const x1 = W - R;
  const n = cusumList.length;
  const gw = (x1 - x0) / n;
  const bw = Math.min(46, gw * 0.34);
  const Y = (v: number) => T + Hp - (v / 100) * Hp;
  const lab = (v: number) => (v >= 99.95 ? "100" : fmtId(v, 1));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Peluang alarm sebelum posko naik dengan jumlah bengkel"
      className="h-auto w-full"
    >
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} stroke="#e4e4e7" strokeDasharray="3 3" />
          <text x={x0 - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" fill="#71717a">
            {v}
          </text>
        </g>
      ))}
      {cusumList.map((c, i) => {
        const cxm = x0 + gw * i + gw / 2;
        const a = c.berat.p_sebelum_posko * 100;
        const b = c.ringan.p_sebelum_posko * 100;
        return (
          <g key={c.n}>
            <rect
              x={cxm - bw - 2}
              y={Y(a)}
              width={bw}
              height={Hp - (Y(a) - T)}
              rx={2}
              fill="#52525b"
            />
            <rect
              x={cxm + 2}
              y={Y(b)}
              width={bw}
              height={Hp - (Y(b) - T)}
              rx={2}
              fill="#fbbf24"
            />
            <text
              x={cxm - bw / 2 - 2}
              y={Y(a) - 5}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#18181b"
            >
              {lab(a)}
            </text>
            <text
              x={cxm + bw / 2 + 2}
              y={Y(b) - 5}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#18181b"
            >
              {lab(b)}
            </text>
            <text x={cxm} y={T + Hp + 16} textAnchor="middle" fontSize="11" fill="#71717a">
              {c.n}
            </text>
          </g>
        );
      })}
      <line x1={x0} x2={x1} y1={T + Hp} y2={T + Hp} stroke="#a1a1aa" strokeWidth="1" />
      <text x={(x0 + x1) / 2} y={H - 2} textAnchor="middle" fontSize="11" fill="#71717a">
        jumlah bengkel dalam jaringan
      </text>
      <text x={x0} y={T - 22} fontSize="11" fill="#71717a">
        alarm paling lambat hari ke-3 (%)
      </text>
    </svg>
  );
}

export default function AboutClient() {
  const [section, setSection] = useState<"all" | "lab" | "kasus">("all");
  const simSettings = useSimSettings();
  const [labBbm, setLabBbm] = useState<Blend>("E10");
  const [labAir, setLabAir] = useState(0.5);
  const [sim, setSim] = useState<Pick<
    SimulationFullPayload,
    "prototipe" | "teori" | "sinyal" | "derau" | "tol_geser" | "wadah" | "biaya" | "cusum" | "lini"
  >>({
    prototipe: PROTOTIPE,
    teori: TEORI,
    sinyal: SINYAL,
    derau: DERAU,
    tol_geser: TOL_GESER,
    wadah: WADAH,
    biaya: BIAYA,
    cusum: CUSUM_NET,
    lini: LINI_MASA,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/simulation", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<SimulationFullPayload> | null) => {
        if (!active || !data) return;
        setSim((prev) => ({
          prototipe: data.prototipe ?? prev.prototipe,
          teori: data.teori ?? prev.teori,
          sinyal: data.sinyal ?? prev.sinyal,
          derau: data.derau ?? prev.derau,
          tol_geser: data.tol_geser ?? prev.tol_geser,
          wadah: data.wadah ?? prev.wadah,
          biaya: data.biaya ?? prev.biaya,
          cusum: data.cusum ?? prev.cusum,
          lini: data.lini ?? prev.lini,
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const dr = useMemo(() => derauRow(simSettings.sigma, sim.derau), [simSettings.sigma, sim.derau]);
  const labReading = useMemo(() => bacaSensor(labBbm, labAir, 0, 1), [labBbm, labAir]);

  const d5 = derauRow(5, sim.derau);
  const d2 = derauRow(2, sim.derau);
  const d1 = derauRow(1, sim.derau);
  const d05 = derauRow(0.5, sim.derau);
  const tk = sim.derau.map((d) => d.tak10);
  const c10 = sim.cusum.find((c) => c.n === 10) ?? sim.cusum[0];
  const dm20 = sim.wadah.demo.find((x) => Math.abs(x.air_ml - 20) < 1e-9) ?? sim.wadah.demo[0];
  const dm30 = sim.wadah.demo.find((x) => Math.abs(x.air_ml - 30) < 1e-9) ?? sim.wadah.demo[1];
  const rp = (v: number) => `Rp${fmtId(v, 0)}`;

  const tolDesc =
    labBbm === "E0"
      ? "air langsung menjadi air bebas"
      : `air awal dari etanol ${fmtId(MODEL.W0[labBbm], 1)}%, toleransi ${fmtId(MODEL.TOL[labBbm], 2)}%, memisah setelah ditambah ${fmtId(langkahPisah(labBbm) * MODEL.LANGKAH, 1)}%`;
  const labLapis = labReading.seln > dr.a_l;
  const R = sim.prototipe.ringkas;

  return (
    <main className={SHELL} data-ui="app">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-black tracking-tight sm:text-2xl">
              Hasil Laboratorium &amp; Kasus 2025
            </h1>
            <p className="text-sm text-zinc-500">
              Data prototipe sensor kapasitif, simulasi titrasi E0–E20, dan lini masa kasus motor
              mbrebet Jawa Timur 2025.
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Bagian halaman tentang"
            className="inline-flex rounded-lg border border-zinc-200 bg-white p-1 shadow-sm"
          >
            {(
              [
                { id: "all", label: "Semua" },
                { id: "lab", label: "Hasil Lab" },
                { id: "kasus", label: "Kasus 2025" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={section === tab.id}
                onClick={() => setSection(tab.id)}
                className={cx(
                  "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition",
                  section === tab.id
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:text-zinc-900",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ==================== HASIL LABORATORIUM ==================== */}
        {(section === "all" || section === "lab") && (
          <section aria-labelledby="h-lab" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="h-lab" className="flex items-center gap-2 text-lg font-extrabold">
                  <FlaskIcon className="h-5 w-5" /> Hasil Laboratorium
                </h2>
                <p className="text-sm text-zinc-500">
                  Pembacaan frekuensi prototipe tanpa cairan (data asli) dan simulasi titrasi 16
                  unit E0, E5, E10, E20 yang diulang 300 kali (hasil simulasi).
                </p>
              </div>
            </div>

            <Card
              title={
                <>
                  Uji awal prototipe tanpa tabung
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    DATA ASLI
                  </span>
                </>
              }
              description={`${sim.prototipe.tanggal} · suhu terbaca ${fmtId(sim.prototipe.suhu, 2)} °C`}
            >
              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-zinc-200 p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-zinc-500">
                    E1 · R 470 kΩ
                  </p>
                  <p className="mt-1 text-2xl max-[720px]:text-xl font-black tabular-nums">
                    {fmtId(R.E1.f_rata / 1000, 1)}{" "}
                    <span className="text-sm font-semibold text-zinc-400">kHz</span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    C total {fmtId(R.E1.c_total_pF, 1)} pF · derau dalam set{" "}
                    {fmtId(R.E1.rel_dalam_min, 1)}–{fmtId(R.E1.rel_dalam_max, 1)}% · antarset{" "}
                    {fmtId(R.E1.rel_antarset, 1)}%
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-zinc-500">
                    E2 · R 560 kΩ
                  </p>
                  <p className="mt-1 text-2xl max-[720px]:text-xl font-black tabular-nums">
                    590–680 <span className="text-sm font-semibold text-zinc-400">kHz</span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    <span className="font-semibold text-red-600">Tidak wajar.</span> Jauh di atas
                    kanal lain; cek resistor 560 kΩ dan kabel GPIO35
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 p-4">
                  <p className="text-[11px] font-semibold tracking-wider text-zinc-500">
                    E3 · R 680 kΩ
                  </p>
                  <p className="mt-1 text-2xl max-[720px]:text-xl font-black tabular-nums">
                    {fmtId(R.E3.f_rata / 1000, 1)}{" "}
                    <span className="text-sm font-semibold text-zinc-400">kHz</span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    C total {fmtId(R.E3.c_total_pF, 1)} pF · derau dalam set{" "}
                    {fmtId(R.E3.rel_dalam_min, 1)}–{fmtId(R.E3.rel_dalam_max, 1)}% · antarset{" "}
                    {fmtId(R.E3.rel_antarset, 1)}%
                  </p>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-lg border border-zinc-200">
                <table className="w-full">
                  <thead className="border-b border-zinc-200 bg-zinc-50">
                    <tr>
                      <th className={TH}>Waktu terima</th>
                      <th className={THR}>f E1 (Hz)</th>
                      <th className={THR}>SB E1 (Hz)</th>
                      <th className={THR}>f E2 (Hz)</th>
                      <th className={THR}>SB E2 (Hz)</th>
                      <th className={THR}>f E3 (Hz)</th>
                      <th className={THR}>SB E3 (Hz)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sim.prototipe.uji.map((u) => (
                      <tr key={u.waktu} className="border-b border-zinc-100 last:border-0">
                        <td className={cx(TD, "font-medium tabular-nums")}>{u.waktu}</td>
                        {u.f.map((fVal, i) => (
                          <FragmentPair key={i} f={fVal} sd={u.sd[i]} />
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                Tiga set pembacaan, masing-masing rata-rata 10 cacahan, dikirim ESP32 ke Google
                Sheets. Suhu terbaca tetap 32,62 °C, jadi variasi lebih mungkin berasal dari kabel
                penghubung, sambungan, dan catu daya. Kalibrasi dengan kapasitor acuan 1-10 pF
                belum dilakukan. Dengan derau sebesar ini, titrasi dengan sensor belum dapat
                dianalisis.
              </p>

              <div className="mt-4 grid gap-4 md:grid-cols-[1.19fr_0.89fr]">
                <figure className="min-w-0">
                  <Image
                    src="/images/proto-rangkaian.jpg"
                    alt="Prototipe akhir: rangkaian ESP32, IC 74HC14, tiga resistor, sensor suhu DS18B20, dan catu daya di PCB berlubang, tersambung ke pita elektroda pada Erlenmeyer"
                    width={720}
                    height={606}
                    className="h-auto w-full rounded-lg border border-zinc-200 bg-zinc-100"
                  />
                  <figcaption className="mt-1.5 text-xs text-zinc-500">
                    Prototipe akhir: rangkaian di PCB berlubang dan pita elektroda pada Erlenmeyer.
                    Pita panjang (GND) ada di sisi seberang dan terlihat menembus kaca.
                  </figcaption>
                </figure>
                <figure className="min-w-0">
                  <Image
                    src="/images/proto-pisah.jpg"
                    alt="Erlenmeyer berisi campuran E10 yang memisah menjadi lapisan atas dan lapisan bawah"
                    width={585}
                    height={655}
                    className="h-auto w-full rounded-lg border border-zinc-200 bg-zinc-100"
                  />
                  <figcaption className="mt-1.5 text-xs text-zinc-500">
                    E10 berbahan etanol 96% setelah ditambah air: lapisan bawah terpisah (jumlah air
                    tidak tercatat).
                  </figcaption>
                </figure>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                Menurut bukti pembelian tim, biaya komponen elektronik {rp(sim.biaya.elektronik)} dan
                peralatan uji {rp(sim.biaya.uji)}, sehingga totalnya{" "}
                {rp(sim.biaya.elektronik + sim.biaya.uji)}. Komponen tanpa nota, seperti resistor, kabel,
                pita tembaga, terminal, saklar, dan komponen catu daya, belum dihitung.
              </p>
            </Card>

            <Card
              title={
                <>
                  Simulasi titrasi interaktif
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    HASIL SIMULASI
                  </span>
                </>
              }
              description="Model fisik sensor dari paper, tanpa derau"
            >
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div
                  role="radiogroup"
                  aria-label="Jenis BBM"
                  className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5"
                >
                  {BLENDS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      role="radio"
                      aria-checked={labBbm === b}
                      onClick={() => setLabBbm(b)}
                      className={cx(
                        "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition",
                        labBbm === b ? "bg-zinc-900 text-white" : "text-zinc-600 hover:text-zinc-900",
                      )}
                    >
                      {b}
                    </button>
                  ))}
                </div>
                <label htmlFor="labAirSlider" className="text-xs font-semibold text-zinc-700">
                  Air ditambahkan: <b className="tabular-nums">{fmtId(labAir, 1)}</b>% volume
                </label>
                <input
                  id="labAirSlider"
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.1}
                  value={labAir}
                  onChange={(e) => setLabAir(Math.round(Number(e.target.value) * 10) / 10)}
                  className="min-w-[160px] flex-1 accent-zinc-900"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-[150px_minmax(0,1fr)] md:items-start">
                <div className="flex justify-center">
                  <TubeGraphic reading={labReading} idSuffix={`lab_${labBbm}`} scale={1.95} />
                </div>
                <div className="min-w-0 space-y-3">
                  <p className="text-sm font-bold text-zinc-900">
                    Kondisi sampel: {labReading.kond}
                    {labReading.lap
                      ? `, lapisan bawah ${fmtId(labReading.vB, 1)} mL setebal ${fmtId(labReading.h, 1)} mm`
                      : ""}{" "}
                    <span className="font-normal text-zinc-500">
                      ({labBbm}: {tolDesc})
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-lg bg-zinc-50 p-2.5">
                      <span className="block text-[11px] text-zinc-500">Δf E1</span>
                      <b className="text-base tabular-nums">{sgnId(labReading.dn.E1)}%</b>
                    </div>
                    <div className="rounded-lg bg-zinc-50 p-2.5">
                      <span className="block text-[11px] text-zinc-500">Δf E3</span>
                      <b className="text-base tabular-nums">{sgnId(labReading.dn.E3)}%</b>
                    </div>
                    <div className="rounded-lg bg-zinc-50 p-2.5">
                      <span className="block text-[11px] text-zinc-500">Selisih</span>
                      <b className="text-base tabular-nums">{fmtId(labReading.seln, 2)}%</b>
                    </div>
                    <div className="rounded-lg bg-zinc-50 p-2.5">
                      <span className="block text-[11px] text-zinc-500">
                        Status pada derau {fmtId(simSettings.sigma, 1)}%
                      </span>
                      <b
                        className={cx(
                          "text-sm font-extrabold",
                          labLapis ? "text-red-600" : "text-emerald-700",
                        )}
                      >
                        {labLapis ? "LAPISAN BAWAH" : "NORMAL"}
                      </b>
                    </div>
                  </div>
                  <LabCurveChart b={labBbm} AL={dr.a_l} labAir={labAir} />
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-500">
                    <li className="flex items-center gap-1.5">
                      <span className="h-0.5 w-4 bg-accent" />
                      <span>
                        Selisih{" "}
                        <span className="whitespace-nowrap">
                          Δf<sub>E3</sub> − Δf<sub>E1</sub>
                        </span>{" "}
                        tanpa derau
                      </span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-0 w-4 border-t-2 border-dashed border-zinc-600" />
                      <span>
                        Ambang A<sub>L</sub> pada derau pengaturan
                      </span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm border border-blue-300 bg-blue-100" />{" "}
                      Posisi air saat ini
                    </li>
                  </ul>
                </div>
              </div>

              <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-zinc-500">
                <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Batas toleransi air pada 25 °C diambil dari Amine dkk. (2018): E5 0,39%, E10 0,48%,
                dan E20 1,23% volume. Campuran dibuat dengan etanol 96% milik tim, sehingga E5,
                E10, dan E20 sudah membawa air awal 0,2; 0,4; dan 0,8% volume. Etanol untuk bahan
                bakar disyaratkan minimal 99,5%, jadi titrasi laboratorium sebaiknya memakai etanol
                berkadar itu. Sampel dianggap keruh satu tahap sebelum memisah, dan 60% etanol
                dianggap pindah ke lapisan bawah. Pada E0, air langsung menjadi air bebas di dasar
                tabung.
              </p>
            </Card>

            <Card
              title={
                <>
                  Sinyal saat mulai berlapis
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    SIMULASI
                  </span>
                </>
              }
              description="Tanpa derau, 60% etanol pindah ke lapisan bawah"
            >
              <div className="overflow-x-auto rounded-lg border border-zinc-200">
                <table className="w-full">
                  <thead className="border-b border-zinc-200 bg-zinc-50">
                    <tr>
                      <th className={TH}>BBM</th>
                      <th className={THR}>Air tambahan (% vol)</th>
                      <th className={THR}>Air total (% vol)</th>
                      <th className={THR}>Lapisan bawah (mL)</th>
                      <th className={THR}>Tebal (mm)</th>
                      <th className={THR}>Δf E1 (%)</th>
                      <th className={THR}>Selisih (%)</th>
                      <th className={THR}>Rentang selisih (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sim.sinyal.map((s) => (
                      <tr key={s.bbm} className="border-b border-zinc-100 last:border-0">
                        <td className={cx(TD, "font-bold")}>{s.bbm}</td>
                        <td className={TDR}>{fmtId(s.dasar.w_tambah, 1)}</td>
                        <td className={TDR}>{fmtId(s.dasar.w, 1)}</td>
                        <td className={TDR}>{fmtId(s.dasar.v_bawah, 1)}</td>
                        <td className={TDR}>{fmtId(s.dasar.h, 1)}</td>
                        <td className={TDR}>{fmtId(s.dasar.dE1, 1)}</td>
                        <td className={cx(TDR, "font-bold")}>{fmtId(s.dasar.selisih, 1)}</td>
                        <td className={TDR}>
                          {fmtId(s.sel_min, 1)}–{fmtId(s.sel_max, 1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-zinc-500">
                Rentang selisih: toleransi air digeser 30% lebih rendah sampai 30% lebih tinggi dan
                fraksi etanol yang pindah 40-80%.
              </p>
            </Card>

            <Card
              title={
                <>
                  Tabung uji dan Erlenmeyer 125 mL
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    SIMULASI
                  </span>
                </>
              }
              description="Tanpa derau, tahap pertama berlapis, 60% etanol pindah ke lapisan bawah"
            >
              <div className="overflow-x-auto rounded-lg border border-zinc-200">
                <table className="w-full">
                  <thead className="border-b border-zinc-200 bg-zinc-50">
                    <tr>
                      <th className={TH}>BBM</th>
                      <th className={THR}>Tebal lapisan, tabung (mm)</th>
                      <th className={THR}>Tebal lapisan, Erlenmeyer (mm)</th>
                      <th className={THR}>E1 tertutup, tabung (%)</th>
                      <th className={THR}>E1 tertutup, Erlenmeyer (%)</th>
                      <th className={THR}>Selisih, tabung (%)</th>
                      <th className={THR}>Selisih, Erlenmeyer (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sim.wadah.rows.map((r) => (
                      <tr key={r.bbm} className="border-b border-zinc-100 last:border-0">
                        <td className={cx(TD, "font-bold")}>{r.bbm}</td>
                        <td className={TDR}>{fmtId(r.h_tab, 1)}</td>
                        <td className={TDR}>{fmtId(r.h_erl, 1)}</td>
                        <td className={TDR}>
                          {r.tut_tab > 0.9995 ? "100" : pctId(r.tut_tab)}
                        </td>
                        <td className={TDR}>{pctId(r.tut_erl)}</td>
                        <td className={cx(TDR, "font-bold")}>{fmtId(r.sel_tab, 1)}</td>
                        <td className={cx(TDR, "font-bold")}>{fmtId(r.sel_erl, 1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                Luas dasar dalam Erlenmeyer sekitar {fmtId(sim.wadah.luas_erl, 0)} mm², atau{" "}
                {fmtId(sim.wadah.luas_erl / sim.wadah.luas_tabung, 1)} kali luas dasar tabung, sehingga
                lapisan dengan volume yang sama menjadi jauh lebih tipis dan hampir tidak mencapai
                E1. Erlenmeyer tetap dapat memperlihatkan air bebas: penambahan 20 dan 30 mL air
                pada E0 menurunkan frekuensi E1 sebesar {fmtId(-dm20.dE1, 1)} dan{" "}
                {fmtId(-dm30.dE1, 1)}%. Pada 100 mL sampel, permukaan cairan berada sekitar{" "}
                {fmtId(sim.wadah.tinggi_100ml, 0)} mm dari dasar luar, jadi E3 perlu dipasang di bawah
                ketinggian ini. Ukuran Erlenmeyer mengikuti katalog DURAN 125 mL dan letak
                elektrodanya diperkirakan, sehingga titrasi kuantitatif disarankan memakai wadah
                sempit berdiameter dalam sekitar 27 mm.
              </p>
            </Card>

            <Card
              title={
                <>
                  Kinerja klasifikasi lapisan bawah
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    SIMULASI
                  </span>
                </>
              }
              description={
                <>
                  Ambang A<sub>L</sub> dipilih dari 20 percobaan latih, lalu diuji pada 300 percobaan baru (tiap percobaan 16 unit)
                </>
              }
            >
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
                <div>
                  <DerauChart derauList={sim.derau} />
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-500">
                    <li className="flex items-center gap-1.5">
                      <span className="h-0.5 w-4 bg-zinc-900" /> Akurasi seimbang E5-E20
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-zinc-300" /> Rentang 95%
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm border border-zinc-300 bg-zinc-100" />{" "}
                      Derau uji awal 4-5%
                    </li>
                  </ul>
                </div>
                <div className="overflow-x-auto rounded-lg border border-zinc-200">
                  <table className="w-full">
                    <thead className="border-b border-zinc-200 bg-zinc-50">
                      <tr>
                        <th className={THR}>Derau σ (%)</th>
                        <th className={THR}>
                          A<sub>L</sub> (%)
                        </th>
                        <th className={THR}>Sensitivitas (%)</th>
                        <th className={THR}>Spesifisitas (%)</th>
                        <th className={THR}>Akurasi seimbang (%)</th>
                        <th className={THR}>Sensitivitas E5 (%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sim.derau.map((d) => {
                        const active = Math.abs(d.sigma - simSettings.sigma) < 1e-9;
                        return (
                          <tr
                            key={d.sigma}
                            className={cx(
                              "border-b border-zinc-100 last:border-0",
                              active && "bg-blue-50",
                            )}
                          >
                            <td className={TDR}>{fmtId(d.sigma, 1)}</td>
                            <td className={TDR}>{fmtId(d.a_l, 2)}</td>
                            <td className={TDR}>{pctId(d.sens)}</td>
                            <td className={TDR}>{pctId(d.spes)}</td>
                            <td className={cx(TDR, "font-bold")}>{pctId(d.ba[0])}</td>
                            <td className={TDR}>{pctId(d.e5)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                Yang dinilai adalah setiap pembacaan setelah air ditambahkan pada unit E5-E20.
                Pembacaan awal menjadi acuan (selisihnya selalu 0) sehingga tidak ikut dinilai, dan
                E0 menjadi kontrol air bebas. Pada derau 5%, akurasi seimbang hanya{" "}
                {pctId(d5.ba[0])}%, tidak jauh dari 50% hasil menebak, karena galat pada selisih
                sekitar 2σ atau 10%, jauh lebih besar daripada sinyal lapisan. Pada derau 2% dan 1%,
                ambang terbaik ({fmtId(d2.a_l, 2)} dan {fmtId(d1.a_l, 2)}%) setara dengan sinyal
                E5, sehingga sensitivitas E5 hanya {pctId(d2.e5)} dan {pctId(d1.e5)}%. Pada setiap
                tingkat derau, {pctId(Math.min(...tk))}–{pctId(Math.max(...tk))}% unit E10 sudah
                berlapis sebelum titrasi karena air awal dari etanol 96% hampir menyamai
                toleransinya; unit seperti ini tidak ikut dihitung. Pada derau 0,5%, toleransi 30%
                lebih tinggi memberi akurasi {pctId(sim.tol_geser.tinggi)}%. Toleransi 30% lebih rendah
                memberi {pctId(sim.tol_geser.rendah)}%, tetapi hanya dari{" "}
                {fmtId(sim.tol_geser.n_belum_rendah, 0)} pembacaan belum berlapis karena{" "}
                {pctId(sim.tol_geser.tak10_rendah)}% unit E10 dan {pctId(sim.tol_geser.tak20_rendah)}% unit
                E20 sudah berlapis sebelum titrasi. Sampel keruh yang belum berlapis memicu status
                lapisan bawah pada {pctId(1 - d05.keruh_ok)}% tahap pada derau 0,5%.
              </p>
            </Card>

            <Card
              title="Perkiraan teoretis elektroda E1"
              description="Kapasitansi parasit terukur 19,2 pF"
            >
              <div className="overflow-x-auto rounded-lg border border-zinc-200">
                <table className="w-full">
                  <thead className="border-b border-zinc-200 bg-zinc-50">
                    <tr>
                      <th className={TH}>Kondisi di depan E1</th>
                      <th className={THR}>
                        ε<sub>l</sub>
                      </th>
                      <th className={THR}>
                        C<sub>x</sub> (pF)
                      </th>
                      <th className={THR}>f (kHz)</th>
                      <th className={THR}>Δf terhadap E10 (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sim.teori.map(([label, eps, cxVal, fKhz, df]) => (
                      <tr key={label} className="border-b border-zinc-100 last:border-0">
                        <td className={TD}>{label}</td>
                        <td className={TDR}>{fmtId(eps, eps >= 10 ? 1 : 2)}</td>
                        <td className={TDR}>{fmtId(cxVal, 3)}</td>
                        <td className={TDR}>{fmtId(fKhz, 1)}</td>
                        <td className={TDR}>{Math.abs(df) < 1e-9 ? "0" : sgnId(df)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-zinc-500">
                Air terlarut hanya menggeser frekuensi sekitar 0,16%, sehingga sensor diarahkan
                untuk mendeteksi lapisan bawah, sedangkan air terlarut diamati dari kekeruhan.
              </p>
            </Card>
          </section>
        )}

        {/* ==================== KASUS MOTOR BREBET 2025 ==================== */}
        {(section === "all" || section === "kasus") && (
          <section aria-labelledby="h-kasus" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="h-kasus" className="flex items-center gap-2 text-lg font-extrabold">
                  <TrendingUpIcon className="h-5 w-5" /> Kasus Motor Mbrebet 2025
                </h2>
                <p className="text-sm text-zinc-500">
                  Lini masa publik di Jawa Timur, 24 Oktober-5 November 2025, disusun dari
                  pemberitaan daring. Hasil CUSUM di bawahnya adalah simulasi.
                </p>
              </div>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Lini masa: DATA ASLI dari berita
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                  Hari ke-0 · 24 Okt 2025
                </p>
                <p className="mt-1 text-xl font-black">Kasus pertama</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Mekanik bengkel resmi di Bojonegoro mulai menerima motor bergejala.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                  Hari ke-4 · 28 Okt 2025
                </p>
                <p className="mt-1 text-xl font-black">Posko dibuka</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Pertamina membuka 15 posko pengaduan di enam kota dan kabupaten.
                </p>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider text-blue-700 uppercase">
                  Hasil simulasi · 10 bengkel
                </p>
                <p className="mt-1 text-2xl max-[720px]:text-xl font-black tabular-nums text-blue-950">
                  {pctId(c10.berat.p_sebelum_posko)}%
                </p>
                <p className="mt-1 text-xs text-blue-900">
                  skenario lonjakan berat memberi alarm paling lambat hari ke-3, sebelum posko.
                  Lonjakan ringan: {pctId(c10.ringan.p_sebelum_posko)}%.
                </p>
              </div>
            </div>

            <Card title="Lini masa" description="Setiap peristiwa disertai sumbernya">
              <ol className="ml-2 space-y-5 border-l-2 border-zinc-200 pl-5">
                {sim.lini.map((item, idx) => {
                  const key = idx === 0 || idx === 2;
                  return (
                    <li key={item.tanggal} className="relative">
                      <span
                        aria-hidden="true"
                        className={cx(
                          "absolute -left-[27px] top-1 h-3 w-3 rounded-sm border-2",
                          key ? "border-red-600 bg-red-600" : "border-zinc-500 bg-white",
                        )}
                      />
                      <p className="text-xs font-extrabold tracking-wide text-zinc-600">
                        {item.tanggal} 2025
                      </p>
                      <p className="mt-0.5 max-w-4xl text-sm text-zinc-800">{item.peristiwa}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Sumber:{" "}
                        {item.sumber.map((src, sIdx) => (
                          <span key={src.url}>
                            {sIdx > 0 && "; "}
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent underline"
                            >
                              {src.judul}
                            </a>{" "}
                            ({src.media}, {formatNewsDate(src.tanggal)})
                          </span>
                        ))}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </Card>

            <Card
              title={
                <>
                  Alarm sebelum posko
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                    SIMULASI
                  </span>
                </>
              }
              description="4.000 ulangan per kondisi, h = 4σ"
            >
              <div className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] lg:items-start">
                <div>
                  <NetCusumChart cusumList={sim.cusum} />
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-500">
                    <li className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-zinc-600" /> Lonjakan berat (puncak
                      1-10 per hari)
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Lonjakan ringan
                      (puncak 0,5-3 per hari)
                    </li>
                  </ul>
                </div>
                <div className="overflow-x-auto rounded-lg border border-zinc-200">
                  <table className="w-full">
                    <thead className="border-b border-zinc-200 bg-zinc-50">
                      <tr>
                        <th className={THR}>Bengkel</th>
                        <th className={THR}>Berat: median (IQR)</th>
                        <th className={THR}>Berat: alarm ≤ hari ke-3</th>
                        <th className={THR}>Ringan: median (IQR)</th>
                        <th className={THR}>Ringan: alarm ≤ hari ke-3</th>
                        <th className={THR}>Alarm palsu, h = 4σ</th>
                        <th className={THR}>Alarm palsu, h = 5σ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sim.cusum.map((c) => (
                        <tr key={c.n} className="border-b border-zinc-100 last:border-0">
                          <td className={cx(TDR, "font-bold")}>{c.n}</td>
                          <td className={TDR}>
                            {fmtId(c.berat.median, 0)} ({fmtId(c.berat.p25, 0)}–
                            {fmtId(c.berat.p75, 0)})
                          </td>
                          <td className={TDR}>{pctId(c.berat.p_sebelum_posko)}%</td>
                          <td className={TDR}>
                            {fmtId(c.ringan.median, 0)} ({fmtId(c.ringan.p25, 0)}–
                            {fmtId(c.ringan.p75, 0)})
                          </td>
                          <td className={TDR}>{pctId(c.ringan.p_sebelum_posko)}%</td>
                          <td className={TDR}>{pctId(c.palsu4)}%</td>
                          <td className={TDR}>{pctId(c.palsu5)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                Hari ke-0 adalah hari kasus pertama di wilayah. Pada lini masa 2025, posko dibuka
                pada hari ke-4, jadi alarm paling lambat hari ke-3 berarti tanda muncul sebelum
                posko. Median dan IQR dihitung dari ulangan yang memberi alarm. Alarm palsu dihitung
                dalam 21 hari periode normal tanpa lonjakan.
              </p>
            </Card>
          </section>
        )}

        <Card
          title={
            <>
              <BookOpenIcon className="h-4 w-4" /> Tentang data
            </>
          }
        >
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-zinc-700">
            <li>
              Data asli: pembacaan frekuensi prototipe tanpa cairan 10 November 2026, foto
              dokumentasi, bukti pembelian bahan, wawancara empat mekanik di Surabaya 7 November
              2026, dan lini masa kasus 2025 dari berita.
            </li>
            <li>
              Hasil simulasi: titrasi 16 unit berbahan etanol 96% yang diulang 300 kali,
              perbandingan tabung dan Erlenmeyer, kinerja sensor terhadap derau, CUSUM jaringan
              bengkel, dan contoh seri empat bengkel di Dasbor.
            </li>
            <li>
              Literatur: toleransi air Amine dkk. (2018), fraksi etanol ke lapisan bawah 40-80%
              (Cim-Tek), permitivitas bahan (Engineering ToolBox), syarat etanol bahan bakar
              minimal 99,5% (Kepdirjen Migas 23204.K/10/DJM.S/2008), dan ukuran Erlenmeyer (katalog
              DURAN).
            </li>
          </ul>
          <p className="mt-3 text-xs text-zinc-500">
            Sumber angka: full paper &ldquo;Dari Tangki ke Bengkel: Rancangan dan Simulasi Sistem
            Peringatan Dini Dua Lapis untuk Gangguan Mutu BBM Beretanol Berbasis Sensor Kapasitif
            dan Kecerdasan Kolektif Mekanik&rdquo;, IKMS 2026, Politeknik Elektronika Negeri
            Surabaya.
          </p>
        </Card>
      </div>
    </main>
  );
}

function FragmentPair({ f, sd }: { f: number; sd: number }) {
  return (
    <>
      <td className={TDR}>{fmtId(f, 1)}</td>
      <td className={TDR}>{fmtId(sd, 1)}</td>
    </>
  );
}
