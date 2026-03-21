'use client';

import { useEffect, useState } from 'react';
import { DollarSign, Shield, Activity, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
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

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* TOTAL SPENT */}
      <Card className="border-[#e4e4e7] bg-white shadow-none">
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#a1a1aa]">
              Total Spent
            </p>
            <DollarSign className="h-4 w-4 text-[#a1a1aa]" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#09090b]">
              ${stats.totalSpent.toFixed(2)}
            </span>
            <span className="font-mono text-xs text-[#a1a1aa]">
              / ${stats.totalDeposited}
            </span>
          </div>
          <div className="mt-3">
            <Progress
              value={budgetPct}
              className="h-1.5 bg-[#f4f4f5] [&>div]:bg-[#09090b]"
            />
          </div>
        </CardContent>
      </Card>

      {/* AGENTS */}
      <Card className="border-[#e4e4e7] bg-white shadow-none">
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#a1a1aa]">
              Agents
            </p>
            <Shield className="h-4 w-4 text-[#a1a1aa]" />
          </div>
          <div className="flex items-baseline gap-3">
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-2xl font-semibold tabular-nums text-[#09090b]">
                {stats.activeAgents}
              </span>
              <span className="text-xs text-[#71717a]">active</span>
            </div>
            {stats.frozenAgents > 0 && (
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-2xl font-semibold tabular-nums text-[#ef4444]">
                  {stats.frozenAgents}
                </span>
                <span className="text-xs text-[#71717a]">frozen</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* TRANSACTIONS TODAY */}
      <Card className="border-[#e4e4e7] bg-white shadow-none">
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#a1a1aa]">
              Transactions
            </p>
            <Activity className="h-4 w-4 text-[#a1a1aa]" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#09090b]">
              {stats.transactionsToday}
            </span>
            <span className="text-xs text-[#71717a]">today</span>
          </div>
          {stats.blockedToday > 0 && (
            <p className="mt-1 font-mono text-xs text-[#ef4444]">
              {stats.blockedToday} blocked
            </p>
          )}
        </CardContent>
      </Card>

      {/* APPROVAL RATE */}
      <Card className="border-[#e4e4e7] bg-white shadow-none">
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#a1a1aa]">
              Approval Rate
            </p>
            <TrendingUp className="h-4 w-4 text-[#a1a1aa]" />
          </div>
          <div className="flex items-baseline gap-0.5">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#09090b]">
              {stats.approvalRate.toFixed(1)}
            </span>
            <span className="font-mono text-sm text-[#71717a]">%</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
