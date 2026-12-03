"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type Greeks = {
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
};

type Leg = {
  id: string;
  side: "BUY" | "SELL";
  optionType: "CE" | "PE";
  strike: number;
  lots: number;
  premium: number;
  impliedVolatility: number | null;
  impliedVolatilityPercent: number | null;
  greeks: Greeks | null;
  positionGreeks: Greeks | null;
};

type ChartPoint = {
  underlyingPrice: number;
  payoff?: number;
  profitLoss?: number;
};

type Analysis = {
  strategyId: string;
  symbol: string;
  spot: number;
  expiry: string;
  snapshotTime: string;
  expiryTimeIST: string;
  legs: Leg[];
  netGreeks: Greeks;
  notes: string[];
  risk: {
    netPremium: number;
    maxProfit: number | string;
    maxLoss: number | string;
    breakevenPoints: number[];
  };
  riskFreeRate: number;
  expiryPayoffCurve: ChartPoint[];
  theoreticalPLCurve: ChartPoint[];
  timeToExpiryYears: number;
};

function money(value: number | string) {
  if (typeof value === "string") return value;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function number(value: number | undefined) {
  if (value === undefined || value === null) return "—";
  return value.toFixed(4);
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function StrategyAnalysisContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [aiExplanation, setAiExplanation] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    async function loadAnalysis() {
      const token = localStorage.getItem("optionlens_token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/strategies/${params.id}/analyze`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (response.status === 401) {
          localStorage.removeItem("optionlens_token");
          router.push("/login");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to analyze strategy.");
        }

        setAnalysis(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong.",
        );
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadAnalysis();
    }
  }, [params.id, router]);

  async function generateExplanation() {
    const token = localStorage.getItem("optionlens_token");

    if (!token) {
      router.push("/login");
      return;
    }

    setAiLoading(true);
    setAiError("");

    try {
      const response = await fetch(
        `${API_URL}/strategies/${params.id}/explain`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to generate explanation.");
      }

      setAiExplanation(data.explanation);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setAiLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        Calculating strategy analysis...
      </main>
    );
  }

  if (error || !analysis) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 text-white">
        <p className="text-red-400">{error || "Analysis not found."}</p>

        <button
          onClick={() => router.push("/dashboard")}
          className="rounded-lg bg-emerald-500 px-5 py-2 font-medium text-slate-950"
        >
          Back to Dashboard
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => router.push("/dashboard")}
              className="mb-3 text-sm text-emerald-400 hover:text-emerald-300"
            >
              ← Back to Dashboard
            </button>

            <h1 className="text-3xl font-bold">Strategy Analysis</h1>

            <p className="mt-2 text-slate-400">
              {analysis.symbol} · Spot {money(analysis.spot)} · Expiry{" "}
              {new Date(analysis.expiry).toLocaleDateString("en-IN")}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3">
            <p className="text-xs text-slate-400">Time to expiry</p>
            <p className="mt-1 font-semibold">
              {analysis.timeToExpiryYears.toFixed(5)} years
            </p>
          </div>
        </div>

        {/* AI Explanation */}
        <section className="mb-8 rounded-xl border border-emerald-800/50 bg-slate-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                AI Strategy Explanation
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Understand your strategy's risk, reward, and Greeks in plain language.
              </p>
            </div>

            <button
              onClick={generateExplanation}
              disabled={aiLoading}
              className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {aiLoading
                ? "Generating..."
                : aiExplanation
                  ? "Regenerate Explanation"
                  : "Generate AI Explanation"}
            </button>
          </div>

          {aiError && (
            <p className="mt-4 rounded-lg border border-rose-800 bg-rose-950/40 p-3 text-sm text-rose-300">
              {aiError}
            </p>
          )}

          {aiExplanation && (
            <div className="mt-5 whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950 p-5 text-sm leading-7 text-slate-300">
              {aiExplanation}
            </div>
          )}

          {!aiExplanation && !aiError && (
            <p className="mt-4 text-sm text-slate-500">
              Generate an explanation to get an AI-powered overview of this strategy.
            </p>
          )}
        </section>

        {/* Risk Summary */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Maximum Profit"
            value={money(analysis.risk.maxProfit)}
          />

          <StatCard
            label="Maximum Loss"
            value={money(analysis.risk.maxLoss)}
          />

          <StatCard
            label="Net Premium"
            value={money(analysis.risk.netPremium)}
          />

          <StatCard
            label="Breakeven Points"
            value={
              analysis.risk.breakevenPoints.length
                ? analysis.risk.breakevenPoints
                    .map((point) => money(point))
                    .join(", ")
                : "None"
            }
          />
        </section>

        {/* Charts */}
        <section className="mb-8 grid gap-4 lg:grid-cols-2">

          {/* Expiry Payoff */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="mb-1 text-lg font-semibold">Expiry Payoff</h2>

            <p className="mb-5 text-sm text-slate-400">
              Profit or loss at expiry across different underlying prices.
            </p>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analysis.expiryPayoffCurve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                  <XAxis
                    dataKey="underlyingPrice"
                    stroke="#94a3b8"
                    tickFormatter={(value) => String(Math.round(value))}
                  />

                  <YAxis stroke="#94a3b8" />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                    labelFormatter={(value) =>
                      `Underlying: ${money(Number(value))}`
                    }
                    formatter={(value) => [
                      money(Number(value)),
                      "Payoff",
                    ]}
                  />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="payoff"
                    name="Expiry Payoff"
                    stroke="#34d399"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Theoretical P&L */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="mb-1 text-lg font-semibold">Theoretical P&L</h2>

            <p className="mb-5 text-sm text-slate-400">
              Estimated profit or loss today using Black-Scholes pricing.
            </p>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analysis.theoreticalPLCurve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                  <XAxis
                    dataKey="underlyingPrice"
                    stroke="#94a3b8"
                    tickFormatter={(value) => String(Math.round(value))}
                  />

                  <YAxis stroke="#94a3b8" />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                    labelFormatter={(value) =>
                      `Underlying: ${money(Number(value))}`
                    }
                    formatter={(value) => [
                      money(Number(value)),
                      "P&L",
                    ]}
                  />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="profitLoss"
                    name="Theoretical P&L"
                    stroke="#60a5fa"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Net Greeks */}
        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-5 text-lg font-semibold">Net Position Greeks</h2>

          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {Object.entries(analysis.netGreeks).map(([key, value]) => (
              <div key={key}>
                <p className="text-sm uppercase text-slate-400">{key}</p>

                <p className="mt-2 text-2xl font-semibold text-emerald-400">
                  {number(value)}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Greeks are position-level values, scaled by lots and lot size.
          </p>
        </section>

        {/* Individual Leg Analysis */}
        <section className="mb-8 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-5">
            <h2 className="text-lg font-semibold">Leg Analysis</h2>

            <p className="mt-1 text-sm text-slate-400">
              Implied volatility and Greeks for each strategy leg.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-800/60 text-slate-400">
                <tr>
                  <th className="px-5 py-4">Position</th>
                  <th className="px-5 py-4">Strike</th>
                  <th className="px-5 py-4">Lots</th>
                  <th className="px-5 py-4">Premium</th>
                  <th className="px-5 py-4">IV</th>
                  <th className="px-5 py-4">Delta</th>
                  <th className="px-5 py-4">Gamma</th>
                  <th className="px-5 py-4">Theta</th>
                  <th className="px-5 py-4">Vega</th>
                </tr>
              </thead>

              <tbody>
                {analysis.legs.map((leg) => (
                  <tr key={leg.id} className="border-t border-slate-800">
                    <td className="px-5 py-4">
                      <span
                        className={
                          leg.side === "BUY"
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }
                      >
                        {leg.side}
                      </span>{" "}
                      {leg.optionType}
                    </td>

                    <td className="px-5 py-4">{money(leg.strike)}</td>
                    <td className="px-5 py-4">{leg.lots}</td>
                    <td className="px-5 py-4">{money(leg.premium)}</td>

                    <td className="px-5 py-4">
                      {leg.impliedVolatilityPercent === null
                        ? "N/A"
                        : `${leg.impliedVolatilityPercent.toFixed(2)}%`}
                    </td>

                    <td className="px-5 py-4">
                      {number(leg.greeks?.delta)}
                    </td>

                    <td className="px-5 py-4">
                      {number(leg.greeks?.gamma)}
                    </td>

                    <td className="px-5 py-4">
                      {number(leg.greeks?.theta)}
                    </td>

                    <td className="px-5 py-4">
                      {number(leg.greeks?.vega)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Assumptions */}
        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-4 text-lg font-semibold">Model Assumptions</h2>

          <div className="mb-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
            <p>
              Risk-free rate: {(analysis.riskFreeRate * 100).toFixed(2)}%
            </p>

            <p>Dividend yield: 0%</p>

            <p>Expiry time: {analysis.expiryTimeIST}</p>

            <p>
              Snapshot:{" "}
              {new Date(analysis.snapshotTime).toLocaleString("en-IN")}
            </p>
          </div>

          <ul className="list-inside list-disc space-y-2 text-sm text-slate-400">
            {analysis.notes.map((note, index) => (
              <li key={index}>{note}</li>
            ))}
          </ul>

          <p className="mt-5 border-t border-slate-800 pt-4 text-xs text-slate-500">
            OptionLens is an analytical tool, not investment advice.
            Theoretical P&L uses Black-Scholes pricing and assumes constant
            implied volatility. Actual market prices and execution may differ.
          </p>
        </section>

      </div>
    </main>
  );
}

export default function StrategyAnalysisPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
          Loading strategy analysis...
        </main>
      }
    >
      <StrategyAnalysisContent />
    </Suspense>
  );
}