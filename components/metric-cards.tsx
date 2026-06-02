import { Card, Metric, Text } from "@tremor/react";
import type { PrintJobWithCosts } from "@/lib/types";

interface Props {
  jobs: PrintJobWithCosts[];
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfMonth(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), 1);
  return x;
}

function currency(n: number) {
  return n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
}

export function MetricCards({ jobs }: Props) {
  const now = new Date();
  const today = startOfDay(now);
  const monthStart = startOfMonth(now);

  const todayJobs = jobs.filter(
    (j) => j.first_printed_at && new Date(j.first_printed_at) >= today,
  );
  const monthJobs = jobs.filter(
    (j) => j.first_printed_at && new Date(j.first_printed_at) >= monthStart,
  );

  const todaySpend = todayJobs.reduce(
    (s, j) => s + Number(j.total_materials_spent ?? 0),
    0,
  );
  const monthSpend = monthJobs.reduce(
    (s, j) => s + Number(j.total_materials_spent ?? 0),
    0,
  );

  const reprintCount = monthJobs.filter((j) => j.status === "reprinted").length;
  const avgPerJob =
    monthJobs.length > 0 ? monthSpend / monthJobs.length : 0;

  const monthInkWhite = monthJobs.reduce(
    (s, j) => s + Number(j.total_white_ink_cost ?? 0),
    0,
  );
  const monthInkTotal = monthJobs.reduce(
    (s, j) => s + Number(j.total_ink_cost ?? 0),
    0,
  );
  const whiteShare =
    monthInkTotal > 0 ? (monthInkWhite / monthInkTotal) * 100 : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <Text>Today</Text>
        <Metric>{todayJobs.length}</Metric>
        <Text className="mt-1">{currency(todaySpend)} spent</Text>
      </Card>
      <Card>
        <Text>This month</Text>
        <Metric>{monthJobs.length}</Metric>
        <Text className="mt-1">{currency(monthSpend)} spent</Text>
      </Card>
      <Card>
        <Text>Avg / job (mo)</Text>
        <Metric>{currency(avgPerJob)}</Metric>
        <Text className="mt-1">
          {reprintCount} reprint{reprintCount === 1 ? "" : "s"}
        </Text>
      </Card>
      <Card>
        <Text>White ink share (mo)</Text>
        <Metric>{whiteShare.toFixed(1)}%</Metric>
        <Text className="mt-1">of {currency(monthInkTotal)} ink</Text>
      </Card>
    </div>
  );
}
