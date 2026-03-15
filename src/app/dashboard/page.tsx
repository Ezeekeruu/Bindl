"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { ConnectWallet, Wallet } from "@coinbase/onchainkit/wallet";
import { Avatar, Name } from "@coinbase/onchainkit/identity";
import Link from "next/link";

// ─── Types — Person A's real API fields ──────────────────────────────────────

interface Contract {
  id: string;
  link_token: string;
  contract_type: string;
  title: string;
  amount_usdc: number;
  status: "draft" | "active" | "completed" | "disputed";
  deadline: string;
  party_a_wallet: string;
}

// ─── Config ───────────────────────────────────────────────────────────────────

const typeIcons: Record<string, string> = {
  digital_service: "bi-laptop",
  physical_goods:  "bi-box-seam",
  in_person:       "bi-people",
  rental:          "bi-house-door",
};

const statusConfig: Record<string, { style: string; icon: string; label: string }> = {
  draft:     { style: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400", icon: "bi-hourglass-split",    label: "Draft"     },
  active:    { style: "border-blue-500/30   bg-blue-500/10   text-blue-400",   icon: "bi-lock-fill",          label: "Active"    },
  completed: { style: "border-green-500/30  bg-green-500/10  text-green-400",  icon: "bi-check-circle-fill",  label: "Completed" },
  disputed:  { style: "border-red-500/30    bg-red-500/10    text-red-400",    icon: "bi-exclamation-circle", label: "Disputed"  },
};

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_CONTRACTS: Contract[] = [
  { id: "1", link_token: "ARYydd_BY0AtN-JKFKzB9fZ6TJNwg5fVU8Rg9ZHVL8k", contract_type: "digital_service", title: "Test contract",  amount_usdc: 10,  status: "draft",     deadline: "2026-05-01", party_a_wallet: "0xYou" },
  { id: "2", link_token: "mock-token-2", contract_type: "physical_goods",  title: "Keyboard purchase",    amount_usdc: 120, status: "active",    deadline: "2026-04-01", party_a_wallet: "0xSeller" },
  { id: "3", link_token: "mock-token-3", contract_type: "in_person",       title: "Photography session",  amount_usdc: 80,  status: "completed", deadline: "2026-03-10", party_a_wallet: "0xYou" },
];

// ─── Subcomponents ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? statusConfig["draft"];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${cfg.style}`}>
      <i className={`bi ${cfg.icon}`} />{cfg.label}
    </span>
  );
}

function ContractCard({ contract, userAddress }: { contract: Contract; userAddress: string }) {
  const icon     = typeIcons[contract.contract_type] ?? "bi-file-text";
  const isPartyA = userAddress?.toLowerCase() === contract.party_a_wallet?.toLowerCase();
  const deadline = new Date(contract.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <Link href={`/pay/${contract.link_token}`}>
      <div className="group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-green-500/30">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5">
            <i className={`bi ${icon} text-lg text-gray-400 transition group-hover:text-green-400`} />
          </span>
          <div>
            <p className="text-sm font-semibold text-white transition group-hover:text-green-400">{contract.title}</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-gray-500">
              <i className="bi bi-hash" />{contract.link_token.slice(0, 12)}…
              <span>·</span>
              <i className="bi bi-person" />{isPartyA ? "Party A" : "Party B"}
              <span>·</span>
              <i className="bi bi-calendar3" />Due {deadline}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <StatusBadge status={contract.status} />
          <span className="inline-flex items-center gap-1 font-mono text-xs text-gray-400">
            <i className="bi bi-coin" />{contract.amount_usdc} USDC
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { isConnected, address } = useAccount();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState<"all" | string>("all");

  useEffect(() => {
    if (!address) return;
    async function fetchContracts() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contracts?address=${address}`);
        if (!res.ok) throw new Error();
        setContracts(await res.json());
      } catch {
        setContracts(MOCK_CONTRACTS);
      } finally {
        setLoading(false);
      }
    }
    fetchContracts();
  }, [address]);

  if (!isConnected) {
    return (
      <div className="animate-fade-in flex flex-col items-center justify-center py-32 text-center">
        <i className="bi bi-lock mb-4 text-5xl text-gray-600" />
        <h2 className="text-xl font-bold text-white">Connect your wallet</h2>
        <p className="mt-2 text-sm text-gray-400">Connect to Base Sepolia to see your contracts.</p>
        <div className="mt-6">
          <Wallet>
            <ConnectWallet className="rounded-xl bg-green-500 px-5 py-2.5 text-sm font-semibold text-gray-950 hover:bg-green-400">
              <Avatar className="h-5 w-5" /><Name />
            </ConnectWallet>
          </Wallet>
        </div>
      </div>
    );
  }

  const stats = [
    { label: "Active",    value: contracts.filter((c) => c.status === "active").length,    icon: "bi-lock-fill",          color: "text-blue-400"   },
    { label: "Draft",     value: contracts.filter((c) => c.status === "draft").length,     icon: "bi-hourglass-split",    color: "text-yellow-400" },
    { label: "Completed", value: contracts.filter((c) => c.status === "completed").length, icon: "bi-check-circle-fill",  color: "text-green-400"  },
    { label: "Disputed",  value: contracts.filter((c) => c.status === "disputed").length,  icon: "bi-exclamation-circle", color: "text-red-400"    },
  ];

  const filtered = filter === "all" ? contracts : contracts.filter((c) => c.status === filter);

  return (
    <div className="animate-fade-in py-8">

      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-gray-500">
            <i className="bi bi-wallet2" />{address?.slice(0, 6)}…{address?.slice(-4)} · Base Sepolia
          </p>
        </div>
        <Link href="/create" className="inline-flex items-center gap-2 rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-gray-950 transition hover:bg-green-400">
          <i className="bi bi-plus-lg" /> New contract
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value, icon, color }) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-1.5">
              <i className={`bi ${icon} text-xs ${color}`} />
              <p className="text-xs text-gray-500">{label}</p>
            </div>
            <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {(["all", "draft", "active", "completed", "disputed"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
              filter === f
                ? "border-green-500/60 bg-green-500/10 text-green-400"
                : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20 hover:text-white"
            }`}>
            {f !== "all" && <i className={`bi ${statusConfig[f].icon}`} />}
            {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Contract list */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <i className="bi bi-inbox mb-3 text-4xl text-gray-600" />
          <p className="text-sm text-gray-500">No contracts found.</p>
          <Link href="/create" className="mt-4 inline-flex items-center gap-1 text-xs text-green-400 hover:underline">
            <i className="bi bi-plus-lg" /> Create your first contract
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((c) => (
            <ContractCard key={c.id} contract={c} userAddress={address ?? ""} />
          ))}
        </div>
      )}
    </div>
  );
}
