import { randomUUID, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { BLENDS } from "@/lib/monitoring";
import { seedStoreFromSimulation } from "@/lib/simulasi-backend";
import { store } from "@/lib/store";

export async function GET() {
  await connection();
  seedStoreFromSimulation(store);
  const tubes = store.tubes.map((tube) => {
    const latest = store.readings
      .filter((item) => item.tubeId === tube.id)
      .sort((a, b) => b.measuredAt.localeCompare(a.measuredAt))[0] ?? null;
    const baseline = latest
      ? store.baselines.find(
          (item) =>
            item.tubeId === tube.id &&
            item.fuelBlend === latest.fuelBlend &&
            item.validTo === null,
        ) ?? null
      : null;
    return { tube, latestReading: latest, activeBaseline: baseline };
  });
  return Response.json({ source: "SIAGA_BBM_simulasi", tubes });
}

type ReadingBody = {
  tubeCode?: unknown;
  fuelBlend?: unknown;
  e1Hz?: unknown;
  e2Hz?: unknown;
  e3Hz?: unknown;
  temperatureC?: unknown;
  observationLabel?: unknown;
  measuredAt?: unknown;
};

function validApiKey(received: string | null) {
  const expected = process.env.SENSOR_INGEST_API_KEY;
  if (!expected || !received) return false;
  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);
  return (
    expectedBytes.length === receivedBytes.length &&
    timingSafeEqual(expectedBytes, receivedBytes)
  );
}

export async function POST(request: Request) {
  if (!validApiKey(request.headers.get("x-api-key"))) {
    return Response.json({ error: "API key tidak valid." }, { status: 401 });
  }

  let body: ReadingBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format data tidak valid." }, { status: 400 });
  }
  const { tubeCode, fuelBlend, e1Hz, e2Hz, e3Hz, temperatureC, observationLabel, measuredAt } = body;
  const frequencies = [e1Hz, e2Hz, e3Hz];
  if (
    typeof tubeCode !== "string" ||
    !tubeCode.trim() ||
    tubeCode.length > 40 ||
    typeof fuelBlend !== "string" ||
    !(BLENDS as readonly string[]).includes(fuelBlend) ||
    frequencies.some((value) => typeof value !== "number" || !Number.isFinite(value) || value <= 0) ||
    typeof temperatureC !== "number" ||
    !Number.isFinite(temperatureC) ||
    (observationLabel !== undefined &&
      !["normal", "ada_air", "fasa_terpisah"].includes(String(observationLabel)))
  ) {
    return Response.json({ error: "Data pembacaan sensor tidak valid." }, { status: 400 });
  }
  const measured = measuredAt === undefined ? new Date() : new Date(String(measuredAt));
  if (Number.isNaN(measured.getTime())) {
    return Response.json({ error: "Waktu pembacaan tidak valid." }, { status: 400 });
  }

  seedStoreFromSimulation(store);
  const tube = store.tubes.find(
    (item) => item.tubeCode === tubeCode.trim() && item.isActive,
  );
  if (!tube) {
    return Response.json({ error: "ID tabung tidak terdaftar atau tidak aktif." }, { status: 404 });
  }
  const id = randomUUID();
  store.readings.push({
    id,
    tubeId: tube.id,
    measuredAt: measured.toISOString(),
    fuelBlend: fuelBlend as "E0" | "E5" | "E10" | "E20",
    e1Hz: e1Hz as number,
    e2Hz: e2Hz as number,
    e3Hz: e3Hz as number,
    temperatureC,
    observationLabel: observationLabel === undefined ? null : String(observationLabel),
  });
  return Response.json({ id }, { status: 201 });
}
