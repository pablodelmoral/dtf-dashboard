import { clsx } from "clsx";
import type { PrintJobStatus } from "@/lib/types";

const styles: Record<PrintJobStatus, string> = {
  queued:     "bg-amber-100 text-amber-800 ring-amber-200",
  printed:    "bg-emerald-100 text-emerald-800 ring-emerald-200",
  reprinted:  "bg-purple-100 text-purple-800 ring-purple-200",
  failed:     "bg-red-100 text-red-800 ring-red-200",
};

export function StatusBadge({ status }: { status: PrintJobStatus }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        styles[status],
      )}
    >
      {status}
    </span>
  );
}
