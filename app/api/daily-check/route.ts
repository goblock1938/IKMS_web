import { revalidatePath } from "next/cache";
import { connection, type NextRequest } from "next/server";
import { getSessionRole } from "@/lib/auth";
import {
  addDailyCheckReport,
  clearDailyCheckReports,
  listDailyCheckReports,
  parseDailyCheckPayload,
  toPublicReportSummary,
} from "@/lib/daily-check-store";

export async function GET() {
  await connection();
  const session = await getSessionRole();
  const reports = await listDailyCheckReports();
  const totalChecked = reports.reduce((sum, item) => sum + item.periksa, 0);
  const totalSymptomatic = reports.reduce((sum, item) => sum + item.gejala, 0);
  const workshops = new Set(reports.map((item) => item.kode)).size;

  const isAdmin = session?.role === "admin";
  return Response.json({
    scope: isAdmin ? "admin" : "public",
    summary: {
      totalReports: reports.length,
      totalChecked,
      totalSymptomatic,
      workshopsActive: workshops,
    },
    reports: isAdmin ? reports : reports.map(toPublicReportSummary),
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format data JSON tidak valid." }, { status: 400 });
  }

  const parsed = parseDailyCheckPayload(body);
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const saved = await addDailyCheckReport(parsed.data);
  revalidatePath("/admin");
  revalidatePath("/stats");
  revalidatePath("/settings");
  return Response.json({ id: saved.id, report: saved }, { status: 201 });
}

export async function DELETE() {
  const session = await getSessionRole();
  if (!session || session.role !== "admin") {
    return Response.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }
  const deleted = await clearDailyCheckReports();
  revalidatePath("/admin");
  revalidatePath("/stats");
  revalidatePath("/settings");
  return Response.json({ deleted });
}
