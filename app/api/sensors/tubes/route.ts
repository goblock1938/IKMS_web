import { randomUUID } from "node:crypto";
import { getSessionRole } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/http";
import { store } from "@/lib/store";

export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const session = await getSessionRole();
  if (!session) return Response.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  if (session.role !== "admin") return Response.json({ error: "Akses ditolak." }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format data tidak valid." }, { status: 400 });
  }
  const code = typeof body.tubeCode === "string" ? body.tubeCode.trim() : "";
  const location = typeof body.location === "string" ? body.location.trim() : "";
  if (
    !code ||
    code.length > 40 ||
    location.length > 160 ||
    (body.location !== undefined && typeof body.location !== "string")
  ) {
    return Response.json({ error: "Kode atau lokasi tabung tidak valid." }, { status: 400 });
  }
  if (store.tubes.some((tube) => tube.tubeCode.toLowerCase() === code.toLowerCase())) {
    return Response.json({ error: "Kode tabung sudah terdaftar." }, { status: 409 });
  }
  const tube = { id: randomUUID(), tubeCode: code, location: location || null, isActive: true };
  store.tubes.push(tube);
  return Response.json(
    { tube: { id: tube.id, tube_code: tube.tubeCode, location: tube.location } },
    { status: 201 },
  );
}
