import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { StockEditor } from "@/components/stock-editor";
import { RefillButton } from "@/components/refill-button";
import type { ConsumableForecast, ConsumableRefill } from "@/lib/types";

export const revalidate = 30;

const COLOR_DOT: Record<string, string> = {
  white:   "bg-gray-200 ring-1 ring-gray-400",
  cyan:    "bg-cyan-400",
  magenta: "bg-pink-500",
  yellow:  "bg-yellow-400",
  black:   "bg-gray-900",
};

function statusFor(f: ConsumableForecast) {
  const daily = Number(f.daily_burn);
  const stock = Number(f.effective_stock);
  const reorderAt = Number(f.reorder_at);
  const leadTime = f.lead_time_days;

  if (Number(f.current_stock) === 0) {
    return { tone: "muted",  daysLeft: null, label: "Set baseline to enable forecast" };
  }
  if (daily <= 0) return { tone: "ok", daysLeft: Infinity, label: "No recent usage" };

  const days = stock / daily;
  if (stock <= reorderAt)   return { tone: "critical", daysLeft: days, label: "Reorder NOW" };
  if (days <= leadTime)     return { tone: "critical", daysLeft: days, label: `Reorder now (lead ${leadTime}d)` };
  if (days <= leadTime + 7) return { tone: "warning",  daysLeft: days, label: `Reorder within ${Math.round(days - leadTime)}d` };
  return { tone: "ok", daysLeft: days, label: "OK" };
}

const TONE: Record<string, string> = {
  critical: "bg-red-50 text-red-800 ring-red-200",
  warning:  "bg-amber-50 text-amber-800 ring-amber-200",
  ok:       "bg-emerald-50 text-emerald-800 ring-emerald-200",
  muted:    "bg-gray-50 text-gray-600 ring-gray-200",
};

function fmt(n: number, p = 3) {
  return n.toLocaleString("en-CA", { minimumFractionDigits: p, maximumFractionDigits: p });
}

function reorderByDate(daysLeft: number | null, leadTimeDays: number): string {
  if (daysLeft === null || !Number.isFinite(daysLeft)) return "—";
  const orderBy = new Date();
  orderBy.setDate(orderBy.getDate() + Math.max(0, Math.floor(daysLeft - leadTimeDays)));
  return orderBy.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
}

export default async function InventoryPage() {
  const supabase = createClient();

  const [{ data: forecastData, error: fErr }, { data: refillData }] = await Promise.all([
    supabase.from("consumable_forecast").select("*").order("consumable_type").order("ink_color"),
    supabase
      .from("consumable_refills")
      .select("*")
      .order("refilled_at", { ascending: false })
      .limit(15),
  ]);

  if (fErr) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">Failed to load inventory</p>
        <p className="mt-1 text-sm">{fErr.message}</p>
      </div>
    );
  }

  const items = (forecastData ?? []) as ConsumableForecast[];
  const refills = (refillData ?? []) as ConsumableRefill[];
  const alerts = items.filter((i) => statusFor(i).tone === "critical");
  const nameById = new Map(items.map((i) => [i.id, i.name]));

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-block text-sm text-gray-500 hover:text-gray-900">
        ← Dashboard
      </Link>

      <header>
        <h2 className="text-xl font-semibold tracking-tight">Inventory & Reorder Forecast</h2>
        <p className="mt-1 text-sm text-gray-500">
          Burn rates derived from RIP costing data ($30/L ink, $1.17/m² film, $0.14/m² powder) and multiplied by each item's
          waste factor. Log refills to auto-calibrate the multiplier from real consumption.
        </p>
      </header>

      {alerts.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-900">
            {alerts.length} item{alerts.length === 1 ? "" : "s"} need attention:
          </p>
          <ul className="mt-1 text-sm text-red-800">
            {alerts.map((a) => (
              <li key={a.id}>
                • <span className="font-medium">{a.name}</span> — {statusFor(a).label}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <Th>Item</Th>
              <Th className="text-right">Stock now (eff.)</Th>
              <Th className="text-right">Baseline</Th>
              <Th className="text-right">Reorder at</Th>
              <Th className="text-right">Waste ×</Th>
              <Th className="text-right">Burn / day</Th>
              <Th className="text-right">Days left</Th>
              <Th className="text-right">Lead</Th>
              <Th className="text-right">Order by</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {items.map((it) => {
              const status = statusFor(it);
              const precision = it.consumable_type === "ink" ? 3 : 2;
              const eff = Number(it.effective_stock);
              return (
                <tr key={it.id} className="hover:bg-gray-50">
                  <Td>
                    <div className="flex items-center gap-2">
                      {it.ink_color && (
                        <span className={`inline-block h-3 w-3 rounded-full ${COLOR_DOT[it.ink_color] ?? "bg-gray-300"}`} />
                      )}
                      <span className="font-medium text-gray-900">{it.name}</span>
                    </div>
                  </Td>
                  <Td className="text-right tabular-nums font-semibold text-gray-900">
                    {fmt(eff, precision)} <span className="text-xs font-normal text-gray-500">{it.unit}</span>
                  </Td>
                  <Td className="text-right">
                    <StockEditor id={it.id} field="current_stock" initialValue={Number(it.current_stock)} unit={it.unit} precision={precision} />
                  </Td>
                  <Td className="text-right">
                    <StockEditor id={it.id} field="reorder_at" initialValue={Number(it.reorder_at)} unit={it.unit} precision={precision} />
                  </Td>
                  <Td className="text-right">
                    <StockEditor id={it.id} field="waste_multiplier" initialValue={Number(it.waste_multiplier)} unit="×" precision={2} step={0.01} />
                  </Td>
                  <Td className="text-right tabular-nums">
                    <div>{fmt(Number(it.daily_burn), precision)} <span className="text-xs text-gray-500">{it.unit}</span></div>
                    <div className="text-xs text-gray-500">{fmt(Number(it.daily_burn_7d), precision)} (7d)</div>
                  </Td>
                  <Td className="text-right tabular-nums">
                    {status.daysLeft === null ? "—" : status.daysLeft === Infinity ? "∞" : status.daysLeft.toFixed(1)}
                  </Td>
                  <Td className="text-right">
                    <StockEditor id={it.id} field="lead_time_days" initialValue={it.lead_time_days} unit="d" precision={0} />
                  </Td>
                  <Td className="text-right tabular-nums text-gray-700">
                    {reorderByDate(status.daysLeft === Infinity ? null : status.daysLeft, it.lead_time_days)}
                  </Td>
                  <Td>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE[status.tone]}`}>
                      {status.label}
                    </span>
                  </Td>
                  <Td>
                    <RefillButton
                      consumableId={it.id}
                      name={it.name}
                      unit={it.unit}
                      effectiveStock={eff}
                      currentBaseline={Number(it.current_stock)}
                      rawConsumedSinceBaseline={Number(it.raw_consumed_since_baseline)}
                      precision={precision}
                    />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400">
        Click any number to edit. Click "Log refill" to record a bottle/roll change — entering the level remaining BEFORE refill teaches the waste multiplier.
      </p>

      <section>
        <h3 className="mb-2 text-base font-semibold text-gray-900">Recent refills</h3>
        {refills.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">
            No refills logged yet.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <Th>When</Th>
                  <Th>Item</Th>
                  <Th className="text-right">Added</Th>
                  <Th className="text-right">Was left</Th>
                  <Th className="text-right">RIP predicted</Th>
                  <Th className="text-right">Actual used</Th>
                  <Th className="text-right">Implied ×</Th>
                  <Th>Notes</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {refills.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <Td className="text-gray-500">{new Date(r.refilled_at).toLocaleString("en-CA")}</Td>
                    <Td className="font-medium">{nameById.get(r.consumable_id) ?? "—"}</Td>
                    <Td className="text-right tabular-nums">{Number(r.quantity_added).toFixed(3)}</Td>
                    <Td className="text-right tabular-nums text-gray-500">
                      {r.level_before === null ? "—" : Number(r.level_before).toFixed(3)}
                    </Td>
                    <Td className="text-right tabular-nums text-gray-500">
                      {r.rip_predicted_consumption === null ? "—" : Number(r.rip_predicted_consumption).toFixed(4)}
                    </Td>
                    <Td className="text-right tabular-nums text-gray-500">
                      {r.actual_consumption === null ? "—" : Number(r.actual_consumption).toFixed(4)}
                    </Td>
                    <Td className="text-right tabular-nums font-medium">
                      {r.implied_waste_multiplier === null ? "—" : Number(r.implied_waste_multiplier).toFixed(2) + "×"}
                    </Td>
                    <Td className="text-gray-600">{r.notes ?? ""}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Th({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <th scope="col" className={`px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 ${className}`}>
      {children}
    </th>
  );
}
function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <td className={`whitespace-nowrap px-3 py-2 text-sm ${className}`}>{children}</td>;
}
