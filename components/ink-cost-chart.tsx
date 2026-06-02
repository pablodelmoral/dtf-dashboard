"use client";

import { Card, Title, Text, BarList } from "@tremor/react";

interface Props {
  bars: { name: string; value: number }[];
  runCount: number;
}

function currency(n: number) {
  return n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
}

export function InkCostChart({ bars, runCount }: Props) {
  return (
    <Card>
      <Title>Ink cost by color (lifetime)</Title>
      <Text>
        Across {runCount} print run{runCount === 1 ? "" : "s"}
      </Text>
      <BarList
        data={bars}
        valueFormatter={(v: number) => currency(v)}
        className="mt-4"
      />
    </Card>
  );
}
