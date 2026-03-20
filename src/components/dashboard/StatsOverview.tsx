'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Shield, ShieldAlert, Activity, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useStore } from '@/lib/store';

function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const spring = useSpring(0, { stiffness: 100, damping: 20 });
  const display = useTransform(spring, (v) =>
    decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString()
  );

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
}

function CircularProgress({ value, max, size = 48, strokeWidth = 4 }: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
}) {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-zinc-800"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={
          percentage > 80
            ? 'text-red-500'
            : percentage > 50
              ? 'text-yellow-500'
              : 'text-emerald-400'
        }
      />
    </svg>
  );
}

export function StatsOverview() {
  const agents = useStore((s) => s.agents);
  const transactions = useStore((s) => s.transactions);
  const getStats = useStore((s) => s.getStats);
  const [stats, setStats] = useState(getStats());

  useEffect(() => {
    setStats(getStats());
  }, [agents, transactions, getStats]);

  const approvalColor =
    stats.approvalRate > 90
      ? 'text-emerald-400'
      : stats.approvalRate > 70
        ? 'text-yellow-400'
        : 'text-red-400';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Budget Card */}
      <Card className="border-0 bg-zinc-900/80 ring-zinc-800/60">
        <CardContent className="flex items-center gap-4">
          <CircularProgress value={stats.totalSpent} max={stats.totalDeposited} size={52} strokeWidth={5} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
              Budget Used
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-xl font-semibold text-white tabular-nums">
                $<AnimatedNumber value={stats.totalSpent} />
              </span>
              <span className="text-xs text-zinc-500">
                / ${stats.totalDeposited.toLocaleString()}
              </span>
            </div>
          </div>
          <Shield className="size-5 text-emerald-500/60" />
        </CardContent>
      </Card>

      {/* Agents Card */}
      <Card className="border-0 bg-zinc-900/80 ring-zinc-800/60">
        <CardContent className="flex items-center gap-4">
          <div className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-zinc-800/60">
            <ShieldAlert className={`size-6 ${stats.frozenAgents > 0 ? 'text-red-400' : 'text-emerald-400'}`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
              Agents
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl font-semibold text-emerald-400 tabular-nums">
                <AnimatedNumber value={stats.activeAgents} />
              </span>
              <span className="text-xs text-zinc-500">active</span>
              {stats.frozenAgents > 0 && (
                <>
                  <span className="text-xl font-semibold text-red-400 tabular-nums">
                    <AnimatedNumber value={stats.frozenAgents} />
                  </span>
                  <span className="text-xs text-zinc-500">frozen</span>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Today Card */}
      <Card className="border-0 bg-zinc-900/80 ring-zinc-800/60">
        <CardContent className="flex items-center gap-4">
          <div className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-zinc-800/60">
            <Activity className="size-6 text-blue-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
              Transactions
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl font-semibold text-white tabular-nums">
                <AnimatedNumber value={stats.transactionsToday} />
              </span>
              <span className="text-xs text-zinc-500">today</span>
              {stats.blockedToday > 0 && (
                <>
                  <span className="text-sm font-medium text-red-400 tabular-nums">
                    <AnimatedNumber value={stats.blockedToday} />
                  </span>
                  <span className="text-xs text-red-400/60">blocked</span>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Approval Rate Card */}
      <Card className="border-0 bg-zinc-900/80 ring-zinc-800/60">
        <CardContent className="flex items-center gap-4">
          <div className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-zinc-800/60">
            <TrendingUp className={`size-6 ${approvalColor}`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
              Approval Rate
            </p>
            <div className="mt-1 flex items-baseline gap-1">
              <span className={`text-2xl font-bold tabular-nums ${approvalColor}`}>
                <AnimatedNumber value={stats.approvalRate} decimals={1} />
              </span>
              <span className={`text-sm ${approvalColor}`}>%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
