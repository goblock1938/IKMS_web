"use client";

import { useState } from "react";
import { BLENDS, type Thresholds } from "@/lib/monitoring";

type Tube = { id: string; code: string; location: string };

type SettingsState = { status: "idle" | "success" | "error"; message?: string };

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
    <label className="report-field">
      <span className="report-field-label">{label}</span>
      {hint && <span className="report-field-hint">{hint}</span>}
      <input
        className="report-input tabular"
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
  const [state, setState] = useState<SettingsState>({ status: "idle" });
  const [pending, setPending] = useState(false);
  const [blend, setBlend] = useState<string>("E0");

  return (
    <form
      className="report-form"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const submittedBaselines = tubes.flatMap((tube) => {
          const values = [1, 2, 3].map((n) => formData.get(`baseline-${tube.id}-e${n}`));
          if (values.every((value) => typeof value === "string" && value.trim() === "")) return [];
          return [{
            tubeId: tube.id,
            e: values.map((value) => typeof value === "string" ? Number(value) : Number.NaN),
          }];
        });
        setPending(true);
        setState({ status: "idle" });
        void fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kFactor: Number(formData.get("kFactor")),
            hFactor: Number(formData.get("hFactor")),
            waterThreshold: Number(formData.get("waterThreshold")),
            layerThreshold: Number(formData.get("layerThreshold")),
            blend: formData.get("blend"),
            baselines: submittedBaselines,
          }),
        })
          .then(async (response) => {
            const result = (await response.json()) as { error?: string; message?: string };
            if (!response.ok) {
              setState({ status: "error", message: result.error ?? "Pengaturan belum tersimpan." });
            } else {
              setState({ status: "success", message: result.message ?? "Pengaturan tersimpan." });
            }
          })
          .catch(() => setState({ status: "error", message: "Server tidak dapat dijangkau. Coba lagi." }))
          .finally(() => setPending(false));
      }}
    >
      {!settings.saved && (
        <p className="panel-note">
          Belum ada pengaturan tersimpan. Nilai di bawah adalah bawaan; simpan untuk
          mengaktifkannya.
        </p>
      )}

      <div className="report-form-columns">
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

      <fieldset className="report-field">
        <legend>Baseline tiap tabung (Hz)</legend>
        <p className="report-field-hint">
          Mengubah nilai membuat versi baru; versi lama tetap tersimpan. Kosongkan
          untuk tidak mengubah.
        </p>

        <label className="report-field">
          <span className="report-field-label">Campuran BBM acuan</span>
          <select
            className="report-input"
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
          <p className="panel-note">
            Belum ada tabung sensor. Admin dapat menambahkannya melalui
            POST /api/sensors/tubes.
          </p>
        ) : (
          <div className="baseline-grid">
            {tubes.map((tube) => {
              const current = baselines[`${tube.id}:${blend}`];
              return (
                <div className="baseline-row" key={tube.id}>
                  <span>
                    {tube.code}
                    {tube.location && ` · ${tube.location}`}
                  </span>
                  {[0, 1, 2].map((index) => (
                    <input
                      key={`${blend}-${index}-${current?.[index] ?? ""}`}
                      className="report-input tabular"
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

      {state.status === "error" && (
        <p className="report-error" role="alert">{state.message}</p>
      )}
      {state.status === "success" && (
        <p className="panel-note" role="status">{state.message}</p>
      )}
      <button className="report-submit" type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan pengaturan"}
      </button>
    </form>
  );
}
