"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";

export default function AuthForm() {
  const [state, action, pending] = useActionState(login, null);

  return (
    <main className="grid min-h-svh w-full flex-1 bg-white">
      <section className="flex min-h-svh w-full items-center justify-center bg-[#080808] px-6 py-9 text-white sm:px-[8vw] sm:py-12" aria-labelledby="login-title">
        <div className="w-full max-w-[420px]">
          <p className="mb-5 inline-flex items-center gap-2 text-[13px] font-medium text-[#c4c4c4]">
            <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
            IKMS
          </p>
          <h1 id="login-title" className="m-0 text-[27px] font-semibold leading-[1.2] max-[720px]:text-[23px] max-[400px]:text-xl tracking-[-0.04em]">Masuk ke dashboard</h1>
          <p className="mt-1.5 text-sm text-[#c4c4c4]">Masukkan kata sandi akses untuk melanjutkan.</p>
          <form action={action} className="mt-[26px] grid gap-2 max-[720px]:mt-[22px]">
            <label htmlFor="login-password" className="mt-2 text-sm font-medium text-[#f5f5f5]">Kata sandi</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              maxLength={128}
              required
              className="min-h-11 w-full rounded-md border border-[#494949] bg-[#171717] px-[11px] py-[9px] text-sm text-white focus-visible:border-white focus-visible:outline-offset-1"
            />
            {state?.error && (
              <p className="mt-5 rounded-md bg-negative-bg px-3 py-[11px] text-[13px] text-negative-ink" role="alert">
                {state.error}
              </p>
            )}
            <button className="mt-[18px] min-h-12 cursor-pointer rounded-md border-0 bg-white text-sm font-semibold text-[#111] transition-colors hover:bg-[#e6e6e6] disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={pending}>
              {pending ? "Memeriksa..." : "Login"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
