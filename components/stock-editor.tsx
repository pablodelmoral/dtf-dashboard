"use client";

import { useState, useTransition } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

interface Props {
  id: string;
  field: "current_stock" | "reorder_at" | "lead_time_days" | "waste_multiplier";
  initialValue: number;
  unit: string;
  precision?: number;
  step?: number;
}

export function StockEditor({ id, field, initialValue, unit, precision = 3, step }: Props) {
  const [value, setValue] = useState(initialValue.toString());
  const [savedValue, setSavedValue] = useState(initialValue);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  const save = () => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) { setStatus("error"); return; }
    if (n === savedValue) { setStatus("idle"); return; }

    startTransition(async () => {
      const updates: Record<string, unknown> = { [field]: n };
      // Editing current_stock means "as of now, this is what I measured" — reset the baseline clock.
      if (field === "current_stock") updates.baseline_set_at = new Date().toISOString();

      const { error } = await supabase.from("consumables").update(updates).eq("id", id);
      if (error) { setStatus("error"); }
      else { setSavedValue(n); setStatus("saved"); setTimeout(() => setStatus("idle"), 1500); }
    });
  };

  const computedStep = step ?? (precision === 0 ? 1 : precision === 1 ? 0.1 : precision === 2 ? 0.01 : 0.001);

  return (
    <div className="flex items-center gap-1 justify-end">
      <input
        type="number"
        step={computedStep}
        min={0}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
        className="w-20 rounded border border-gray-300 px-2 py-1 text-right text-sm tabular-nums focus:border-blue-500 focus:outline-none"
        disabled={isPending}
      />
      <span className="text-xs text-gray-500">{unit}</span>
      {status === "saved" && <span className="text-xs text-emerald-600">✓</span>}
      {status === "error" && <span className="text-xs text-red-600">!</span>}
      {isPending && <span className="text-xs text-gray-400">…</span>}
    </div>
  );
}
