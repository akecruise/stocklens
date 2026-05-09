"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, TrendingUp, BarChart2, Shield } from "lucide-react";

interface SearchResult {
  ticker: string;
  name: string;
  exchange: string;
  type: string;
}

const POPULAR = [
  { ticker: "AAPL", name: "Apple" },
  { ticker: "NVDA", name: "NVIDIA" },
  { ticker: "BABA", name: "Alibaba" },
  { ticker: "TSLA", name: "Tesla" },
  { ticker: "TCEHY", name: "Tencent" },
  { ticker: "JD", name: "JD.com" },
  { ticker: "MSFT", name: "Microsoft" },
  { ticker: "GOOGL", name: "Alphabet" },
];

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:8000/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
        setShowDropdown(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
  }, [query]);

  const go = (ticker: string) => {
    router.push(`/stock/${ticker}`);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4" style={{ background: "#0a0e1a" }}>
      {/* Logo */}
      <div className="mb-10 text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#6366f1" }}>
            <TrendingUp size={22} color="white" />
          </div>
          <h1 className="text-4xl font-bold text-white">StockLens</h1>
        </div>
        <p className="text-lg" style={{ color: "#94a3b8" }}>
          Deep financial analysis for US &amp; Chinese stocks
        </p>
      </div>

      {/* Search box */}
      <div className="w-full max-w-xl relative">
        <div
          className="flex items-center gap-3 rounded-2xl px-5 py-4 border"
          style={{ background: "#1a2235", borderColor: "#2d3748" }}
        >
          <Search size={20} style={{ color: "#94a3b8" }} />
          <input
            className="flex-1 bg-transparent outline-none text-white text-lg placeholder:text-slate-500"
            placeholder="Search ticker or company name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && query.trim()) go(query.trim().toUpperCase());
            }}
            autoFocus
          />
          {loading && <div className="w-4 h-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />}
        </div>

        {showDropdown && results.length > 0 && (
          <div
            className="absolute top-full mt-2 w-full rounded-xl border overflow-hidden z-10"
            style={{ background: "#1a2235", borderColor: "#2d3748" }}
          >
            {results.map((r) => (
              <button
                key={r.ticker}
                className="w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-slate-700/50 transition-colors"
                onClick={() => go(r.ticker)}
              >
                <span
                  className="text-xs font-bold px-2 py-1 rounded"
                  style={{ background: "#6366f120", color: "#818cf8" }}
                >
                  {r.ticker}
                </span>
                <span className="text-white flex-1 truncate">{r.name}</span>
                <span className="text-xs" style={{ color: "#64748b" }}>{r.exchange}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Popular */}
      <div className="mt-8 w-full max-w-xl">
        <p className="text-sm mb-3" style={{ color: "#64748b" }}>Popular</p>
        <div className="flex flex-wrap gap-2">
          {POPULAR.map((s) => (
            <button
              key={s.ticker}
              onClick={() => go(s.ticker)}
              className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:border-indigo-500"
              style={{ background: "#1a2235", borderColor: "#2d3748", color: "#cbd5e1" }}
            >
              {s.ticker} <span style={{ color: "#64748b" }}>· {s.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Features row */}
      <div className="mt-16 flex gap-8 flex-wrap justify-center">
        {[
          { icon: <TrendingUp size={18} />, label: "Valuation Analysis" },
          { icon: <BarChart2 size={18} />, label: "Financial Health" },
          { icon: <Shield size={18} />, label: "Risk Assessment" },
        ].map((f) => (
          <div key={f.label} className="flex items-center gap-2" style={{ color: "#64748b" }}>
            {f.icon}
            <span className="text-sm">{f.label}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
