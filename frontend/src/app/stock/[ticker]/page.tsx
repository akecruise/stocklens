"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, TrendingUp, Globe, Users, ExternalLink } from "lucide-react";
import dynamic from "next/dynamic";
import MetricRow from "@/components/MetricRow";

const SnowflakeChart = dynamic(() => import("@/components/SnowflakeChart"), { ssr: false });
const PriceChart = dynamic(() => import("@/components/PriceChart"), { ssr: false });

interface StockData {
  ticker: string;
  name: string;
  exchange: string;
  currency: string;
  sector: string;
  industry: string;
  description: string;
  country: string;
  website: string;
  employees: number | null;
  price: number;
  change: number;
  changePercent: number;
  marketCap: number | null;
  marketCapFmt: string | null;
  week52High: number | null;
  week52Low: number | null;
  scores: {
    value: number;
    future: number;
    past: number;
    health: number;
    dividends: number;
    overall: number;
  };
  valuation: {
    pe: number | null;
    forwardPE: number | null;
    pb: number | null;
    ps: number | null;
    evEbitda: number | null;
    eps: number | null;
    forwardEps: number | null;
    peg: number | null;
  };
  financial: {
    revenue: number | null;
    revenueFmt: string | null;
    revenueGrowth: number | null;
    grossMargin: number | null;
    operatingMargin: number | null;
    netMargin: number | null;
    netIncome: number | null;
    netIncomeFmt: string | null;
    earningsGrowth: number | null;
    roe: number | null;
    roa: number | null;
    freeCashFlow: number | null;
    freeCashFlowFmt: string | null;
  };
  health: {
    debtToEquity: number | null;
    currentRatio: number | null;
    quickRatio: number | null;
    totalCash: number | null;
    totalCashFmt: string | null;
    totalDebt: number | null;
    totalDebtFmt: string | null;
  };
  dividends: {
    yield: number | null;
    rate: number | null;
    payoutRatio: number | null;
    exDate: number | null;
    fiveYearAvgYield: number | null;
  };
  priceHistory: { date: string; close: number; volume: number }[];
}

function pct(v: number | null | undefined) {
  if (v == null) return null;
  return `${(v * 100).toFixed(1)}%`;
}

function num(v: number | null | undefined, decimals = 2) {
  if (v == null) return null;
  return v.toFixed(decimals);
}

function scoreColor(s: number) {
  if (s >= 4) return "#22c55e";
  if (s >= 3) return "#f59e0b";
  return "#ef4444";
}

function scoreLabel(s: number) {
  if (s >= 4.5) return "Excellent";
  if (s >= 3.5) return "Good";
  if (s >= 2.5) return "Fair";
  if (s >= 1.5) return "Weak";
  return "Poor";
}

export default function StockPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const router = useRouter();
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    fetch(`http://localhost:8000/api/stock/${ticker}`)
      .then((r) => {
        if (!r.ok) throw new Error("Stock not found");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticker]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0e1a" }}>
        <div className="text-center">
          <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto mb-4" />
          <p style={{ color: "#94a3b8" }}>Loading {ticker}...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0e1a" }}>
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">{error || "Stock not found"}</p>
          <button onClick={() => router.push("/")} className="text-indigo-400 hover:underline">
            ← Back to search
          </button>
        </div>
      </div>
    );
  }

  const isUp = data.change >= 0;

  return (
    <div className="min-h-screen" style={{ background: "#0a0e1a" }}>
      {/* Nav */}
      <nav className="border-b px-6 py-4 flex items-center gap-4" style={{ borderColor: "#1e293b", background: "#0d1527" }}>
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-sm transition-colors hover:text-white"
          style={{ color: "#94a3b8" }}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#6366f1" }}>
            <TrendingUp size={14} color="white" />
          </div>
          <span className="font-bold text-white">StockLens</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold text-white">{data.name}</h1>
              <span
                className="text-sm font-bold px-2 py-0.5 rounded"
                style={{ background: "#6366f120", color: "#818cf8" }}
              >
                {data.ticker}
              </span>
              <span className="text-sm" style={{ color: "#64748b" }}>{data.exchange}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap" style={{ color: "#64748b" }}>
              {data.sector && <span>{data.sector}</span>}
              {data.sector && data.industry && <span>·</span>}
              {data.industry && <span>{data.industry}</span>}
              {data.country && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Globe size={12} /> {data.country}
                  </span>
                </>
              )}
              {data.employees && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Users size={12} /> {data.employees.toLocaleString()} employees
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Price */}
          <div className="text-right">
            <div className="text-4xl font-bold text-white">
              {data.currency === "USD" ? "$" : ""}{data.price.toLocaleString()}
              <span className="text-lg ml-1" style={{ color: "#64748b" }}>{data.currency}</span>
            </div>
            <div className="text-lg font-semibold" style={{ color: isUp ? "#22c55e" : "#ef4444" }}>
              {isUp ? "▲" : "▼"} {Math.abs(data.change).toFixed(2)} ({Math.abs(data.changePercent).toFixed(2)}%)
            </div>
            {data.marketCapFmt && (
              <div className="text-sm mt-1" style={{ color: "#64748b" }}>
                Market Cap: {data.marketCapFmt}
              </div>
            )}
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Price chart */}
            <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
              <h2 className="text-lg font-semibold text-white mb-4">Price History</h2>
              <PriceChart data={data.priceHistory} currency={data.currency} />
            </div>

            {/* Valuation */}
            <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-5 rounded-full" style={{ background: "#6366f1" }} />
                <h2 className="text-lg font-semibold text-white">Valuation</h2>
                <span className="ml-auto text-sm font-semibold" style={{ color: scoreColor(data.scores.value) }}>
                  {data.scores.value} / 5 — {scoreLabel(data.scores.value)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-8">
                <div>
                  <MetricRow label="P/E Ratio (TTM)" value={num(data.valuation.pe, 1)} />
                  <MetricRow label="Forward P/E" value={num(data.valuation.forwardPE, 1)} />
                  <MetricRow label="P/B Ratio" value={num(data.valuation.pb, 2)} />
                  <MetricRow label="P/S Ratio" value={num(data.valuation.ps, 2)} />
                </div>
                <div>
                  <MetricRow label="EV/EBITDA" value={num(data.valuation.evEbitda, 1)} />
                  <MetricRow label="EPS (TTM)" value={num(data.valuation.eps, 2)} />
                  <MetricRow label="Forward EPS" value={num(data.valuation.forwardEps, 2)} />
                  <MetricRow label="PEG Ratio" value={num(data.valuation.peg, 2)} />
                </div>
              </div>
            </div>

            {/* Financial Performance */}
            <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-5 rounded-full" style={{ background: "#22c55e" }} />
                <h2 className="text-lg font-semibold text-white">Financial Performance</h2>
                <span className="ml-auto text-sm font-semibold" style={{ color: scoreColor(data.scores.past) }}>
                  Past {data.scores.past} / 5 &nbsp;·&nbsp; Future {data.scores.future} / 5
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-8">
                <div>
                  <MetricRow label="Revenue" value={data.financial.revenueFmt} />
                  <MetricRow
                    label="Revenue Growth"
                    value={pct(data.financial.revenueGrowth)}
                    highlight={data.financial.revenueGrowth != null ? (data.financial.revenueGrowth > 0 ? "positive" : "negative") : undefined}
                  />
                  <MetricRow label="Net Income" value={data.financial.netIncomeFmt} />
                  <MetricRow
                    label="Earnings Growth"
                    value={pct(data.financial.earningsGrowth)}
                    highlight={data.financial.earningsGrowth != null ? (data.financial.earningsGrowth > 0 ? "positive" : "negative") : undefined}
                  />
                </div>
                <div>
                  <MetricRow label="Gross Margin" value={pct(data.financial.grossMargin)} />
                  <MetricRow label="Operating Margin" value={pct(data.financial.operatingMargin)} />
                  <MetricRow label="Net Margin" value={pct(data.financial.netMargin)} />
                  <MetricRow label="Free Cash Flow" value={data.financial.freeCashFlowFmt} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-8 mt-1">
                <MetricRow label="Return on Equity (ROE)" value={pct(data.financial.roe)} highlight={data.financial.roe != null ? (data.financial.roe > 0.1 ? "positive" : "neutral") : undefined} />
                <MetricRow label="Return on Assets (ROA)" value={pct(data.financial.roa)} highlight={data.financial.roa != null ? (data.financial.roa > 0.05 ? "positive" : "neutral") : undefined} />
              </div>
            </div>

            {/* Financial Health */}
            <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-5 rounded-full" style={{ background: "#f59e0b" }} />
                <h2 className="text-lg font-semibold text-white">Financial Health</h2>
                <span className="ml-auto text-sm font-semibold" style={{ color: scoreColor(data.scores.health) }}>
                  {data.scores.health} / 5 — {scoreLabel(data.scores.health)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-8">
                <div>
                  <MetricRow label="Debt / Equity" value={num(data.health.debtToEquity, 1)} />
                  <MetricRow label="Current Ratio" value={num(data.health.currentRatio, 2)} highlight={data.health.currentRatio != null ? (data.health.currentRatio > 1 ? "positive" : "negative") : undefined} />
                  <MetricRow label="Quick Ratio" value={num(data.health.quickRatio, 2)} />
                </div>
                <div>
                  <MetricRow label="Total Cash" value={data.health.totalCashFmt} />
                  <MetricRow label="Total Debt" value={data.health.totalDebtFmt} />
                </div>
              </div>
            </div>

            {/* Dividends */}
            <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-5 rounded-full" style={{ background: "#ec4899" }} />
                <h2 className="text-lg font-semibold text-white">Dividends</h2>
                <span className="ml-auto text-sm font-semibold" style={{ color: data.scores.dividends > 0 ? scoreColor(data.scores.dividends) : "#64748b" }}>
                  {data.scores.dividends > 0 ? `${data.scores.dividends} / 5 — ${scoreLabel(data.scores.dividends)}` : "No dividends"}
                </span>
              </div>
              {data.dividends.yield ? (
                <div className="grid grid-cols-2 gap-x-8">
                  <div>
                    <MetricRow label="Dividend Yield" value={pct(data.dividends.yield)} highlight="positive" />
                    <MetricRow label="Annual Rate" value={data.dividends.rate != null ? `$${data.dividends.rate.toFixed(2)}` : null} />
                  </div>
                  <div>
                    <MetricRow label="Payout Ratio" value={pct(data.dividends.payoutRatio)} />
                    <MetricRow label="5Y Avg Yield" value={data.dividends.fiveYearAvgYield != null ? `${data.dividends.fiveYearAvgYield.toFixed(2)}%` : null} />
                  </div>
                </div>
              ) : (
                <p className="text-sm" style={{ color: "#64748b" }}>This company does not pay dividends.</p>
              )}
            </div>

            {/* About */}
            {data.description && (
              <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
                <h2 className="text-lg font-semibold text-white mb-3">About</h2>
                <p className="text-sm leading-relaxed line-clamp-6" style={{ color: "#94a3b8" }}>
                  {data.description}
                </p>
                {data.website && (
                  <a
                    href={data.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-3 text-sm text-indigo-400 hover:underline"
                  >
                    <ExternalLink size={13} /> {data.website}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-6">
            {/* Overall score */}
            <div className="rounded-2xl p-6 border text-center" style={{ background: "#111827", borderColor: "#1e293b" }}>
              <h2 className="text-base font-semibold mb-4" style={{ color: "#94a3b8" }}>
                Overall Score
              </h2>
              <div
                className="text-6xl font-bold mb-1"
                style={{ color: scoreColor(data.scores.overall) }}
              >
                {data.scores.overall}
              </div>
              <div className="text-sm mb-6" style={{ color: "#64748b" }}>out of 5</div>
              <SnowflakeChart scores={data.scores} />
            </div>

            {/* 52-week range */}
            {data.week52High && data.week52Low && (
              <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
                <h2 className="text-base font-semibold mb-4 text-white">52-Week Range</h2>
                <div className="flex justify-between text-sm mb-2" style={{ color: "#94a3b8" }}>
                  <span>${data.week52Low.toFixed(2)}</span>
                  <span>${data.week52High.toFixed(2)}</span>
                </div>
                <div className="relative h-2 rounded-full" style={{ background: "#1e293b" }}>
                  <div
                    className="absolute left-0 h-full rounded-full"
                    style={{
                      background: "linear-gradient(to right, #6366f1, #22c55e)",
                      width: `${((data.price - data.week52Low) / (data.week52High - data.week52Low)) * 100}%`,
                    }}
                  />
                </div>
                <div className="text-center text-sm mt-2" style={{ color: "#64748b" }}>
                  Current: ${data.price.toFixed(2)}
                </div>
              </div>
            )}

            {/* Score breakdown */}
            <div className="rounded-2xl p-6 border" style={{ background: "#111827", borderColor: "#1e293b" }}>
              <h2 className="text-base font-semibold mb-4 text-white">Score Breakdown</h2>
              {[
                { label: "Value", value: data.scores.value },
                { label: "Future Growth", value: data.scores.future },
                { label: "Past Performance", value: data.scores.past },
                { label: "Financial Health", value: data.scores.health },
                { label: "Dividends", value: data.scores.dividends },
              ].map((s) => (
                <div key={s.label} className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "#94a3b8" }}>{s.label}</span>
                    <span style={{ color: scoreColor(s.value) }}>{s.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: "#1e293b" }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(s.value / 5) * 100}%`,
                        background: scoreColor(s.value),
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
