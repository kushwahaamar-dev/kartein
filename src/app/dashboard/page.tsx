'use client';

import { Header } from '@/components/layout/Header';
import { useStore } from '@/lib/store';

import { StatsOverview } from '@/components/dashboard/StatsOverview';
import { TransactionFeed } from '@/components/dashboard/TransactionFeed';
import { AgentCard } from '@/components/dashboard/AgentCard';
import { KillSwitch } from '@/components/dashboard/KillSwitch';
import { DemoController } from '@/components/dashboard/DemoController';
import { BudgetChart } from '@/components/dashboard/BudgetChart';

export default function DashboardPage() {
  const agents = useStore((s) => s.agents);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Header />

      <main className="mx-auto max-w-7xl px-4 pt-20 pb-12 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Monitor and control your AI agent spending in real-time.
          </p>
        </div>

        {/* Stats overview bar */}
        <div className="mb-6">
          <StatsOverview />
        </div>

        {/* Demo controller */}
        <div className="mb-6">
          <DemoController />
        </div>

        {/* Two-column layout */}
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Left column: Transaction Feed + Budget Chart */}
          <div className="flex flex-col gap-6">
            <TransactionFeed />
            <BudgetChart />
          </div>

          {/* Right column: Agent Cards + Kill Switch */}
          <div className="flex flex-col gap-6">
            {/* Scrollable agent cards */}
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-medium text-zinc-400">
                Active Agents ({agents.length})
              </h2>
              <div className="flex max-h-[480px] flex-col gap-3 overflow-y-auto pr-1">
                {agents.map((agent) => (
                  <AgentCard key={agent.id} agent={agent} />
                ))}
              </div>
            </div>

            {/* Kill switch */}
            <KillSwitch />
          </div>
        </div>
      </main>
    </div>
  );
}
