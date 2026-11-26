type IconProps = { className?: string };

const CIRCLE = "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z";

function make(paths: string[]) {
  return function Icon({ className }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
        focusable="false"
      >
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  };
}

export const InfoIcon = make([CIRCLE, "M12 16v-4", "M12 8h.01"]);
export const CircleCheckIcon = make([CIRCLE, "m9 12 2 2 4-4"]);
export const CircleDotIcon = make([CIRCLE, "M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"]);
export const ClockIcon = make([CIRCLE, "M12 6v6l4 2"]);
export const MinusIcon = make(["M5 12h14"]);
export const PlusIcon = make(["M5 12h14", "M12 5v14"]);
export const ThermometerIcon = make([
  "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z",
]);
export const CameraIcon = make([
  "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",
  "M12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
]);
export const MapPinIcon = make([
  "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
  "M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
]);
export const RefreshIcon = make([
  "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
  "M21 3v5h-5",
  "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
  "M8 16H3v5",
]);
export const ShieldCheckIcon = make([
  "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
  "m9 12 2 2 4-4",
]);
export const ClipboardListIcon = make([
  "M8 2h8a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z",
  "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
  "M12 11h4",
  "M12 16h4",
  "M8 11h.01",
  "M8 16h.01",
]);
export const FlaskIcon = make([
  "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",
  "M6.453 15h11.094",
  "M8.5 2h7",
]);
export const HistoryIcon = make([
  "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
  "M3 3v5h5",
  "M12 7v5l4 2",
]);
export const MegaphoneIcon = make([
  "M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
  "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14",
  "M8 6v8",
]);
export const SirenIcon = make([
  "M7 18v-6a5 5 0 1 1 10 0v6",
  "M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z",
  "M21 12h1",
  "M18.5 4.5 18 5",
  "M2 12h1",
  "M12 2v1",
  "m4.929 4.929.707.707",
  "M12 12v6",
]);
export const WrenchIcon = make([
  "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
]);
export const ActivityIcon = make([
  "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
]);
export const TrendingUpIcon = make(["M22 7 13.5 15.5l-5-5L2 17", "M16 7h6v6"]);
export const TriangleAlertIcon = make([
  "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
  "M12 9v4",
  "M12 17h.01",
]);
export const BookOpenIcon = make([
  "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z",
  "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z",
]);
