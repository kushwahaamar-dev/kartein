'use client';

import { motion } from 'framer-motion';
import {
  Shield,
  ShieldOff,
  RotateCcw,
  Wallet,
  Ban,
  CheckCircle2,
  Lock,
  List,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useStore } from '@/lib/store';
import type { Agent } from '@/lib/types';

function truncateAddress(address: string): string {
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function getBudgetColor(percentage: number): string {
  if (percentage >= 90) return 'text-red-400';
  if (percentage >= 70) return 'text-yellow-400';
  return 'text-emerald-400';
}

function getProgressIndicatorStyle(percentage: number): string {
  if (percentage >= 90) return '[&_[data-slot=progress-indicator]]:bg-red-500';
  if (percentage >= 70) return '[&_[data-slot=progress-indicator]]:bg-yellow-500';
  return '[&_[data-slot=progress-indicator]]:bg-emerald-500';
}

const statusConfig = {
  active: {
    label: 'Active',
    className: 'bg-emerald-500/15 text-emerald-400',
    icon: CheckCircle2,
  },
  frozen: {
    label: 'Frozen',
    className: 'bg-red-500/15 text-red-400',
    icon: Lock,
  },
  paused: {
    label: 'Paused',
    className: 'bg-yellow-500/15 text-yellow-400',
    icon: Ban,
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
  const dailyPercentage = agent.policy.dailyCap > 0 ? (agent.dailySpent / agent.policy.dailyCap) * 100 : 0;
  const StatusIcon = statusConfig[agent.status].icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        className={`border-0 bg-zinc-900/80 ring-zinc-800/60 transition-all duration-300 ${
          isFrozen ? 'ring-2 ring-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : ''
        }`}
      >
        {/* Frozen overlay effect */}
        {isFrozen && (
          <div className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-red-500/[0.03]" />
        )}

        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <StatusIcon className={`size-4 ${statusConfig[agent.status].className.split(' ')[1]}`} />
              <CardTitle className="text-base text-zinc-100">{agent.name}</CardTitle>
            </div>
            <Badge className={`text-[10px] ${statusConfig[agent.status].className}`}>
              {statusConfig[agent.status].label}
            </Badge>
          </div>
          <CardDescription className="text-xs text-zinc-500">
            {agent.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Wallet Address */}
          <div className="flex items-center gap-2 text-xs">
            <Wallet className="size-3.5 text-zinc-500" />
            <span className="font-mono text-zinc-400">{truncateAddress(agent.walletAddress)}</span>
          </div>

          {/* Budget Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Total Budget</span>
              <span className={`tabular-nums font-medium ${getBudgetColor(budgetPercentage)}`}>
                ${agent.spent.toFixed(2)} / ${agent.budget.toLocaleString()}
              </span>
            </div>
            <Progress
              value={Math.min(budgetPercentage, 100)}
              className={`h-1.5 [&_[data-slot=progress-track]]:bg-zinc-800 ${getProgressIndicatorStyle(budgetPercentage)}`}
            />
          </div>

          {/* Daily Spending */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Daily Spending</span>
              <span className={`tabular-nums font-medium ${getBudgetColor(dailyPercentage)}`}>
                ${agent.dailySpent.toFixed(2)} / ${agent.policy.dailyCap.toLocaleString()}
              </span>
            </div>
            <Progress
              value={Math.min(dailyPercentage, 100)}
              className={`h-1.5 [&_[data-slot=progress-track]]:bg-zinc-800 ${getProgressIndicatorStyle(dailyPercentage)}`}
            />
          </div>

          {/* Transaction Stats */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-400/60" />
              <span className="tabular-nums text-zinc-300">{agent.transactionCount - agent.blockedCount}</span>
              <span className="text-zinc-500">approved</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Ban className="size-3.5 text-red-400/60" />
              <span className="tabular-nums text-zinc-300">{agent.blockedCount}</span>
              <span className="text-zinc-500">blocked</span>
            </div>
          </div>

          {/* Policy Summary */}
          <div className="rounded-lg bg-zinc-800/40 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
              <Shield className="size-3" />
              Policy Rules
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Max/tx</span>
                <span className="tabular-nums text-zinc-300">${agent.policy.maxPerTransaction}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Daily cap</span>
                <span className="tabular-nums text-zinc-300">${agent.policy.dailyCap}</span>
              </div>
              <div className="flex items-center justify-between col-span-2">
                <div className="flex items-center gap-1">
                  <List className="size-3 text-zinc-500" />
                  <span className="text-zinc-500">Whitelist</span>
                </div>
                <span className="tabular-nums text-zinc-300">
                  {agent.policy.whitelistedRecipients.length > 0
                    ? `${agent.policy.whitelistedRecipients.length} addresses`
                    : 'Any recipient'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-1">
            {isFrozen ? (
              <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300"
                  onClick={() => unfreezeAgent(agent.id)}
                >
                  <ShieldOff className="size-3.5" />
                  Unfreeze Agent
                </Button>
              </motion.div>
            ) : (
              <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => freezeAgent(agent.id)}
                >
                  <Shield className="size-3.5" />
                  Freeze Agent
                </Button>
              </motion.div>
            )}
            <Button
              variant="secondary"
              size="sm"
              className="bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-300"
              onClick={() => resetAgent(agent.id)}
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
