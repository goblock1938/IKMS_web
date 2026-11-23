import type { UserRole } from "@/lib/auth";

export function parseAccountCredentials(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    displayName.length === 0 ||
    displayName.length > 120 ||
    password.length < 8 ||
    password.length > 128
  ) {
    return null;
  }
  return { email, displayName, password };
}

export function isUserRole(value: unknown): value is UserRole {
  return value === "admin" || value === "petugas" || value === "pelanggan";
}

export function parseManagedAccount(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const credentials = parseAccountCredentials(value);
  const role = (value as Record<string, unknown>).role;
  if (!credentials || !isUserRole(role)) return null;
  return { ...credentials, role };
}
