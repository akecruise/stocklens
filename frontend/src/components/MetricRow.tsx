interface Props {
  label: string;
  value: string | number | null | undefined;
  suffix?: string;
  highlight?: "positive" | "negative" | "neutral";
}

function color(h?: string) {
  if (h === "positive") return "#22c55e";
  if (h === "negative") return "#ef4444";
  return "#f1f5f9";
}

export default function MetricRow({ label, value, suffix, highlight }: Props) {
  const display = value !== null && value !== undefined ? `${value}${suffix ?? ""}` : "—";
  return (
    <div className="flex justify-between items-center py-2.5 border-b" style={{ borderColor: "#1e293b" }}>
      <span className="text-sm" style={{ color: "#94a3b8" }}>{label}</span>
      <span className="text-sm font-semibold" style={{ color: color(highlight) }}>{display}</span>
    </div>
  );
}
