'use client';

import {
  Shield,
  ShieldOff,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useStore } from '@/lib/store';
import type { Agent } from '@/lib/types';

function truncateAddress(address: string): string {
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

const statusConfig = {
  active: {
    label: 'Active',
    badgeClass:
      'border-[#059669]/30 bg-transparent text-[#059669] hover:bg-transparent',
  },
  frozen: {
    label: 'Frozen',
    badgeClass:
      'border-[#ef4444]/30 bg-transparent text-[#ef4444] hover:bg-transparent',
  },
  paused: {
    label: 'Paused',
    badgeClass:
      'border-[#a1a1aa]/30 bg-transparent text-[#a1a1aa] hover:bg-transparent',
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
  const budgetPct = agent.budget > 0 ? Math.min((agent.spent / agent.budget) * 100, 100) : 0;
  const dailyPct =
    agent.policy.dailyCap > 0
      ? Math.min((agent.dailySpent / agent.policy.dailyCap) * 100, 100)
      : 0;

  return (
    <Card
      className={`border-[#e4e4e7] bg-white shadow-none transition-colors ${
        isFrozen ? 'border-[#ef4444]/40' : ''
      }`}
    >
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#f4f4f5] px-4 py-3">
          <span className="text-sm font-medium text-[#09090b]">{agent.name}</span>
          <Badge
            variant="outline"
            className={`rounded-full px-2 py-0 text-[10px] font-medium ${statusConfig[agent.status].badgeClass}`}
          >
            {statusConfig[agent.status].label}
          </Badge>
        </div>

        <div className={`space-y-3 px-4 py-3 ${isFrozen ? 'opacity-50' : ''}`}>
          {/* Wallet */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <Wallet className="h-3 w-3 text-[#a1a1aa]" />
            <span className="font-mono text-[#a1a1aa]">
              {truncateAddress(agent.walletAddress)}
            </span>
          </div>

          {/* Budget bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-medium uppercase tracking-wider text-[#a1a1aa]">
                Budget
              </span>
              <span className="font-mono text-[#71717a]">
                ${agent.spent.toFixed(2)}{' '}
                <span className="text-[#a1a1aa]">/ ${agent.budget}</span>
              </span>
            </div>
            <Progress
              value={budgetPct}
              className="h-1 bg-[#f4f4f5] [&>div]:bg-[#09090b]"
            />
          </div>

          {/* Daily bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-medium uppercase tracking-wider text-[#a1a1aa]">
                Daily
              </span>
              <span className="font-mono text-[#71717a]">
                ${agent.dailySpent.toFixed(2)}{' '}
                <span className="text-[#a1a1aa]">/ ${agent.policy.dailyCap}</span>
              </span>
            </div>
            <Progress
              value={dailyPct}
              className="h-1 bg-[#f4f4f5] [&>div]:bg-[#09090b]"
            />
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-4 text-[11px]">
            <div className="flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#059669]" />
              <span className="font-mono text-[#71717a]">
                {agent.transactionCount - agent.blockedCount}
              </span>
              <span className="text-[#a1a1aa]">approved</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
              <span className="font-mono text-[#71717a]">
                {agent.blockedCount}
              </span>
              <span className="text-[#a1a1aa]">blocked</span>
            </div>
          </div>

          {/* Policy summary */}
          <div className="rounded-lg border border-[#f4f4f5] bg-[#fafafa] p-2.5">
            <div className="mb-1.5 flex items-center gap-1 text-[9px] font-medium uppercase tracking-wider text-[#a1a1aa]">
              <Shield className="h-2.5 w-2.5" />
              Policy
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px]">
              <div>
                <div className="text-[#a1a1aa]">Max/tx</div>
                <div className="font-mono font-medium text-[#09090b]">
                  ${agent.policy.maxPerTransaction}
                </div>
              </div>
              <div>
                <div className="text-[#a1a1aa]">Daily</div>
                <div className="font-mono font-medium text-[#09090b]">
                  ${agent.policy.dailyCap}
                </div>
              </div>
              <div>
                <div className="text-[#a1a1aa]">Whitelist</div>
                <div className="font-mono font-medium text-[#09090b]">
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
              <Button
                size="sm"
                variant="outline"
                className="flex-1 border-[#059669]/30 text-[#059669] hover:bg-[#059669]/5 hover:text-[#059669]"
                onClick={() => unfreezeAgent(agent.id)}
              >
                <ShieldOff className="mr-1 h-3.5 w-3.5" />
                Unfreeze
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="flex-1 border-[#ef4444]/30 text-[#ef4444] hover:bg-[#ef4444]/5 hover:text-[#ef4444]"
                onClick={() => freezeAgent(agent.id)}
              >
                <Shield className="mr-1 h-3.5 w-3.5" />
                Freeze
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-[#a1a1aa] hover:text-[#71717a]"
              onClick={() => resetAgent(agent.id)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
