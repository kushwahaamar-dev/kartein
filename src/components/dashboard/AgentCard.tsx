'use client';

import { motion } from 'framer-motion';
import {
  Shield,
  ShieldOff,
  RotateCcw,
  Wallet,
  ShieldCheck,
  ShieldX,
  List,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import type { Agent } from '@/lib/types';

function truncateAddress(address: string): string {
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/* ── Sci-fi progress bar (angular ends, glow) ── */
function SciFiBar({
  value,
  max,
  label,
  colorMode,
}: {
  value: number;
  max: number;
  label: string;
  colorMode: 'green' | 'dynamic';
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  let barColor = '#14f195';
  let glowColor = 'rgba(20,241,149,0.4)';
  if (colorMode === 'dynamic') {
    if (pct >= 80) {
      barColor = '#ff3366';
      glowColor = 'rgba(255,51,102,0.4)';
    } else if (pct >= 50) {
      barColor = '#ffb800';
      glowColor = 'rgba(255,184,0,0.4)';
    }
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-[var(--font-display)] uppercase tracking-[0.15em] text-zinc-500">
          {label}
        </span>
        <span className="font-[var(--font-mono)] text-zinc-400">
          ${value.toFixed(2)}{' '}
          <span className="text-zinc-600">/ ${max}</span>
        </span>
      </div>
      <svg width="100%" height="8" className="overflow-visible">
        {/* Track */}
        <rect
          x="0"
          y="1"
          width="100%"
          height="6"
          rx="1"
          fill="rgba(20,241,149,0.06)"
        />
        {/* Angular clip for fill */}
        <defs>
          <clipPath id={`clip-${label}-${max}`}>
            <polygon points="2,0 100%,0 calc(100% - 2),8 0,8" />
          </clipPath>
        </defs>
        {/* Fill */}
        <motion.rect
          x="0"
          y="0"
          height="8"
          rx="1"
          fill={barColor}
          initial={{ width: '0%' }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 4px ${glowColor})` }}
        />
        {/* Percentage label */}
        <text
          x="50%"
          y="6.5"
          textAnchor="middle"
          fontSize="5"
          fill="rgba(255,255,255,0.5)"
          fontFamily="var(--font-mono)"
        >
          {pct.toFixed(0)}%
        </text>
      </svg>
    </div>
  );
}

const statusConfig = {
  active: {
    label: 'ACTIVE',
    badgeClass: 'bg-[rgba(20,241,149,0.12)] text-[#14f195] border-0',
  },
  frozen: {
    label: 'FROZEN',
    badgeClass: 'bg-[rgba(255,51,102,0.12)] text-[#ff3366] border-0',
  },
  paused: {
    label: 'PAUSED',
    badgeClass: 'bg-[rgba(255,184,0,0.12)] text-[#ffb800] border-0',
  },
} as const;

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const freezeAgent = useStore((s) => s.freezeAgent);
  const unfreezeAgent = useStore((s) => s.unfreezeAgent);
  const resetAgent = useStore((s) => s.resetAgent);

  const isFrozen = agent.status === 'frozen';
  const budgetPercentage = agent.budget > 0 ? (agent.spent / agent.budget) * 100 : 0;
  const dailyPercentage =
    agent.policy.dailyCap > 0 ? (agent.dailySpent / agent.policy.dailyCap) * 100 : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div
        className={`data-panel glow-card relative overflow-hidden transition-all duration-300 ${
          isFrozen ? 'frozen-card' : ''
        }`}
      >
        {/* Frozen overlay */}
        {isFrozen && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[rgba(3,7,18,0.6)]">
            <span className="font-[var(--font-display)] text-lg uppercase tracking-[0.3em] text-[#ff3366] neon-text-red">
              FROZEN
            </span>
          </div>
        )}

        <div className={isFrozen ? 'opacity-40' : ''}>
          {/* Header */}
          <div className="data-panel-header flex items-center justify-between px-4 py-2.5">
            <span className="text-sm font-semibold text-zinc-100">{agent.name}</span>
            <Badge
              className={`rounded px-1.5 py-0 text-[9px] font-[var(--font-mono)] font-bold tracking-wider ${statusConfig[agent.status].badgeClass}`}
            >
              {statusConfig[agent.status].label}
            </Badge>
          </div>

          <div className="space-y-3 p-4">
            {/* Wallet */}
            <div className="flex items-center gap-1.5 text-[11px]">
              <Wallet className="size-3 text-zinc-600" />
              <span className="font-[var(--font-mono)] text-zinc-500">
                {truncateAddress(agent.walletAddress)}
              </span>
            </div>

            {/* Budget bar */}
            <SciFiBar
              value={agent.spent}
              max={agent.budget}
              label="BUDGET"
              colorMode="green"
            />

            {/* Daily bar */}
            <SciFiBar
              value={agent.dailySpent}
              max={agent.policy.dailyCap}
              label="DAILY"
              colorMode="dynamic"
            />

            {/* Stats row */}
            <div className="flex items-center gap-4 text-[11px]">
              <div className="flex items-center gap-1">
                <ShieldCheck className="size-3 text-[#14f195]/60" />
                <span className="font-[var(--font-mono)] text-zinc-300">
                  {agent.transactionCount - agent.blockedCount}
                </span>
                <span className="text-zinc-600">ok</span>
              </div>
              <div className="flex items-center gap-1">
                <ShieldX className="size-3 text-[#ff3366]/60" />
                <span className="font-[var(--font-mono)] text-zinc-300">
                  {agent.blockedCount}
                </span>
                <span className="text-zinc-600">blocked</span>
              </div>
            </div>

            {/* Policy summary */}
            <div className="rounded-lg border border-[rgba(20,241,149,0.06)] bg-[rgba(20,241,149,0.02)] p-2.5">
              <div className="mb-1.5 flex items-center gap-1 text-[9px] font-[var(--font-display)] uppercase tracking-[0.15em] text-zinc-500">
                <Shield className="size-2.5" />
                POLICY
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div>
                  <div className="text-zinc-600">Max/tx</div>
                  <div className="font-[var(--font-mono)] text-zinc-300">
                    ${agent.policy.maxPerTransaction}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-600">Daily</div>
                  <div className="font-[var(--font-mono)] text-zinc-300">
                    ${agent.policy.dailyCap}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-0.5 text-zinc-600">
                    <List className="size-2.5" />
                    WL
                  </div>
                  <div className="font-[var(--font-mono)] text-zinc-300">
                    {agent.policy.whitelistedRecipients.length > 0
                      ? agent.policy.whitelistedRecipients.length
                      : 'Any'}
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 pt-1">
              {isFrozen ? (
                <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    size="sm"
                    className="w-full border-0 bg-[rgba(0,212,255,0.15)] font-[var(--font-mono)] text-[11px] uppercase tracking-wider text-[#00d4ff] hover:bg-[rgba(0,212,255,0.25)]"
                    onClick={() => unfreezeAgent(agent.id)}
                  >
                    <ShieldOff className="size-3.5" />
                    UNFREEZE
                  </Button>
                </motion.div>
              ) : (
                <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <button
                    className="btn-neon-red w-full rounded-lg px-4 py-2 font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-white"
                    onClick={() => freezeAgent(agent.id)}
                    style={{
                      animation: 'freeze-pulse 3s ease-in-out infinite',
                    }}
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      <Shield className="size-3.5" />
                      FREEZE
                    </span>
                  </button>
                </motion.div>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="text-zinc-600 hover:text-zinc-400 hover:bg-transparent"
                onClick={() => resetAgent(agent.id)}
              >
                <RotateCcw className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
