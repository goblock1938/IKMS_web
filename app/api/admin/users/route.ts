import { randomUUID } from "node:crypto";
import { getSessionRole } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { parseManagedAccount } from "@/lib/accounts";
import { rejectCrossOrigin } from "@/lib/http";
import { store } from "@/lib/store";

export async function POST(request: Request) {
  const rejected = rejectCrossOrigin(request);
  if (rejected) return rejected;
  const session = await getSessionRole();
  if (!session) return Response.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  if (session.role !== "admin") return Response.json({ error: "Akses ditolak." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format data tidak valid." }, { status: 400 });
  }
  const account = parseManagedAccount(body);
  if (!account) {
    return Response.json(
      { error: "Email, nama, kata sandi, atau role akun tidak valid." },
      { status: 400 },
    );
  }

  if (store.profiles.some((profile) => profile.email === account.email)) {
    return Response.json({ error: "Email tersebut sudah terdaftar." }, { status: 409 });
  }
  const user = {
    id: randomUUID(),
    email: account.email,
    passwordHash: await hashPassword(account.password),
    displayName: account.displayName,
    role: account.role,
    isActive: true,
  };
  store.profiles.push(user);
  return Response.json(
    { user: { id: user.id, email: user.email, displayName: user.displayName, role: user.role } },
    { status: 201 },
  );
}
