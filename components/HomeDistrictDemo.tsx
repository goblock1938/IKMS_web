"use client";

import { useState } from "react";
import { DISTRICTS } from "@/lib/mock";

const CITIES = ["Surabaya", "Sidoarjo"] as const;
type City = (typeof CITIES)[number];

export default function HomeDistrictDemo() {
  const [city, setCity] = useState<City>("Sidoarjo");
  const districts = DISTRICTS.filter((district) => district.kota === city);
  const max = Math.max(...districts.map((district) => district.laporan7));
  const reportCount = districts.reduce((sum, district) => sum + district.laporan7, 0);
  const workshopCount = districts.reduce((sum, district) => sum + district.bengkel7, 0);

  return (
    <div className="rounded-lg border border-border bg-surface p-[22px] max-[720px]:p-4" data-ui="app">
      <div className="flex items-start justify-between gap-[18px] max-[720px]:flex-wrap max-[400px]:gap-2.5">
        <div>
          <h3 className="text-[17px] font-medium max-[400px]:text-[15px]">Laporan per kecamatan</h3>
          <p className="mt-1 text-[13px] text-muted">Simulasi · 7 hari terakhir</p>
        </div>
        <div className="inline-flex gap-[3px] rounded-md bg-[#f0f1f3] p-[3px]" aria-label="Pilih wilayah">
          {CITIES.map((name) => (
            <button
              aria-pressed={city === name}
              key={name}
              onClick={() => setCity(name)}
              type="button"
              className={`min-h-[34px] cursor-pointer rounded bg-transparent px-2.5 text-xs text-muted aria-pressed:bg-white aria-pressed:text-text max-[400px]:px-2 max-[400px]:text-[11px]`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="my-[25px] mb-[15px] text-sm text-muted">
        <strong className="tabular-nums text-[21px] font-medium text-text">{reportCount}</strong> laporan dari{" "}
        <strong className="tabular-nums text-[21px] font-medium text-text">{workshopCount}</strong> bengkel
      </p>
      <ul className="m-0 grid list-none gap-0 p-0">
        {districts.map((district) => (
          <li className="grid min-h-[38px] grid-cols-[minmax(90px,0.8fr)_minmax(70px,1.2fr)_32px] items-center gap-3.5 text-[13px] max-[720px]:grid-cols-[minmax(85px,0.8fr)_minmax(50px,1.2fr)_26px] max-[720px]:gap-[9px] max-[720px]:text-xs" key={district.nama}>
            <span>{district.nama}</span>
            <span className="h-[3px] bg-[#e7e9ec]" aria-hidden="true">
              <span className="block h-full bg-accent" style={{ width: `${(district.laporan7 / max) * 100}%` }} />
            </span>
            <strong className="tabular-nums text-right font-medium">{district.laporan7}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
