import { Card, Metric, Text } from "@tremor/react";
import type { PrintJobWithCosts } from "@/lib/types";

interface Props {
  jobs: PrintJobWithCosts[];
}

function daysAgo(n: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

function currency(n: number) {
  return n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
}

export function MetricCards({ jobs }: Props) {
  const today = daysAgo(0);
  const last7 = daysAgo(7);
  const last30 = daysAgo(30);

  const printed = jobs.filter((j) => j.first_printed_at);
  const todayJobs  = printed.filter((j) => new Date(j.first_printed_at!) >= today);
  const last7Jobs  = printed.filter((j) => new Date(j.first_printed_at!) >= last7);
  const last30Jobs = printed.filter((j) => new Date(j.first_printed_at!) >= last30);

  const sumMaterials = (xs: PrintJobWithCosts[]) =>
    xs.reduce((s, j) => s + Number(j.total_materials_spent ?? 0), 0);

  const todaySpend  = sumMaterials(todayJobs);
  const last7Spend  = sumMaterials(last7Jobs);
  const last30Spend = sumMaterials(last30Jobs);

  const reprintCount = last30Jobs.filter((j) => j.status === "reprinted").length;
  const avgPerJob = last30Jobs.length > 0 ? last30Spend / last30Jobs.length : 0;

  const last30InkWhite = last30Jobs.reduce(
    (s, j) => s + Number(j.total_white_ink_cost ?? 0),
    0,
  );
  const last30InkTotal = last30Jobs.reduce(
    (s, j) => s + Number(j.total_ink_cost ?? 0),
    0,
  );
  const whiteShare =
    last30InkTotal > 0 ? (last30InkWhite / last30InkTotal) * 100 : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <Text>Today</Text>
        <Metric>{todayJobs.length}</Metric>
        <Text className="mt-1">{currency(todaySpend)} spent</Text>
      </Card>
      <Card>
        <Text>Last 7 days</Text>
        <Metric>{last7Jobs.length}</Metric>
        <Text className="mt-1">{currency(last7Spend)} spent</Text>
      </Card>
      <Card>
        <Text>Last 30 days</Text>
        <Metric>{last30Jobs.length}</Metric>
        <Text className="mt-1">
          {currency(avgPerJob)} avg · {reprintCount} reprint
          {reprintCount === 1 ? "" : "s"}
        </Text>
      </Card>
      <Card>
        <Text>White ink share (30d)</Text>
        <Metric>{whiteShare.toFixed(1)}%</Metric>
        <Text className="mt-1">of {currency(last30InkTotal)} ink</Text>
      </Card>
    </div>
  );
}
