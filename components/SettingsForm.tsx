"use client";

import { useActionState, useState } from "react";
import { BLENDS, type Thresholds } from "@/lib/monitoring";
import { saveSettings } from "@/app/actions/settings";

type Tube = { id: string; code: string; location: string };

function Num({
  label,
  name,
  value,
  hint,
}: {
  label: string;
  name: string;
  value: number;
  hint?: string;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      {hint && <span className="mb-2 block text-xs text-muted">{hint}</span>}
      <input
        className="min-h-11 w-full rounded-md border border-control bg-white px-3 py-2 text-sm tabular-nums focus-visible:border-accent"
        name={name}
        type="number"
        step="any"
        min="0"
        inputMode="decimal"
        defaultValue={value}
        required
      />
    </label>
  );
}

export default function SettingsForm({
  settings,
  tubes,
  baselines,
}: {
  settings: Thresholds & { saved: boolean };
  tubes: Tube[];
  baselines: Record<string, [number, number, number]>;
}) {
  const [state, action, pending] = useActionState(saveSettings, null);
  const [blend, setBlend] = useState<string>("E0");

  return (
    <form className="grid gap-5 rounded-lg border border-border bg-surface p-6" action={action}>
      {!settings.saved && (
        <p className="m-0 text-xs text-muted">
          Belum ada pengaturan tersimpan. Nilai di bawah adalah bawaan; simpan untuk
          mengaktifkannya.
        </p>
      )}

      <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2">
        <Num
          label="Faktor k"
          name="kFactor"
          value={settings.kFactor}
          hint="Pengali simpangan baku untuk toleransi harian."
        />
        <Num
          label="Faktor h"
          name="hFactor"
          value={settings.hFactor}
          hint="Pengali simpangan baku untuk batas alarm."
        />
        <Num
          label="Ambang air larut (%)"
          name="waterThreshold"
          value={settings.waterThreshold}
          hint="Rata-rata penurunan frekuensi E1–E3."
        />
        <Num
          label="Ambang lapisan (%)"
          name="layerThreshold"
          value={settings.layerThreshold}
          hint="Selisih ΔE3 − ΔE1."
        />
      </div>

      <fieldset className="w-full min-w-0 border-0 p-0">
        <legend className="mb-2 w-full text-sm font-medium">Baseline tiap tabung (Hz)</legend>
        <p className="mb-2 text-xs text-muted">
          Mengubah nilai membuat versi baru; versi lama tetap tersimpan. Kosongkan
          untuk tidak mengubah.
        </p>

        <label className="block min-w-0">
          <span className="mb-2 block text-sm font-medium">Campuran BBM acuan</span>
          <select
            className="min-h-11 w-full rounded-md border border-control bg-white px-3 py-2 text-sm focus-visible:border-accent"
            name="blend"
            value={blend}
            onChange={(event) => setBlend(event.target.value)}
          >
            {BLENDS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>

        {tubes.length === 0 ? (
          <p className="mt-3 text-xs text-muted">
            Belum ada tabung sensor yang terdaftar.
          </p>
        ) : (
          <div className="mt-3.5 grid gap-2.5">
            {tubes.map((tube) => {
              const current = baselines[`${tube.id}:${blend}`];
              return (
                <div className="grid grid-cols-[minmax(72px,1.1fr)_repeat(3,minmax(0,1fr))] items-center gap-2 bg-zinc-50 p-2" key={tube.id}>
                  <span className="wrap-anywhere text-[13px] font-medium">
                    {tube.code}
                    {tube.location && ` · ${tube.location}`}
                  </span>
                  {[0, 1, 2].map((index) => (
                    <input
                      key={`${blend}-${index}-${current?.[index] ?? ""}`}
                      className="min-h-11 w-full min-w-0 rounded-md border border-control bg-white px-2.5 py-2 text-sm tabular-nums placeholder:text-zinc-600 focus-visible:border-accent"
                      name={`baseline-${tube.id}-e${index + 1}`}
                      type="number"
                      step="any"
                      min="0"
                      inputMode="decimal"
                      aria-label={`${tube.code} E${index + 1} (${blend})`}
                      placeholder={`E${index + 1}`}
                      defaultValue={current?.[index]}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </fieldset>

      {state?.status === "error" && (
        <p className="m-0 text-[13px] text-negative-ink" role="alert">{state.message}</p>
      )}
      {state?.status === "success" && (
        <p className="m-0 text-xs text-muted" role="status">{state.message}</p>
      )}
      <button className="min-h-12 rounded-md bg-text px-4 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-[#34383d] disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan pengaturan"}
      </button>
    </form>
  );
}
