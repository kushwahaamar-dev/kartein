'use client';

import Link from 'next/link';
import {
  Shield,
  Activity,
  Lock,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Header } from '@/components/layout/Header';

/* ============================================================
   LANDING PAGE
   ============================================================ */

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#09090b]">
      <Header />

      {/* ── HERO ── */}
      <section className="mx-auto max-w-3xl px-4 pb-24 pt-24 text-center sm:px-6 sm:pt-32 lg:px-8">
        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#e4e4e7] bg-[#fafafa] px-4 py-1.5 text-xs text-[#71717a]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#09090b]" />
          Built on Solana
        </div>

        {/* Headline */}
        <h1 className="mx-auto max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight text-[#09090b] sm:text-5xl lg:text-6xl">
          The spending firewall for autonomous AI agents
        </h1>

        {/* Subheadline */}
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#71717a] sm:text-lg">
          Kartein sits between your AI agents and your wallet. Every transaction
          is validated, logged, and controllable.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/dashboard">
            <Button className="h-11 gap-2 rounded-lg bg-[#09090b] px-6 text-sm font-medium text-white hover:bg-[#09090b]/90">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            <Button
              variant="outline"
              className="h-11 gap-2 rounded-lg border-[#e4e4e7] px-6 text-sm font-medium text-[#09090b] hover:bg-[#fafafa]"
            >
              View on GitHub
              <ExternalLink className="h-4 w-4" />
            </Button>
          </a>
        </div>

        {/* Dashboard mockup */}
        <div className="mx-auto mt-16 max-w-2xl overflow-hidden rounded-xl border border-[#e4e4e7] bg-white shadow-sm">
          {/* Browser chrome */}
          <div className="flex items-center gap-2 border-b border-[#e4e4e7] bg-[#fafafa] px-4 py-2.5">
            <div className="flex gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#d4d4d8]" />
              <div className="h-2.5 w-2.5 rounded-full bg-[#d4d4d8]" />
              <div className="h-2.5 w-2.5 rounded-full bg-[#d4d4d8]" />
            </div>
            <div className="ml-4 flex-1 rounded-md bg-white px-3 py-1 text-center font-mono text-[11px] text-[#a1a1aa] border border-[#e4e4e7]">
              kartein.app/dashboard
            </div>
          </div>

          {/* Mock dashboard content */}
          <div className="p-6">
            {/* Stats row */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: 'Total Spent', value: '$47.50', sub: '/ $625' },
                { label: 'Agents', value: '3', sub: 'active' },
                { label: 'Transactions', value: '42', sub: 'today' },
                { label: 'Approval Rate', value: '85%', sub: '' },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-[#e4e4e7] p-3">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#a1a1aa]">
                    {s.label}
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold text-[#09090b] tabular-nums">
                    {s.value}
                  </p>
                  {s.sub && (
                    <p className="font-mono text-[10px] text-[#a1a1aa]">{s.sub}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Mini transaction feed */}
            <div className="mt-4 space-y-1">
              {[
                { agent: 'research-01', amount: '$2.50', target: 'openai.api', status: 'approved' as const },
                { agent: 'trading-bot', amount: '$450.00', target: 'unknown', status: 'blocked' as const },
                { agent: 'data-miner', amount: '$0.85', target: 'coingecko.api', status: 'approved' as const },
              ].map((tx, i) => (
                <div key={i} className="flex items-center gap-3 rounded-md px-3 py-2 text-xs">
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full ${
                      tx.status === 'approved' ? 'bg-[#059669]' : 'bg-[#ef4444]'
                    }`}
                  />
                  <span className="font-mono text-[#71717a]">{tx.agent}</span>
                  <span className="font-mono font-medium text-[#09090b]">{tx.amount}</span>
                  <span className="hidden text-[#a1a1aa] sm:inline">{tx.target}</span>
                  <span className="ml-auto flex items-center gap-1">
                    {tx.status === 'approved' ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-[#059669]" />
                        <span className="font-mono text-[10px] uppercase text-[#059669]">Approved</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3 w-3 text-[#ef4444]" />
                        <span className="font-mono text-[10px] uppercase text-[#ef4444]">Blocked</span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES: HOW IT WORKS ── */}
      <section className="border-t border-[#f4f4f5] bg-[#fafafa] py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#09090b] sm:text-4xl">
              How it works
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Shield,
                title: 'Policy Engine',
                description:
                  'Set per-transaction limits, daily caps, and recipient whitelists. Every spend is validated.',
              },
              {
                icon: Activity,
                title: 'Real-time Monitoring',
                description:
                  'Watch every transaction as it happens. Approved, blocked, and flagged -- all in one feed.',
              },
              {
                icon: Lock,
                title: 'Kill Switch',
                description:
                  'Freeze any agent instantly. One click. All funds safe.',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="border-[#e4e4e7] bg-white shadow-none"
                >
                  <CardContent className="p-6">
                    <Icon className="mb-4 h-5 w-5 text-[#09090b]" />
                    <h3 className="mb-2 text-base font-semibold text-[#09090b]">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#71717a]">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── ARCHITECTURE: FIVE LAYERS ── */}
      <section className="border-t border-[#f4f4f5] py-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#09090b] sm:text-4xl">
              Five layers of protection
            </h2>
          </div>

          <div className="space-y-0">
            {[
              {
                num: '01',
                title: 'Vault',
                description:
                  'Secure USDC deposit pool with per-agent budget isolation. Funds stay locked until policy-approved withdrawal.',
              },
              {
                num: '02',
                title: 'Policy Engine',
                description:
                  'Programmable spending rules enforced on every transaction. Per-agent limits, whitelists, time windows, categories.',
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
                  'Human oversight with kill switch and full audit trail. Freeze agents instantly. Review every transaction.',
              },
            ].map((layer, index) => (
              <div key={layer.num}>
                {index > 0 && <Separator className="bg-[#f4f4f5]" />}
                <div className="flex gap-6 py-6">
                  <span className="shrink-0 font-mono text-sm font-medium text-[#a1a1aa] tabular-nums">
                    {layer.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#09090b]">
                      {layer.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#71717a]">
                      {layer.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="border-t border-[#f4f4f5] bg-[#fafafa] py-24">
        <div className="mx-auto max-w-md px-4 text-center sm:px-6">
          <Link href="/dashboard">
            <Button className="h-11 gap-2 rounded-lg bg-[#09090b] px-8 text-sm font-medium text-white hover:bg-[#09090b]/90">
              Try the live demo
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <p className="mt-4 text-xs text-[#a1a1aa]">
            No wallet required. Runs on Solana devnet.
          </p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[#e4e4e7] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#09090b]" />
              <span className="text-sm font-semibold text-[#09090b]">Kartein</span>
            </div>

            {/* Links */}
            <div className="flex items-center gap-6">
              <Link
                href="/dashboard"
                className="text-xs text-[#71717a] transition-colors hover:text-[#09090b]"
              >
                Dashboard
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#71717a] transition-colors hover:text-[#09090b]"
              >
                GitHub
              </a>
              <a
                href="https://solana.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#71717a] transition-colors hover:text-[#09090b]"
              >
                Solana
              </a>
              <a
                href="https://www.x402.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#71717a] transition-colors hover:text-[#09090b]"
              >
                x402
              </a>
            </div>

            <Separator className="max-w-xs bg-[#f4f4f5]" />

            <p className="text-xs text-[#a1a1aa]">
              Built at Sol Hack3rs 2026.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
