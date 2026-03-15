import Link from "next/link";

const FEATURES = [
  {
    icon: "bi-file-earmark-plus",
    title: "Create a contract",
    description: "Choose from Digital, Goods, In-Person, or Rental. Use AI to auto-fill scope from a plain description.",
  },
  {
    icon: "bi-lock-fill",
    title: "Lock USDC in escrow",
    description: "Party B approves and locks USDC directly on Base. Funds are held by the smart contract — not a middleman.",
  },
  {
    icon: "bi-check-circle-fill",
    title: "Release when satisfied",
    description: "Party A approves delivery. Funds release instantly on-chain. Both parties get reputation updates.",
  },
  {
    icon: "bi-shield-check",
    title: "Dispute protection",
    description: "Raise a dispute with evidence if something goes wrong. Ghost protection auto-disputes after 72 hours of silence.",
  },
];

const TRUST_SIGNALS = [
  { icon: "bi-file-earmark-check", label: "Contracts completed",  color: "text-green-400"  },
  { icon: "bi-trophy",             label: "Disputes won",         color: "text-blue-400"   },
  { icon: "bi-lightning-charge",   label: "Fast delivery",        color: "text-yellow-400" },
  { icon: "bi-person-dash",        label: "Ghost incidents",      color: "text-red-400"    },
  { icon: "bi-star-fill",          label: "Overall score (1–5)",  color: "text-white"      },
];

const STEPS = [
  { icon: "bi-file-earmark-plus", label: "Create",  description: "Set terms + amount"       },
  { icon: "bi-share",             label: "Share",   description: "Send link to other party" },
  { icon: "bi-lock-fill",         label: "Lock",    description: "USDC locked on-chain"     },
  { icon: "bi-check-circle-fill", label: "Release", description: "Approve and get paid"     },
];

export default function LandingPage() {
  return (
    <div className="animate-fade-in">

      {/* ── Hero ── */}
      <section className="flex flex-col items-center justify-center py-20 text-center">
        <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
          <i className="bi bi-circle-fill text-[6px]" />
          Live on Base Sepolia · Built for Base Batches
        </span>

        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Escrow for people who{" "}
          <span className="text-green-400">actually trust each other</span>
        </h1>

        <p className="mt-6 max-w-xl text-base text-gray-400 sm:text-lg">
          Bindl lets two parties lock USDC in a smart contract on Base, release funds when work is done, and build an on-chain reputation — no lawyers, no middlemen, no trust issues.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-green-500 px-7 py-3.5 text-sm font-semibold text-gray-950 shadow-lg shadow-green-500/20 transition hover:bg-green-400 active:scale-95"
          >
            <i className="bi bi-file-earmark-plus" />
            Create your first contract
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-95"
          >
            <i className="bi bi-speedometer2" />
            View dashboard
          </Link>
        </div>

        {/* Feature pills */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {["USDC on Base", "AI scope builder", "On-chain reputation", "Ghost protection", "Dispute system", "Milestone releases"].map((f) => (
            <span key={f} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-400">
              <i className="bi bi-check2 text-green-400" />{f}
            </span>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-16">
        <div className="mb-10 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-green-400">
            <i className="bi bi-diagram-3 me-1" />How it works
          </p>
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            From agreement to payment in 4 steps
          </h2>
        </div>

        <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-4">
          {/* Connector line */}
          <div className="absolute top-8 left-[12.5%] right-[12.5%] hidden h-px bg-white/10 sm:block" />

          {STEPS.map((step, i) => (
            <div key={step.label} className="flex flex-col items-center text-center">
              <div className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border ${
                i === 0 ? "border-green-500/60 bg-green-500/20" : "border-white/10 bg-white/5"
              }`}>
                <i className={`bi ${step.icon} text-2xl ${i === 0 ? "text-green-400" : "text-gray-400"}`} />
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-gray-950 border border-white/10 text-[10px] font-bold text-gray-400">
                  {i + 1}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-white">{step.label}</p>
              <p className="mt-0.5 text-xs text-gray-500">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-16">
        <div className="mb-10 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-green-400">
            <i className="bi bi-stars me-1" />Features
          </p>
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Everything you need for trustless deals
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 border border-green-500/20">
                <i className={`bi ${f.icon} text-lg text-green-400`} />
              </div>
              <h3 className="mb-1 text-sm font-semibold text-white">{f.title}</h3>
              <p className="text-xs leading-relaxed text-gray-500">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Trust score explainer ── */}
      <section className="py-16">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
          <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-green-400">
                <i className="bi bi-patch-check me-1" />On-chain reputation
              </p>
              <h2 className="text-2xl font-bold text-white">Your trust score, on-chain</h2>
              <p className="mt-2 max-w-md text-sm text-gray-400">
                Every contract you complete, every dispute you win or lose, every deadline you ghost — it all builds your Bindl reputation score. Visible to anyone before they agree to a deal.
              </p>
            </div>

            {/* Mock score card */}
            <div className="shrink-0 w-full sm:w-48 rounded-2xl border border-green-500/30 bg-green-500/5 p-4 text-center">
              <i className="bi bi-person-circle text-3xl text-gray-400" />
              <p className="mt-2 text-3xl font-bold text-green-400">4.8</p>
              <p className="text-xs text-gray-500">out of 5.0</p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-white/10">
                <div className="h-full w-[96%] rounded-full bg-green-500" />
              </div>
              <p className="mt-1 text-xs text-gray-600">24 contracts · 23 completed</p>
            </div>
          </div>

          {/* Trust signals */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {TRUST_SIGNALS.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <i className={`bi ${s.icon} text-xl ${s.color}`} />
                <p className="text-[10px] leading-tight text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-16 text-center">
        <div className="rounded-2xl border border-green-500/20 bg-green-500/5 px-8 py-12">
          <i className="bi bi-file-earmark-check-fill mb-4 text-4xl text-green-400" />
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to make a deal?
          </h2>
          <p className="mt-3 text-sm text-gray-400">
            Create your first escrow contract in under 2 minutes. No signup required — just connect your wallet.
          </p>
          <Link
            href="/create"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-500 px-8 py-3.5 text-sm font-semibold text-gray-950 shadow-lg shadow-green-500/20 transition hover:bg-green-400 active:scale-95"
          >
            <i className="bi bi-file-earmark-plus" />
            Create your first contract
          </Link>
        </div>
      </section>

    </div>
  );
}
