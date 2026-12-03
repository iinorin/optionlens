"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Plus, Trash2, Save, WandSparkles, AlertCircle,
  CheckCircle2, RefreshCw
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type Contract = {
  symbol: string;
  expiry: string;
  strike: number;
  type: "CE" | "PE";
  ltp: number;
  bid: number;
  ask: number;
  oi: number;
};

type Leg = {
  side: "BUY" | "SELL";
  optionType: "CE" | "PE";
  strike: number;
  lots: number;
  premium: number;
};

type MarketData = {
  spot: number;
  lotSize: number;
  snapshotTime: string;
  contracts: Contract[];
};

const emptyLeg = (): Leg => ({
  side: "BUY",
  optionType: "CE",
  strike: 0,
  lots: 1,
  premium: 0,
});

export default function BuilderPage() {
  const router = useRouter();

  const [market, setMarket] = useState<MarketData | null>(null);
  const [name, setName] = useState("My Options Strategy");
  const [symbol, setSymbol] = useState("NIFTY");
  const [spot, setSpot] = useState("26000");
  const [lotSize, setLotSize] = useState("65");
  const [expiry, setExpiry] = useState("2026-12-31");
  const [snapshotTime, setSnapshotTime] = useState("2026-12-03T09:30");
  const [legs, setLegs] = useState<Leg[]>([emptyLeg()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("optionlens_market_data");
    if (!stored) return;

    try {
      const data: MarketData = JSON.parse(stored);
      setMarket(data);
      setSpot(String(data.spot));
      setLotSize(String(data.lotSize));
      setSnapshotTime(data.snapshotTime);
      if (data.contracts?.length) {
        setSymbol(data.contracts[0].symbol);
        setExpiry(data.contracts[0].expiry);
        const first = data.contracts[0];
        setLegs([{
          side: "BUY",
          optionType: first.type,
          strike: Number(first.strike),
          lots: 1,
          premium: Number(first.ltp),
        }]);
      }
    } catch {
      setError("Could not read the saved option-chain data. Please upload it again.");
    }
  }, []);

  const contracts = market?.contracts ?? [];

  const availableStrikes = Array.from(
    new Set(
      contracts
        .filter((contract) => contract.type === "CE" || contract.type === "PE")
        .map((contract) => Number(contract.strike))
    )
  ).sort((a, b) => a - b);

  function findContract(strike: number, type: "CE" | "PE") {
    return contracts.find(
      (contract) =>
        Number(contract.strike) === strike &&
        contract.type === type &&
        contract.symbol === symbol &&
        contract.expiry === expiry
    );
  }

  function updateLeg(index: number, changes: Partial<Leg>) {
    setLegs((current) =>
      current.map((leg, i) => {
        if (i !== index) return leg;
        const updated = { ...leg, ...changes };

        if (changes.strike !== undefined || changes.optionType !== undefined) {
          const contract = findContract(updated.strike, updated.optionType);
          if (contract) updated.premium = Number(contract.ltp);
        }

        return updated;
      })
    );
  }

  function addLeg() {
    if (legs.length >= 4) return;
    const firstStrike = availableStrikes[0] ?? Number(spot);
    setLegs((current) => [
      ...current,
      { ...emptyLeg(), strike: firstStrike },
    ]);
  }

  function removeLeg(index: number) {
    setLegs((current) => current.filter((_, i) => i !== index));
  }

  function nearestStrike(direction: "ATM" | "HIGH" | "LOW", offset = 0) {
    if (!availableStrikes.length) return Number(spot);
    const sorted = [...availableStrikes].sort(
      (a, b) => Math.abs(a - Number(spot)) - Math.abs(b - Number(spot))
    );
    const atm = sorted[0];
    const atmIndex = availableStrikes.indexOf(atm);

    if (direction === "ATM") return atm;
    if (direction === "HIGH") return availableStrikes[Math.min(atmIndex + offset, availableStrikes.length - 1)];
    return availableStrikes[Math.max(atmIndex - offset, 0)];
  }

  function makeLeg(
    side: "BUY" | "SELL",
    optionType: "CE" | "PE",
    strike: number
  ): Leg {
    const contract = findContract(strike, optionType);
    return {
      side,
      optionType,
      strike,
      lots: 1,
      premium: contract ? Number(contract.ltp) : 0,
    };
  }

  function applyPreset(preset: "STRADDLE" | "BULL_CALL" | "IRON_CONDOR") {
    setError("");
    if (!availableStrikes.length) {
      setError("Upload a valid option-chain CSV before using presets.");
      return;
    }

    const atm = nearestStrike("ATM");
    const high = nearestStrike("HIGH", 1);
    const low = nearestStrike("LOW", 1);
    const higher = nearestStrike("HIGH", 2);

    if (preset === "STRADDLE") {
      setName("Long Straddle");
      setLegs([
        makeLeg("BUY", "CE", atm),
        makeLeg("BUY", "PE", atm),
      ]);
    } else if (preset === "BULL_CALL") {
      setName("Bull Call Spread");
      setLegs([
        makeLeg("BUY", "CE", atm),
        makeLeg("SELL", "CE", high),
      ]);
    } else {
      setName("Iron Condor");
      setLegs([
        makeLeg("BUY", "PE", low),
        makeLeg("SELL", "PE", atm),
        makeLeg("SELL", "CE", high),
        makeLeg("BUY", "CE", higher),
      ]);
    }
  }

  async function saveStrategy(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (legs.length < 1 || legs.length > 4) {
      setError("A strategy must contain between 1 and 4 legs.");
      return;
    }

    if (legs.some((leg) => leg.strike <= 0 || leg.lots < 1 || leg.premium < 0)) {
      setError("Check that every leg has a valid strike, lot count and premium.");
      return;
    }

    if (!name.trim() || !symbol.trim() || Number(spot) <= 0 || Number(lotSize) <= 0) {
      setError("Please complete all required strategy details.");
      return;
    }

    const token = localStorage.getItem("optionlens_token");
    if (!token) {
      router.push("/login");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/strategies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          symbol: symbol.trim().toUpperCase(),
          spot: Number(spot),
          lotSize: Number(lotSize),
          expiry: new Date(`${expiry}T00:00:00.000Z`).toISOString(),
          snapshotTime: new Date(snapshotTime).toISOString(),
          legs,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message)
          ? result.message.join("\n")
          : result.message || "Could not save strategy.";
        throw new Error(message);
      }

      setSuccess("Strategy saved successfully.");
      router.push(`/strategies/${result.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d19] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/dashboard" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-emerald-400">STRATEGY WORKSPACE</p>
          <h1 className="text-3xl font-semibold">Strategy builder</h1>
          <p className="mt-2 text-slate-400">
            Build option strategies, configure positions and analyze their risk.
          </p>
        </div>

        <section className="mb-6 rounded-2xl border border-white/10 bg-[#111827] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Quick presets</h2>
              <p className="mt-1 text-sm text-slate-400">
                Start with a common options strategy.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => applyPreset("STRADDLE")} className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:border-emerald-500">
                Long Straddle
              </button>
              <button type="button" onClick={() => applyPreset("BULL_CALL")} className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:border-emerald-500">
                Bull Call Spread
              </button>
              <button type="button" onClick={() => applyPreset("IRON_CONDOR")} className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:border-emerald-500">
                Iron Condor
              </button>
            </div>
          </div>
        </section>

        {!market && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-300">
            <AlertCircle size={20} />
            No uploaded option chain found. You can still build manually, or{" "}
            <Link href="/upload" className="underline">upload a CSV first</Link>.
          </div>
        )}

        <form onSubmit={saveStrategy} className="space-y-6">
          <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
            <h2 className="mb-5 text-lg font-semibold">Market details</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm text-slate-300">
                Strategy name
                <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm text-slate-300">
                Symbol
                <input value={symbol} onChange={(e) => setSymbol(e.target.value)} required className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm text-slate-300">
                Spot price
                <input type="number" min="0.01" step="any" value={spot} onChange={(e) => setSpot(e.target.value)} required className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm text-slate-300">
                Lot size
                <input type="number" min="1" step="1" value={lotSize} onChange={(e) => setLotSize(e.target.value)} required className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm text-slate-300">
                Expiry date
                <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} required className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="text-sm text-slate-300">
                Snapshot time
                <input type="datetime-local" value={snapshotTime} onChange={(e) => setSnapshotTime(e.target.value)} required className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none focus:border-emerald-500" />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Strategy legs</h2>
                <p className="mt-1 text-sm text-slate-400">Configure between 1 and 4 option positions.</p>
              </div>
              <button type="button" onClick={addLeg} disabled={legs.length >= 4} className="flex items-center gap-2 rounded-lg border border-emerald-500/40 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-40">
                <Plus size={16} /> Add leg
              </button>
            </div>

            <div className="space-y-4">
              {legs.map((leg, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-4 sm:grid-cols-2 lg:grid-cols-6">
                  <label className="text-xs text-slate-400">
                    Position
                    <select value={leg.side} onChange={(e) => updateLeg(index, { side: e.target.value as Leg["side"] })} className="mt-2 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white">
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </label>
                  <label className="text-xs text-slate-400">
                    Option type
                    <select value={leg.optionType} onChange={(e) => updateLeg(index, { optionType: e.target.value as Leg["optionType"] })} className="mt-2 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white">
                      <option value="CE">Call (CE)</option>
                      <option value="PE">Put (PE)</option>
                    </select>
                  </label>
                  <label className="text-xs text-slate-400">
                    Strike
                    {availableStrikes.length ? (
                      <select value={leg.strike} onChange={(e) => updateLeg(index, { strike: Number(e.target.value) })} className="mt-2 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white">
                        {availableStrikes.map((strike) => <option key={strike} value={strike}>{strike}</option>)}
                      </select>
                    ) : (
                      <input type="number" min="0.01" value={leg.strike || ""} onChange={(e) => updateLeg(index, { strike: Number(e.target.value) })} className="mt-2 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white" />
                    )}
                  </label>
                  <label className="text-xs text-slate-400">
                    Lots
                    <input type="number" min="1" step="1" value={leg.lots} onChange={(e) => updateLeg(index, { lots: Number(e.target.value) })} className="mt-2 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white" />
                  </label>
                  <label className="text-xs text-slate-400">
                    Premium (LTP)
                    <input type="number" min="0" step="any" value={leg.premium} onChange={(e) => updateLeg(index, { premium: Number(e.target.value) })} className="mt-2 w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white" />
                  </label>
                  <div className="flex items-end">
                    <button type="button" onClick={() => removeLeg(index)} disabled={legs.length === 1} className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/20 px-3 py-3 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-30">
                      <Trash2 size={15} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {market && (
              <p className="mt-4 text-xs text-slate-500">
                <RefreshCw className="mr-1 inline" size={12} />
                Premiums are prefilled from uploaded LTP values when a matching contract exists. You can edit them.
              </p>
            )}
          </section>

          {error && (
            <div className="whitespace-pre-line rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              <AlertCircle className="mr-2 inline" size={16} />{error}
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 className="mr-2 inline" size={16} />{success}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <Link href="/dashboard" className="rounded-lg border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5">
              Cancel
            </Link>
            <button type="submit" disabled={loading} className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
              <Save size={17} /> {loading ? "Saving..." : "Save strategy"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
