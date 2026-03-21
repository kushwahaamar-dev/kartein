'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';

export function StatsOverview() {
  const agents = useStore((s) => s.agents);
  const transactions = useStore((s) => s.transactions);
  const getStats = useStore((s) => s.getStats);
  const [stats, setStats] = useState(getStats());

  useEffect(() => {
    setStats(getStats());
  }, [agents, transactions, getStats]);

  const budgetPct =
    stats.totalDeposited > 0
      ? Math.min((stats.totalSpent / stats.totalDeposited) * 100, 100)
      : 0;

  const approvalColor =
    stats.approvalRate > 80
      ? 'text-emerald-600'
      : stats.approvalRate > 60
        ? 'text-amber-600'
        : 'text-red-500';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* TOTAL SPENT */}
      <div className="rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
        <div className="p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Total Spent
          </p>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold tabular-nums text-zinc-950">
              ${stats.totalSpent.toFixed(2)}
            </span>
            <span className="text-sm text-zinc-600">
              / ${stats.totalDeposited}
            </span>
          </div>
          <div className="mt-3">
            <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-zinc-950 transition-all duration-500"
                style={{ width: `${budgetPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* AGENTS */}
      <div className="rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
        <div className="p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Agents
          </p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-zinc-950">
              {stats.activeAgents}
            </span>
            <span className="text-sm text-zinc-600">active</span>
          </div>
          {stats.frozenAgents > 0 && (
            <p className="mt-1 text-xs text-red-500">
              {stats.frozenAgents} frozen
            </p>
          )}
        </div>
      </div>

      {/* TRANSACTIONS */}
      <div className="rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
        <div className="p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Transactions
          </p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-zinc-950">
              {stats.transactionsToday}
            </span>
            <span className="text-sm text-zinc-600">today</span>
          </div>
          {stats.blockedToday > 0 && (
            <p className="mt-1 text-xs text-red-500">
              {stats.blockedToday} blocked
            </p>
          )}
        </div>
      </div>

      {/* APPROVAL RATE */}
      <div className="rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
        <div className="p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Approval Rate
          </p>
          <div className="mt-3">
            <span className={`font-mono text-2xl font-semibold tabular-nums ${approvalColor}`}>
              {stats.approvalRate.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
