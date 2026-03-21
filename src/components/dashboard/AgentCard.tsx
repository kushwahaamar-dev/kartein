'use client';

import { useStore } from '@/lib/store';
import type { Agent } from '@/lib/types';

function truncateAddress(address: string): string {
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const freezeAgent = useStore((s) => s.freezeAgent);
  const unfreezeAgent = useStore((s) => s.unfreezeAgent);
  const resetAgent = useStore((s) => s.resetAgent);

  const isFrozen = agent.status === 'frozen';
  const budgetPct = agent.budget > 0 ? Math.min((agent.spent / agent.budget) * 100, 100) : 0;
  const dailyPct =
    agent.policy.dailyCap > 0
      ? Math.min((agent.dailySpent / agent.policy.dailyCap) * 100, 100)
      : 0;

  const approvedCount = agent.transactionCount - agent.blockedCount;

  return (
    <div
      className={`rounded-xl bg-white ring-1 ${
        isFrozen ? 'ring-red-500/20' : 'ring-zinc-950/[0.06]'
      } ${isFrozen ? 'opacity-75' : ''}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-sm font-medium text-zinc-950">{agent.name}</span>
        {isFrozen ? (
          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-600 ring-1 ring-red-500/20">
            Frozen
          </span>
        ) : (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-600/20">
            Active
          </span>
        )}
      </div>

      <div className="border-t border-zinc-950/5 px-4 py-3 space-y-3">
        {/* Description */}
        <p className="text-xs text-zinc-500">{agent.description}</p>

        {/* Wallet */}
        <p className="font-mono text-xs text-zinc-400">
          {truncateAddress(agent.walletAddress)}
        </p>

        {/* Budget bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Budget
            </span>
            <span className="font-mono text-xs text-zinc-600">
              ${agent.spent.toFixed(2)} / ${agent.budget}
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetPct > 90 ? 'bg-red-500' : 'bg-zinc-950'
              }`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
        </div>

        {/* Daily bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Daily
            </span>
            <span className="font-mono text-xs text-zinc-600">
              ${agent.dailySpent.toFixed(2)} / ${agent.policy.dailyCap}
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                dailyPct > 90 ? 'bg-red-500' : 'bg-zinc-950'
              }`}
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <p className="text-xs text-zinc-400">
          {approvedCount} approved &middot; {agent.blockedCount} blocked
        </p>

        {/* Policy summary */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Max/tx</span>
            <span className="font-mono font-medium text-zinc-950">
              ${agent.policy.maxPerTransaction}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Daily cap</span>
            <span className="font-mono font-medium text-zinc-950">
              ${agent.policy.dailyCap}
            </span>
          </div>
          <div className="flex items-center justify-between col-span-2">
            <span className="text-zinc-400">Whitelist</span>
            <span className="font-mono font-medium text-zinc-950">
              {agent.policy.whitelistedRecipients.length > 0
                ? `${agent.policy.whitelistedRecipients.length} addresses`
                : 'Any'}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 pt-1">
          {isFrozen ? (
            <button
              onClick={() => unfreezeAgent(agent.id)}
              className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white active:translate-y-px"
            >
              Unfreeze
            </button>
          ) : (
            <button
              onClick={() => freezeAgent(agent.id)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-500 ring-1 ring-red-500/20 hover:bg-red-50 active:translate-y-px"
            >
              Freeze
            </button>
          )}
          <button
            onClick={() => resetAgent(agent.id)}
            className="text-xs text-zinc-400 hover:text-zinc-950 hover:bg-zinc-50 rounded-lg px-3 py-1.5 active:translate-y-px"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
