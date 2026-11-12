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
    <div className="district-demo" data-ui="app">
      <div className="district-demo-heading">
        <div>
          <h3>Laporan per kecamatan</h3>
          <p>Simulasi · 7 hari terakhir</p>
        </div>
        <div className="district-switch" aria-label="Pilih wilayah">
          {CITIES.map((name) => (
            <button
              aria-pressed={city === name}
              key={name}
              onClick={() => setCity(name)}
              type="button"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="district-demo-total">
        <strong className="tabular">{reportCount}</strong> laporan dari{" "}
        <strong className="tabular">{workshopCount}</strong> bengkel
      </p>
      <ul className="district-demo-list">
        {districts.map((district) => (
          <li key={district.nama}>
            <span>{district.nama}</span>
            <span className="district-demo-bar" aria-hidden="true">
              <span style={{ width: `${(district.laporan7 / max) * 100}%` }} />
            </span>
            <strong className="tabular">{district.laporan7}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
