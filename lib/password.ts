import { randomBytes, scrypt, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const DUMMY_HASH = [
  "scrypt",
  String(OPTIONS.N),
  String(OPTIONS.r),
  String(OPTIONS.p),
  "696b6d732d6c6f67696e2d64756d6d792d73616c74",
  scryptSync("not-a-password", "ikms-login-dummy-salt", KEY_LENGTH, OPTIONS).toString("hex"),
].join("$");

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, OPTIONS, (error, key) => {
      if (error) reject(error);
      else resolve(key as Buffer);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await derive(password, salt);
  return `scrypt$${OPTIONS.N}$${OPTIONS.r}$${OPTIONS.p}$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string | undefined) {
  const encoded = stored ?? DUMMY_HASH;
  const parts = encoded.split("$");
  if (
    parts.length !== 6 ||
    parts[0] !== "scrypt" ||
    parts[1] !== String(OPTIONS.N) ||
    parts[2] !== String(OPTIONS.r) ||
    parts[3] !== String(OPTIONS.p) ||
    !/^[0-9a-f]{32}$/.test(parts[4]) ||
    !/^[0-9a-f]{128}$/.test(parts[5])
  ) {
    await derive(password, Buffer.from("ikms-login-dummy-salt"));
    return false;
  }
  const expected = Buffer.from(parts[5], "hex");
  const actual = await derive(password, Buffer.from(parts[4], "hex"));
  return timingSafeEqual(actual, expected);
}
