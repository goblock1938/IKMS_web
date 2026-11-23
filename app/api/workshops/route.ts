import { randomUUID } from "node:crypto";
import { getSessionRole } from "@/lib/auth";
import { getWorkshopsForUser } from "@/lib/data";
import { rejectCrossOrigin } from "@/lib/http";
import { store } from "@/lib/store";

export async function GET() {
  const session = await getSessionRole();
  if (!session) return Response.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  if (session.role === "pelanggan") {
    return Response.json({ error: "Akses ditolak." }, { status: 403 });
  }
  return Response.json({ workshops: await getWorkshopsForUser(session) });
}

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
  const { name, vehicleType, district, city, latitude, longitude, memberIds } = body;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 160 ||
    !["motor", "mobil", "keduanya"].includes(String(vehicleType)) ||
    typeof district !== "string" ||
    !district.trim() ||
    district.length > 120 ||
    typeof city !== "string" ||
    !city.trim() ||
    city.length > 120 ||
    (latitude !== undefined && latitude !== null &&
      (typeof latitude !== "number" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
    (longitude !== undefined && longitude !== null &&
      (typeof longitude !== "number" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180)) ||
    (memberIds !== undefined &&
      (!Array.isArray(memberIds) || memberIds.some((id) => typeof id !== "string")))
  ) {
    return Response.json({ error: "Data bengkel tidak valid." }, { status: 400 });
  }
  const members = (memberIds ?? []) as string[];
  if (
    members.some(
      (id) => !store.profiles.some((profile) => profile.id === id && profile.role === "petugas"),
    )
  ) {
    return Response.json({ error: "Anggota bengkel harus berupa akun petugas yang terdaftar." }, { status: 400 });
  }
  const workshop = {
    id: randomUUID(),
    name: name.trim(),
    vehicleType: vehicleType as "motor" | "mobil" | "keduanya",
    district: district.trim(),
    city: city.trim(),
    latitude: typeof latitude === "number" ? latitude : null,
    longitude: typeof longitude === "number" ? longitude : null,
    memberIds: [...new Set(members)],
    isActive: true,
  };
  store.workshops.push(workshop);
  return Response.json(
    {
      workshop: {
        id: workshop.id,
        name: workshop.name,
        district: workshop.district,
        city: workshop.city,
      },
    },
    { status: 201 },
  );
}
