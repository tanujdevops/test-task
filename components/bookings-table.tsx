import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatTravelDate } from "@/lib/formatters";
import type { BookingRow } from "@/lib/supabase/types";

export function BookingsTable({
  bookings,
  isLoading,
}: Readonly<{
  bookings: BookingRow[];
  isLoading: boolean;
}>) {
  if (isLoading) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
        Loading bookings...
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
        No bookings yet. Add your first one from the form on the right.
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full border-separate border-spacing-y-3">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              <th className="px-4 py-2">Booking Ref</th>
              <th className="px-4 py-2">Client Name</th>
              <th className="px-4 py-2">Activity</th>
              <th className="px-4 py-2">Travel Date</th>
              <th className="px-4 py-2">Amount</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr
                key={booking.id}
                className="rounded-2xl bg-slate-50 text-sm text-slate-700 shadow-[0_8px_30px_rgba(15,23,42,0.04)]"
              >
                <td className="rounded-l-2xl px-4 py-4 font-semibold text-slate-950">
                  {booking.booking_ref}
                </td>
                <td className="px-4 py-4">{booking.client_name}</td>
                <td className="px-4 py-4">{booking.activity_name}</td>
                <td className="px-4 py-4">
                  {formatTravelDate(booking.travel_date)}
                </td>
                <td className="px-4 py-4">{formatCurrency(booking.amount)}</td>
                <td className="rounded-r-2xl px-4 py-4">
                  <StatusBadge status={booking.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 lg:hidden">
        {bookings.map((booking) => (
          <article
            key={booking.id}
            className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  {booking.booking_ref}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-slate-950">
                  {booking.client_name}
                </h3>
              </div>
              <StatusBadge status={booking.status} />
            </div>
            <dl className="mt-4 grid gap-3 text-sm text-slate-600">
              <div>
                <dt className="font-medium text-slate-500">Activity</dt>
                <dd className="mt-1 text-slate-950">{booking.activity_name}</dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Travel Date</dt>
                <dd className="mt-1 text-slate-950">
                  {formatTravelDate(booking.travel_date)}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500">Amount</dt>
                <dd className="mt-1 text-slate-950">
                  {formatCurrency(booking.amount)}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </>
  );
}
