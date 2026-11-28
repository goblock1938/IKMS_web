import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { getSessionRole } from "@/lib/auth";
import { deleteDailyCheckReport } from "@/lib/daily-check-store";

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/daily-check/[id]">,
) {
  const session = await getSessionRole();
  if (!session || session.role !== "admin") {
    return Response.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || !(await deleteDailyCheckReport(id))) {
    return Response.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
  }

  revalidatePath("/admin");
  revalidatePath("/stats");
  revalidatePath("/settings");
  return Response.json({ deleted: id });
}
