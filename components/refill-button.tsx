"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

interface Props {
  consumableId: string;
  name: string;
  unit: string;
  effectiveStock: number;        // dashboard's current projection
  currentBaseline: number;       // last-set value
  rawConsumedSinceBaseline: number;
  precision?: number;
}

export function RefillButton({
  consumableId,
  name,
  unit,
  effectiveStock,
  rawConsumedSinceBaseline,
  precision = 3,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [levelBefore, setLevelBefore] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    const q = Number(quantity);
    if (!Number.isFinite(q) || q <= 0) { setError("Quantity must be > 0"); return; }
    const lb = levelBefore === "" ? null : Number(levelBefore);
    if (lb !== null && (!Number.isFinite(lb) || lb < 0)) { setError("Invalid level before"); return; }

    startTransition(async () => {
      const { error: rpcErr } = await supabase.rpc("log_consumable_refill", {
        p_consumable_id:  consumableId,
        p_quantity_added: q,
        p_level_before:   lb,
        p_notes:          notes || null,
      });
      if (rpcErr) { setError(rpcErr.message); return; }
      setOpen(false);
      setQuantity("1");
      setLevelBefore("");
      setNotes("");
      router.refresh();
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50"
      >
        Log refill
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900">Log refill — {name}</h3>
            <p className="mt-1 text-xs text-gray-500">
              Dashboard currently projects{" "}
              <span className="font-medium tabular-nums text-gray-700">
                {effectiveStock.toFixed(precision)} {unit}
              </span>{" "}
              left. Predicted consumption since last baseline:{" "}
              <span className="tabular-nums">{rawConsumedSinceBaseline.toFixed(precision)} {unit}</span> (raw RIP).
            </p>

            <div className="mt-4 space-y-4">
              <Field
                label={`Quantity added (${unit})`}
                hint="How much you just added to the printer (full bottle = 1.0 L; new film roll = ?? m²)"
              >
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                  autoFocus
                />
              </Field>

              <Field
                label={`Level remaining BEFORE refill (${unit}) — optional but recommended`}
                hint="Measure / estimate what was left when you opened the printer. Enables auto-calibration of the waste multiplier."
              >
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  value={levelBefore}
                  onChange={(e) => setLevelBefore(e.target.value)}
                  placeholder="leave blank if not measured"
                  className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </Field>

              <Field label="Notes (optional)">
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. switched supplier, new batch number"
                  className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </Field>
            </div>

            {error && <p className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                disabled={isPending}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={isPending}
                className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white shadow hover:bg-blue-700 disabled:opacity-50"
              >
                {isPending ? "Saving…" : "Log refill"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Field({
  label, hint, children,
}: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wider text-gray-600">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}
