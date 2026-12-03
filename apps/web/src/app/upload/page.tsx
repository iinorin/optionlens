"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type Contract = {
  symbol?: string;
  expiry?: string;
  strike?: number;
  type?: string;
  ltp?: number;
  bid?: number;
  ask?: number;
  oi?: number;
};

export default function UploadPage() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [spot, setSpot] = useState("26000");
  const [lotSize, setLotSize] = useState("65");
  const [snapshotTime, setSnapshotTime] = useState("2026-12-03T09:30");
  const [loading, setLoading] = useState(false);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setContracts([]);

    if (!file) {
      setError("Please select a CSV file.");
      return;
    }

    if (Number(spot) <= 0 || Number(lotSize) <= 0) {
      setError("Spot price and lot size must be greater than zero.");
      return;
    }

    const token = localStorage.getItem("optionlens_token");

    if (!token) {
      router.push("/login");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/market-data/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message)
          ? result.message.join("\n")
          : result.message || "CSV upload failed.";
        throw new Error(message);
      }

      const rows: Contract[] = Array.isArray(result)
        ? result
        : result.rows ?? result.data ?? [];

      if (!rows.length) {
        throw new Error("Upload succeeded, but no contract rows were returned.");
      }

      const marketData = {
        spot: Number(spot),
        lotSize: Number(lotSize),
        snapshotTime,
        contracts: rows,
        uploadedAt: new Date().toISOString(),
      };

      localStorage.setItem("optionlens_market_data", JSON.stringify(marketData));

      setContracts(rows);
      setSuccess(`Successfully uploaded and validated ${rows.length} contracts.`);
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
          <p className="mb-2 text-sm font-medium text-emerald-400">MARKET DATA</p>
          <h1 className="text-3xl font-semibold">Upload option chain</h1>
          <p className="mt-2 text-slate-400">
            Import your option-chain CSV and provide the market snapshot details.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <form onSubmit={handleUpload} className="h-fit space-y-5 rounded-2xl border border-white/10 bg-[#111827] p-6">
            <div>
              <label className="mb-2 block text-sm text-slate-300">CSV file</label>
              <label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-slate-600 bg-slate-900/50 p-7 text-center hover:border-emerald-500">
                <FileSpreadsheet className="mb-3 text-emerald-400" size={30} />
                <span className="text-sm font-medium">{file?.name || "Choose option-chain CSV"}</span>
                <span className="mt-1 text-xs text-slate-500">CSV files only · Maximum 5 MB</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Spot price</label>
              <input
                type="number"
                min="0.01"
                step="any"
                value={spot}
                onChange={(event) => setSpot(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Lot size</label>
              <input
                type="number"
                min="1"
                step="1"
                value={lotSize}
                onChange={(event) => setLotSize(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Snapshot time</label>
              <input
                type="datetime-local"
                value={snapshotTime}
                onChange={(event) => setSnapshotTime(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-emerald-500"
                required
              />
            </div>

            {error && (
              <div className="whitespace-pre-line rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                <AlertCircle className="mr-2 inline" size={16} />{error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                <CheckCircle2 className="mr-2 inline" size={16} />{success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload size={18} />
              {loading ? "Validating CSV..." : "Upload and validate"}
            </button>
          </form>

          <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Option chain preview</h2>
                <p className="mt-1 text-sm text-slate-400">Validated contracts will appear here.</p>
              </div>
              {contracts.length > 0 && (
                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                  {contracts.length} contracts
                </span>
              )}
            </div>

            {contracts.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center text-center">
                <FileSpreadsheet size={38} className="mb-4 text-slate-600" />
                <p className="font-medium text-slate-300">No option chain uploaded</p>
                <p className="mt-2 max-w-xs text-sm text-slate-500">
                  Upload a valid CSV to inspect strikes, premiums, bid/ask prices and open interest.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 text-xs uppercase text-slate-500">
                    <tr>
                      {["Strike", "Type", "LTP", "Bid", "Ask", "OI"].map((heading) => (
                        <th key={heading} className="px-3 py-3">{heading}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {contracts.map((contract, index) => (
                      <tr key={index} className="border-b border-white/5 hover:bg-white/[0.02]">
                        <td className="px-3 py-3 font-medium">{contract.strike}</td>
                        <td className="px-3 py-3">{contract.type}</td>
                        <td className="px-3 py-3">{contract.ltp}</td>
                        <td className="px-3 py-3">{contract.bid}</td>
                        <td className="px-3 py-3">{contract.ask}</td>
                        <td className="px-3 py-3">{contract.oi}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
