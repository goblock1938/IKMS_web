export type Blend = "E0" | "E5" | "E10" | "E20";
export const BLENDS: readonly Blend[] = ["E0", "E5", "E10", "E20"];
export type Electrode = "E1" | "E2" | "E3";
export const ELECTRODES: readonly Electrode[] = ["E1", "E2", "E3"];

export type SimSettings = {
  hMul: 4 | 5;
  sigma: number;
  sensor: "normal" | "lapisan";
};

export type TrialReport = {
  kode: string;
  tgl: string;
  periksa: number;
  gejala: number;
  bbm: string;
  kec: string;
  keluhan: string[];
  kel: Record<string, string>;
  botol: string;
  tindakan: string[];
  catatan: string;
};

export const SIM_SETTINGS_KEY = "siaga-bbm-v1";
export const TRIAL_REPORTS_KEY = "siaga-bbm-laporan-v1";
export const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/d/1p3HLo0A3QZdcGo71QlUqmw4Zu9H57ogkGCdj3zGZccA/viewform";

export const MODEL = {
  EPS0: 8.854e-12,
  A: 0.0003,
  T_KACA: 0.0015,
  D: 0.027,
  EPS_KACA: 6.0,
  K: 1.0525,
  R: { E1: 470000.0, E2: 560000.0, E3: 680000.0 } as Record<Electrode, number>,
  ELEK: {
    E1: [2.0, 22.0],
    E2: [35.0, 55.0],
    E3: [65.0, 85.0],
  } as Record<Electrode, [number, number]>,
  DASAR_DALAM: 1.5,
  LUAS: 572.5552611167398,
  EPS: { bensin: 2.0, etanol: 25.3, air: 80.1 },
  V_SAMPEL: 100.0,
  CP: {
    E1: 1.9179497702467767e-11,
    E3: 1.519944692520039e-11,
    E2: 1.718947231383408e-11,
  } as Record<Electrode, number>,
  TOL: { E5: 0.39, E10: 0.48, E20: 1.23 } as Record<Exclude<Blend, "E0">, number>,
  KADAR: { E0: 0.0, E5: 0.05, E10: 0.1, E20: 0.2 } as Record<Blend, number>,
  LANGKAH: 0.1,
  M: 0.6,
  KADAR_ETANOL: 0.96,
  W0: {
    E0: 0.0,
    E5: 0.20000000000000018,
    E10: 0.40000000000000036,
    E20: 0.8000000000000007,
  } as Record<Blend, number>,
  VE: { E0: 0.0, E5: 4.8, E10: 9.6, E20: 19.2 } as Record<Blend, number>,
  VB: { E0: 100.0, E5: 95.0, E10: 90.0, E20: 80.0 } as Record<Blend, number>,
};

export const PROTOTIPE = {
  uji: [
    {
      waktu: "18.19.26",
      f: [100658.3, 589629.8, 89679.0],
      sd: [9369.2, 86989.1, 6349.6],
    },
    {
      waktu: "18.20.13",
      f: [111420.2, 671872.5, 96220.8],
      sd: [6364.5, 24879.7, 5399.8],
    },
    {
      waktu: "18.20.32",
      f: [104123.1, 679751.8, 89880.0],
      sd: [6059.4, 28855.9, 5140.5],
    },
  ],
  ringkas: {
    E1: {
      f_rata: 105400.53333333333,
      sd_antarset: 5493.496140285647,
      rel_antarset: 5.212019300616108,
      rel_dalam_min: 5.7121599135524805,
      rel_dalam_max: 9.307925923644648,
      c_total_pF: 19.179497702467767,
    },
    E2: {
      f_rata: 647084.7000000001,
      sd_antarset: 49913.12445269279,
      rel_antarset: 7.713538034926924,
      rel_dalam_min: 3.7030388950284467,
      rel_dalam_max: 14.75317224468641,
      c_total_pF: 2.621976151669186,
    },
    E3: {
      f_rata: 91926.59999999999,
      sd_antarset: 3720.2440081263503,
      rel_antarset: 4.046972267141775,
      rel_dalam_min: 5.611884332701454,
      rel_dalam_max: 7.080364410843118,
      c_total_pF: 15.199446925200391,
    },
  },
  suhu: 32.62,
  tanggal: "10 November 2026",
};

export const TEORI: readonly [string, number, number, number, number][] = [
  ["Udara (tabung kosong)", 1.0, 0.0965890909090909, 104.87238974251396, 1.544739394861794],
  ["Pertamax (E0)", 2.0, 0.18972857142857139, 104.36809701737718, 1.0564481155415915],
  ["E5", 3.165, 0.2941265809498819, 103.80858013302301, 0.5146849656003649],
  ["E10", 4.33, 0.3943543973941368, 103.27702879290716, 0.0],
  ["E20", 6.66, 0.5832605341246289, 102.28983539162634, -0.9558692894432086],
  ["E10 + 0,5% air terlarut", 4.706965174129353, 0.42593381751002096, 103.11067546999007, -0.16107485358691007],
  ["Lapisan air-etanol dari E10", 29.51538461538462, 1.8774688035368883, 96.00287326900008, -7.043343141187133],
  ["Air bebas", 80.1, 3.173178523489932, 90.43790848444287, -12.43172897064023],
];

export const SINYAL = [
  {
    bbm: "E5",
    dasar: {
      w: 0.4000000000000002,
      w_tambah: 0.2,
      v_bawah: 3.2800000000000002,
      h: 5.728704673156837,
      dE1: -1.9325092662848746,
      selisih: 2.3998966118951803,
    },
    sel_min: 1.5728978432109706,
    sel_max: 3.3841740296211134,
  },
  {
    bbm: "E10",
    dasar: {
      w: 0.5000000000000003,
      w_tambah: 0.1,
      v_bawah: 6.26,
      h: 10.933442455476158,
      dE1: -3.4585826780713416,
      selisih: 4.345695447621122,
    },
    sel_min: 2.900974778083393,
    sel_max: 5.984383001337739,
  },
  {
    bbm: "E20",
    dasar: {
      w: 1.3000000000000007,
      w_tambah: 0.5,
      v_bawah: 12.82,
      h: 22.390851801789832,
      dE1: -6.226911754488932,
      selisih: 7.815536998005577,
    },
    sel_min: 5.497787614165075,
    sel_max: 8.299919558959475,
  },
] as const;

export type DerauRow = { sigma: number; a_l: number; sens: number; spes: number; ba: readonly number[]; e5: number; tak10: number; keruh_ok: number };

export const DERAU = [
  {
    sigma: 5.0,
    a_l: 1.55,
    sens: 0.6295808080808081,
    spes: 0.565028192853841,
    ba: [0.5973045004673245, 0.4603174603174603, 0.7301328502415458] as [number, number, number],
    e5: 0.5555555555555556,
    tak10: 0.056666666666666664,
    keruh_ok: 0.5616676286676288,
  },
  {
    sigma: 2.0,
    a_l: 2.7,
    sens: 0.6863350168350169,
    spes: 0.7632274139354721,
    ba: [0.7247812153852444, 0.6077521135265701, 0.8333333333333334] as [number, number, number],
    e5: 0.4875,
    tak10: 0.0475,
    keruh_ok: 0.759477873977874,
  },
  {
    sigma: 1.0,
    a_l: 2.45,
    sens: 0.7885942760942761,
    spes: 0.8865804668608299,
    ba: [0.8375873714775529, 0.7076581027667984, 0.9280181623931623] as [number, number, number],
    e5: 0.5355555555555556,
    tak10: 0.05333333333333334,
    keruh_ok: 0.8913290043290044,
  },
  {
    sigma: 0.5,
    a_l: 1.4,
    sens: 0.9543299663299665,
    spes: 0.9142511588249844,
    ba: [0.9342905625774756, 0.8273864269788183, 1.0] as [number, number, number],
    e5: 0.8686111111111112,
    tak10: 0.04,
    keruh_ok: 0.9178943001443001,
  },
  {
    sigma: 0.2,
    a_l: 1.0,
    sens: 0.9995286195286195,
    spes: 0.9943939373927368,
    ba: [0.9969612784606781, 0.9722222222222222, 1.0] as [number, number, number],
    e5: 0.9986111111111112,
    tak10: 0.04583333333333333,
    keruh_ok: 0.9950210437710438,
  },
  {
    sigma: 0.1,
    a_l: 0.55,
    sens: 1.0,
    spes: 0.9978998534624965,
    ba: [0.9989499267312482, 0.9772727272727273, 1.0] as [number, number, number],
    e5: 1.0,
    tak10: 0.04083333333333333,
    keruh_ok: 0.9988888888888887,
  },
] as const;

export const TOL_GESER = {
  rendah: 0.9133793752543754,
  tinggi: 0.9519271027804617,
  tak10_rendah: 0.9683333333333334,
  tak20_rendah: 0.22083333333333333,
  n_belum_rendah: 626,
};

export const WADAH = {
  luas_tabung: 572.5552611167398,
  luas_erl: 3216.990877275948,
  tinggi_100ml: 45.94631217251613,
  rows: [
    {
      bbm: "E5",
      h_tab: 5.728704673156837,
      h_erl: 1.0276173031114912,
      tut_tab: 0.2614352336578419,
      tut_erl: 0.0,
      sel_tab: 2.3998966118951803,
      sel_erl: 0.09527981305574973,
    },
    {
      bbm: "E10",
      h_tab: 10.933442455476158,
      h_erl: 1.9755265667419706,
      tut_tab: 0.5216721227738079,
      tut_erl: 0.025027714039051085,
      sel_tab: 4.345695447621122,
      sel_erl: 0.30451901713537444,
    },
    {
      bbm: "E20",
      h_tab: 22.390851801789832,
      h_erl: 4.11271487906952,
      tut_tab: 1.0,
      tut_erl: 0.13751130942471157,
      sel_tab: 7.815536998005577,
      sel_erl: 0.9908436475213933,
    },
  ],
  demo: [
    { air_ml: 20.0, dE1: -2.765398934620229 },
    { air_ml: 30.0, dE1: -4.620520253992922 },
  ],
};

export const BIAYA = { elektronik: 193226, uji: 186799 };

export const CUSUM_NET = [
  {
    n: 1,
    berat: { median: 3.0, p25: 1.0, p75: 4.0, p_sebelum_posko: 0.5815 },
    ringan: { median: 4.0, p25: 2.0, p75: 6.0, p_sebelum_posko: 0.32975 },
    palsu4: 0.2825,
    palsu5: 0.186,
  },
  {
    n: 4,
    berat: { median: 2.0, p25: 1.0, p75: 2.0, p_sebelum_posko: 0.93125 },
    ringan: { median: 3.0, p25: 2.0, p75: 4.0, p_sebelum_posko: 0.5695 },
    palsu4: 0.19437500000000002,
    palsu5: 0.1115,
  },
  {
    n: 10,
    berat: { median: 1.0, p25: 1.0, p75: 2.0, p_sebelum_posko: 0.99675 },
    ringan: { median: 2.0, p25: 2.0, p75: 3.0, p_sebelum_posko: 0.8475 },
    palsu4: 0.15187499999999998,
    palsu5: 0.090375,
  },
  {
    n: 20,
    berat: { median: 1.0, p25: 1.0, p75: 1.0, p_sebelum_posko: 1.0 },
    ringan: { median: 2.0, p25: 2.0, p75: 2.0, p_sebelum_posko: 0.979 },
    palsu4: 0.1445,
    palsu5: 0.080625,
  },
] as const;

export const SERI = {
  dasar: [
    1, 2, 0, 2, 0, 1, 0, 0, 3, 2, 0, 1, 1, 1, 1, 2, 2, 0, 2, 1, 1, 1, 2, 0, 1, 1, 2, 1,
  ],
  x: [2, 8, 17, 11, 14, 14, 20, 18, 15, 14, 11, 14, 23, 20, 23],
  bengkel: [
    {
      kode: "S1",
      pola: "sampai 10 per hari, seperti keterangan B3",
      lam0: 0.4,
      puncak: 10.0,
      tunda: 1,
      dasar: [
        0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0,
      ],
      x: [0, 1, 6, 7, 10, 8, 11, 11, 9, 8, 8, 4, 13, 14, 15],
    },
    {
      kode: "S2",
      pola: "sampai 5 per hari, seperti keterangan B2",
      lam0: 0.2,
      puncak: 5.0,
      tunda: 0,
      dasar: [
        1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
      ],
      x: [1, 6, 8, 1, 3, 5, 6, 3, 4, 4, 3, 8, 8, 4, 5],
    },
    {
      kode: "S3",
      pola: "1-3 per hari, seperti keterangan B4",
      lam0: 0.3,
      puncak: 2.0,
      tunda: 2,
      dasar: [
        0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 2, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0,
      ],
      x: [1, 1, 2, 3, 1, 1, 3, 4, 2, 1, 0, 1, 2, 2, 3],
    },
    {
      kode: "S4",
      pola: "jarang, seperti keterangan B1",
      lam0: 0.3,
      puncak: 0.3,
      tunda: 0,
      dasar: [
        0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0,
      ],
      x: [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0],
    },
  ],
};

export const LINI_MASA = [
  {
    tanggal: "Jumat, 24 Okt",
    peristiwa:
      "Mekanik bengkel resmi di Bojonegoro mulai menerima motor bergejala; busi menghitam dan gangguan berulang apabila BBM dari sumber yang sama dipakai lagi",
    sumber: [
      {
        judul: "5 fakta fenomena motor mogok di Bojonegoro diduga BBM oplosan",
        media: "detikJatim",
        tanggal: "Oct. 27, 2025",
        url: "https://www.detik.com/jatim/berita/d-8179773/5-fakta-fenomena-motor-mogok-di-bojonegoro-diduga-bbm-oplosan",
      },
    ],
  },
  {
    tanggal: "Senin, 27 Okt",
    peristiwa:
      "Pemberitaan pertama yang ditemukan: puluhan motor bermasalah di Bojonegoro dan Tuban; Pertamina mengambil sampel di sejumlah SPBU dan mengarahkan pengaduan ke Call Center 135",
    sumber: [
      {
        judul: "5 fakta fenomena motor mogok di Bojonegoro diduga BBM oplosan",
        media: "detikJatim",
        tanggal: "Oct. 27, 2025",
        url: "https://www.detik.com/jatim/berita/d-8179773/5-fakta-fenomena-motor-mogok-di-bojonegoro-diduga-bbm-oplosan",
      },
    ],
  },
  {
    tanggal: "Selasa, 28 Okt",
    peristiwa:
      "Bengkel di Surabaya menerima banyak keluhan dalam dua hari dan satu bengkel menangani delapan motor mbrebet dalam sehari; Pertamina membuka 15 posko pengaduan di enam kota/kabupaten",
    sumber: [
      {
        judul:
          "Keluhan motor brebet usai isi bensin meluas di Surabaya, mekanik ungkap motor matic dan karbu paling rawan",
        media: "Jawa Pos",
        tanggal: "Oct. 29, 2025",
        url: "https://www.jawapos.com/surabaya-raya/2510280338/keluhan-motor-brebet-usai-isi-bensin-meluas-di-surabaya-mekanik-ungkap-motor-matic-dan-karbu-paling-rawan",
      },
      {
        judul: "Daftar 15 posko pengaduan motor brebet gegara Pertalite di SPBU Pertamina",
        media: "detikJatim",
        tanggal: "Oct. 28, 2025",
        url: "https://www.detik.com/jatim/bisnis/d-8182796/daftar-15-posko-pengaduan-motor-brebet-gegara-pertalite-di-spbu-pertamina",
      },
    ],
  },
  {
    tanggal: "Rabu, 29 Okt",
    peristiwa:
      "Posko bertambah menjadi 17; Pertalite dari terminal BBM Tuban dan Surabaya dinyatakan sesuai spesifikasi; investigasi mutu dan kuantitas dilakukan di tingkat SPBU; Menteri ESDM menugaskan tim Lemigas",
    sumber: [
      {
        judul: "Pertamina buka suara soal motor ngadat massal usai isi BBM",
        media: "detikFinance",
        tanggal: "Oct. 29, 2025",
        url: "https://finance.detik.com/energi/d-8184331/pertamina-buka-suara-soal-motor-ngadat-massal-usai-isi-bbm",
      },
      {
        judul:
          "Kabar terbaru investigasi penyebab motor brebet setelah diisi Pertalite di Tuban hingga Surabaya",
        media: "Liputan6",
        tanggal: "Oct. 30, 2025",
        url: "https://www.liputan6.com/regional/read/6198509/kabar-terbaru-investigasi-penyebab-motor-brebet-setelah-diisi-pertalite-di-tuban-hingga-surabaya",
      },
    ],
  },
  {
    tanggal: "Kamis, 30 Okt",
    peristiwa:
      "Sebanyak 162 laporan diterima (Bojonegoro 59, Tuban 44, Malang Raya 4); uji awal dengan pasta air dan pengamatan visual di dua SPBU tidak menemukan air; Menteri ESDM menyebut banyak bengkel melaporkan motor mbrebet",
    sumber: [
      {
        judul: "Pertamina terima ratusan aduan motor brebet gegara Pertalite",
        media: "detikJatim",
        tanggal: "Oct. 30, 2025",
        url: "https://www.detik.com/jatim/berita/d-8186697/pertamina-terima-ratusan-aduan-motor-brebet-gegara-pertalite",
      },
      {
        judul: "Viral motor brebet, ini kata Bahlil soal hasil uji BBM di Jatim",
        media: "detikJatim",
        tanggal: "Oct. 30, 2025",
        url: "https://www.detik.com/jatim/berita/d-8185434/viral-motor-brebet-ini-kata-bahlil-soal-hasil-uji-bbm-di-jatim",
      },
    ],
  },
  {
    tanggal: "Sabtu, 1 Nov",
    peristiwa:
      "Sekitar 290 keluhan, 99% di antaranya kendaraan roda dua; Pertamina menyatakan Pertalite tidak mengandung etanol",
    sumber: [
      {
        judul: "Heboh motor brebet usai isi Pertalite, begini temuan Pertamina",
        media: "detikOto",
        tanggal: "Nov. 1, 2025",
        url: "https://oto.detik.com/berita/d-8189437/heboh-motor-brebet-usai-isi-pertalite-begini-temuan-pertamina",
      },
    ],
  },
  {
    tanggal: "Senin, 3 Nov",
    peristiwa:
      "Posko diperpanjang hingga 10 November dengan lebih dari 290 laporan sejak 28 Oktober; pemberitaan lain menyebut 800 laporan dengan 462 laporan telah ditangani (57,75%)",
    sumber: [
      {
        judul: "Pertamina perpanjang posko aduan motor brebet di Jatim hingga 10 November",
        media: "Jawa Pos",
        tanggal: "Nov. 3, 2025",
        url: "https://www.jawapos.com/surabaya-raya/2511030204/pertamina-perpanjang-posko-aduan-motor-brebet-di-jatim-hingga-10-november",
      },
      {
        judul:
          "Jamin kualitas BBM terjaga, Pertamina Patra Niaga sudah tangani 57 persen kasus motor brebet di Jatim",
        media: "Jawa Pos",
        tanggal: "Nov. 4, 2025",
        url: "https://www.jawapos.com/energi/2511030387/jamin-kualitas-bbm-terjaga-pertamina-patra-niaga-sudah-tangani-57-persen-kasus-motor-brebet-di-jatim",
      },
    ],
  },
  {
    tanggal: "Selasa, 4 Nov",
    peristiwa:
      "Daftar 32 bengkel rujukan Pertamina (23 motor dan 9 mobil) di delapan kota/kabupaten diberitakan",
    sumber: [
      {
        judul:
          "Tak perlu cemas, Pertamina tunjuk 32 bengkel di Jatim tangani kendaraan brebet, ini daftarnya",
        media: "Jawa Pos",
        tanggal: "Nov. 4, 2025",
        url: "https://www.jawapos.com/berita-daerah/2511040183/tak-perlu-cemas-pertamina-tunjuk-32-bengkel-di-jatim-tangani-kendaraan-brebet-ini-daftarnya",
      },
    ],
  },
  {
    tanggal: "Rabu, 5 Nov",
    peristiwa:
      "Sebanyak 782 laporan ditangani di 33 bengkel resmi, sebagian besar dengan pembersihan tangki dan penggantian BBM; bengkel mitra di Surabaya menemukan sebagian kendaraan bermasalah pada busi, aki, koil, dan filter",
    sumber: [
      {
        judul:
          "Cepat dan tak berbelit, bengkel resmi Pertamina sudah tangani 782 laporan motor brebet di Jawa Timur",
        media: "Jawa Pos",
        tanggal: "Nov. 6, 2025",
        url: "https://www.jawapos.com/energi/2511050478/cepat-dan-tak-berbelit-bengkel-resmi-pertamina-sudah-tangani-782-laporan-motor-brebet-di-jawa-timur",
      },
      {
        judul:
          "Periksa puluhan kendaraan brebet, bengkel di Surabaya temukan banyak faktor penyebabnya",
        media: "Jawa Pos",
        tanggal: "Nov. 5, 2025",
        url: "https://www.jawapos.com/surabaya-raya/2511050213/periksa-puluhan-kendaraan-brebet-bengkel-di-surabaya-temukan-banyak-faktor-penyebabnya",
      },
    ],
  },
] as const;

export const DEFAULT_SIM_SETTINGS: SimSettings = {
  hMul: 4,
  sigma: 0.5,
  sensor: "normal",
};

const NF_CACHE: Record<number, Intl.NumberFormat> = {};
export function fmtId(v: number, d = 1): string {
  NF_CACHE[d] ??= new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
  return NF_CACHE[d].format(v).replace(/\u2212/g, "-");
}

export const pctId = (p: number, d = 1) => fmtId(p * 100, d);
export const sgnId = (v: number, d = 2) => (v > 0 ? "+" : "") + fmtId(v, d);

export function formatShortIdDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  const b = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return m ? `${Number(m[3])} ${b[Number(m[2]) - 1]} ${m[1]}` : iso || "-";
}

export function formatNewsDate(s: string): string {
  const bl: Record<string, string> = {
    Jan: "Jan",
    Feb: "Feb",
    Mar: "Mar",
    Apr: "Apr",
    May: "Mei",
    Jun: "Jun",
    Jul: "Jul",
    Aug: "Agu",
    Sep: "Sep",
    Sept: "Sep",
    Oct: "Okt",
    Nov: "Nov",
    Dec: "Des",
  };
  const m = /^([A-Za-z]+)\.?\s+(\d+),\s*(\d{4})/.exec(s);
  return m ? `${m[2]} ${bl[m[1]] || m[1]} ${m[3]}` : s;
}

export function loadSimSettings(): SimSettings {
  if (typeof window === "undefined") return DEFAULT_SIM_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SIM_SETTINGS_KEY);
    if (!raw) return DEFAULT_SIM_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SimSettings>;
    const hMul = parsed.hMul === 5 ? 5 : 4;
    const sensor = parsed.sensor === "lapisan" ? "lapisan" : "normal";
    const sigma =
      typeof parsed.sigma === "number" &&
      DERAU.some((d) => Math.abs(d.sigma - parsed.sigma!) < 1e-9)
        ? parsed.sigma
        : 0.5;
    return { hMul, sigma, sensor };
  } catch {
    return DEFAULT_SIM_SETTINGS;
  }
}

export function saveSimSettings(next: SimSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SIM_SETTINGS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("siaga-storage"));
  } catch {}
}

export function loadTrialReports(): TrialReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TRIAL_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTrialReports(reports: TrialReport[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TRIAL_REPORTS_KEY, JSON.stringify(reports));
    window.dispatchEvent(new Event("siaga-storage"));
  } catch {}
}

export function kelistrikanSummary(r: Pick<TrialReport, "kel">): string {
  const v = Object.values(r.kel || {});
  if (v.length < 5) return "Belum lengkap";
  if (v.every((x) => x === "Bagus")) return "Bagus semua";
  if (v.some((x) => x === "Bermasalah")) return "Ada bermasalah";
  return "Ada yang tidak dicek";
}

/* ---------------- Physical Sensor Model (exact match with paper/reference) */
export function cx(eps: number): number {
  return (MODEL.EPS0 * MODEL.A) / ((2 * MODEL.T_KACA) / MODEL.EPS_KACA + MODEL.D / eps);
}

export function freq(e: Electrode, c: number): number {
  return 1 / (MODEL.K * MODEL.R[e] * (MODEL.CP[e] + c));
}

export function epsMix(vb: number, ve: number, vw: number): number {
  const v = vb + ve + vw;
  return (vb * MODEL.EPS.bensin + ve * MODEL.EPS.etanol + vw * MODEL.EPS.air) / v;
}

export function tutupan(h: number, e: Electrode): number {
  const [a, b] = MODEL.ELEK[e];
  return Math.min(Math.max((MODEL.DASAR_DALAM + h - a) / (b - a), 0), 1);
}

export function cxSemua(b: Blend, air: number, berlapis: boolean, m: number) {
  const ve = MODEL.VE[b];
  const vb = MODEL.VB[b];
  if (!berlapis) {
    const el = epsMix(vb, ve, air);
    const c = {} as Record<Electrode, number>;
    ELECTRODES.forEach((e) => {
      c[e] = cx(el);
    });
    return { c, h: 0 };
  }
  const etB = m * ve;
  const vB = air + etB;
  const h = (vB * 1000) / MODEL.LUAS;
  const eB = (air * MODEL.EPS.air + etB * MODEL.EPS.etanol) / vB;
  const eA = epsMix(vb, ve - etB, 0);
  const c = {} as Record<Electrode, number>;
  ELECTRODES.forEach((e) => {
    const p = tutupan(h, e);
    c[e] = p * cx(eB) + (1 - p) * cx(eA);
  });
  return { c, h };
}

export function langkahPisah(b: Blend): number {
  if (b === "E0") return 1;
  return Math.max(Math.ceil(Math.round(((MODEL.TOL[b] - MODEL.W0[b]) / MODEL.LANGKAH) * 1e6) / 1e6), 0);
}

export function kondisiSampel(b: Blend, s: number): "air bebas" | "berlapis" | "keruh" | "jernih" {
  const lp = langkahPisah(b);
  if (s >= lp) return b === "E0" ? "air bebas" : "berlapis";
  return s === lp - 1 && s > 0 ? "keruh" : "jernih";
}

export function derauRow(sig: number, derauList: readonly DerauRow[] = DERAU) {
  return derauList.reduce(
    (best, d) => (Math.abs(d.sigma - sig) < Math.abs(best.sigma - sig) ? d : best),
    derauList[0],
  );
}

function mulberry(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r: () => number) {
  let u = 0;
  while (u === 0) u = r();
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export type TubeReading = {
  blend: Blend;
  s: number;
  kond: "air bebas" | "berlapis" | "keruh" | "jernih";
  lap: boolean;
  h: number;
  vB: number;
  f: Record<Electrode, number>;
  d: Record<Electrode, number>;
  dn: Record<Electrode, number>;
  sel: number;
  seln: number;
  AL: number;
  status: "lapisan" | "normal";
};

export function bacaSensor(b: Blend, air: number, sigma: number, seed: number): TubeReading {
  const s = Math.round(air / MODEL.LANGKAH);
  const kond = kondisiSampel(b, s);
  const lap = s >= langkahPisah(b);
  const m = MODEL.M;
  const c0 = cxSemua(b, MODEL.W0[b], false, m).c;
  const r = cxSemua(b, MODEL.W0[b] + s * MODEL.LANGKAH, lap, m);
  const iB = BLENDS.indexOf(b);
  const rb = mulberry(seed * 7919 + iB * 131 + 17);
  const rs = mulberry(seed * 7919 + iB * 131 + s * 29 + 911);
  const f0 = {} as Record<Electrode, number>;
  const f = {} as Record<Electrode, number>;
  const d = {} as Record<Electrode, number>;
  const dn = {} as Record<Electrode, number>;
  ELECTRODES.forEach((e) => {
    const a = freq(e, c0[e]);
    const z = freq(e, r.c[e]);
    f0[e] = a * (1 + (sigma / 100) * gauss(rb));
    f[e] = s === 0 ? f0[e] : z * (1 + (sigma / 100) * gauss(rs));
    d[e] = ((f[e] - f0[e]) / f0[e]) * 100;
    dn[e] = ((z - a) / a) * 100;
  });
  const AL = derauRow(sigma).a_l;
  const sel = d.E3 - d.E1;
  return {
    blend: b,
    s,
    kond,
    lap,
    h: r.h,
    vB: lap ? MODEL.W0[b] + s * MODEL.LANGKAH + m * MODEL.VE[b] : 0,
    f,
    d,
    dn,
    sel,
    seln: dn.E3 - dn.E1,
    AL,
    status: sel > AL ? "lapisan" : "normal",
  };
}

/* ---------------- CUSUM Scenario Calculation */
export function calcScenarioCusum(
  hMul: 4 | 5 = 4,
  seriData: { readonly dasar: readonly number[]; readonly x: readonly number[] } = SERI,
) {
  const d = seriData.dasar;
  const n = d.length;
  const mu0 = d.reduce((a, b) => a + b, 0) / n;
  let sd = Math.sqrt(d.reduce((a, b) => a + (b - mu0) * (b - mu0), 0) / (n - 1));
  if (!(sd > 0)) sd = 1;
  const k = 0.5 * sd;
  const h = hMul * sd;
  let s = 0;
  const S = seriData.x.map((v) => {
    s = Math.max(0, s + v - mu0 - k);
    return s;
  });
  const alarmIdx = S.findIndex((v) => v > h);
  return { mu0, sd, k, h, S, alarm: alarmIdx < 0 ? null : alarmIdx };
}

export type SimulationDashboardPayload = {
  source: string;
  model: typeof MODEL;
  derau: readonly DerauRow[];
  seri: typeof SERI & ReturnType<typeof calcScenarioCusum>;
  form_url: string;
};

export type SimulationLabPayload = {
  source: string;
  model: typeof MODEL;
  prototipe: typeof PROTOTIPE;
  teori: typeof TEORI;
  sinyal: typeof SINYAL;
  derau: readonly DerauRow[];
  tol_geser: typeof TOL_GESER;
  wadah: typeof WADAH;
  biaya: typeof BIAYA;
};

export type SimulationKasusPayload = {
  source: string;
  cusum: typeof CUSUM_NET;
  lini: typeof LINI_MASA;
};

export type SimulationFullPayload = SimulationDashboardPayload &
  SimulationLabPayload &
  SimulationKasusPayload;

export const hitungHari = (t: number) =>
  t < 0 ? SERI.dasar[SERI.dasar.length + t] : SERI.x[t];

export const hitungBengkelHari = (b: (typeof SERI.bengkel)[number], t: number) =>
  t < 0 ? b.dasar[b.dasar.length + t] : b.x[t];

export const STATUS_INFO = {
  NN: {
    nama: "NORMAL",
    color: "hijau",
    desc: "Laporan bengkel masih di sekitar rata-rata normal dan sensor tidak menemukan lapisan bawah.",
    act: [
      "Aman, pemantauan rutin tetap berjalan",
      "Bengkel tetap mengisi laporan harian",
    ],
    elim: "-",
    elimT: "tidak ada dugaan yang perlu disingkirkan",
  },
  NL: {
    nama: "PERIKSA TANGKI",
    color: "kuning",
    desc: "Sensor menemukan lapisan bawah, tetapi laporan bengkel masih normal. Ini peringatan dini sebelum BBM bermasalah sampai ke konsumen.",
    act: [
      "Tangani tangki sebelum BBM bermasalah sampai ke konsumen",
      "Uji ulang sampel setelah tangki ditangani",
    ],
    elim: "0",
    elimT: "dari 4 dugaan",
  },
  AN: {
    nama: "WASPADA",
    color: "orange",
    desc: "Laporan bengkel melonjak, tetapi sensor tidak menemukan air. Penyebab dicari pada mutu pasokan, endapan, atau kontaminan lain.",
    act: [
      "Telusuri mutu pasokan, endapan, atau kontaminan lain",
      "Ambil sampel untuk uji laboratorium",
    ],
    elim: "3",
    elimT: "dari 4: air, kendaraan, pengguna",
  },
  AL: {
    nama: "PRIORITAS TINGGI",
    color: "merah",
    desc: "Laporan bengkel melonjak dan sensor menemukan lapisan bawah. Dugaan kuat ada air di tangki SPBU.",
    act: [
      "Hentikan sementara penjualan dari tangki terkait",
      "Kuras tangki, lalu uji ulang",
    ],
    elim: "2",
    elimT: "dari 4: kendaraan, pengguna",
  },
} as const;

export type ScenarioStatusKey = keyof typeof STATUS_INFO;
