"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function getString(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isValidEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function signIn(formData: FormData) {
  const email = getString(formData, "email").trim().toLowerCase();
  const password = getString(formData, "password");

  if (!isValidEmail(email) || !password || password.length > 128) {
    redirect("/auth?loginError=invalid");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect("/auth?loginError=credentials");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw userError ?? new Error("Unable to retrieve the signed-in user.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  redirect(profile?.role === "admin" ? "/admin" : "/stats");
}

export async function signUp(formData: FormData) {
  const name = getString(formData, "name").trim();
  const email = getString(formData, "email").trim().toLowerCase();
  const password = getString(formData, "password");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (
    !name ||
    name.length > 100 ||
    !isValidEmail(email) ||
    password.length < 8 ||
    password.length > 128
  ) {
    redirect("/auth?signupError=invalid");
  }

  if (!siteUrl) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be configured.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: name },
      emailRedirectTo: `${siteUrl.replace(/\/$/, "")}/auth/callback`,
    },
  });

  if (error) {
    redirect("/auth?signupError=registration");
  }

  redirect(data.session ? "/stats" : "/auth?notice=check-email");
}
