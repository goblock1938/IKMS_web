import { getSessionRole } from "@/lib/auth";

export async function GET() {
  const session = await getSessionRole();
  if (!session) return Response.json({ user: null }, { status: 401 });
  return Response.json({ user: { ...session.user, role: session.role } });
}
