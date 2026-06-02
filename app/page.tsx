import { createClient } from "@/lib/supabase/server";
import { JobsTable } from "@/components/jobs-table";
import { MetricCards } from "@/components/metric-cards";
import type { PrintJobWithCosts } from "@/lib/types";

export const revalidate = 30;

export default async function HomePage() {
  const supabase = createClient();

  // Fetch a wide window for metric calculations, but only render the latest
  // 100 in the table. For v1 we keep it simple — paginate later.
  const { data, error } = await supabase
    .from("print_jobs_with_costs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">Failed to load jobs</p>
        <p className="mt-1 text-sm">{error.message}</p>
      </div>
    );
  }

  const jobs = (data ?? []) as PrintJobWithCosts[];

  return (
    <div className="space-y-6">
      <MetricCards jobs={jobs} />
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-base font-semibold text-gray-900">Recent jobs</h2>
          <p className="text-xs text-gray-500">
            Showing {Math.min(jobs.length, 100)} of {jobs.length}
          </p>
        </div>
        <JobsTable jobs={jobs.slice(0, 100)} />
      </section>
    </div>
  );
}
