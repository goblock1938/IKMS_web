import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionRole } from "@/lib/auth";

export default function AdminPage() {
  return (
    <Suspense
      fallback={<main className="p-8 text-slate-600">Memuat dashboard...</main>}
    >
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  await connection();
  const session = await getSessionRole();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/stats");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
      <p className="mt-2 text-slate-600">Selamat datang, {session.user.displayName}.</p>
    </main>
  );
}
