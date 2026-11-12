"use client";

import { useState } from "react";
import { formatDate, formatNumber, type CusumPoint } from "@/lib/monitoring";

export type ChartMarker = {
  date: string;
  color: string;
  label: string;
  dashed?: boolean;
  align?: "start" | "end";
};

const W = 760;
const H = 340;
const L = 44;
const R = 44;
const T = 26;
const B = 30;

export default function CusumChart({
  points,
  h,
  markers = [],
  highlightAlarm = false,
  label,
}: {
  points: CusumPoint[];
  h: number;
  markers?: ChartMarker[];
  highlightAlarm?: boolean;
  label: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const count = points.length;
  if (count === 0) {
    return <p className="py-10 text-center text-sm text-zinc-500">Belum ada data laporan.</p>;
  }

  const iw = W - L - R;
  const ih = H - T - B;
  const maxCount = Math.max(1, ...points.map((p) => p.count));
  const maxLeft = Math.max(2, Math.ceil(maxCount * 1.25));
  const maxRight = Math.max(1, Math.ceil(Math.max(h, ...points.map((p) => p.s)) * 1.15));

  const x = (i: number) => L + ((i + 0.5) * iw) / count;
  const yLeft = (v: number) => T + ih - (v / maxLeft) * ih;
  const yRight = (v: number) => T + ih - (v / maxRight) * ih;
  const barWidth = Math.min(26, (iw / count) * 0.7);
  const line = points.map((p, i) => `${x(i)},${yRight(p.s)}`).join(" ");
  const step = Math.max(1, Math.ceil(count / 8));
  const hovered = hover === null ? null : points[hover];

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
        className="h-auto w-full"
        onMouseLeave={() => setHover(null)}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const y = T + ih - f * ih;
          return (
            <g key={f}>
              <line x1={L} x2={W - R} y1={y} y2={y} stroke="#e4e4e7" strokeDasharray="3 3" />
              <text x={L - 6} y={y + 4} textAnchor="end" fontSize="11" fill="#71717a">
                {Math.round(f * maxLeft)}
              </text>
              <text x={W - R + 6} y={y + 4} fontSize="11" fill="#71717a">
                {Math.round(f * maxRight)}
              </text>
            </g>
          );
        })}
        <text
          transform={`translate(12 ${T + ih / 2}) rotate(-90)`}
          textAnchor="middle"
          fontSize="11"
          fill="#71717a"
        >
          Laporan
        </text>
        <text
          transform={`translate(${W - 8} ${T + ih / 2}) rotate(90)`}
          textAnchor="middle"
          fontSize="11"
          fill="#71717a"
        >
          Skor S
        </text>

        {points.map((p, i) => (
          <rect
            key={p.date}
            x={x(i) - barWidth / 2}
            y={yLeft(p.count)}
            width={barWidth}
            height={T + ih - yLeft(p.count)}
            rx={3}
            fill={highlightAlarm && p.alarm ? "#f87171" : "#fbbf24"}
            opacity={hover === null || hover === i ? 1 : 0.7}
          />
        ))}

        <line
          x1={L}
          x2={W - R}
          y1={yRight(h)}
          y2={yRight(h)}
          stroke="#991b1b"
          strokeWidth="1.5"
          strokeDasharray="6 4"
        />
        <polyline
          points={line}
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {points.map(
          (p, i) =>
            i % step === 0 && (
              <text key={p.date} x={x(i)} y={H - 9} textAnchor="middle" fontSize="11" fill="#71717a">
                {formatDate(p.date)}
              </text>
            ),
        )}

        {markers.map((marker) => {
          const index = points.findIndex((p) => p.date === marker.date);
          if (index < 0) return null;
          const align = marker.align ?? (index > count / 2 ? "end" : "start");
          return (
            <g key={`${marker.date}-${marker.label}`}>
              <line
                x1={x(index)}
                x2={x(index)}
                y1={T}
                y2={T + ih}
                stroke={marker.color}
                strokeWidth="2"
                strokeDasharray={marker.dashed ? "4 3" : undefined}
              />
              <text
                x={x(index) + (align === "end" ? -5 : 5)}
                y={T - 9}
                textAnchor={align}
                fontSize="10"
                fontWeight="700"
                fill={marker.color}
              >
                {marker.label}
              </text>
            </g>
          );
        })}

        {points.map((p, i) => (
          <rect
            key={`hit-${p.date}`}
            x={x(i) - iw / count / 2}
            y={T}
            width={iw / count}
            height={ih}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
          />
        ))}
        {hover !== null && (
          <circle cx={x(hover)} cy={yRight(points[hover].s)} r="4" fill="#dc2626" stroke="#fff" strokeWidth="1.5" />
        )}
      </svg>

      {hovered && hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: `${Math.min(88, Math.max(12, (x(hover) / W) * 100))}%` }}
        >
          <p className="mb-1 font-bold">{formatDate(hovered.date, true)}</p>
          <p>
            Laporan bergejala: <b>{formatNumber(hovered.count)}</b>
          </p>
          <p>
            Skor CUSUM: <b>{formatNumber(hovered.s, 1)}</b>
          </p>
          <p className={hovered.alarm ? "mt-1 font-semibold text-red-600" : "mt-1 text-emerald-600"}>
            {hovered.alarm ? "⚠ S > h — WASPADA" : "S ≤ h — normal"}
          </p>
        </div>
      )}
    </div>
  );
}
