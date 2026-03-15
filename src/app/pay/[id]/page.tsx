"use client";

import { useState, useEffect, useRef } from "react";
import { useAccount, useReadContract } from "wagmi";
import { parseUnits } from "viem";
import { ConnectWallet, Wallet } from "@coinbase/onchainkit/wallet";
import { Avatar, Name } from "@coinbase/onchainkit/identity";
import {
  Transaction, TransactionButton,
  TransactionStatus, TransactionStatusLabel, TransactionStatusAction,
} from "@coinbase/onchainkit/transaction";
import { baseSepolia } from "wagmi/chains";
import { ReputationCard } from "@/components/ReputationCard";

// ─── Contract config ──────────────────────────────────────────────────────────

const ESCROW_ADDRESS = (process.env.NEXT_PUBLIC_ESCROW_ADDRESS ?? "0x0000000000000000000000000000000000000000") as `0x${string}`;
const USDC_ADDRESS   = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" as `0x${string}`;

const USDC_ABI = [
  { name: "approve",   type: "function", stateMutability: "nonpayable", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ name: "", type: "bool" }] },
  { name: "allowance", type: "function", stateMutability: "view",       inputs: [{ name: "owner",   type: "address" }, { name: "spender", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
] as const;

const ESCROW_ABI = [
  { name: "lockFunds",    type: "function", stateMutability: "nonpayable", inputs: [{ name: "contractId", type: "string" }], outputs: [] },
  { name: "releaseFunds", type: "function", stateMutability: "nonpayable", inputs: [{ name: "contractId", type: "string" }], outputs: [] },
  { name: "raiseDispute", type: "function", stateMutability: "nonpayable", inputs: [{ name: "contractId", type: "string" }], outputs: [] },
] as const;

// ─── Types — mapped to Person A's real API response ──────────────────────────

interface Contract {
  id: string;
  link_token: string;
  contract_type: string;
  title: string;
  description: string;
  deliverables: string[];
  acceptance_criteria: string[];
  deadline: string;
  amount_usdc: number;
  amount_php: number | null;
  party_a_wallet: string;
  status: "draft" | "active" | "completed" | "disputed";
  milestones: { title: string; amount: number }[];
  terms_hash: string;
  revision_count: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? statusConfig["draft"];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.style}`}>
      <i className={`bi ${cfg.icon}`} /> {cfg.label}
    </span>
  );
}

function TermRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3 last:border-0 last:pb-0">
      <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-gray-500">
        <i className={`bi ${icon} text-gray-600`} />{label}
      </span>
      <span className="break-all text-right font-mono text-sm text-gray-300">{value}</span>
    </div>
  );
}

// ─── Scroll gate ──────────────────────────────────────────────────────────────

function useScrollGate(ref: React.RefObject<HTMLDivElement>) {
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      if (el.scrollHeight - el.scrollTop - el.clientHeight < 40) setUnlocked(true);
    };
    el.addEventListener("scroll", check);
    check();
    return () => el.removeEventListener("scroll", check);
  }, [ref]);
  return unlocked;
}

// ─── Dispute modal ────────────────────────────────────────────────────────────

const DISPUTE_REASONS = [
  { value: "bad_match",  label: "Bad match",     icon: "bi-x-circle"          },
  { value: "quality",    label: "Quality issue", icon: "bi-star-half"         },
  { value: "transit",    label: "Transit/lost",  icon: "bi-truck"             },
  { value: "no_deliver", label: "Not delivered", icon: "bi-box-seam"          },
  { value: "other",      label: "Other",         icon: "bi-three-dots-circle" },
];

function DisputeModal({ contractId, onClose }: { contractId: string; onClose: () => void }) {
  const [reason, setReason]     = useState("");
  const [evidence, setEvidence] = useState("");
  const [loading, setLoading]   = useState(false);
  const [done, setDone]         = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    setLoading(true);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contracts/${contractId}/dispute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, evidence }),
      });
    } catch { /* mock */ }
    finally { setLoading(false); setDone(true); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center">
      <div className="animate-fade-in w-full max-w-md rounded-t-3xl border border-white/10 bg-gray-950 p-6 sm:rounded-2xl">
        {done ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <i className="bi bi-check-circle-fill text-4xl text-green-400" />
            <h3 className="text-lg font-bold text-white">Dispute submitted</h3>
            <p className="text-sm text-gray-400">The other party has been notified.</p>
            <button onClick={onClose} className="mt-2 inline-flex items-center gap-2 rounded-xl bg-green-500 px-6 py-2.5 text-sm font-semibold text-gray-950 hover:bg-green-400 transition">
              <i className="bi bi-check2" /> Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <i className="bi bi-exclamation-triangle-fill text-red-400" />
                <h3 className="text-lg font-bold text-white">Raise a dispute</h3>
              </div>
              <button onClick={onClose} className="text-gray-500 hover:text-white transition"><i className="bi bi-x-lg" /></button>
            </div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">Reason</p>
            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DISPUTE_REASONS.map((r) => (
                <button key={r.value} onClick={() => setReason(r.value)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition ${
                    reason === r.value ? "border-red-500/60 bg-red-500/10 text-red-400" : "border-white/10 bg-white/5 text-gray-400 hover:border-white/20"
                  }`}>
                  <i className={`bi ${r.icon} text-lg`} />{r.label}
                </button>
              ))}
            </div>
            <textarea
              className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-red-500/60 transition"
              rows={3} placeholder="Describe what went wrong..." value={evidence} onChange={(e) => setEvidence(e.target.value)}
            />
            <button onClick={handleSubmit} disabled={loading || !reason}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-3 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40">
              {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><i className="bi bi-exclamation-triangle" /> Submit dispute</>}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Lock funds panel ─────────────────────────────────────────────────────────

function LockFundsPanel({ contract, unlocked }: { contract: Contract; unlocked: boolean }) {
  const { address } = useAccount();
  const amountInUnits = parseUnits(contract.amount_usdc.toString(), 6);

  const { data: allowance, refetch } = useReadContract({
    address: USDC_ADDRESS, abi: USDC_ABI, functionName: "allowance",
    args: [address as `0x${string}`, ESCROW_ADDRESS],
  });

  const hasAllowance = allowance !== undefined && allowance >= amountInUnits;
  const approveCall  = [{ address: USDC_ADDRESS, abi: USDC_ABI, functionName: "approve" as const, args: [ESCROW_ADDRESS, amountInUnits] }];
  const lockCall     = [{ address: ESCROW_ADDRESS, abi: ESCROW_ABI, functionName: "lockFunds" as const, args: [contract.id] }];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span className={`inline-flex items-center gap-1 ${hasAllowance ? "text-green-400" : "text-white"}`}>
          <i className={`bi ${hasAllowance ? "bi-check-circle-fill" : "bi-1-circle-fill"}`} /> Approve USDC
        </span>
        <i className="bi bi-arrow-right text-gray-700" />
        <span className={`inline-flex items-center gap-1 ${hasAllowance ? "text-white" : "text-gray-600"}`}>
          <i className={`bi ${hasAllowance ? "bi-2-circle-fill" : "bi-2-circle"}`} /> Lock funds
        </span>
      </div>
      {!unlocked && (
        <div className="inline-flex items-center gap-2 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-400">
          <i className="bi bi-arrow-down-circle" /> Scroll through all terms to unlock
        </div>
      )}
      {!hasAllowance ? (
        <Transaction chainId={baseSepolia.id} calls={approveCall} onSuccess={() => refetch()}>
          <TransactionButton disabled={!unlocked}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${unlocked ? "bg-white/10 text-white hover:bg-white/20" : "cursor-not-allowed bg-white/5 text-gray-600"}`}
            text={`Approve ${contract.amount_usdc} USDC`} />
          <TransactionStatus><TransactionStatusLabel /><TransactionStatusAction /></TransactionStatus>
        </Transaction>
      ) : (
        <Transaction chainId={baseSepolia.id} calls={lockCall} onSuccess={() => window.location.reload()}>
          <TransactionButton disabled={!unlocked}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${unlocked ? "bg-green-500 text-gray-950 hover:bg-green-400" : "cursor-not-allowed bg-green-500/20 text-green-400/50"}`}
            text={`Lock ${contract.amount_usdc} USDC`} />
          <TransactionStatus><TransactionStatusLabel /><TransactionStatusAction /></TransactionStatus>
        </Transaction>
      )}
    </div>
  );
}

// ─── Action panel ─────────────────────────────────────────────────────────────

function ActionPanel({ contract, onReleaseSuccess, onDispute }: {
  contract: Contract;
  onReleaseSuccess: (tx: string) => void;
  onDispute: () => void;
}) {
  const releaseCall = [{ address: ESCROW_ADDRESS, abi: ESCROW_ABI, functionName: "releaseFunds" as const, args: [contract.id] }];

  return (
    <div className="flex flex-col gap-3">
      <Transaction chainId={baseSepolia.id} calls={releaseCall}
        onSuccess={(res) => onReleaseSuccess(res.transactionReceipts?.[0]?.transactionHash ?? "")}>
        <TransactionButton className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 py-3 text-sm font-semibold text-gray-950 transition hover:bg-green-400" text="Approve & Release Funds" />
        <TransactionStatus><TransactionStatusLabel /><TransactionStatusAction /></TransactionStatus>
      </Transaction>
      <button onClick={onDispute}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20">
        <i className="bi bi-exclamation-triangle" /> Raise Dispute
      </button>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function PayPage({ params }: { params: { id: string } }) {
  const { isConnected, address } = useAccount();
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading]   = useState(true);
  const [txHash, setTxHash]     = useState<string | null>(null);
  const [showDispute, setShowDispute] = useState(false);

  const termsRef = useRef<HTMLDivElement>(null);
  const scrollUnlocked = useScrollGate(termsRef);

  useEffect(() => {
    async function fetchContract() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contracts/${params.id}`);
        if (!res.ok) throw new Error();
        setContract(await res.json());
      } catch {
        // Mock fallback
        setContract({
          id: params.id, link_token: params.id,
          contract_type: "digital_service", title: "Test contract",
          description: "Testing TrustLink end to end",
          deliverables: ["Deliver the thing"], acceptance_criteria: [],
          deadline: "2026-05-01", amount_usdc: 10.0, amount_php: null,
          party_a_wallet: "0x<your ganache account #0 address>",
          status: "draft", milestones: [],
          terms_hash: "0x3e24007f09098ee9d0b1c2c4224be75e51e01850c137ae994e3df613dc6c999d",
          revision_count: 0,
        });
      } finally {
        setLoading(false);
      }
    }
    fetchContract();
  }, [params.id]);

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
    </div>
  );

  if (!contract) return (
    <div className="py-32 text-center">
      <i className="bi bi-file-earmark-x mb-3 text-4xl text-gray-600" />
      <p className="text-sm text-gray-400">Contract not found.</p>
    </div>
  );

  const icon = typeIcons[contract.contract_type] ?? "bi-file-text";

  return (
    <div className="animate-fade-in mx-auto max-w-2xl py-8">

      {/* Modals */}
      {showDispute && <DisputeModal contractId={contract.id} onClose={() => setShowDispute(false)} />}

      {/* Success banner */}
      {txHash && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3">
          <i className="bi bi-check-circle-fill text-green-400" />
          <div>
            <p className="text-sm font-semibold text-green-400">Funds released successfully!</p>
            <a href={`https://sepolia.basescan.org/tx/${txHash}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-green-600 hover:text-green-400 transition">
              {txHash.slice(0, 16)}…{txHash.slice(-8)} <i className="bi bi-box-arrow-up-right" />
            </a>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 inline-flex items-center gap-1 font-mono text-xs text-gray-600">
            <i className="bi bi-hash" />{contract.link_token}
          </p>
          <h1 className="text-2xl font-bold text-white">{contract.title}</h1>
          <p className="mt-1 text-sm text-gray-400">{contract.description}</p>
        </div>
        <StatusBadge status={contract.status} />
      </div>

      {/* Reputation card */}
      <div className="mb-4">
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gray-500">
          <i className="bi bi-person-circle" /> About Party A
        </p>
        <ReputationCard address={contract.party_a_wallet} />
      </div>

      {/* Terms card */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <i className={`bi ${icon} text-gray-500`} />
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-500">Contract terms</h2>
          </div>
          {scrollUnlocked
            ? <span className="inline-flex items-center gap-1 text-xs text-green-400"><i className="bi bi-check-circle-fill" /> Read</span>
            : <span className="inline-flex items-center gap-1 text-xs text-gray-500"><i className="bi bi-arrow-down" /> Scroll to read</span>
          }
        </div>
        <div ref={termsRef} className="max-h-48 overflow-y-auto space-y-3 pr-1">
          <TermRow icon="bi-tag"         label="Type"         value={contract.contract_type} />
          <TermRow icon="bi-card-list"   label="Deliverables" value={contract.deliverables.join(", ")} />
          <TermRow icon="bi-calendar3"   label="Deadline"     value={new Date(contract.deadline).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} />
          <TermRow icon="bi-coin"        label="Amount"       value={`${contract.amount_usdc} USDC`} />
          <TermRow icon="bi-person"      label="Party A"      value={contract.party_a_wallet} />
          <TermRow icon="bi-shield"      label="Status"       value={contract.status} />
          <TermRow icon="bi-arrow-repeat" label="Revisions"  value={contract.revision_count.toString()} />
          {contract.milestones.length > 0 && (
            <TermRow icon="bi-flag" label="Milestones" value={contract.milestones.map((m) => `${m.title} (${m.amount} USDC)`).join(", ")} />
          )}
        </div>
      </div>

      {/* Action card */}
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-6">
        {!isConnected ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <i className="bi bi-wallet2 text-3xl text-gray-600" />
            <p className="text-sm text-gray-400">Connect your wallet to take action.</p>
            <Wallet>
              <ConnectWallet className="rounded-xl bg-green-500 px-5 py-2.5 text-sm font-semibold text-gray-950 hover:bg-green-400">
                <Avatar className="h-5 w-5" /><Name />
              </ConnectWallet>
            </Wallet>
          </div>
        ) : contract.status === "draft" ? (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <i className="bi bi-lock text-white" />
              <h3 className="text-sm font-semibold text-white">Lock funds to activate contract</h3>
            </div>
            <LockFundsPanel contract={contract} unlocked={scrollUnlocked} />
          </div>
        ) : contract.status === "active" ? (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <i className="bi bi-check2-square text-white" />
              <h3 className="text-sm font-semibold text-white">Contract is active</h3>
            </div>
            <ActionPanel contract={contract} onReleaseSuccess={(hash) => setTxHash(hash)} onDispute={() => setShowDispute(true)} />
          </div>
        ) : contract.status === "completed" ? (
          <div className="flex flex-col items-center gap-2 text-center">
            <i className="bi bi-check-circle-fill text-3xl text-green-400" />
            <p className="text-sm font-semibold text-green-400">Funds have been released</p>
            <p className="text-xs text-gray-500">This contract is complete.</p>
          </div>
        ) : contract.status === "disputed" ? (
          <div className="flex flex-col items-center gap-2 text-center">
            <i className="bi bi-exclamation-triangle-fill text-3xl text-red-400" />
            <p className="text-sm font-semibold text-red-400">Dispute in progress</p>
            <p className="text-xs text-gray-500">This contract is under review.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
