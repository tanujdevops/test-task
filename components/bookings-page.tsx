'use client';

import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useState,
  useTransition,
} from "react";

import { useAuth } from "@/components/auth-provider";
import { BookingForm } from "@/components/booking-form";
import { BookingsTable } from "@/components/bookings-table";
import type { AgencyRow, BookingRow } from "@/lib/supabase/types";

function sortBookings(bookings: BookingRow[]) {
  return [...bookings].sort((left, right) => {
    const leftDate = new Date(left.travel_date).getTime();
    const rightDate = new Date(right.travel_date).getTime();

    if (leftDate !== rightDate) {
      return leftDate - rightDate;
    }

    return (
      new Date(right.created_at).getTime() - new Date(left.created_at).getTime()
    );
  });
}

function getSetupErrorMessage(message: string) {
  if (
    message.includes("relation") ||
    message.includes("schema cache") ||
    message.includes("permission denied")
  ) {
    return "The Supabase schema is not installed yet. Apply supabase/setup.sql in your project, then try again.";
  }

  return message;
}

export function BookingsPage() {
  const router = useRouter();
  const { isLoading, supabase, user } = useAuth();
  const [agency, setAgency] = useState<AgencyRow | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [isSigningOut, startSignOut] = useTransition();

  const loadDashboard = useEffectEvent(async () => {
    if (!user) {
      return;
    }

    setIsPageLoading(true);
    setErrorMessage(null);

    const [agencyResult, bookingsResult] = await Promise.all([
      supabase
        .from("agencies")
        .select("id, owner_id, name, created_at")
        .eq("owner_id", user.id)
        .single(),
      supabase
        .from("bookings")
        .select(
          "id, agency_id, booking_ref, client_name, activity_name, travel_date, amount, status, created_at"
        )
        .order("travel_date", { ascending: true }),
    ]);

    if (agencyResult.error) {
      setErrorMessage(getSetupErrorMessage(agencyResult.error.message));
      setIsPageLoading(false);
      return;
    }

    if (bookingsResult.error) {
      setErrorMessage(getSetupErrorMessage(bookingsResult.error.message));
      setIsPageLoading(false);
      return;
    }

    if (!agencyResult.data) {
      setErrorMessage(
        "No agency profile exists for this user yet. Confirm that supabase/setup.sql has been applied and that the auth trigger created the agency record."
      );
      setIsPageLoading(false);
      return;
    }

    setAgency(agencyResult.data);
    setBookings(sortBookings(bookingsResult.data ?? []));
    setIsPageLoading(false);
  });

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!user) {
      router.replace("/");
      return;
    }

    void loadDashboard();
  }, [isLoading, router, user]);

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;
  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#ecfeff_0%,_#f8fafc_24%,_#ffffff_100%)] px-5 py-6 text-slate-950 sm:px-8 sm:py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="rounded-[2rem] border border-slate-200 bg-white px-6 py-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-3">
              <span className="inline-flex w-fit rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-700">
                Agency Dashboard
              </span>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  {agency?.name ?? "Loading agency"} bookings
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  The bookings list below is fetched from Supabase without an
                  agency filter. The separation is enforced by row-level
                  security in the database.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                Signed in as{" "}
                <span className="font-semibold text-slate-950">
                  {user?.email ?? "Unknown user"}
                </span>
              </div>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={() =>
                  startSignOut(async () => {
                    await supabase.auth.signOut();
                    router.replace("/");
                  })
                }
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                {isSigningOut ? "Signing out..." : "Sign Out"}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <article className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-600">Total Bookings</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
                {bookings.length}
              </p>
            </article>
            <article className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-medium text-emerald-800">Confirmed</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-emerald-900">
                {confirmedCount}
              </p>
            </article>
            <article className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-800">Pending</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-amber-900">
                {pendingCount}
              </p>
            </article>
          </div>
        </section>

        {errorMessage ? (
          <section className="rounded-[1.75rem] border border-rose-200 bg-rose-50 px-5 py-4 text-sm leading-6 text-rose-700">
            {errorMessage}
          </section>
        ) : null}

        <section className="grid gap-6 lg:grid-cols-[1.45fr_0.8fr]">
          <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Booking List
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                  Current agency records
                </h2>
              </div>
              {isPageLoading ? (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-600">
                  Loading...
                </span>
              ) : null}
            </div>

            <BookingsTable bookings={bookings} isLoading={isPageLoading} />
          </article>

          <article className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.06)] sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">
              Add Booking
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
              Create a new booking
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Submissions go straight to Supabase and update this page
              immediately after insert.
            </p>

            <div className="mt-6">
              {agency ? (
                <BookingForm
                  agencyId={agency.id}
                  onCreated={(booking) =>
                    setBookings((current) => sortBookings([booking, ...current]))
                  }
                />
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
                  The booking form will unlock once the agency record loads.
                </div>
              )}
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}
