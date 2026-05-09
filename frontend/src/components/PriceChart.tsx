"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface PricePoint {
  date: string;
  close: number;
  volume: number;
}

const PERIODS = [
  { label: "1M", days: 30 },
  { label: "3M", days: 90 },
  { label: "6M", days: 180 },
  { label: "1Y", days: 365 },
];

export default function PriceChart({ data, currency }: { data: PricePoint[]; currency: string }) {
  const [period, setPeriod] = useState(365);

  const filtered = data.slice(-period);
  const first = filtered[0]?.close ?? 0;
  const last = filtered[filtered.length - 1]?.close ?? 0;
  const isUp = last >= first;
  const color = isUp ? "#22c55e" : "#ef4444";

  return (
    <div>
      <div className="flex gap-1 mb-4">
        {PERIODS.map((p) => (
          <button
            key={p.label}
            onClick={() => setPeriod(p.days)}
            className="px-3 py-1 rounded text-sm font-medium transition-colors"
            style={{
              background: period === p.days ? "#6366f1" : "#1a2235",
              color: period === p.days ? "white" : "#94a3b8",
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={filtered} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2d3d" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => v.slice(5)}
            tick={{ fill: "#64748b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval={Math.floor(filtered.length / 6)}
          />
          <YAxis
            domain={["auto", "auto"]}
            tick={{ fill: "#64748b", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={60}
            tickFormatter={(v) => `${currency === "USD" ? "$" : ""}${v.toLocaleString()}`}
          />
          <Tooltip
            contentStyle={{ background: "#1a2235", border: "1px solid #2d3748", borderRadius: 8 }}
            labelStyle={{ color: "#94a3b8", fontSize: 12 }}
            formatter={(val: number) => [`${currency === "USD" ? "$" : ""}${val.toFixed(2)}`, "Price"]}
          />
          <Area
            type="monotone"
            dataKey="close"
            stroke={color}
            strokeWidth={2}
            fill="url(#priceGrad)"
            dot={false}
            activeDot={{ r: 5, fill: color }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
