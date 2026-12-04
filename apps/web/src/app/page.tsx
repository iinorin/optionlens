"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  ChartNoAxesCombined,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
  LogOut,
} from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Strategy Builder",
    description:
      "Create and save multi-leg options strategies with complete control over strikes, positions and lots.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Advanced Analytics",
    description:
      "Explore implied volatility, Greeks, expiry payoff and theoretical P&L through detailed analysis.",
  },
  {
    icon: ShieldCheck,
    title: "Risk Visibility",
    description:
      "Understand maximum profit, maximum loss and breakeven levels before evaluating a strategy.",
  },
];

export default function Home() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("optionlens_token")));
  }, []);

  function logout() {
    localStorage.removeItem("optionlens_token");
    localStorage.removeItem("optionlens_user");
    setIsLoggedIn(false);
    router.replace("/");
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link
          href={isLoggedIn ? "/dashboard" : "/"}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
            <Activity size={23} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Option<span className="text-emerald-400">Lens</span>
          </span>
        </Link>

        <div className="hidden items-center gap-9 text-sm text-slate-400 md:flex">
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <a href="#about" className="transition hover:text-white">
            About
          </a>
        </div>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
              >
                Dashboard →
              </Link>

              <button
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300"
              >
                <LogOut size={16} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-lg px-4 py-2 text-sm text-slate-300 transition hover:text-white sm:block"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
              >
                Get started →
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 pb-28 pt-20 lg:grid-cols-2 lg:px-10 lg:pt-28">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />

        <div className="relative z-10">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-xs font-medium text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            OPTIONS ANALYTICS, SIMPLIFIED
          </div>

          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
            See the risk.
            <br />
            Understand the
            <br />
            <span className="text-emerald-400">strategy.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
            Build options strategies, calculate Greeks, explore payoff
            scenarios and understand risk — all in one analytical workspace.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href={isLoggedIn ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-3 rounded-xl bg-emerald-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
            >
              {isLoggedIn ? "Open Dashboard" : "Start analyzing"}
              <ArrowRight size={17} />
            </Link>

            <a
              href="#features"
              className="rounded-xl border border-slate-700 px-6 py-4 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              Explore features
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-emerald-400" />
              Data-driven analysis
            </span>
            <span className="flex items-center gap-2">
              <Zap size={15} className="text-emerald-400" />
              Black-Scholes engine
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-10 rounded-full bg-emerald-500/5 blur-3xl" />

          <div className="relative rounded-2xl border border-slate-700/80 bg-[#101827] p-5 shadow-2xl shadow-black/40 sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-700/70 pb-5">
              <div>
                <p className="text-sm font-semibold text-white">
                  Strategy overview
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  NIFTY · Bull Call Spread
                </p>
              </div>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-300">
                Example
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 py-6">
              <div className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-4">
                <p className="text-xs text-slate-500">Maximum profit</p>
                <p className="mt-2 text-2xl font-semibold text-emerald-400">
                  ₹2,600
                </p>
              </div>
              <div className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-4">
                <p className="text-xs text-slate-500">Maximum loss</p>
                <p className="mt-2 text-2xl font-semibold text-rose-400">
                  ₹3,900
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-4">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-200">
                  Expiry payoff
                </p>
                <SlidersHorizontal size={16} className="text-slate-500" />
              </div>

              <div className="relative h-40">
                <div className="absolute left-0 right-0 top-[72%] border-t border-dashed border-slate-600" />
                <svg
                  viewBox="0 0 480 160"
                  className="h-full w-full overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="payoffFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#26d69a" stopOpacity=".25" />
                      <stop offset="100%" stopColor="#26d69a" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 0 145 L 145 145 L 300 35 L 480 35 L 480 160 L 0 160 Z"
                    fill="url(#payoffFill)"
                  />
                  <path
                    d="M 0 145 L 145 145 L 300 35 L 480 35"
                    fill="none"
                    stroke="#26d69a"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="absolute bottom-0 left-0 text-[10px] text-slate-500">
                  25,800
                </span>
                <span className="absolute bottom-0 right-0 text-[10px] text-slate-500">
                  26,200
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                ["NET DELTA", "5.65"],
                ["NET GAMMA", "-0.0035"],
                ["NET THETA", "-21.15"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-slate-900/60 p-3">
                  <p className="text-[9px] tracking-wider text-slate-500">
                    {label}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-4 text-center text-[10px] text-slate-600">
              Illustrative strategy data · Not live market data
            </p>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="border-y border-slate-800/80 bg-[#0b1220] px-6 py-24 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[.2em] text-emerald-400">
              BUILT FOR BETTER ANALYSIS
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Everything you need to evaluate a strategy.
            </h2>
            <p className="mt-4 leading-7 text-slate-400">
              From individual option legs to complete strategy-level risk,
              bring your analysis into one focused workspace.
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-800 bg-[#101827] p-7 transition hover:-translate-y-1 hover:border-emerald-400/40"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                    <Icon size={23} />
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="about" className="px-6 py-20 text-center">
        <p className="text-sm text-slate-500">
          A focused workspace for options strategy analysis.
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-white">
          Make every calculation count.
        </h2>
        <Link
          href={isLoggedIn ? "/dashboard" : "/register"}
          className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
        >
          {isLoggedIn ? "Go to your dashboard" : "Create your account"}
          <ArrowRight size={16} />
        </Link>
      </section>

      <footer className="border-t border-slate-800 px-6 py-7 text-center text-xs text-slate-600">
        © 2026 OptionLens. Analytical tools, not investment advice.
      </footer>
    </main>
  );
}