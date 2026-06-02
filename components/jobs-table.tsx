import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import type { PrintJobWithCosts } from "@/lib/types";

interface Props {
  jobs: PrintJobWithCosts[];
}

function currency(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  return Number(n).toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
  });
}

function formatDate(s: string | null) {
  if (!s) return "—";
  const d = new Date(s);
  return d.toLocaleString("en-CA", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function JobsTable({ jobs }: Props) {
  if (jobs.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
        <p className="text-gray-500">No jobs yet.</p>
        <p className="mt-1 text-xs text-gray-400">
          Trigger an order through the Printavo automation to see it land here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <Th>Filename</Th>
            <Th>Order #</Th>
            <Th>Customer</Th>
            <Th>Type</Th>
            <Th className="text-right">Qty</Th>
            <Th className="text-right">Cost</Th>
            <Th>Printed</Th>
            <Th>Status</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {jobs.map((j) => (
            <tr key={j.id} className="hover:bg-gray-50">
              <Td>
                <Link
                  href={`/jobs/${j.id}`}
                  className="font-mono text-xs text-blue-700 hover:underline"
                >
                  {j.filename}
                </Link>
              </Td>
              <Td className="font-medium text-gray-900">
                {j.printavo_visual_id}
              </Td>
              <Td className="text-gray-700">{j.customer_name ?? "—"}</Td>
              <Td className="text-gray-600">{j.decoration_type ?? "—"}</Td>
              <Td className="text-right tabular-nums">{j.lig_quantity}</Td>
              <Td className="text-right tabular-nums text-gray-700">
                {currency(Number(j.total_materials_spent))}
              </Td>
              <Td className="text-gray-500">
                {formatDate(j.first_printed_at)}
              </Td>
              <Td>
                <StatusBadge status={j.status} />
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={`px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 ${className}`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td className={`whitespace-nowrap px-4 py-2.5 text-sm ${className}`}>
      {children}
    </td>
  );
}
