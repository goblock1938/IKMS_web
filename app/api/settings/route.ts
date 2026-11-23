import { randomUUID } from "node:crypto";
import { getSessionRole } from "@/lib/auth";
import { getSettingsData } from "@/lib/data";
import { rejectCrossOrigin } from "@/lib/http";
import { BLENDS, type Blend, type Thresholds } from "@/lib/monitoring";
import { store } from "@/lib/store";

export async function GET() {
  const session = await getSessionRole();
  if (!session) return Response.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  if (session.role !== "admin") return Response.json({ error: "Akses ditolak." }, { status: 403 });
  return Response.json(getSettingsData());
}

export async function PUT(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const session = await getSessionRole();
  if (!session) return Response.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  if (session.role !== "admin") return Response.json({ error: "Akses ditolak." }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return Response.json({ error: "Format data tidak valid." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Format data tidak valid." }, { status: 400 });
  }
  const values = ["kFactor", "hFactor", "waterThreshold", "layerThreshold"].map((key) =>
    typeof body[key] === "number" ? (body[key] as number) : Number.NaN,
  );
  const [kFactor, hFactor, waterThreshold, layerThreshold] = values;
  const blend = body.blend;
  const baselines = body.baselines;
  if (
    !Number.isFinite(kFactor) ||
    !Number.isFinite(hFactor) ||
    kFactor <= 0 ||
    hFactor <= 0 ||
    !Number.isFinite(waterThreshold) ||
    !Number.isFinite(layerThreshold) ||
    waterThreshold < 0 ||
    layerThreshold < 0 ||
    values.some((value) => value > 1_000_000) ||
    typeof blend !== "string" ||
    !(BLENDS as readonly string[]).includes(blend) ||
    !Array.isArray(baselines)
  ) {
    return Response.json({ error: "Nilai pengaturan tidak valid." }, { status: 400 });
  }

  const parsedBaselines: { tubeId: string; e: [number, number, number] }[] = [];
  for (const item of baselines) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("tubeId" in item) ||
      typeof item.tubeId !== "string" ||
      !("e" in item) ||
      !Array.isArray(item.e) ||
      item.e.length !== 3 ||
      item.e.some((value: unknown) => typeof value !== "number" || !Number.isFinite(value) || value <= 0) ||
      parsedBaselines.some((baseline) => baseline.tubeId === item.tubeId) ||
      !store.tubes.some((tube) => tube.id === item.tubeId)
    ) {
      return Response.json({ error: "Baseline E1–E3 atau ID tabung tidak valid." }, { status: 400 });
    }
    parsedBaselines.push({
      tubeId: item.tubeId,
      e: item.e as [number, number, number],
    });
  }

  const nextSettings: Thresholds = { kFactor, hFactor, waterThreshold, layerThreshold };
  const previous = store.settings;
  const changed =
    !previous ||
    previous.kFactor !== kFactor ||
    previous.hFactor !== hFactor ||
    previous.waterThreshold !== waterThreshold ||
    previous.layerThreshold !== layerThreshold;
  if (changed) store.settings = nextSettings;

  let baselineChanges = 0;
  const validFrom = new Date().toISOString();
  for (const { tubeId, e } of parsedBaselines) {
    const open = store.baselines.find(
      (baseline) => baseline.tubeId === tubeId && baseline.fuelBlend === blend && baseline.validTo === null,
    );
    if (open && open.e1Hz === e[0] && open.e2Hz === e[1] && open.e3Hz === e[2]) continue;
    if (open) open.validTo = validFrom;
    store.baselines.push({
      id: randomUUID(),
      tubeId,
      fuelBlend: blend as Blend,
      e1Hz: e[0],
      e2Hz: e[1],
      e3Hz: e[2],
      validFrom,
      validTo: null,
      createdBy: session.user.id,
    });
    baselineChanges += 1;
  }
  return Response.json({
    message: !changed && baselineChanges === 0 ? "Tidak ada perubahan." : "Pengaturan tersimpan.",
  });
}
