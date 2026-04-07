import type { BookingStatus } from "@/lib/supabase/types";

const toneByStatus: Record<BookingStatus, string> = {
  cancelled: "border-rose-200 bg-rose-50 text-rose-700",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
};

export function StatusBadge({
  status,
}: Readonly<{
  status: BookingStatus;
}>) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${toneByStatus[status]}`}
    >
      {status}
    </span>
  );
}
