"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CameraIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
} from "@/components/Icons";
import { FUEL_OPTIONS } from "@/lib/monitoring";

export type WorkshopOption = { id: string; name: string; district: string; city: string };

const SYMPTOMS = [
  { key: "mbrebet", label: "Mbrebet" },
  { key: "mogok", label: "Mogok" },
  { key: "susahHidup", label: "Susah hidup" },
  { key: "tenagaTurun", label: "Tenaga turun" },
] as const;
type SymptomKey = (typeof SYMPTOMS)[number]["key"];

const PARTS = [
  { label: "Busi", field: "kelistrikan_busi" },
  { label: "Koil", field: "kelistrikan_koil" },
  { label: "CDI/ECU", field: "kelistrikan_cdi_ecu" },
  { label: "Aki", field: "kelistrikan_aki" },
] as const;

const WATER = ["Ada", "Tidak ada", "Tidak dicek"] as const;

type ReportState = { status: "idle" | "success" | "error"; message?: string };

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const choice = (active: boolean, activeClass = "border-zinc-900 bg-zinc-900 text-white") =>
  cx(
    "rounded-xl border text-sm font-semibold transition-colors",
    active ? activeClass : "border-zinc-200 bg-zinc-50 text-zinc-600 active:bg-zinc-200",
  );

const input =
  "w-full rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-900 outline-none focus-visible:ring-[3px] focus-visible:ring-sky-300";

function Stepper({
  label,
  value,
  onChange,
  min = 0,
  max = 200,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  const button =
    "flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-xl font-bold active:bg-zinc-200";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex items-center gap-1">
        <button type="button" aria-label={`Kurangi ${label}`} className={button} onClick={() => onChange(Math.max(min, value - 1))}>
          <MinusIcon className="h-5 w-5" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          aria-label={label}
          value={value}
          min={min}
          max={max}
          onChange={(event) => onChange(Math.min(max, Math.max(min, Number(event.target.value) || 0)))}
          className="h-11 w-16 rounded-xl border border-zinc-200 text-center text-lg font-bold tabular-nums"
        />
        <button type="button" aria-label={`Tambah ${label}`} className={button} onClick={() => onChange(Math.min(max, value + 1))}>
          <PlusIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function Section({ no, title, children }: { no: number; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-500">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-black text-white">
          {no}
        </span>
        {title.toUpperCase()}
      </h3>
      {children}
    </section>
  );
}

function ReportFormInner({
  today,
  workshops,
  onReset,
}: {
  today: string;
  workshops: WorkshopOption[];
  onReset: () => void;
}) {
  const [state, setState] = useState<ReportState>({ status: "idle" });
  const [pending, setPending] = useState(false);
  const [workshopId, setWorkshopId] = useState(workshops.length === 1 ? workshops[0].id : "");
  const [date, setDate] = useState(today);
  const [checked, setChecked] = useState(10);
  const [symptomatic, setSymptomatic] = useState(0);
  const [symptoms, setSymptoms] = useState<Record<SymptomKey, boolean>>({
    mbrebet: false,
    mogok: false,
    susahHidup: false,
    tenagaTurun: false,
  });
  const [fuel, setFuel] = useState("");
  const [fuelOther, setFuelOther] = useState("");
  const [station, setStation] = useState("");
  const [electrical, setElectrical] = useState<"Normal" | "Ada masalah">("Normal");
  const [badParts, setBadParts] = useState<string[]>([]);
  const [water, setWater] = useState<(typeof WATER)[number]>("Tidak dicek");
  const [photo, setPhoto] = useState("");
  const [notes, setNotes] = useState("");

  const groups = useMemo(() => {
    const cities = [...new Set(workshops.map((w) => w.city))];
    const order = ["Surabaya", "Sidoarjo"];
    cities.sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
    });
    return cities.map((city) => ({ city, items: workshops.filter((w) => w.city === city) }));
  }, [workshops]);

  const workshop = workshops.find((w) => w.id === workshopId);
  const anySymptom = Object.values(symptoms).some(Boolean);

  const hint = !workshopId
    ? "Pilih bengkel dulu"
    : !fuel
      ? "Pilih BBM terakhir dulu"
      : symptomatic > checked
        ? "Perbaiki jumlah bergejala"
        : symptomatic > 0 && !anySymptom
          ? "Lengkapi gejala yang ditemukan"
          : fuel === "lainnya" && !fuelOther.trim()
            ? "Tulis jenis BBM lainnya"
            : electrical === "Ada masalah" && badParts.length === 0
              ? "Pilih komponen kelistrikan yang bermasalah"
              : null;
  const canSubmit = hint === null && Boolean(date) && !pending;

  async function submit() {
    if (!canSubmit) return;
    setPending(true);
    setState({ status: "idle" });
    const payload = {
      workshopId,
      date,
      vehiclesChecked: checked,
      vehiclesSymptomatic: symptomatic,
      symptoms: SYMPTOMS.filter((item) => symptoms[item.key]).map((item) => item.key),
      fuelType: fuel,
      fuelOther: fuelOther.trim(),
      spbu: station.trim(),
      sparkPlugStatus: badParts.includes("Busi") && electrical === "Ada masalah" ? "tidak_normal" : "normal",
      coilStatus: badParts.includes("Koil") && electrical === "Ada masalah" ? "tidak_normal" : "normal",
      cdiEcuStatus: badParts.includes("CDI/ECU") && electrical === "Ada masalah" ? "tidak_normal" : "normal",
      batteryStatus: badParts.includes("Aki") && electrical === "Ada masalah" ? "tidak_normal" : "normal",
      waterSedimentStatus:
        water === "Ada" ? "ya" : water === "Tidak ada" ? "tidak" : "tidak_dicek",
      photoUrl: photo.trim(),
      notes: notes.trim(),
    };
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setState({ status: "error", message: result.error ?? "Laporan belum tersimpan." });
      } else {
        setState({ status: "success" });
      }
    } catch {
      setState({ status: "error", message: "Server tidak dapat dijangkau. Coba lagi." });
    } finally {
      setPending(false);
    }
  }

  if (state.status === "success") {
    return (
      <div className="mx-auto max-w-md pt-6">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center shadow-sm" role="status">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-white">
            <CircleCheckIcon className="h-11 w-11" />
          </div>
          <h2 className="mt-4 text-2xl font-black text-emerald-800">Laporan terkirim</h2>
          <p className="mt-2 text-sm text-emerald-900/80">
            Terima kasih! Laporan dari <b>{workshop?.name ?? "bengkel Anda"}</b> tanggal{" "}
            <b>{date.split("-").reverse().join("/")}</b> sudah masuk ke sistem.
          </p>
          <div className="mt-6 space-y-2">
            <Link
              href="/stats"
              className="flex h-12 w-full items-center justify-center rounded-md bg-zinc-900 text-base font-medium text-white hover:bg-zinc-800"
            >
              Lihat dasbor
            </Link>
            <button
              type="button"
              onClick={onReset}
              className="h-12 w-full rounded-md border border-zinc-300 bg-white text-base font-medium hover:bg-zinc-50"
            >
              Isi laporan lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  const n = (base: number) => base + (symptomatic > 0 ? 1 : 0);

  return (
    <div className="mx-auto w-full max-w-xl flex-1 space-y-5 px-4 py-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-black tracking-tight sm:text-2xl">
          <ClipboardListIcon className="h-6 w-6" /> Laporan Harian Bengkel
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Cukup ±1 menit. Semua isian berupa pilihan, tidak perlu mengetik banyak.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
        <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Form ini <b>tidak meminta data pribadi pelanggan</b> (nama, nomor HP, pelat nomor) sesuai UU
          No. 27/2022 tentang Pelindungan Data Pribadi.
        </span>
      </div>

      <form
        className="space-y-7 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Section no={1} title="Bengkel & tanggal">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="bengkel" className="text-sm font-medium">
                Nama bengkel
              </label>
              <select
                id="bengkel"
                value={workshopId}
                onChange={(event) => setWorkshopId(event.target.value)}
                className={cx(input, "h-12")}
              >
                <option value="" disabled>
                  Pilih bengkel Anda
                </option>
                {groups.map((group) => (
                  <optgroup key={group.city} label={group.city}>
                    {group.items.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} — {w.district}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="tanggal" className="text-sm font-medium">
                Tanggal laporan
              </label>
              <input
                id="tanggal"
                type="date"
                value={date}
                max={today}
                onChange={(event) => setDate(event.target.value)}
                className={cx(input, "h-12")}
              />
            </div>
          </div>
        </Section>

        <Section no={2} title="Jumlah kendaraan hari ini">
          <div className="space-y-3 rounded-xl border border-zinc-200 p-3.5">
            <Stepper
              label="Diperiksa"
              value={checked}
              onChange={(value) => {
                setChecked(value);
                setSymptomatic((current) => Math.min(current, value));
              }}
            />
            <div className="border-t border-zinc-200" />
            <Stepper
              label="Bergejala BBM"
              value={symptomatic}
              onChange={(value) => setSymptomatic(Math.min(value, checked))}
            />
            {symptomatic > checked && (
              <p className="text-xs font-semibold text-red-600" role="alert">
                Jumlah bergejala tidak boleh melebihi jumlah diperiksa.
              </p>
            )}
          </div>
        </Section>

        {symptomatic > 0 && (
          <Section no={3} title="Gejala yang ditemukan">
            <div className="grid grid-cols-2 gap-2">
              {SYMPTOMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={symptoms[item.key]}
                  onClick={() => setSymptoms((current) => ({ ...current, [item.key]: !current[item.key] }))}
                  className={cx(choice(symptoms[item.key]), "h-12")}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-zinc-500">Pilih satu atau lebih.</p>
          </Section>
        )}

        <Section no={n(3)} title="BBM terakhir kendaraan bergejala">
          <div className="grid grid-cols-3 gap-2">
            {FUEL_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={fuel === option.value}
                onClick={() => setFuel(option.value)}
                className={cx(choice(fuel === option.value), "flex h-16 flex-col items-center justify-center text-xs")}
              >
                <span>{option.short}</span>
                <span className={cx("text-[10px] font-normal", fuel === option.value ? "text-zinc-300" : "text-zinc-400")}>
                  {option.ron}
                </span>
              </button>
            ))}
          </div>
          {fuel === "lainnya" && (
            <div className="space-y-1.5">
              <label htmlFor="bbm-lain" className="text-xs font-medium text-zinc-500">
                Jenis BBM lainnya
              </label>
              <input
                id="bbm-lain"
                className={cx(input, "h-11 text-sm")}
                maxLength={100}
                placeholder="Tulis jenis BBM"
                value={fuelOther}
                onChange={(event) => setFuelOther(event.target.value)}
              />
            </div>
          )}
          <div className="space-y-1.5 pt-1">
            <label htmlFor="spbu" className="text-xs font-medium text-zinc-500">
              SPBU tempat mengisi (opsional)
            </label>
            <input
              id="spbu"
              className={cx(input, "h-11 text-sm")}
              maxLength={120}
              placeholder="cth: SPBU Jl. Raya Darmo"
              value={station}
              onChange={(event) => setStation(event.target.value)}
            />
          </div>
        </Section>

        <Section no={n(4)} title="Cek kelistrikan">
          <div className="grid grid-cols-2 gap-2">
            {(["Normal", "Ada masalah"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={electrical === option}
                onClick={() => setElectrical(option)}
                className={cx(choice(electrical === option), "h-12")}
              >
                {option === "Normal" ? "Normal semua" : "Ada masalah"}
              </button>
            ))}
          </div>
          {electrical === "Ada masalah" && (
            <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
              {PARTS.map((part) => {
                const active = badParts.includes(part.label);
                return (
                  <button
                    key={part.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setBadParts((current) =>
                        active ? current.filter((p) => p !== part.label) : [...current, part.label],
                      )
                    }
                    className={cx(choice(active, "border-amber-500 bg-amber-400 text-amber-950"), "h-11 text-xs")}
                  >
                    {part.label}
                  </button>
                );
              })}
            </div>
          )}
        </Section>

        <Section no={n(5)} title="Air / endapan di tangki atau karburator">
          <div className="grid grid-cols-3 gap-2">
            {WATER.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={water === option}
                onClick={() => setWater(option)}
                className={cx(
                  choice(
                    water === option,
                    option === "Ada" ? "border-red-600 bg-red-600 text-white" : "border-zinc-900 bg-zinc-900 text-white",
                  ),
                  "h-12 text-xs sm:text-sm",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </Section>

        <Section no={n(6)} title="Lampiran & catatan (opsional)">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="foto" className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                <CameraIcon className="h-3.5 w-3.5" /> Link foto (opsional)
              </label>
              <input
                id="foto"
                type="url"
                className={cx(input, "h-11 text-sm")}
                placeholder="Tempel link foto di sini"
                value={photo}
                onChange={(event) => setPhoto(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="catatan" className="text-xs font-medium text-zinc-500">
                Catatan singkat (opsional)
              </label>
              <textarea
                id="catatan"
                rows={2}
                maxLength={1000}
                className={cx(input, "py-2 text-sm")}
                placeholder="cth: 3 motor mbrebet, semua isi di SPBU yang sama"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>
          </div>
        </Section>

        <div className="space-y-2 pt-1">
          {state.status === "error" && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {state.message}
            </p>
          )}
          <button
            type="submit"
            disabled={!canSubmit}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-md bg-emerald-600 text-base font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Mengirim…
              </>
            ) : (
              <>
                <CircleCheckIcon className="h-5 w-5" /> Kirim laporan
              </>
            )}
          </button>
          {hint && !pending && <p className="text-center text-xs text-zinc-400">{hint}</p>}
        </div>
      </form>
    </div>
  );
}

export default function ReportForm(props: { today: string; workshops: WorkshopOption[] }) {
  const [formKey, setFormKey] = useState(0);
  return (
    <ReportFormInner key={formKey} {...props} onReset={() => setFormKey((key) => key + 1)} />
  );
}
