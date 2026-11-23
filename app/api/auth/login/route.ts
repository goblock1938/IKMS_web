import { timingSafeEqual } from "node:crypto";
import { createSession } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/http";

export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;

  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format data tidak valid." }, { status: 400 });
  }
  const password = typeof body.password === "string" ? body.password : "";
  if (!password || password.length > 128) {
    return Response.json({ error: "Kata sandi tidak valid." }, { status: 400 });
  }
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 8) {
    return Response.json({ error: "ADMIN_PASSWORD belum dikonfigurasi." }, { status: 503 });
  }
  const expectedBytes = Buffer.from(expected);
  const passwordBytes = Buffer.from(password);
  if (
    expectedBytes.length !== passwordBytes.length ||
    !timingSafeEqual(expectedBytes, passwordBytes)
  ) {
    return Response.json({ error: "Kata sandi tidak sesuai." }, { status: 401 });
  }
  await createSession();
  return Response.json({ user: { id: "admin", role: "admin" } });
}
