'use client';

import { useState, useTransition } from "react";

import { useAuth } from "@/components/auth-provider";
import type { BookingRow, BookingStatus } from "@/lib/supabase/types";

type BookingFormValues = {
  activityName: string;
  amount: string;
  clientName: string;
  status: BookingStatus;
  travelDate: string;
};

const defaultTravelDate = new Date().toISOString().slice(0, 10);

function createInitialFormValues(): BookingFormValues {
  return {
    activityName: "",
    amount: "",
    clientName: "",
    status: "pending",
    travelDate: defaultTravelDate,
  };
}

export function BookingForm({
  agencyId,
  onCreated,
}: Readonly<{
  agencyId: string;
  onCreated: (booking: BookingRow) => void;
}>) {
  const { supabase } = useAuth();
  const [formValues, setFormValues] = useState<BookingFormValues>(
    createInitialFormValues
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setErrorMessage(null);

        const amountNumber = Number(formValues.amount);

        if (formValues.clientName.trim().length < 2) {
          setErrorMessage("Client name must be at least 2 characters.");
          return;
        }

        if (formValues.activityName.trim().length < 2) {
          setErrorMessage("Activity name must be at least 2 characters.");
          return;
        }

        if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
          setErrorMessage("Amount must be a positive number.");
          return;
        }

        startTransition(async () => {
          const { data, error } = await supabase
            .from("bookings")
            .insert({
              activity_name: formValues.activityName.trim(),
              agency_id: agencyId,
              amount: amountNumber,
              client_name: formValues.clientName.trim(),
              status: formValues.status,
              travel_date: formValues.travelDate,
            })
            .select(
              "id, agency_id, booking_ref, client_name, activity_name, travel_date, amount, status, created_at"
            )
            .single();

          if (error) {
            setErrorMessage(error.message);
            return;
          }

          onCreated(data);
          setFormValues(createInitialFormValues());
        });
      }}
    >
      <div className="grid gap-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            Client Name
          </span>
          <input
            required
            type="text"
            value={formValues.clientName}
            onChange={(event) =>
              setFormValues((current) => ({
                ...current,
                clientName: event.target.value,
              }))
            }
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
            placeholder="Olivia Parker"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            Activity Name
          </span>
          <input
            required
            type="text"
            value={formValues.activityName}
            onChange={(event) =>
              setFormValues((current) => ({
                ...current,
                activityName: event.target.value,
              }))
            }
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
            placeholder="Northern Lights Expedition"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Travel Date
            </span>
            <input
              required
              type="date"
              value={formValues.travelDate}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  travelDate: event.target.value,
                }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Amount
            </span>
            <input
              required
              min="0"
              step="0.01"
              type="number"
              value={formValues.amount}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  amount: event.target.value,
                }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              placeholder="2450.00"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            Status
          </span>
          <select
            value={formValues.status}
            onChange={(event) =>
              setFormValues((current) => ({
                ...current,
                status: event.target.value as BookingStatus,
              }))
            }
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-950 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center rounded-2xl bg-cyan-600 px-5 py-3 text-base font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:bg-cyan-300"
      >
        {isPending ? "Saving booking..." : "Add Booking"}
      </button>
    </form>
  );
}
