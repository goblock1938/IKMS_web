import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError && authError.name !== "AuthSessionMissingError") {
    throw authError;
  }
  if (!user) {
    redirect("/auth");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (profile?.role !== "admin") {
    redirect("/");
  }

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
      <p className="mt-2 text-slate-600">Selamat datang, {user.email}.</p>
    </main>
  );
}
