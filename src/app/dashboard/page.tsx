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
    <div className="relative min-h-screen bg-[#030712] text-white">
      {/* Grid background */}
      <div className="fixed inset-0 grid-bg-dense pointer-events-none" />

      {/* Scanline overlay */}
      <div className="scanlines fixed inset-0 pointer-events-none" />

      <Header />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-20 pb-12 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-8">
          <h1 className="font-[var(--font-display)] text-2xl uppercase tracking-[0.2em] text-[#14f195] neon-text">
            COMMAND CENTER
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Real-time monitoring and control of autonomous AI agent spending
          </p>
        </div>

        {/* Stats overview bar */}
        <div className="mb-4">
          <StatsOverview />
        </div>

        {/* Demo controller */}
        <div className="mb-4">
          <DemoController />
        </div>

        {/* Two-column layout */}
        <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
          {/* Left column: Transaction Feed + Budget Chart */}
          <div className="flex flex-col gap-4">
            <TransactionFeed />
            <BudgetChart />
          </div>

          {/* Right column: Agent Cards + Kill Switch */}
          <div className="flex flex-col gap-4">
            {/* Agent cards header */}
            <div className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-[#9945ff] shadow-[0_0_6px_rgba(153,69,255,0.5)]" />
              <span className="font-[var(--font-display)] text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                AGENTS ({agents.length})
              </span>
            </div>

            {/* Scrollable agent cards */}
            <div className="flex max-h-[520px] flex-col gap-3 overflow-y-auto pr-1">
              {agents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>

            {/* Kill switch */}
            <KillSwitch />
          </div>
        </div>
      </main>
    </div>
  );
}
