'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Shield, ShieldAlert, Activity, TrendingUp } from 'lucide-react';
import { useStore } from '@/lib/store';

/* ── Animated number with spring physics ── */
function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const spring = useSpring(0, { stiffness: 80, damping: 18, mass: 0.8 });
  const display = useTransform(spring, (v) =>
    decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString()
  );

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
}

/* ── SVG circular progress ring ── */
function ProgressRing({
  value,
  max,
  size = 56,
  strokeWidth = 4,
}: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      {/* track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(20,241,149,0.08)"
        strokeWidth={strokeWidth}
      />
      {/* fill */}
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#14f195"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1, ease: 'easeOut' }}
        style={{ filter: 'drop-shadow(0 0 6px rgba(20,241,149,0.5))' }}
      />
    </svg>
  );
}

/* ── Corner accents (HUD targeting reticle) ── */
function CornerAccents() {
  const size = 10;
  const stroke = 'rgba(20,241,149,0.35)';
  return (
    <>
      {/* top-left */}
      <svg className="absolute top-0 left-0" width={size} height={size}>
        <path d={`M0 ${size} L0 0 L${size} 0`} stroke={stroke} strokeWidth="1.5" fill="none" />
      </svg>
      {/* top-right */}
      <svg className="absolute top-0 right-0" width={size} height={size}>
        <path d={`M0 0 L${size} 0 L${size} ${size}`} stroke={stroke} strokeWidth="1.5" fill="none" />
      </svg>
      {/* bottom-left */}
      <svg className="absolute bottom-0 left-0" width={size} height={size}>
        <path d={`M0 0 L0 ${size} L${size} ${size}`} stroke={stroke} strokeWidth="1.5" fill="none" />
      </svg>
      {/* bottom-right */}
      <svg className="absolute bottom-0 right-0" width={size} height={size}>
        <path d={`M${size} 0 L${size} ${size} L0 ${size}`} stroke={stroke} strokeWidth="1.5" fill="none" />
      </svg>
    </>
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
    stats.approvalRate > 80
      ? 'text-[#14f195]'
      : stats.approvalRate > 60
        ? 'text-[#ffb800]'
        : 'text-[#ff3366]';

  const approvalGlow =
    stats.approvalRate > 80
      ? 'neon-text'
      : stats.approvalRate > 60
        ? ''
        : 'neon-text-red';

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* VAULT BALANCE */}
      <div className="data-panel glow-card relative p-4">
        <CornerAccents />
        <p className="mb-2 text-[10px] font-[var(--font-display)] uppercase tracking-[0.2em] text-zinc-500">
          VAULT BALANCE
        </p>
        <div className="flex items-center gap-3">
          <ProgressRing value={stats.totalSpent} max={stats.totalDeposited} />
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-[var(--font-mono)] text-xl font-bold text-[#14f195] neon-text">
                $<AnimatedNumber value={stats.totalSpent} />
              </span>
            </div>
            <span className="font-[var(--font-mono)] text-[11px] text-zinc-500">
              / ${stats.totalDeposited.toLocaleString()} USDC
            </span>
          </div>
        </div>
      </div>

      {/* AGENTS */}
      <div className="data-panel glow-card relative p-4">
        <CornerAccents />
        <p className="mb-2 text-[10px] font-[var(--font-display)] uppercase tracking-[0.2em] text-zinc-500">
          AGENTS
        </p>
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[rgba(20,241,149,0.15)] bg-[rgba(20,241,149,0.05)]">
            <Shield className="size-6 text-[#14f195]" style={{ filter: 'drop-shadow(0 0 8px rgba(20,241,149,0.4))' }} />
          </div>
          <div className="flex items-baseline gap-3">
            <div className="flex items-baseline gap-1">
              <span className="font-[var(--font-mono)] text-2xl font-bold text-[#14f195] neon-text">
                <AnimatedNumber value={stats.activeAgents} />
              </span>
              <span className="text-[10px] uppercase text-zinc-500">active</span>
            </div>
            {stats.frozenAgents > 0 && (
              <div className="flex items-baseline gap-1">
                <span className="font-[var(--font-mono)] text-2xl font-bold text-[#ff3366] neon-text-red">
                  <AnimatedNumber value={stats.frozenAgents} />
                </span>
                <span className="text-[10px] uppercase text-zinc-500">frozen</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TX TODAY */}
      <div className="data-panel glow-card relative p-4">
        <CornerAccents />
        <p className="mb-2 text-[10px] font-[var(--font-display)] uppercase tracking-[0.2em] text-zinc-500">
          TX TODAY
        </p>
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[rgba(0,212,255,0.15)] bg-[rgba(0,212,255,0.05)]">
            <Activity className="size-6 text-[#00d4ff]" style={{ filter: 'drop-shadow(0 0 8px rgba(0,212,255,0.4))' }} />
          </div>
          <div>
            <span className="font-[var(--font-mono)] text-2xl font-bold text-white">
              <AnimatedNumber value={stats.transactionsToday} />
            </span>
            {stats.blockedToday > 0 && (
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-[var(--font-mono)] text-sm font-bold text-[#ff3366]">
                  <AnimatedNumber value={stats.blockedToday} />
                </span>
                <span className="text-[10px] uppercase text-[#ff3366]/60">blocked</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* APPROVAL RATE */}
      <div className="data-panel glow-card relative p-4">
        <CornerAccents />
        <p className="mb-2 text-[10px] font-[var(--font-display)] uppercase tracking-[0.2em] text-zinc-500">
          APPROVAL
        </p>
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[rgba(20,241,149,0.15)] bg-[rgba(20,241,149,0.05)]">
            <TrendingUp className={`size-6 ${approvalColor}`} />
          </div>
          <div className="flex items-baseline gap-1">
            <span className={`font-[var(--font-mono)] text-3xl font-bold ${approvalColor} ${approvalGlow}`}>
              <AnimatedNumber value={stats.approvalRate} decimals={1} />
            </span>
            <span className={`font-[var(--font-mono)] text-sm ${approvalColor}`}>%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
