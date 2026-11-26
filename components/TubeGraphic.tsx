import { ELECTRODES, MODEL, fmtId, type TubeReading } from "@/lib/siaga-data";

export default function TubeGraphic({
  reading,
  idSuffix,
  scale = 1,
  className,
}: {
  reading: TubeReading;
  idSuffix: string;
  scale?: number;
  className?: string;
}) {
  const w = 76 * scale;
  const h = 178 * scale;
  const gx = 26 * scale;
  const gw = 40 * scale;
  const top = 8 * scale;
  const bot = h - 8 * scale;
  const mm = (bot - top) / 100;
  const y = (v: number) => bot - v * mm;
  const rr = 10 * scale;
  const inner = `M${gx},${top} L${gx},${bot - rr} Q${gx},${bot} ${gx + rr},${bot} L${gx + gw - rr},${bot} Q${gx + gw},${bot} ${gx + gw},${bot - rr} L${gx + gw},${top}`;
  const cid = `cl_${idSuffix.replace(/[^A-Za-z0-9]/g, "_")}`;
  const waterHeight = Math.max(reading.h * mm, 1.2 * scale);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      role="img"
      aria-label={`Tabung ${reading.blend}: ${reading.kond}${reading.lap ? `, lapisan bawah ${fmtId(reading.h, 1)} mm` : ""}`}
      className={className}
    >
      <defs>
        <clipPath id={cid}>
          <path d={`${inner} Z`} />
        </clipPath>
      </defs>
      <path d={`${inner} Z`} fill="#fafaf9" />
      <rect
        x={gx}
        y={top}
        width={gw}
        height={bot - top}
        fill={reading.kond === "keruh" ? "#efd77a" : "#f6e6a2"}
        opacity={reading.kond === "keruh" ? 0.92 : 0.95}
        clipPath={`url(#${cid})`}
      />
      {reading.lap && (
        <rect
          x={gx}
          y={y(MODEL.DASAR_DALAM) - waterHeight}
          width={gw}
          height={waterHeight + MODEL.DASAR_DALAM * mm + 2}
          fill="#38bdf8"
          opacity={0.9}
          clipPath={`url(#${cid})`}
        />
      )}
      <path d={inner} fill="none" stroke="#a1a1aa" strokeWidth={1.5 * scale} />
      {ELECTRODES.map((el) => {
        const [a, z] = MODEL.ELEK[el];
        return (
          <g key={el}>
            <rect
              x={gx - 7 * scale}
              y={y(z)}
              width={4 * scale}
              height={(z - a) * mm}
              rx={1}
              fill="#b87333"
            />
            <text
              x={gx - 10 * scale}
              y={y((a + z) / 2) + 3.5 * scale}
              textAnchor="end"
              fontSize={10 * scale}
              fontWeight="700"
              fill="#71717a"
            >
              {el}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
