import ReportForm from "@/components/ReportForm";
import { getSessionRole } from "@/lib/auth";
import { getWorkshopsForUser } from "@/lib/data";

export default async function ReportFormLoader({ today }: { today: string }) {
  const session = await getSessionRole();
  if (!session) return null;
  const workshops = getWorkshopsForUser(session);
  if (workshops.length === 0) {
    return (
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">
        <p className="rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
          Belum ada bengkel yang terhubung ke akun ini. Hubungi admin IKMS.
        </p>
      </main>
    );
  }
  return <ReportForm today={today} workshops={workshops} />;
}
