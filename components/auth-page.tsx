'use client';

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { useAuth } from "@/components/auth-provider";

type AuthMode = "login" | "signup";

function getAuthErrorMessage(message: string) {
  if (message.toLowerCase().includes("invalid login credentials")) {
    return "The email or password is incorrect.";
  }

  if (message.toLowerCase().includes("user already registered")) {
    return "That email already has an account. Log in instead.";
  }

  return message;
}

export function AuthPage() {
  const router = useRouter();
  const { isLoading, supabase, user } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/bookings");
    }
  }, [isLoading, router, user]);

  const isBusy = isLoading || isPending;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(244,114,182,0.18),_transparent_28%),linear-gradient(135deg,_#fff7ed_0%,_#eff6ff_48%,_#f8fafc_100%)] px-5 py-8 text-slate-950 sm:px-8 sm:py-12">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex flex-col justify-between rounded-[2rem] border border-white/60 bg-slate-950 px-7 py-8 text-slate-50 shadow-[0_24px_90px_rgba(15,23,42,0.2)] sm:px-10 sm:py-10">
          <div className="space-y-6">
            <span className="inline-flex w-fit rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
              Multi-tenant travel portal
            </span>
            <div className="space-y-4">
              <h1 className="max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Agencies get their own bookings space by default.
              </h1>
              <p className="max-w-lg text-base leading-7 text-slate-300 sm:text-lg">
                Sign up with email and password, then land in a bookings
                workspace backed by Supabase Auth and row-level security.
              </p>
            </div>
          </div>

          <div className="grid gap-3 pt-8 sm:grid-cols-3">
            <article className="rounded-[1.5rem] border border-white/10 bg-white/6 p-4">
              <p className="text-sm font-medium text-white">Agency Isolation</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Bookings queries do not rely on agency filters in the UI. The
                database policies enforce the boundary.
              </p>
            </article>
            <article className="rounded-[1.5rem] border border-white/10 bg-white/6 p-4">
              <p className="text-sm font-medium text-white">Blank Start</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                New agencies start with no bookings, so each record in the list
                was created by that agency.
              </p>
            </article>
            <article className="rounded-[1.5rem] border border-white/10 bg-white/6 p-4">
              <p className="text-sm font-medium text-white">Fast Flow</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Add bookings inline and see them appear immediately without a
                page refresh.
              </p>
            </article>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 px-6 py-7 shadow-[0_24px_80px_rgba(148,163,184,0.18)] backdrop-blur sm:px-8 sm:py-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-700">
                Agency Access
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                {mode === "login" ? "Log in to your portal" : "Create an agency account"}
              </h2>
            </div>
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
              onClick={() => {
                setErrorMessage(null);
                setSuccessMessage(null);
                setMode((currentMode) =>
                  currentMode === "login" ? "signup" : "login"
                );
              }}
            >
              {mode === "login" ? "Need an account?" : "Have an account?"}
            </button>
          </div>

          <form
            className="mt-8 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();

              const form = event.currentTarget;
              const formData = new FormData(form);
              const agencyName = String(formData.get("agencyName") ?? "").trim();
              const email = String(formData.get("email") ?? "").trim();
              const password = String(formData.get("password") ?? "");

              setErrorMessage(null);
              setSuccessMessage(null);

              if (mode === "signup" && agencyName.length < 2) {
                setErrorMessage("Agency name must be at least 2 characters.");
                return;
              }

              if (!email || !email.includes("@")) {
                setErrorMessage("Enter a valid email address.");
                return;
              }

              if (password.length < 8) {
                setErrorMessage("Password must be at least 8 characters.");
                return;
              }

              startTransition(async () => {
                if (mode === "signup") {
                  const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                      data: {
                        agency_name: agencyName,
                      },
                    },
                  });

                  if (error) {
                    setErrorMessage(getAuthErrorMessage(error.message));
                    return;
                  }

                  form.reset();

                  if (data.session) {
                    router.replace("/bookings");
                    return;
                  }

                  setMode("login");
                  setSuccessMessage(
                    "Account created. Confirm the email if your Supabase project requires it, then log in."
                  );
                  return;
                }

                const { error } = await supabase.auth.signInWithPassword({
                  email,
                  password,
                });

                if (error) {
                  setErrorMessage(getAuthErrorMessage(error.message));
                  return;
                }

                router.replace("/bookings");
              });
            }}
          >
            {mode === "signup" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Agency Name
                </span>
                <input
                  required
                  name="agencyName"
                  type="text"
                  placeholder="North Star Travel"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Email
              </span>
              <input
                required
                name="email"
                type="email"
                autoComplete="email"
                placeholder="agent@agency.com"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </span>
              <input
                required
                name="password"
                type="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                placeholder="Minimum 8 characters"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
            </label>

            {errorMessage ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {errorMessage}
              </div>
            ) : null}

            {successMessage ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {successMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-950 px-5 py-3.5 text-base font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isBusy
                ? "Working..."
                : mode === "login"
                  ? "Log In"
                  : "Create Agency"}
            </button>
          </form>

          <div className="mt-6 rounded-[1.5rem] border border-amber-200 bg-amber-50/80 px-4 py-4 text-sm leading-6 text-amber-900">
            Run <code className="font-semibold">supabase/setup.sql</code> in
            your Supabase project first. That script creates the tables,
            policies, and the sign-up trigger for agency creation.
          </div>
        </section>
      </div>
    </main>
  );
}
