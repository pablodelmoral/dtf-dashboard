import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, Title, Text, BarList } from "@tremor/react";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/ui/badge";
import type {
  PrintCostingLog,
  PrintJob,
  PrintJobEvent,
  PrintJobWithCosts,
} from "@/lib/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

function currency(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  return Number(n).toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
  });
}

function dateTime(s: string | null) {
  if (!s) return "—";
  return new Date(s).toLocaleString("en-CA");
}

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = createClient();

  const { data: jobData } = await supabase
    .from("print_jobs_with_costs")
    .select("*")
    .eq("id", id)
    .single();

  if (!jobData) return notFound();
  const job = jobData as PrintJobWithCosts;

  const { data: costingData } = await supabase
    .from("print_costing_logs")
    .select("*")
    .eq("print_job_id", id)
    .order("printed_at", { ascending: true });
  const costings = (costingData ?? []) as PrintCostingLog[];

  const { data: eventsData } = await supabase
    .from("print_job_events")
    .select("*")
    .eq("print_job_id", id)
    .order("created_at", { ascending: false });
  const events = (eventsData ?? []) as PrintJobEvent[];

  // Aggregate ink cost by color across all costing records
  const inkTotals = costings.reduce(
    (acc, c) => {
      acc.K += Number(c.ink_cost_black ?? 0);
      acc.C += Number(c.ink_cost_cyan ?? 0);
      acc.M += Number(c.ink_cost_magenta ?? 0);
      acc.Y += Number(c.ink_cost_yellow ?? 0);
      acc.W += Number(c.ink_cost_white ?? 0);
      return acc;
    },
    { K: 0, C: 0, M: 0, Y: 0, W: 0 },
  );

  const inkBars = [
    { name: "White", value: inkTotals.W },
    { name: "Yellow", value: inkTotals.Y },
    { name: "Magenta", value: inkTotals.M },
    { name: "Cyan", value: inkTotals.C },
    { name: "Black", value: inkTotals.K },
  ].filter((b) => b.value > 0);

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-block text-sm text-gray-500 hover:text-gray-900"
      >
        ← All jobs
      </Link>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-mono text-sm text-gray-700">{job.filename}</h2>
            <p className="mt-1 text-2xl font-semibold tracking-tight">
              Order #{job.printavo_visual_id} —{" "}
              {job.customer_name ?? "Unknown customer"}
            </p>
            {job.nickname && (
              <p className="mt-0.5 text-sm text-gray-500">{job.nickname}</p>
            )}
          </div>
          <StatusBadge status={job.status} />
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          <Field label="Type" value={job.decoration_type ?? "—"} />
          <Field label="Quantity" value={String(job.lig_quantity)} />
          <Field
            label="Times printed"
            value={String(job.total_print_count)}
          />
          <Field
            label="Created"
            value={new Date(job.created_at).toLocaleDateString("en-CA")}
          />
          <Field
            label="Total materials"
            value={currency(Number(job.total_materials_spent))}
            emphasis
          />
          <Field
            label="Total ink"
            value={currency(Number(job.total_ink_cost))}
          />
          <Field
            label="White ink"
            value={currency(Number(job.total_white_ink_cost))}
          />
          <Field
            label="Film + powder"
            value={currency(Number(job.total_film_cost))}
          />
        </dl>
      </div>

      {inkBars.length > 0 && (
        <Card>
          <Title>Ink cost by color (lifetime)</Title>
          <Text>Across {costings.length} print run(s)</Text>
          <BarList
            data={inkBars}
            valueFormatter={(v) => currency(v)}
            className="mt-4"
          />
        </Card>
      )}

      <section>
        <h3 className="mb-3 text-base font-semibold text-gray-900">
          Print history
        </h3>
        {costings.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
            Not yet printed — no costing records.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Printed
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    RIP Job
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Size (in)
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Material
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Ink
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {costings.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-700">
                      {dateTime(c.printed_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 font-mono text-xs text-gray-700">
                      {c.rip_job_code ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-right text-sm text-gray-700">
                      {c.print_area_inches_w?.toFixed(1)} ×{" "}
                      {c.print_area_inches_h?.toFixed(1)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-right text-sm">
                      {currency(c.material_cost)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-right text-sm">
                      {currency(c.ink_cost_total)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-right text-sm font-semibold">
                      {currency(c.total_cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {events.length > 0 && (
        <section>
          <h3 className="mb-3 text-base font-semibold text-gray-900">
            Events
          </h3>
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="text-gray-700">
                  <span className="font-medium">{e.event_type}</span>
                  {e.notes && <span className="ml-2 text-gray-500">— {e.notes}</span>}
                </span>
                <span className="text-xs text-gray-400">{dateTime(e.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider text-gray-500">
        {label}
      </dt>
      <dd
        className={
          emphasis
            ? "mt-0.5 text-base font-semibold text-gray-900"
            : "mt-0.5 text-sm text-gray-900"
        }
      >
        {value}
      </dd>
    </div>
  );
}
