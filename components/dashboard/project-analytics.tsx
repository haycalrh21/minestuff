"use client";

import { getWeeklyTaskAnalytics } from "@/app/dashboard/tasks/action/action";
import { Card } from "@/components/ui/card";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

type ChartItem = {
  index: number; // ⬅️ PENTING (UNIK)
  label: string; // Monday, Tuesday, ...
  short: string; // M T W ...
  value: number;
};

const barColors = [
  "#059669",
  "#047857",
  "#10b981",
  "#065f46",
  "#059669",
  "#047857",
  "#10b981",
];

export function ProjectAnalytics() {
  const [data, setData] = useState<ChartItem[]>([]);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    const fetch = async () => {
      const res = await getWeeklyTaskAnalytics();

      const normalized: ChartItem[] = res.map((d, i) => ({
        index: i, // 🔥 KUNCI UTAMA
        label: d.label,
        short: d.day,
        value: d.value,
      }));

      setData(normalized);
    };

    fetch();
  }, []);

  const peak = useMemo(() => Math.max(0, ...data.map((d) => d.value)), [data]);

  const average = useMemo(() => {
    if (!data.length) return 0;
    return Math.round(data.reduce((a, b) => a + b.value, 0) / data.length);
  }, [data]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;

    const { label, value } = payload[0].payload;

    return (
      <div className="bg-foreground text-background px-3 py-2 rounded-lg text-xs shadow-lg">
        <p className="font-bold">{value} tasks</p>
        <p className="opacity-70">{label}</p>
      </div>
    );
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-background to-muted/20">
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-semibold">Tasks Analytics</h2>
        <span className="text-xs text-muted-foreground">
          Weekly Activity (Mon–Sun)
        </span>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="text-muted/20" />

            {/* 🔥 XAxis PAKAI INDEX */}
            <XAxis
              dataKey="index"
              tickFormatter={(i) => data[i]?.short}
              axisLine={false}
              tickLine={false}
            />

            <YAxis allowDecimals={false} axisLine={false} tickLine={false} />

            <Tooltip content={<CustomTooltip />} cursor={false} />

            <Bar
              dataKey="value"
              radius={[10, 10, 10, 10]}
              onMouseEnter={(_, i) => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              {data.map((d, i) => (
                <Cell
                  key={d.index}
                  fill={barColors[i]}
                  style={{
                    filter:
                      hovered === i
                        ? "brightness(1.2) drop-shadow(0 6px 14px rgba(5,150,105,.45))"
                        : "none",
                  }}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="pt-4 border-t flex justify-between text-sm">
        <span>
          Average: <b>{average} tasks</b>
        </span>
        <span className="text-emerald-600">
          Peak: <b>{peak} tasks</b>
        </span>
      </div>
    </Card>
  );
}
