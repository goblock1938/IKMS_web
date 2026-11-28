"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CircleCheckIcon,
  ClipboardListIcon,
  InfoIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
} from "@/components/Icons";
import {
  GOOGLE_FORM_URL,
  formatShortIdDate,
  kelistrikanSummary,
  type TrialReport,
} from "@/lib/siaga-data";

const WORKSHOPS = ["B1", "B2", "B3", "B4"] as const;

const BBM_OPTIONS = [
  { value: "Pertalite", label: "Pertalite", sub: "RON 90" },
  { value: "Pertamax", label: "Pertamax", sub: "RON 92" },
  { value: "Pertamax Green 95", label: "Pertamax Green", sub: "RON 95" },
  { value: "Pertamax Turbo", label: "Pertamax Turbo", sub: "RON 98" },
  { value: "Merek lain", label: "Merek lain", sub: "Shell, BP, dll." },
  { value: "Tidak tahu", label: "Tidak tahu", sub: "pelanggan lupa" },
] as const;

const KELUHAN_OPTIONS = [
  "Brebet saat digas",
  "Susah dihidupkan",
  "Mati sendiri",
  "Tarikan lemah",
  "Boros bensin",
] as const;

const KELISTRIKAN_PARTS = [
  "Busi",
  "Koil dan kabel busi",
  "CDI atau ECU",
  "Aki dan pengisian",
  "Filter dan pompa BBM",
] as const;

const KELISTRIKAN_CHOICES = ["Bagus", "Bermasalah", "Tidak dicek"] as const;

const BOTOL_OPTIONS = [
  { value: "Bening, normal", label: "Bening", sub: "normal" },
  { value: "Keruh", label: "Keruh", sub: "berkabut" },
  { value: "Ada lapisan atau air di bawah", label: "Ada lapisan", sub: "atau air di bawah" },
  { value: "Ada kotoran atau endapan", label: "Ada endapan", sub: "atau kotoran" },
  { value: "Tidak dicek", label: "Tidak dicek", sub: "belum dilihat" },
] as const;

const TINDAKAN_OPTIONS = [
  "Kuras tangki",
  "Ganti BBM baru",
  "Bersihkan karburator atau injektor",
  "Ganti busi",
  "Ganti filter atau pompa BBM",
] as const;

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const choice = (active: boolean) =>
  cx(
    "cursor-pointer rounded-xl border text-sm font-semibold transition-colors",
    active
      ? "border-zinc-900 bg-zinc-900 text-white"
      : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100",
  );

const inputCls =
  "w-full rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none focus-visible:ring-[3px] focus-visible:ring-sky-300";

function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 999,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  const button =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-xl font-bold hover:bg-zinc-100 active:bg-zinc-200";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`Kurangi ${label}`}
          className={button}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <MinusIcon className="h-5 w-5" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          aria-label={label}
          value={value}
          onChange={(event) => {
            const digits = event.target.value.replace(/[^0-9]/g, "").slice(0, 3);
            onChange(Math.min(max, Math.max(min, Number(digits) || 0)));
          }}
          className="h-11 w-16 rounded-xl border border-zinc-200 text-center text-lg font-bold tabular-nums"
        />
        <button
          type="button"
          aria-label={`Tambah ${label}`}
          className={button}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          <PlusIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function Section({ no, title, children }: { no: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-500">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-black text-white">
          {no}
        </span>
        {title.toUpperCase()}
      </h2>
      {children}
    </section>
  );
}

export default function ReportForm({ today }: { today: string }) {
  const [kodeSelect, setKodeSelect] = useState("");
  const [kodeLain, setKodeLain] = useState("");
  const [tgl, setTgl] = useState(today);
  const [periksa, setPeriksa] = useState(10);
  const [gejala, setGejala] = useState(0);
  const [bbm, setBbm] = useState("");
  const [kec, setKec] = useState("");
  const [keluhan, setKeluhan] = useState<string[]>([]);
  const [kel, setKel] = useState<Record<string, string>>({});
  const [botol, setBotol] = useState("");
  const [tindakan, setTindakan] = useState<string[]>([]);
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneSummary, setDoneSummary] = useState<{
    kode: string;
    tgl: string;
    periksa: number;
    gejala: number;
    note: string;
  } | null>(null);

  const kode = kodeSelect === "lain" ? kodeLain.trim().toUpperCase() : kodeSelect;

  function toggleMulti(list: string[], value: string, setter: (v: string[]) => void) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    let msg = "";
    if (!kode) msg = "Pilih atau tulis kode bengkel.";
    else if (!tgl) msg = "Isi tanggal laporan.";
    else if (gejala > periksa)
      msg = "Jumlah bergejala tidak boleh lebih besar dari jumlah kendaraan yang diperiksa.";
    else if (gejala > 0 && !bbm) msg = "Pilih BBM terakhir kendaraan bergejala.";
    else if (gejala > 0 && Object.keys(kel).length < 5)
      msg = "Lengkapi cek kelistrikan, satu pilihan untuk setiap bagian.";
    else if (gejala > 0 && !botol) msg = "Pilih kondisi BBM di botol bening.";

    if (msg) {
      setError(msg);
      return;
    }
    setError("");

    const report: TrialReport = {
      kode,
      tgl,
      periksa,
      gejala,
      bbm,
      kec: kec.trim(),
      keluhan,
      kel,
      botol,
      tindakan,
      catatan: catatan.trim(),
    };

    setSubmitting(true);
    try {
      const response = await fetch("/api/daily-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "Gagal mengirim laporan ke server.");
        return;
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
      return;
    } finally {
      setSubmitting(false);
    }

    const ks = kelistrikanSummary(report);
    const cat =
      gejala === 0
        ? "Tidak ada kendaraan bergejala hari ini."
        : ks === "Bagus semua"
          ? `${gejala} kendaraan dihitung sebagai kasus gejala BBM karena semua butir kelistrikan bagus.`
          : "Ada butir kelistrikan yang bermasalah atau tidak dicek. Pastikan kendaraan tersebut tidak ikut dihitung sebagai kasus BBM.";

    window.dispatchEvent(new Event("siaga-reports-updated"));
    setDoneSummary({ kode, tgl, periksa, gejala, note: cat });
    setKodeSelect("");
    setKodeLain("");
    setTgl(today);
    setPeriksa(10);
    setGejala(0);
    setBbm("");
    setKec("");
    setKeluhan([]);
    setKel({});
    setBotol("");
    setTindakan([]);
    setCatatan("");
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6" data-ui="app">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-black tracking-tight sm:text-2xl">
          <ClipboardListIcon className="h-6 w-6" /> Laporan Harian Bengkel
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Isian berupa pilihan, sekitar 2 menit.</p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs leading-relaxed text-blue-950">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <div className="space-y-1">
          <p>
            <b>Terhubung ke API.</b> Laporan harian yang dikirim dari formulir ini disimpan ke
            backend dan langsung tampil di Dashboard Admin serta ringkasan Statistik.
          </p>
          <p>
            Laporan asli dari bengkel diisi lewat Google Form tim:{" "}
            <a
              href={GOOGLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-700 underline"
            >
              buka Google Form laporan
            </a>
            .
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
        <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Form ini tidak meminta nama pelanggan, nomor HP, pelat nomor, atau nama SPBU, sesuai UU
          No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.
        </span>
      </div>

      {doneSummary && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 shadow-sm"
        >
          <p className="flex items-center gap-2 font-bold text-emerald-800">
            <CircleCheckIcon className="h-5 w-5" />
            Laporan harian tersimpan ke backend API.
          </p>
          <p className="mt-1.5 text-xs leading-relaxed">
            {doneSummary.kode} · {formatShortIdDate(doneSummary.tgl)} · {doneSummary.periksa}{" "}
            diperiksa · {doneSummary.gejala} bergejala BBM. {doneSummary.note}
          </p>
          <p className="mt-2 flex flex-wrap gap-4">
            <Link href="/stats" className="text-xs font-bold text-emerald-800 underline">
              Lihat di Dasbor
            </Link>
            <Link href="/admin" className="text-xs font-bold text-emerald-800 underline">
              Buka Dashboard Admin
            </Link>
          </p>
        </div>
      )}

      <form
        className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm *:mb-7 *:break-inside-avoid *:last:mb-0 lg:columns-2 lg:gap-10"
        onSubmit={handleSubmit}
        noValidate
      >
        <Section no={1} title="Bengkel dan tanggal">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="fKode" className="text-sm font-medium">
                Kode bengkel
              </label>
              <select
                id="fKode"
                value={kodeSelect}
                onChange={(event) => setKodeSelect(event.target.value)}
                className={cx(inputCls, "h-12")}
              >
                <option value="">Pilih kode bengkel</option>
                {WORKSHOPS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
                <option value="lain">Kode lain</option>
              </select>
              {kodeSelect === "lain" && (
                <input
                  type="text"
                  maxLength={20}
                  value={kodeLain}
                  onChange={(e) => setKodeLain(e.target.value)}
                  placeholder="Tulis kode dari tim, contoh BKL-05"
                  className={cx(inputCls, "mt-2 h-11 text-sm")}
                />
              )}
              <p className="text-xs text-zinc-500">
                Nama bengkel tidak ditulis, cukup kode dari tim.
              </p>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="fTgl" className="text-sm font-medium">
                Tanggal laporan
              </label>
              <input
                id="fTgl"
                type="date"
                value={tgl}
                onChange={(event) => setTgl(event.target.value)}
                className={cx(inputCls, "h-12")}
              />
            </div>
          </div>
        </Section>

        <Section no={2} title="Jumlah kendaraan hari ini">
          <div className="space-y-3 rounded-xl border border-zinc-200 p-3.5">
            <Stepper label="Diperiksa" value={periksa} onChange={setPeriksa} />
            <div className="border-t border-zinc-200" />
            <Stepper label="Bergejala BBM" value={gejala} onChange={setGejala} />
          </div>
          <p className="text-xs text-zinc-500">
            Hitung sebagai bergejala BBM hanya kendaraan yang semua butir kelistrikannya bagus.
          </p>
        </Section>

        <Section no={3} title="BBM terakhir kendaraan bergejala">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="BBM terakhir">
            {BBM_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={bbm === option.value}
                onClick={() => setBbm(option.value)}
                className={cx(
                  choice(bbm === option.value),
                  "flex min-h-14 flex-col items-center justify-center px-2 py-2 text-xs",
                )}
              >
                <span>{option.label}</span>
                <span
                  className={cx(
                    "text-[10px] font-normal",
                    bbm === option.value ? "text-zinc-300" : "text-zinc-400",
                  )}
                >
                  {option.sub}
                </span>
              </button>
            ))}
          </div>
          <div className="space-y-1.5 pt-1">
            <label htmlFor="fKec" className="text-xs font-medium text-zinc-600">
              Kecamatan tempat mengisi (opsional)
            </label>
            <input
              id="fKec"
              maxLength={40}
              placeholder="Contoh: Rungkut"
              value={kec}
              onChange={(event) => setKec(event.target.value)}
              className={cx(inputCls, "h-11 text-sm")}
            />
            <p className="text-xs text-zinc-500">
              Cukup nama kecamatan. Jangan tulis nama SPBU.
            </p>
          </div>
        </Section>

        <Section no={4} title="Keluhan">
          <div className="flex flex-wrap gap-2">
            {KELUHAN_OPTIONS.map((item) => {
              const active = keluhan.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleMulti(keluhan, item, setKeluhan)}
                  className={cx(choice(active), "px-3 py-2 text-xs")}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </Section>

        <Section no={5} title="Cek kelistrikan kendaraan bergejala">
          <div className="overflow-x-auto rounded-lg border border-zinc-200">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
                  <th className="px-3 py-2 text-left font-semibold">Bagian</th>
                  {KELISTRIKAN_CHOICES.map((c) => (
                    <th key={c} className="px-2 py-2 text-center font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {KELISTRIKAN_PARTS.map((part) => (
                  <tr key={part} className="border-b border-zinc-100 last:border-0">
                    <td className="px-3 py-2.5 font-medium">{part}</td>
                    {KELISTRIKAN_CHOICES.map((c) => (
                      <td key={c} className="px-2 py-2.5 text-center">
                        <input
                          type="radio"
                          name={`kel_${part}`}
                          value={c}
                          aria-label={`${part}: ${c}`}
                          checked={kel[part] === c}
                          onChange={() => setKel((prev) => ({ ...prev, [part]: c }))}
                          className="h-4 w-4 accent-zinc-900"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section no={6} title="BBM dituang ke botol bening">
          <div
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            role="radiogroup"
            aria-label="Kondisi BBM di botol bening"
          >
            {BOTOL_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={botol === option.value}
                onClick={() => setBotol(option.value)}
                className={cx(
                  choice(botol === option.value),
                  "flex min-h-14 flex-col items-center justify-center px-2 py-2 text-xs",
                )}
              >
                <span>{option.label}</span>
                <span
                  className={cx(
                    "text-[10px] font-normal",
                    botol === option.value ? "text-zinc-300" : "text-zinc-400",
                  )}
                >
                  {option.sub}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-zinc-500">Diamkan sebentar, lihat dengan latar terang.</p>
        </Section>

        <Section no={7} title="Tindakan dan catatan">
          <div className="flex flex-wrap gap-2">
            {TINDAKAN_OPTIONS.map((item) => {
              const active = tindakan.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleMulti(tindakan, item, setTindakan)}
                  className={cx(choice(active), "px-3 py-2 text-xs")}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <div className="space-y-1.5 pt-1">
            <label htmlFor="fCatatan" className="text-xs font-medium text-zinc-600">
              Catatan singkat (opsional)
            </label>
            <textarea
              id="fCatatan"
              rows={3}
              maxLength={300}
              placeholder="Contoh: 3 motor brebet, semua isi di kecamatan yang sama"
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              className={cx(inputCls, "py-2 text-sm")}
            />
          </div>
        </Section>

        <div className="space-y-2 pt-1">
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!kode || submitting}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-zinc-900 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Mengirim laporan…" : "Kirim laporan harian"}
          </button>
          {!kode && (
            <p className="text-center text-xs text-zinc-400">Pilih kode bengkel dulu</p>
          )}
        </div>
      </form>
    </main>
  );
}
