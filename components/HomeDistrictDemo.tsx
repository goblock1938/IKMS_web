"use client";

import { useState } from "react";
import { SERI, hitungBengkelHari } from "@/lib/siaga-data";

const MODES = ["Hari ke-3", "7 Hari"] as const;
type Mode = (typeof MODES)[number];

export default function HomeDistrictDemo() {
  const [mode, setMode] = useState<Mode>("7 Hari");
  const rows = SERI.bengkel.map((b) => {
    const day3 = hitungBengkelHari(b, 3);
    let tot7 = 0;
    for (let d = -3; d <= 3; d++) tot7 += hitungBengkelHari(b, d);
    return {
      kode: b.kode,
      ref: b.pola.split("seperti keterangan ")[1] ?? "",
      value: mode === "Hari ke-3" ? day3 : tot7,
    };
  });
  const max = Math.max(1, ...rows.map((r) => r.value));
  const totalCases = rows.reduce((sum, r) => sum + r.value, 0);

  return (
    <div className="rounded-lg border border-border bg-surface p-[22px] max-[720px]:p-4" data-ui="app">
      <div className="flex items-start justify-between gap-[18px] max-[720px]:flex-wrap max-[400px]:gap-2.5">
        <div>
          <h3 className="text-[17px] font-medium max-[400px]:text-[15px]">Skenario bengkel S1–S4</h3>
          <p className="mt-1 text-[13px] text-muted">Simulasi · pola wawancara B1–B4</p>
        </div>
        <div className="inline-flex gap-[3px] rounded-md bg-[#f0f1f3] p-[3px]" aria-label="Pilih rentang">
          {MODES.map((name) => (
            <button
              aria-pressed={mode === name}
              key={name}
              onClick={() => setMode(name)}
              type="button"
              className="min-h-[34px] cursor-pointer rounded bg-transparent px-2.5 text-xs text-muted aria-pressed:bg-white aria-pressed:text-text max-[400px]:px-2 max-[400px]:text-[11px]"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="my-[25px] mb-[15px] text-sm text-muted">
        <strong className="tabular-nums text-[21px] font-medium max-[400px]:text-[17px] text-text">{totalCases}</strong> kendaraan bergejala dari{" "}
        <strong className="tabular-nums text-[21px] font-medium max-[400px]:text-[17px] text-text">{rows.length}</strong> bengkel simulasi
      </p>
      <ul className="m-0 grid list-none gap-0 p-0">
        {rows.map((row) => (
          <li
            className="grid min-h-[38px] grid-cols-[minmax(90px,0.8fr)_minmax(70px,1.2fr)_32px] items-center gap-3.5 text-[13px] max-[720px]:grid-cols-[minmax(85px,0.8fr)_minmax(50px,1.2fr)_26px] max-[720px]:gap-[9px] max-[720px]:text-xs"
            key={row.kode}
          >
            <span>
              {row.kode} {row.ref ? `(${row.ref})` : ""}
            </span>
            <span className="h-[3px] bg-[#e7e9ec]" aria-hidden="true">
              <span className="block h-full bg-accent" style={{ width: `${(row.value / max) * 100}%` }} />
            </span>
            <strong className="tabular-nums text-right font-medium">{row.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
