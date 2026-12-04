"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  CircleDollarSign,
  FileSpreadsheet,
  Layers3,
  LogOut,
  Plus,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

interface StrategyLeg {
  id: string;
  side: "BUY" | "SELL";
  optionType: "CE" | "PE";
  strike: number;
  lots: number;
  premium: number;
}

interface Strategy {
  id: string;
  name: string;
  symbol: string;
  spot: number;
  lotSize: number;
  expiry: string;
  createdAt: string;
  legs: StrategyLeg[];
}

interface User {
  id: string;
  email: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    const token = localStorage.getItem("optionlens_token");
    const storedUser = localStorage.getItem("optionlens_user");

    if (!token) {
      router.replace("/login");
      return;
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser) as User);
      } catch {
        localStorage.removeItem("optionlens_user");
      }
    }

    try {
      const response = await fetch(`${API_URL}/strategies`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401) {
        localStorage.removeItem("optionlens_token");
        localStorage.removeItem("optionlens_user");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load your strategies.");
      }

      const data = await response.json();
      setStrategies(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  function logout() {
    localStorage.removeItem("optionlens_token");
    localStorage.removeItem("optionlens_user");
    router.replace("/login");
  }

  const totalLegs = strategies.reduce(
    (total, strategy) => total + strategy.legs.length,
    0,
  );

  const displayName = user?.email?.split("@")[0] ?? "Trader";

  return (
    <main className="min-h-screen bg-[#080d18]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-800 bg-[#0b1220] lg:flex">
        <Link
          href="/"
          className="flex h-20 items-center gap-3 px-7"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
            <Activity size={23} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold text-white">
            Option<span className="text-emerald-400">Lens</span>
          </span>
        </Link>

        <div className="px-5 pt-8">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[.2em] text-slate-600">
            WORKSPACE
          </p>
          <div className="flex items-center gap-3 rounded-xl border border-emerald-400/15 bg-emerald-400/10 px-4 py-3 text-sm font-medium text-emerald-300">
            <BarChart3 size={18} />
            Dashboard
          </div>
        </div>

        <div className="mt-8 px-5">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[.2em] text-slate-600">
            TOOLS
          </p>

          <Link
            href="/builder"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-slate-800/60 hover:text-white"
          >
            <Layers3 size={18} />
            Strategy Builder
          </Link>

          <Link
            href="/upload"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-slate-800/60 hover:text-white"
          >
            <FileSpreadsheet size={18} />
            Option Chain Upload
          </Link>
        </div>

        <div className="mt-auto border-t border-slate-800 p-5">
          <div className="mb-4 flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {displayName}
              </p>
              <p className="text-xs text-slate-500">
                OptionLens account
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-300"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="flex h-20 items-center justify-between border-b border-slate-800 px-6 sm:px-9">
          <div>
            <p className="text-xs text-slate-500">
              Workspace / Overview
            </p>
            <h1 className="mt-1 text-lg font-semibold text-white">
              Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => void loadDashboard()}
              aria-label="Refresh dashboard"
              className="rounded-lg border border-slate-700 p-2.5 text-slate-400 transition hover:text-white"
            >
              <RefreshCw size={17} />
            </button>

            <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-slate-700 text-slate-400 sm:flex">
              <Bell size={17} />
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400/15 text-sm font-semibold text-emerald-300">
              {displayName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 py-9 sm:px-9">
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm text-emerald-400">
                YOUR ANALYTICS WORKSPACE
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                Welcome back, {displayName}.
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Here's an overview of your options strategies.
              </p>
            </div>

            <Link
              href="/builder"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
            >
              <Plus size={17} />
              New strategy
            </Link>
          </section>

          <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <OverviewCard
              icon={<Layers3 size={19} />}
              label="Saved strategies"
              value={loading ? "—" : String(strategies.length)}
              description="Your saved strategy setups"
            />

            <OverviewCard
              icon={<BarChart3 size={19} />}
              label="Total option legs"
              value={loading ? "—" : String(totalLegs)}
              description="Across all saved strategies"
            />

            <OverviewCard
              icon={<CircleDollarSign size={19} />}
              label="Analysis engine"
              value="Active"
              description="Black-Scholes pricing enabled"
              positive
            />
          </section>

          <section className="mt-10">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Recent strategies
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest saved strategy configurations.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">
                {error}
              </div>
            )}

            {loading ? (
              <div className="rounded-2xl border border-slate-800 bg-[#101827] p-12 text-center text-sm text-slate-400">
                Loading your strategies...
              </div>
            ) : strategies.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 bg-[#101827]/60 px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
                  <TrendingUp size={25} />
                </div>

                <h4 className="mt-5 text-lg font-semibold text-white">
                  No strategies yet
                </h4>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                  Create your first options strategy to start exploring
                  payoff scenarios, implied volatility and risk metrics.
                </p>

                <Link
                  href="/builder"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-300"
                >
                  Build your first strategy <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#101827]">
                <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_auto] gap-4 border-b border-slate-800 px-6 py-4 text-[10px] font-semibold tracking-wider text-slate-500 md:grid">
                  <span>STRATEGY</span>
                  <span>UNDERLYING</span>
                  <span>OPTION LEGS</span>
                  <span>EXPIRY</span>
                  <span>ACTION</span>
                </div>

                {strategies.map((strategy) => (
                  <div
                    key={strategy.id}
                    className="flex flex-col gap-4 border-b border-slate-800/80 px-5 py-5 last:border-0 md:grid md:grid-cols-[1.5fr_1fr_1fr_1fr_auto] md:items-center md:gap-4 md:px-6"
                  >
                    <div>
                      <p className="font-medium text-white">
                        {strategy.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {strategy.symbol} · Created{" "}
                        {new Date(strategy.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-200">
                        {strategy.symbol}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {strategy.spot.toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-slate-200">
                        {strategy.legs.length} legs
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {strategy.legs
                          .map(
                            (leg) =>
                              `${leg.side} ${leg.strike} ${leg.optionType}`,
                          )
                          .join(" · ")}
                      </p>
                    </div>

                    <p className="text-sm text-slate-400">
                      {new Date(strategy.expiry).toLocaleDateString()}
                    </p>

                    <Link
                      href={`/strategies/${strategy.id}`}
                      className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300"
                    >
                      Analyze <ArrowRight size={15} />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mt-10 grid gap-4 md:grid-cols-2">
            <QuickAction
              icon={<Layers3 size={21} />}
              title="Build a strategy"
              description="Create a custom strategy with up to four option legs."
              href="/builder"
              action="Open builder"
            />

            <QuickAction
              icon={<FileSpreadsheet size={21} />}
              title="Upload option chain"
              description="Import and validate your option-chain CSV data."
              href="/upload"
              action="Upload CSV"
            />
          </section>

          <footer className="mt-12 border-t border-slate-800 pt-6 text-xs text-slate-600">
            OptionLens · Options analytics and risk visualization · Not
            investment advice.
          </footer>
        </div>
      </div>
    </main>
  );
}

function OverviewCard({
  icon,
  label,
  value,
  description,
  positive = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#101827] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
          {icon}
        </div>
      </div>

      <p
        className={`mt-5 text-3xl font-semibold ${
          positive ? "text-emerald-400" : "text-white"
        }`}
      >
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function QuickAction({
  icon,
  title,
  description,
  href,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  action: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-slate-800 bg-[#101827] p-6 transition hover:border-emerald-400/30"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
          {icon}
        </div>

        <ArrowRight
          size={18}
          className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-emerald-400"
        />
      </div>

      <h4 className="mt-5 font-semibold text-white">{title}</h4>

      <p className="mt-2 text-sm leading-6 text-slate-400">
        {description}
      </p>

      <p className="mt-4 text-xs font-semibold text-emerald-400">
        {action}
      </p>
    </Link>
  );
}