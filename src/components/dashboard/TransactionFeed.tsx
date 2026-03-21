'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ShieldCheck, ShieldX } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/lib/store';
import type { Transaction } from '@/lib/types';

function formatRelativeTime(timestamp: string): string {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  const diff = Math.max(0, now - then);
  const seconds = Math.floor(diff / 1000);

  if (seconds < 5) return 'now';
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

function truncateAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}..${address.slice(-4)}`;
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
      initial={{ opacity: 0, x: -40, height: 0 }}
      animate={{
        opacity: 1,
        x: 0,
        height: 'auto',
      }}
      transition={{
        duration: 0.35,
        height: { duration: 0.2 },
        x: { type: 'spring', stiffness: 200, damping: 20 },
      }}
      className="relative"
    >
      {/* Flash border effect on new transactions */}
      {isNew && (
        <motion.div
          className={`absolute inset-0 z-10 pointer-events-none border-l-2 ${
            isApproved ? 'border-[#14f195]' : 'border-[#ff3366]'
          }`}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          style={{
            boxShadow: isApproved
              ? 'inset 0 0 20px rgba(20,241,149,0.15)'
              : 'inset 0 0 20px rgba(255,51,102,0.15)',
          }}
        />
      )}

      <div
        className="border-b border-[rgba(20,241,149,0.06)] px-4 py-2.5 transition-colors hover:bg-[rgba(20,241,149,0.02)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            {/* Status icon with glow */}
            <div className="mt-0.5 shrink-0">
              {isApproved ? (
                <ShieldCheck
                  className="size-4 text-[#14f195]"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(20,241,149,0.5))' }}
                />
              ) : (
                <ShieldX
                  className="size-4 text-[#ff3366]"
                  style={{ filter: 'drop-shadow(0 0 4px rgba(255,51,102,0.5))' }}
                />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              {/* Top line */}
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  className={`rounded px-1.5 py-0 text-[9px] font-[var(--font-mono)] font-bold tracking-wider uppercase border-0 ${
                    isApproved
                      ? 'bg-[rgba(20,241,149,0.12)] text-[#14f195]'
                      : 'bg-[rgba(255,51,102,0.12)] text-[#ff3366]'
                  }`}
                >
                  {isApproved ? 'APPROVED' : 'BLOCKED'}
                </Badge>
                <span className="text-xs font-medium text-zinc-300">
                  {tx.agentName}
                </span>
                <span className="font-[var(--font-mono)] text-sm font-bold text-white">
                  ${tx.amount.toFixed(2)}
                </span>
                <span className="font-[var(--font-mono)] text-[10px] text-zinc-600">USDC</span>
              </div>

              {/* Second line: Recipient + Category */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-zinc-500">
                  &rarr;{' '}
                  <span className="font-[var(--font-mono)] text-zinc-400">
                    {truncateAddress(tx.recipient)}
                  </span>
                  {tx.recipientLabel && (
                    <span className="ml-1 text-zinc-600">({tx.recipientLabel})</span>
                  )}
                </span>
                <Badge
                  className="rounded border-0 bg-[rgba(153,69,255,0.1)] px-1.5 py-0 text-[9px] font-[var(--font-mono)] text-[#9945ff]/70"
                >
                  {tx.category}
                </Badge>
              </div>

              {/* Violation reason */}
              {!isApproved && tx.violationMessage && (
                <p className="pl-0.5 text-[11px] text-[#ff3366]/80 leading-relaxed">
                  {tx.violationMessage}
                </p>
              )}

              {/* Tx signature link */}
              {isApproved && tx.txSignature && (
                <a
                  href={`https://explorer.solana.com/tx/${tx.txSignature}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-[var(--font-mono)] text-[#00d4ff]/50 hover:text-[#00d4ff] transition-colors"
                >
                  {truncateSignature(tx.txSignature)}
                  <ExternalLink className="size-2.5" />
                </a>
              )}
            </div>
          </div>

          {/* Timestamp */}
          <span className="shrink-0 font-[var(--font-mono)] text-[10px] text-zinc-600 mt-0.5">
            {relativeTime}
          </span>
        </div>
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

      prevCountRef.current = transactions.length;
      return () => clearTimeout(timeout);
    }
    prevCountRef.current = transactions.length;
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="data-panel flex h-[420px] flex-col items-center justify-center gap-4 text-center">
        <div className="font-[var(--font-mono)] text-sm text-zinc-600">
          <span className="text-[#14f195]/40">&gt;</span>{' '}
          <span className="terminal-cursor">AWAITING TRANSACTIONS...</span>
        </div>
        <p className="text-[11px] text-zinc-700">
          Start the simulation to see live data.
        </p>
      </div>
    );
  }

  return (
    <div className="data-panel overflow-hidden">
      {/* Header */}
      <div className="data-panel-header flex items-center justify-between px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="size-1.5 rounded-full bg-[#14f195] status-live" />
          <h3 className="text-xs font-[var(--font-display)] uppercase tracking-[0.15em] text-zinc-300">
            LIVE FEED
          </h3>
        </div>
        <span className="font-[var(--font-mono)] text-[10px] text-zinc-600">
          {transactions.length} total
        </span>
      </div>

      <ScrollArea className="h-[420px]">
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
