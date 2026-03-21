'use client';

import { Header } from '@/components/layout/Header';
import { useStore } from '@/lib/store';

import { StatsOverview } from '@/components/dashboard/StatsOverview';
import { TransactionFeed } from '@/components/dashboard/TransactionFeed';
import { AgentCard } from '@/components/dashboard/AgentCard';
import { KillSwitch } from '@/components/dashboard/KillSwitch';
import { DemoController } from '@/components/dashboard/DemoController';
import { AgentChat } from '@/components/dashboard/AgentChat';
import { BudgetChart } from '@/components/dashboard/BudgetChart';
import { WalletPanel } from '@/components/dashboard/WalletPanel';
import { BaseWallet } from '@/components/dashboard/BaseWallet';

export default function DashboardPage() {
  const agents = useStore((s) => s.agents);

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="mx-auto max-w-[1400px] px-4 py-8 lg:px-8">
        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-xl font-semibold text-zinc-950">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Monitor and control your AI agent spending in real-time.
          </p>
        </div>

        {/* Stats overview */}
        <div className="mb-6">
          <StatsOverview />
        </div>

        {/* Demo controller */}
        <div className="mb-6">
          <DemoController />
        </div>

        {/* Agent Terminal — natural language policy tester */}
        <div className="mb-6">
          <AgentChat />
        </div>

        {/* Two-column layout */}
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left column: Transaction Feed + Budget Chart */}
          <div className="flex flex-col gap-6">
            <TransactionFeed />
            <BudgetChart />
          </div>

          {/* Right column: Agent Cards + Wallet + Kill Switch */}
          <div className="flex flex-col gap-4">
            {/* Agent cards header */}
            <div className="px-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Agents ({agents.length})
              </span>
            </div>

            {/* Scrollable agent cards */}
            <div className="flex max-h-[520px] flex-col gap-3 overflow-y-auto pr-1">
              {agents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>

            {/* Devnet Wallet */}
            <WalletPanel />

            {/* Base Wallet (Locus) */}
            <BaseWallet />

            {/* Kill switch */}
            <KillSwitch />
          </div>
        </div>
      </main>
    </div>
  );
}
