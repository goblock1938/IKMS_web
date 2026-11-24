"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { createSession, revokeSession } from "@/lib/auth";

export async function login(
  _previousState: { error: string } | null,
  formData: FormData,
): Promise<{ error: string } | null> {
  if (!(formData instanceof FormData))
    return { error: "Format data tidak valid." };
  const password = formData.get("password");
  if (typeof password !== "string" || !password || password.length > 128) {
    return { error: "Kata sandi tidak valid." };
  }

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 8) {
    return { error: "belum dikonfigurasi." };
  }

  const expectedBytes = Buffer.from(expected);
  const passwordBytes = Buffer.from(password);
  if (
    expectedBytes.length !== passwordBytes.length ||
    !timingSafeEqual(expectedBytes, passwordBytes)
  ) {
    return { error: "Kata sandi tidak sesuai." };
  }

  await createSession();
  redirect("/admin");
}

export async function logout() {
  await revokeSession();
  redirect("/");
}
