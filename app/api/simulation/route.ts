import { connection, type NextRequest } from "next/server";
import { getSimulationPayload } from "@/lib/simulasi-backend";

export async function GET(request: NextRequest) {
  await connection();
  const payload = getSimulationPayload();
  const section = request.nextUrl.searchParams.get("section");

  if (section === "dashboard") {
    return Response.json({
      source: payload.source,
      model: payload.model,
      derau: payload.derau,
      seri: payload.seri,
      form_url: payload.form_url,
    });
  }
  if (section === "lab") {
    return Response.json({
      source: payload.source,
      model: payload.model,
      prototipe: payload.prototipe,
      teori: payload.teori,
      sinyal: payload.sinyal,
      e0: payload.e0,
      kurva: payload.kurva,
      derau: payload.derau,
      tol_geser: payload.tol_geser,
      wadah: payload.wadah,
      biaya: payload.biaya,
      wawancara: payload.wawancara,
    });
  }
  if (section === "kasus") {
    return Response.json({
      source: payload.source,
      cusum: payload.cusum,
      lini: payload.lini,
    });
  }

  return Response.json(payload);
}
