'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Shield,
  AlertTriangle,
  Eye,
  Zap,
  Vault,
  Settings2,
  Radio,
  BrainCircuit,
  LayoutDashboard,
  ArrowRight,
  ExternalLink,
  Code2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/layout/Header';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Header />

      {/* ── Hero Section ── */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16">
        {/* Animated background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-zinc-950 to-zinc-950" />
          <div className="hero-gradient absolute -top-1/2 left-1/2 h-[800px] w-[800px] -translate-x-1/2 rounded-full bg-emerald-500/5 blur-3xl" />
          <div className="hero-gradient-delayed absolute -bottom-1/4 right-0 h-[600px] w-[600px] rounded-full bg-[#9945FF]/5 blur-3xl" />
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-5xl px-4 py-32 text-center sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="flex flex-col items-center gap-8"
          >
            {/* Badge */}
            <motion.div variants={fadeUp}>
              <Badge
                variant="outline"
                className="border-[#9945FF]/30 bg-[#9945FF]/10 px-4 py-1.5 text-xs font-medium text-[#9945FF]"
              >
                Built on Solana &bull; x402 Protocol
              </Badge>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp}
              className="max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
            >
              The Spending Firewall for{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
                Autonomous AI Agents
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={fadeUp}
              className="max-w-2xl text-lg leading-relaxed text-zinc-400 sm:text-xl"
            >
              AgentVault is the first on-chain spending control system for AI
              agents on Solana. Set limits. Enforce policies. Stay in control.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col gap-4 sm:flex-row"
            >
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="h-12 gap-2 bg-emerald-600 px-8 text-base font-semibold text-white hover:bg-emerald-500 border-emerald-500/20"
                >
                  Launch Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 gap-2 border-zinc-700 px-8 text-base text-zinc-300 hover:bg-zinc-800 hover:text-white"
                >
                  View on GitHub
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </motion.div>

            {/* Visual indicator */}
            <motion.div
              variants={fadeUp}
              className="mt-8 flex items-center gap-3 rounded-full border border-zinc-800 bg-zinc-900/50 px-5 py-2.5 text-sm text-zinc-500"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Monitoring 3 agents &middot; $625.00 protected on Solana devnet
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Problem Section ── */}
      <section className="relative border-t border-zinc-800/50 bg-zinc-950 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="flex flex-col items-center gap-16"
          >
            {/* Section header */}
            <motion.div variants={fadeUp} className="text-center">
              <Badge
                variant="outline"
                className="mb-4 border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-400"
              >
                The Problem
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                AI Agents Are Spending Your Money{' '}
                <span className="text-red-400">Unsupervised</span>
              </h2>
            </motion.div>

            {/* Problem cards */}
            <motion.div
              variants={staggerContainer}
              className="grid w-full gap-6 md:grid-cols-3"
            >
              {[
                {
                  icon: AlertTriangle,
                  title: 'No Spending Limits',
                  description:
                    'Agents have unlimited wallet access. A single misconfigured prompt can trigger thousands in unauthorized purchases.',
                  color: 'red',
                },
                {
                  icon: Eye,
                  title: 'No Audit Trail',
                  description:
                    'No record of why money was spent, what the agent was trying to accomplish, or whether the purchase was justified.',
                  color: 'orange',
                },
                {
                  icon: Zap,
                  title: 'No Kill Switch',
                  description:
                    'One prompt injection equals a drained wallet. There is no way to freeze spending when an agent goes rogue.',
                  color: 'yellow',
                },
              ].map((problem) => (
                <motion.div key={problem.title} variants={scaleIn}>
                  <Card className="group relative h-full border-0 bg-zinc-900/50 ring-1 ring-zinc-800 transition-all hover:ring-zinc-700">
                    <CardContent className="flex flex-col gap-4 p-6">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                          problem.color === 'red'
                            ? 'bg-red-500/10 text-red-400'
                            : problem.color === 'orange'
                            ? 'bg-orange-500/10 text-orange-400'
                            : 'bg-yellow-500/10 text-yellow-400'
                        }`}
                      >
                        <problem.icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-lg font-semibold text-white">
                        {problem.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-400">
                        {problem.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Solution Section ── */}
      <section className="relative border-t border-zinc-800/50 bg-zinc-950 py-24 sm:py-32">
        {/* Subtle gradient background */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/5 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="flex flex-col items-center gap-16"
          >
            {/* Section header */}
            <motion.div variants={fadeUp} className="text-center">
              <Badge
                variant="outline"
                className="mb-4 border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400"
              >
                The Solution
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Five Layers of{' '}
                <span className="text-emerald-400">Protection</span>
              </h2>
              <p className="mt-4 max-w-2xl text-zinc-400">
                A defense-in-depth architecture that sits between your AI agents
                and your wallet, ensuring every transaction is authorized,
                compliant, and auditable.
              </p>
            </motion.div>

            {/* Five layers */}
            <motion.div
              variants={staggerContainer}
              className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-5"
            >
              {[
                {
                  icon: Vault,
                  title: 'Vault',
                  description: 'Secure USDC deposit pool with allocated budgets per agent',
                  step: '01',
                },
                {
                  icon: Settings2,
                  title: 'Policy Engine',
                  description: 'Programmable spending rules: limits, whitelists, time windows',
                  step: '02',
                },
                {
                  icon: Radio,
                  title: 'x402 Proxy',
                  description: 'Intercepts HTTP 402 payment requests before settlement',
                  step: '03',
                },
                {
                  icon: BrainCircuit,
                  title: 'AI Monitor',
                  description: 'Anomaly detection flags unusual spending patterns in real-time',
                  step: '04',
                },
                {
                  icon: LayoutDashboard,
                  title: 'Dashboard',
                  description: 'Real-time human oversight with kill switch and audit trail',
                  step: '05',
                },
              ].map((layer) => (
                <motion.div key={layer.title} variants={scaleIn}>
                  <Card className="group relative h-full border-0 bg-zinc-900/50 ring-1 ring-zinc-800 transition-all hover:bg-zinc-900 hover:ring-emerald-500/30">
                    <CardContent className="flex flex-col gap-3 p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 transition-colors group-hover:bg-emerald-500/20">
                          <layer.icon className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-mono text-zinc-600">
                          {layer.step}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-white">
                        {layer.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-zinc-500">
                        {layer.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── How It Works Section ── */}
      <section
        id="how-it-works"
        className="relative border-t border-zinc-800/50 bg-zinc-950 py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="flex flex-col items-center gap-16"
          >
            {/* Section header */}
            <motion.div variants={fadeUp} className="text-center">
              <Badge
                variant="outline"
                className="mb-4 border-[#9945FF]/30 bg-[#9945FF]/10 px-3 py-1 text-xs text-[#9945FF]"
              >
                How It Works
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Three Steps to{' '}
                <span className="text-[#9945FF]">Secured Spending</span>
              </h2>
            </motion.div>

            {/* Steps */}
            <motion.div
              variants={staggerContainer}
              className="grid w-full gap-8 lg:grid-cols-3"
            >
              {/* Step 1 */}
              <motion.div variants={fadeUp}>
                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9945FF]/20 text-sm font-bold text-[#9945FF]">
                      1
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-[#9945FF]/30 to-transparent" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Agent Requests Payment via x402
                  </h3>
                  <p className="text-sm text-zinc-400">
                    When an AI agent encounters a paywall or needs to make a
                    purchase, it sends an HTTP 402 payment request through the
                    AgentVault proxy.
                  </p>
                  {/* Code snippet */}
                  <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/80">
                    <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-2">
                      <Code2 className="h-3.5 w-3.5 text-zinc-500" />
                      <span className="text-xs text-zinc-500">
                        x402 Payment Request
                      </span>
                    </div>
                    <pre className="overflow-x-auto p-4 text-xs leading-relaxed">
                      <code className="text-zinc-300">
                        <span className="text-emerald-400">POST</span>{' '}
                        <span className="text-zinc-500">/api/x402/pay</span>
                        {'\n'}
                        <span className="text-zinc-500">{'{'}</span>
                        {'\n'}
                        {'  '}<span className="text-[#9945FF]">&quot;agent&quot;</span>:{' '}
                        <span className="text-emerald-300">&quot;shopping-agent-01&quot;</span>,
                        {'\n'}
                        {'  '}<span className="text-[#9945FF]">&quot;amount&quot;</span>:{' '}
                        <span className="text-yellow-300">24.99</span>,
                        {'\n'}
                        {'  '}<span className="text-[#9945FF]">&quot;recipient&quot;</span>:{' '}
                        <span className="text-emerald-300">&quot;7xKX...gAsU&quot;</span>,
                        {'\n'}
                        {'  '}<span className="text-[#9945FF]">&quot;category&quot;</span>:{' '}
                        <span className="text-emerald-300">&quot;api_access&quot;</span>
                        {'\n'}
                        <span className="text-zinc-500">{'}'}</span>
                      </code>
                    </pre>
                  </div>
                </div>
              </motion.div>

              {/* Step 2 */}
              <motion.div variants={fadeUp}>
                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9945FF]/20 text-sm font-bold text-[#9945FF]">
                      2
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-[#9945FF]/30 to-transparent" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Policy Engine Checks Against Rules
                  </h3>
                  <p className="text-sm text-zinc-400">
                    Every request passes through the multi-layered policy engine,
                    which validates against spending limits, whitelists, time
                    restrictions, and anomaly detection.
                  </p>
                  {/* Visual checks */}
                  <div className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 p-4">
                    {[
                      { label: 'Per-transaction limit ($100)', pass: true },
                      { label: 'Daily spending cap ($200)', pass: true },
                      { label: 'Recipient whitelist check', pass: true },
                      { label: 'Time restriction (9AM-5PM)', pass: false },
                      { label: 'Anomaly detection score', pass: true },
                    ].map((check) => (
                      <div
                        key={check.label}
                        className="flex items-center gap-3 rounded-md px-3 py-2 text-xs"
                      >
                        {check.pass ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                        )}
                        <span
                          className={
                            check.pass ? 'text-zinc-300' : 'text-red-300'
                          }
                        >
                          {check.label}
                        </span>
                        <span
                          className={`ml-auto text-[10px] font-medium uppercase ${
                            check.pass ? 'text-emerald-500' : 'text-red-500'
                          }`}
                        >
                          {check.pass ? 'PASS' : 'FAIL'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Step 3 */}
              <motion.div variants={fadeUp}>
                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9945FF]/20 text-sm font-bold text-[#9945FF]">
                      3
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-[#9945FF]/30 to-transparent" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Approve or Block with Full Audit Trail
                  </h3>
                  <p className="text-sm text-zinc-400">
                    Approved transactions settle on Solana. Blocked transactions
                    are logged with the violation reason. Everything is visible
                    in the real-time dashboard.
                  </p>
                  {/* Mini dashboard preview */}
                  <div className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 p-4">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                      <span className="text-xs font-medium text-zinc-400">
                        Recent Transactions
                      </span>
                      <LayoutDashboard className="h-3.5 w-3.5 text-zinc-600" />
                    </div>
                    {[
                      {
                        amount: '$24.99',
                        agent: 'Shopping',
                        status: 'approved',
                      },
                      {
                        amount: '$149.00',
                        agent: 'Shopping',
                        status: 'blocked',
                      },
                      {
                        amount: '$8.50',
                        agent: 'Research',
                        status: 'approved',
                      },
                    ].map((tx, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between py-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              tx.status === 'approved'
                                ? 'bg-emerald-400'
                                : 'bg-red-400'
                            }`}
                          />
                          <span className="text-xs text-zinc-300">
                            {tx.agent}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-zinc-400">
                            {tx.amount}
                          </span>
                          <span
                            className={`text-[10px] font-medium uppercase ${
                              tx.status === 'approved'
                                ? 'text-emerald-500'
                                : 'text-red-500'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Tech Stack Section ── */}
      <section className="relative border-t border-zinc-800/50 bg-zinc-950 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="flex flex-col items-center gap-12"
          >
            <motion.div variants={fadeUp} className="text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Built With
              </h2>
              <p className="mt-2 text-sm text-zinc-500">
                Built at Sol Hack3rs 2026
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              className="flex flex-wrap items-center justify-center gap-4"
            >
              {[
                { name: 'Solana', color: 'border-[#9945FF]/30 bg-[#9945FF]/10 text-[#9945FF]' },
                { name: 'x402 Protocol', color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' },
                { name: 'Anchor', color: 'border-blue-500/30 bg-blue-500/10 text-blue-400' },
                { name: 'Next.js', color: 'border-zinc-600/30 bg-zinc-700/20 text-zinc-300' },
                { name: 'TypeScript', color: 'border-blue-400/30 bg-blue-500/10 text-blue-300' },
                { name: 'Zustand', color: 'border-orange-500/30 bg-orange-500/10 text-orange-400' },
                { name: 'Tailwind CSS', color: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400' },
              ].map((tech) => (
                <motion.div key={tech.name} variants={scaleIn}>
                  <Badge
                    variant="outline"
                    className={`px-4 py-1.5 text-sm font-medium ${tech.color}`}
                  >
                    {tech.name}
                  </Badge>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-zinc-800/50 bg-zinc-950 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-8">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-emerald-400" />
              <span className="text-base font-semibold text-white">
                AgentVault
              </span>
            </div>

            {/* Tagline */}
            <p className="max-w-md text-center text-sm text-zinc-500">
              Programmable spending firewall for autonomous AI agents on Solana.
            </p>

            {/* Links */}
            <div className="flex items-center gap-6">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
              >
                GitHub
              </a>
              <a
                href="https://solana.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
              >
                Solana
              </a>
              <a
                href="https://www.x402.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
              >
                x402 Protocol
              </a>
            </div>

            {/* Built with */}
            <p className="text-xs text-zinc-600">
              Built with &#9824; at Sol Hack3rs Global Hackathon 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
