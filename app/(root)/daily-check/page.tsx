import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import ReportForm, { type WorkshopOption } from "@/components/ReportForm";
import { getSessionRole } from "@/lib/data";
import { jakartaDate, normalizeCity, normalizeDistrict } from "@/lib/monitoring";
import { createClient } from "@/lib/supabase/server";

export default function DailyCheckPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">
          <p className="text-sm text-zinc-500">Memuat formulir…</p>
        </main>
      }
    >
      <ReportFormLoader />
    </Suspense>
  );
}

type RawWorkshop = { id: string; name: string; district: string; city: string };

async function ReportFormLoader() {
  await connection();
  const supabase = await createClient();
  const session = await getSessionRole(supabase);
  if (!session) redirect("/auth");

  let raw: RawWorkshop[] = [];

  if (session.role === "admin") {
    const { data, error } = await supabase
      .from("workshops")
      .select("id, name, district, city")
      .order("name");
    if (error) throw error;
    raw = (data ?? []) as RawWorkshop[];
  } else {
    // RLS: petugas hanya melihat keanggotaannya sendiri.
    const { data, error } = await supabase
      .from("workshop_members")
      .select("workshops(id, name, district, city)");
    if (error) throw error;
    raw = (data ?? []).flatMap((row) => {
      const w = row.workshops as unknown as RawWorkshop | RawWorkshop[] | null;
      return Array.isArray(w) ? w : w ? [w] : [];
    });
  }

  const workshops: WorkshopOption[] = raw
    .map((w) => ({
      id: w.id,
      name: w.name,
      district: normalizeDistrict(w.district),
      city: normalizeCity(w.city),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (workshops.length === 0) {
    return (
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">
        <p className="rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
          {session.role === "admin"
            ? "Belum ada bengkel terdaftar. Tambahkan data bengkel lebih dulu."
            : "Akun Anda belum dihubungkan ke bengkel mana pun. Hubungi admin IKMS."}
        </p>
      </main>
    );
  }

  return <ReportForm today={jakartaDate()} workshops={workshops} />;
}
