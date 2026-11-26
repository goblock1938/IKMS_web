import "server-only";
import { randomUUID } from "node:crypto";
import hasilFinal from "@/data/simulasi/hasil_final.json";
import teoriFinal from "@/data/simulasi/teori_final.json";
import {
  BIAYA,
  BLENDS,
  ELECTRODES,
  GOOGLE_FORM_URL,
  LINI_MASA,
  MODEL,
  PROTOTIPE,
  SERI,
  bacaSensor,
  calcScenarioCusum,
  cxSemua,
  freq,
  type Blend,
} from "@/lib/siaga-data";
import type { MemoryStore } from "@/lib/store";

export const WAWANCARA_BENGKEL = [
  {
    kode: "B1",
    jenis: "Resmi",
    puncak: "Jarang, ada beberapa motor",
    komponen: "Busi; filter BBM tersumbat gumpalan",
    kondisiBbm: "Terpisah, keruh, warna berubah saat tangki dibuka",
    kelistrikan: "Busi berkerak putih",
  },
  {
    kode: "B2",
    jenis: "Umum",
    puncak: "Sampai 5 per hari",
    komponen: "Pompa BBM; filter ikut diganti",
    kondisiBbm: "Warna berubah, ada campuran air dan endapan",
    kelistrikan: "Busi normal; kelistrikan tidak dicek",
  },
  {
    kode: "B3",
    jenis: "Umum",
    puncak: "Sampai 10 per hari, sekitar 2 minggu",
    komponen: "Pompa BBM",
    kondisiBbm: "Air dan BBM terpisah, ada lapisan, berlendir",
    kelistrikan: "Busi dan kelistrikan normal",
  },
  {
    kode: "B4",
    jenis: "Umum",
    puncak: "Sekitar 1–3 per hari",
    komponen: "Pompa BBM; kadang injektor atau filter",
    kondisiBbm: "Warna berubah, ada endapan",
    kelistrikan: "Busi mati",
  },
] as const;

const TUBE_LOCATIONS: Record<Blend, string> = {
  E0: "100 mL Pertamax (kontrol)",
  E5: "95 mL Pertamax + 5 mL etanol 96%",
  E10: "90 mL Pertamax + 10 mL etanol 96%",
  E20: "80 mL Pertamax + 20 mL etanol 96%",
};

export function getSimulationPayload() {
  const cusumRows = hasilFinal.cusum.berat_h4.map((row, idx) => {
    const ringan = hasilFinal.cusum.ringan_h4[idx];
    const h5 = hasilFinal.cusum.berat_h5[idx];
    return {
      n: row.n,
      berat: {
        median: row.median,
        p25: row.p25,
        p75: row.p75,
        p_sebelum_posko: row.p_sebelum_posko,
      },
      ringan: {
        median: ringan.median,
        p25: ringan.p25,
        p75: ringan.p75,
        p_sebelum_posko: ringan.p_sebelum_posko,
      },
      palsu4: row.p_palsu_21hari,
      palsu5: h5.p_palsu_21hari,
    };
  });

  const scenarioCusum = calcScenarioCusum(4);

  return {
    source: "SIAGA_BBM_simulasi",
    model: MODEL,
    prototipe: {
      ...PROTOTIPE,
      ujiHasilSimulasi: hasilFinal.prototipe,
      cp_pF: hasilFinal.cp_pF,
    },
    teori: teoriFinal,
    sinyal: hasilFinal.sinyal,
    e0: hasilFinal.e0,
    larut_E10_04: hasilFinal["larut_E10_0.4"],
    kurva: hasilFinal.kurva,
    derau: hasilFinal.derau.map((d) => ({
      sigma: d.sigma,
      a_l: d.a_l,
      sens: d.sens[0],
      spes: d.spes[0],
      ba: d.ba,
      e5: d.per_bbm.E5,
      tak10: d.tak_dititrasi.E10,
      keruh_ok: d.keruh_tidak_alarm[0],
    })),
    tol_geser: {
      rendah: hasilFinal.derau_tol_rendah.ba[0],
      tinggi: hasilFinal.derau_tol_tinggi.ba[0],
      tak10_rendah: hasilFinal.derau_tol_rendah.tak_dititrasi.E10,
      tak20_rendah: hasilFinal.derau_tol_rendah.tak_dititrasi.E20,
      n_belum_rendah: hasilFinal.derau_tol_rendah.n_baca_belum,
    },
    wadah: {
      luas_tabung: hasilFinal.erlenmeyer.luas_tabung,
      luas_erl: hasilFinal.erlenmeyer.luas_dasar,
      tinggi_100ml: hasilFinal.erlenmeyer.tinggi_100ml,
      rows: hasilFinal.erlenmeyer.sinyal.map((erlRow) => {
        const tabRow = hasilFinal.sinyal.find((s) => s.bbm === erlRow.bbm);
        return {
          bbm: erlRow.bbm,
          h_tab: tabRow?.dasar.h ?? 0,
          h_erl: erlRow.h,
          tut_tab: erlRow.bbm === "E20" ? 1.0 : erlRow.bbm === "E10" ? 0.5216721227738079 : 0.2614352336578419,
          tut_erl: erlRow.tutup_e1,
          sel_tab: tabRow?.dasar.selisih ?? 0,
          sel_erl: erlRow.selisih,
        };
      }),
      demo: hasilFinal.erlenmeyer.demo_air_bebas.map((d) => ({
        air_ml: d.air_ml,
        dE1: d.dE1,
      })),
    },
    biaya: BIAYA,
    cusum: cusumRows,
    seri: {
      ...SERI,
      ...scenarioCusum,
    },
    wawancara: WAWANCARA_BENGKEL,
    lini: LINI_MASA,
    form_url: GOOGLE_FORM_URL,
  };
}

/** Seed in-memory store once from ~/Downloads/SIAGA_BBM_simulasi physical model & scenario. */
export function seedStoreFromSimulation(target: MemoryStore) {
  if (target.seeded) return;
  target.seeded = true;

  if (!target.settings) {
    target.settings = {
      kFactor: 0.5,
      hFactor: 4,
      waterThreshold: 0.16,
      layerThreshold: 1.4,
    };
  }

  if (target.workshops.length === 0) {
    for (const b of SERI.bengkel) {
      target.workshops.push({
        id: `sim-workshop-${b.kode.toLowerCase()}`,
        name: `Bengkel Simulasi ${b.kode}`,
        vehicleType: "motor",
        district: "Simulasi",
        city: "Surabaya",
        latitude: null,
        longitude: null,
        memberIds: [],
        isActive: true,
      });
    }
  }

  if (target.tubes.length === 0) {
    const validFrom = "2026-11-10T00:00:00.000Z";
    const measuredAt = "2026-11-10T18:20:32.000Z";

    BLENDS.forEach((blend, idx) => {
      const tubeId = `sim-tube-${idx + 1}`;
      const tubeCode = `TB-${String(idx + 1).padStart(2, "0")}`;
      target.tubes.push({
        id: tubeId,
        tubeCode,
        location: TUBE_LOCATIONS[blend],
        isActive: true,
      });

      // Seed baselines for every blend using the exact physical model in simulasi_final.py.
      for (const refBlend of BLENDS) {
        const baseC = cxSemua(refBlend, MODEL.W0[refBlend], false, MODEL.M).c;
        const freqs = ELECTRODES.map((el) => Math.round(freq(el, baseC[el]) * 10) / 10) as [
          number,
          number,
          number,
        ];
        target.baselines.push({
          id: randomUUID(),
          tubeId,
          fuelBlend: refBlend,
          e1Hz: freqs[0],
          e2Hz: freqs[1],
          e3Hz: freqs[2],
          validFrom,
          validTo: null,
          createdBy: "simulation-seed",
        });
      }

      // Seed a simulated reading at 0.6% added water with 0.5% noise.
      const reading = bacaSensor(blend, 0.6, 0.5, 1);
      target.readings.push({
        id: randomUUID(),
        tubeId,
        measuredAt,
        fuelBlend: blend,
        e1Hz: Math.round(reading.f.E1 * 10) / 10,
        e2Hz: Math.round(reading.f.E2 * 10) / 10,
        e3Hz: Math.round(reading.f.E3 * 10) / 10,
        temperatureC: PROTOTIPE.suhu,
        observationLabel: reading.status === "lapisan" ? "fasa_terpisah" : "normal",
      });
    });
  }
}
