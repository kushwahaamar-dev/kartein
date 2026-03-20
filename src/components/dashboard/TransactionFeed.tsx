'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ShieldCheck, ShieldX, Inbox } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/lib/store';
import type { Transaction } from '@/lib/types';

function formatRelativeTime(timestamp: string): string {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  const diff = Math.max(0, now - then);
  const seconds = Math.floor(diff / 1000);

  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function truncateSignature(sig: string): string {
  return `${sig.slice(0, 8)}...${sig.slice(-4)}`;
}

function TransactionRow({ tx, isNew }: { tx: Transaction; isNew: boolean }) {
  const [relativeTime, setRelativeTime] = useState(formatRelativeTime(tx.timestamp));

  useEffect(() => {
    const interval = setInterval(() => {
      setRelativeTime(formatRelativeTime(tx.timestamp));
    }, 5000);
    return () => clearInterval(interval);
  }, [tx.timestamp]);

  const isApproved = tx.status === 'approved';

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, height: 0 }}
      animate={{
        opacity: 1,
        y: 0,
        height: 'auto',
        backgroundColor: isNew
          ? isApproved
            ? 'rgba(16, 185, 129, 0.08)'
            : 'rgba(239, 68, 68, 0.08)'
          : 'transparent',
      }}
      transition={{
        duration: 0.3,
        height: { duration: 0.2 },
        backgroundColor: { duration: 1.5 },
      }}
      className="border-b border-zinc-800/60 px-4 py-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {/* Status icon */}
          <div className={`mt-0.5 shrink-0 rounded-full p-1.5 ${
            isApproved ? 'bg-emerald-500/10' : 'bg-red-500/10'
          }`}>
            {isApproved ? (
              <ShieldCheck className="size-4 text-emerald-400" />
            ) : (
              <ShieldX className="size-4 text-red-400" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            {/* Top line: Status + Agent + Amount */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                className={`text-[10px] font-semibold tracking-wider uppercase ${
                  isApproved
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-red-500/15 text-red-400'
                }`}
              >
                {isApproved ? 'APPROVED' : 'BLOCKED'}
              </Badge>
              <span className="text-sm font-medium text-zinc-200">
                {tx.agentName}
              </span>
              <span className="text-sm font-semibold tabular-nums text-white">
                ${tx.amount.toFixed(2)}
              </span>
              <span className="text-xs text-zinc-500">USDC</span>
            </div>

            {/* Second line: Recipient + Category */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-zinc-400">
                to{' '}
                <span className="font-mono text-zinc-300">
                  {truncateAddress(tx.recipient)}
                </span>
                {tx.recipientLabel && (
                  <span className="ml-1 text-zinc-500">({tx.recipientLabel})</span>
                )}
              </span>
              <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 text-[10px]">
                {tx.category}
              </Badge>
            </div>

            {/* Violation reason (blocked only) */}
            {!isApproved && tx.violationMessage && (
              <p className="text-xs text-red-400/90 leading-relaxed">
                {tx.violationMessage}
              </p>
            )}

            {/* Tx signature (approved only) */}
            {isApproved && tx.txSignature && (
              <a
                href={`https://explorer.solana.com/tx/${tx.txSignature}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-400/70 hover:text-blue-400 transition-colors font-mono"
              >
                {truncateSignature(tx.txSignature)}
                <ExternalLink className="size-3" />
              </a>
            )}
          </div>
        </div>

        {/* Timestamp */}
        <span className="shrink-0 text-[11px] text-zinc-500 tabular-nums">
          {relativeTime}
        </span>
      </div>
    </motion.div>
  );
}

export function TransactionFeed() {
  const transactions = useStore((s) => s.transactions);
  const prevCountRef = useRef(0);
  const [newTxIds, setNewTxIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (transactions.length > prevCountRef.current) {
      const newCount = transactions.length - prevCountRef.current;
      const newIds = new Set(transactions.slice(0, newCount).map((t) => t.id));
      setNewTxIds(newIds);

      const timeout = setTimeout(() => {
        setNewTxIds(new Set());
      }, 1500);

      return () => clearTimeout(timeout);
    }
    prevCountRef.current = transactions.length;
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-zinc-800/60 bg-zinc-950/50 text-center">
        <div className="rounded-full bg-zinc-900 p-4">
          <Inbox className="size-8 text-zinc-600" />
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-400">No transactions yet</p>
          <p className="mt-1 text-xs text-zinc-600">
            Start the demo to see live transactions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-zinc-950/50">
      <div className="flex items-center justify-between border-b border-zinc-800/60 px-4 py-3">
        <h3 className="text-sm font-semibold text-zinc-200">Live Transaction Feed</h3>
        <span className="text-xs tabular-nums text-zinc-500">
          {transactions.length} total
        </span>
      </div>
      <ScrollArea className="h-[400px]">
        <AnimatePresence initial={false}>
          {transactions.map((tx) => (
            <TransactionRow
              key={tx.id}
              tx={tx}
              isNew={newTxIds.has(tx.id)}
            />
          ))}
        </AnimatePresence>
      </ScrollArea>
    </div>
  );
}
