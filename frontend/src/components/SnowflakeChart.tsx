"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface Props {
  scores: {
    value: number;
    future: number;
    past: number;
    health: number;
    dividends: number;
  };
}

const LABEL_MAP: Record<string, string> = {
  value: "Value",
  future: "Future",
  past: "Past",
  health: "Health",
  dividends: "Dividends",
};

export default function SnowflakeChart({ scores }: Props) {
  const data = [
    { subject: "Value", score: scores.value, fullMark: 5 },
    { subject: "Future", score: scores.future, fullMark: 5 },
    { subject: "Past", score: scores.past, fullMark: 5 },
    { subject: "Health", score: scores.health, fullMark: 5 },
    { subject: "Dividends", score: scores.dividends, fullMark: 5 },
  ];

  return (
    <div className="flex flex-col items-center">
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#2d3748" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#94a3b8", fontSize: 13, fontWeight: 500 }}
          />
          <Tooltip
            contentStyle={{ background: "#1a2235", border: "1px solid #2d3748", borderRadius: 8 }}
            labelStyle={{ color: "#f1f5f9" }}
            formatter={(val: number) => [`${val} / 5`, "Score"]}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#6366f1"
            fill="#6366f1"
            fillOpacity={0.25}
            strokeWidth={2}
            dot={{ fill: "#6366f1", r: 4 }}
          />
        </RadarChart>
      </ResponsiveContainer>

      {/* Score badges */}
      <div className="grid grid-cols-5 gap-2 w-full mt-2">
        {data.map((d) => (
          <div key={d.subject} className="flex flex-col items-center gap-1">
            <div
              className="text-xl font-bold"
              style={{ color: d.score >= 4 ? "#22c55e" : d.score >= 3 ? "#f59e0b" : "#ef4444" }}
            >
              {d.score}
            </div>
            <div className="text-xs text-center" style={{ color: "#64748b" }}>
              {d.subject}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
