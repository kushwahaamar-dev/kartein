'use client';

import Link from 'next/link';
import { ArrowRight, ExternalLink, Shield, Lock, Users, KeyRound } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { KarteinLogo } from '@/components/KarteinLogo';
import { motion } from 'framer-motion';

/* ─────────────────────────────────────────────────────────────
   ANIMATION VARIANTS
   ───────────────────────────────────────────────────────────── */

const ease = [0.25, 0.46, 0.45, 0.94] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease, delay: i * 0.08 },
  }),
};

const sectionReveal = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease },
  },
};

/* ─────────────────────────────────────────────────────────────
   MOCK DATA
   ───────────────────────────────────────────────────────────── */

const STATS = [
  { label: 'Total Spent', value: '$47.50', sub: '/ $625 budget' },
  { label: 'Active Agents', value: '3', sub: 'connected' },
  { label: 'Transactions', value: '42', sub: 'last 24h' },
  { label: 'Approval Rate', value: '85%', sub: '' },
] as const;

const TRANSACTIONS = [
  { time: '14:32', agent: 'research-01', target: 'openai.api', amount: '$2.50', status: 'approved' as const },
  { time: '14:28', agent: 'trading-bot', target: 'unknown.endpoint', amount: '$450.00', status: 'blocked' as const },
  { time: '14:15', agent: 'data-miner', target: 'coingecko.api', amount: '$0.85', status: 'approved' as const },
  { time: '13:58', agent: 'research-01', target: 'anthropic.api', amount: '$1.20', status: 'approved' as const },
  { time: '13:41', agent: 'trading-bot', target: 'binance.api', amount: '$12.00', status: 'blocked' as const },
] as const;

const LAYERS = [
  {
    num: '01',
    title: 'Vault',
    description:
      'Secure USDC deposit pool with per-agent budget isolation. Funds remain locked until a policy-approved withdrawal clears.',
  },
  {
    num: '02',
    title: 'Policy Engine',
    description:
      'Programmable spending rules enforced on every transaction. Per-agent limits, recipient whitelists, time windows, and category controls.',
  },
  {
    num: '03',
    title: 'x402 Proxy',
    description:
      'Intercepts HTTP 402 payment requests before settlement. The gateway between agent intent and on-chain execution.',
  },
  {
    num: '04',
    title: 'AI Monitor',
    description:
      'Real-time anomaly detection on spending patterns. Flags unusual behavior and auto-escalates to human review.',
  },
  {
    num: '05',
    title: 'Dashboard',
    description:
      'Human oversight with kill switch and full audit trail. Freeze any agent instantly. Review every transaction.',
  },
] as const;

/* ─────────────────────────────────────────────────────────────
   PAGE
   ───────────────────────────────────────────────────────────── */

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <Header />

      {/* ══════════════════════════════════════════════════════
          HERO
          ══════════════════════════════════════════════════════ */}
      <section className="relative flex min-h-[calc(100svh-56px)] flex-col items-center justify-center px-4 py-32 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center text-center">
          {/* Dateline */}
          <motion.p
            initial="hidden"
            animate="visible"
            custom={0}
            variants={fadeUp}
            className="font-[family-name:var(--font-mono)] text-xs tracking-widest text-zinc-400"
          >
            Built for Synthesis&ensp;&middot;&ensp;Ethereum&ensp;&middot;&ensp;Base&ensp;&middot;&ensp;Solana
          </motion.p>

          {/* Headline */}
          <motion.h1
            initial="hidden"
            animate="visible"
            custom={1}
            variants={fadeUp}
            className="mt-8 max-w-3xl font-[family-name:var(--font-serif)] text-5xl italic leading-[1.08] tracking-tight text-zinc-950 sm:text-6xl md:text-7xl [text-wrap:balance]"
          >
            The spending firewall for autonomous AI&nbsp;agents
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial="hidden"
            animate="visible"
            custom={2}
            variants={fadeUp}
            className="mt-8 max-w-xl text-lg leading-relaxed text-zinc-500 [text-wrap:balance]"
          >
            Kartein is the programmable trust layer between AI agents and the Solana blockchain. Every payment is validated, every violation is blocked, every action is auditable.
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={3}
            variants={fadeUp}
            className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
          >
            <Link href="/dashboard">
              <button className="inline-flex h-11 items-center gap-2 rounded-lg bg-zinc-950 px-6 text-sm font-medium text-white transition-all duration-150 hover:bg-zinc-800 active:translate-y-px">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
            <a
              href="https://github.com/kushwahaamar-dev/kartein"
              target="_blank"
              rel="noopener noreferrer"
            >
              <button className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-medium text-zinc-950 ring-1 ring-zinc-950/10 transition-all duration-150 hover:bg-zinc-50 active:translate-y-px">
                View on GitHub
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </a>
          </motion.div>

          {/* Stats strip */}
          <motion.div
            initial="hidden"
            animate="visible"
            custom={4}
            variants={fadeUp}
            className="mt-12 flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs tabular-nums text-zinc-400"
          >
            <span>8 policy checks</span>
            <span>&middot;</span>
            <span>Multi-chain</span>
            <span>&middot;</span>
            <span>Locus x402</span>
            <span>&middot;</span>
            <span>Base + Solana</span>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          LIVE DEMO PREVIEW
          ══════════════════════════════════════════════════════ */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionReveal}
        className="border-y border-zinc-950/5 bg-zinc-50 px-4 py-24 sm:px-6 sm:py-32 lg:px-8"
      >
        <div className="mx-auto max-w-[1400px]">
          {/* Section label */}
          <p className="mb-10 text-center font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.2em] text-zinc-400">
            See it working
          </p>

          {/* Browser window card */}
          <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-950/[0.06]">
            {/* Chrome bar */}
            <div className="flex items-center gap-3 border-b border-zinc-950/5 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                <div className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                <div className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
              </div>
              <div className="flex-1 rounded-md bg-zinc-50 px-3 py-1 text-center font-[family-name:var(--font-mono)] text-[11px] text-zinc-400">
                kartein.app/dashboard
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-[family-name:var(--font-mono)] text-[10px] text-emerald-600">
                  Live
                </span>
              </div>
            </div>

            {/* Dashboard content */}
            <div className="p-5 sm:p-6">
              {/* Stats row */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STATS.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl bg-zinc-50 p-3.5"
                  >
                    <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-zinc-400">
                      {s.label}
                    </p>
                    <p className="mt-1.5 font-[family-name:var(--font-mono)] text-xl font-semibold tabular-nums text-zinc-950">
                      {s.value}
                    </p>
                    {s.sub && (
                      <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[10px] text-zinc-400">
                        {s.sub}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Transaction list */}
              <div className="mt-5 space-y-0.5">
                {/* Header */}
                <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] items-center gap-3 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400 sm:grid-cols-[auto_1fr_1fr_auto_auto]">
                  <span className="w-1.5" />
                  <span className="font-[family-name:var(--font-mono)]">Agent</span>
                  <span className="hidden font-[family-name:var(--font-mono)] sm:block">Target</span>
                  <span className="font-[family-name:var(--font-mono)] text-right">Amount</span>
                  <span className="font-[family-name:var(--font-mono)] text-right">Status</span>
                </div>

                {TRANSACTIONS.map((tx, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[auto_1fr_1fr_auto_auto] items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-100 hover:bg-zinc-50"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        tx.status === 'approved' ? 'bg-emerald-500' : 'bg-red-500'
                      }`}
                    />
                    <span className="truncate font-[family-name:var(--font-mono)] text-xs text-zinc-600">
                      {tx.agent}
                    </span>
                    <span className="hidden truncate font-[family-name:var(--font-mono)] text-xs text-zinc-400 sm:block">
                      {tx.target}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-medium tabular-nums text-zinc-950">
                      {tx.amount}
                    </span>
                    <span
                      className={`font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-wide ${
                        tx.status === 'approved' ? 'text-emerald-600' : 'text-red-500'
                      }`}
                    >
                      {tx.status === 'approved' ? 'Approved' : 'Blocked'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Demo link */}
          <div className="mt-8 text-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm text-zinc-600 transition-colors duration-150 hover:text-zinc-950"
            >
              Try the live demo
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <p className="mt-3 font-[family-name:var(--font-mono)] text-[11px] text-zinc-400">
              Includes an agent terminal — type natural language commands and watch the policy engine respond.
            </p>
          </div>
        </div>
      </motion.section>

      {/* ══════════════════════════════════════════════════════
          HOW IT WORKS
          ══════════════════════════════════════════════════════ */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionReveal}
        className="bg-white px-4 py-24 sm:px-6 sm:py-32 lg:px-8"
      >
        <div className="mx-auto max-w-[1400px]">
          <h2 className="text-center text-3xl font-semibold tracking-tight text-zinc-950 [text-wrap:balance]">
            How it works
          </h2>

          <div className="mx-auto mt-16 grid max-w-5xl gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Agents that pay */}
            <div className="rounded-2xl bg-zinc-50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-zinc-950">
                Agents that pay
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                AI agents make autonomous payments via x402 on Base and Solana. Kartein validates every transaction against programmable policies before settlement via Locus.
              </p>
            </div>

            {/* Agents that trust */}
            <div className="rounded-2xl bg-zinc-50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950">
                <Lock className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-zinc-950">
                Agents that trust
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Trust is programmable. Per-agent spending limits, recipient whitelists, daily caps, and category restrictions define exactly what each agent can do.
              </p>
            </div>

            {/* Agents that cooperate */}
            <div className="rounded-2xl bg-zinc-50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950">
                <Users className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-zinc-950">
                Agents that cooperate
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Multiple agents share a managed vault with individual budgets. One agent&apos;s limits don&apos;t affect another. Cooperative spending, individual accountability.
              </p>
            </div>

            {/* Agents that keep secrets */}
            <div className="rounded-2xl bg-zinc-50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950">
                <KeyRound className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-zinc-950">
                Agents that keep secrets
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Agent wallet keys are isolated and never exposed. Policy rules act as access control — agents can only spend within their defined boundaries.
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ══════════════════════════════════════════════════════
          ARCHITECTURE — FIVE LAYERS
          ══════════════════════════════════════════════════════ */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={sectionReveal}
        className="bg-zinc-50 px-4 py-24 sm:px-6 sm:py-32 lg:px-8"
      >
        <div className="mx-auto max-w-2xl">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-zinc-950 [text-wrap:balance]">
            Five layers of protection
          </h2>

          <div className="mt-14">
            {LAYERS.map((layer, index) => (
              <div key={layer.num}>
                {index > 0 && (
                  <div className="border-t border-zinc-950/5" />
                )}
                <div className="flex gap-6 py-6 sm:gap-8">
                  <span className="shrink-0 font-[family-name:var(--font-mono)] text-sm tabular-nums text-zinc-300">
                    {layer.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-zinc-950">
                      {layer.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                      {layer.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ══════════════════════════════════════════════════════
          CTA
          ══════════════════════════════════════════════════════ */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={sectionReveal}
        className="bg-white px-4 py-24 sm:px-6 sm:py-32 lg:px-8"
      >
        <div className="mx-auto max-w-md text-center">
          <h2 className="font-[family-name:var(--font-serif)] text-2xl italic tracking-tight text-zinc-950 sm:text-3xl [text-wrap:balance]">
            Agents that pay. Under your control.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-500">
            Deploy AI agents with programmable spending boundaries. Multi-chain policy engine. Solana devnet + Base mainnet via Locus.
          </p>
          <div className="mt-8">
            <Link href="/dashboard">
              <button className="inline-flex h-11 items-center gap-2 rounded-lg bg-zinc-950 px-8 text-sm font-medium text-white transition-all duration-150 hover:bg-zinc-800 active:translate-y-px">
                Launch Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
          <p className="mt-6 font-[family-name:var(--font-mono)] text-xs tabular-nums text-zinc-400">
            Free&ensp;&middot;&ensp;Open source&ensp;&middot;&ensp;Solana devnet
          </p>
        </div>
      </motion.section>

      {/* ══════════════════════════════════════════════════════
          FOOTER
          ══════════════════════════════════════════════════════ */}
      <footer className="border-t border-zinc-950/5">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between sm:gap-0 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 transition-opacity duration-150 hover:opacity-70"
          >
            <KarteinLogo size={18} />
            <span className="text-[13px] font-semibold text-zinc-950">
              Kartein
            </span>
          </Link>

          {/* Links */}
          <nav className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="text-[13px] text-zinc-400 transition-colors duration-150 hover:text-zinc-950"
            >
              Dashboard
            </Link>
            <a
              href="https://github.com/kushwahaamar-dev/kartein"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-zinc-400 transition-colors duration-150 hover:text-zinc-950"
            >
              GitHub
            </a>
            <a
              href="https://solana.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-zinc-400 transition-colors duration-150 hover:text-zinc-950"
            >
              Solana
            </a>
            <a
              href="https://www.x402.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] text-zinc-400 transition-colors duration-150 hover:text-zinc-950"
            >
              x402
            </a>
          </nav>

          {/* Copyright */}
          <p className="text-[13px] text-zinc-400">
            Synthesis 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
