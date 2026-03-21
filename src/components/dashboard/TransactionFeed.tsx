'use client';

import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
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

function TransactionRow({ tx, isFirst }: { tx: Transaction; isFirst: boolean }) {
  const [relativeTime, setRelativeTime] = useState(formatRelativeTime(tx.timestamp));

  useEffect(() => {
    const interval = setInterval(() => {
      setRelativeTime(formatRelativeTime(tx.timestamp));
    }, 5000);
    return () => clearInterval(interval);
  }, [tx.timestamp]);

  const isApproved = tx.status === 'approved';

  return (
    <div
      className={`px-4 py-3 transition-colors hover:bg-zinc-50 ${
        !isFirst ? 'border-t border-zinc-950/5' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          {/* Status dot */}
          <div className="mt-1.5 shrink-0">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                isApproved ? 'bg-emerald-500' : 'bg-red-500'
              }`}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            {/* Top line: status + agent + amount */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[10px] font-medium uppercase tracking-wider ${
                  isApproved ? 'text-emerald-600' : 'text-red-500'
                }`}
              >
                {isApproved ? 'APPROVED' : 'BLOCKED'}
              </span>
              <span className="text-sm font-medium text-zinc-950">
                {tx.agentName}
              </span>
              <span className="font-mono font-semibold tabular-nums text-zinc-950">
                ${tx.amount.toFixed(2)}
              </span>
              <span className="text-xs text-zinc-400">USDC</span>
            </div>

            {/* Second line: Recipient + Category */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-zinc-400">
                {truncateAddress(tx.recipient)}
              </span>
              {tx.recipientLabel && (
                <span className="text-xs text-zinc-400">
                  {tx.recipientLabel}
                </span>
              )}
              <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600">
                {tx.category}
              </span>
            </div>

            {/* Violation reason */}
            {!isApproved && tx.violationMessage && (
              <p className="text-xs text-red-500">
                {tx.violationMessage}
              </p>
            )}

            {/* Tx signature link + on-chain settlement status */}
            {isApproved && tx.txSignature && (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://explorer.solana.com/tx/${tx.txSignature}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400 underline-offset-2 transition-colors hover:text-zinc-600"
                >
                  {truncateSignature(tx.txSignature)}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
                {tx.metadata?.onChain === true && (
                  <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600">
                    On-chain
                  </span>
                )}
                {tx.metadata?.onChain === false && (
                  <span
                    className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 cursor-help"
                    title={typeof tx.metadata?.settlementError === 'string' ? tx.metadata.settlementError : 'On-chain settlement failed'}
                  >
                    Simulated
                  </span>
                )}
                {tx.metadata?.onChain === undefined && tx.metadata !== undefined && (
                  <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-500">
                    Settling...
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Timestamp */}
        <span className="mt-0.5 shrink-0 text-xs text-zinc-400">
          {relativeTime}
        </span>
      </div>
    </div>
  );
}

export function TransactionFeed() {
  const transactions = useStore((s) => s.transactions);

  if (transactions.length === 0) {
    return (
      <div className="flex h-[420px] flex-col items-center justify-center gap-1 rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
        <p className="text-sm text-zinc-400">No transactions yet</p>
        <p className="text-xs text-zinc-400">
          Start the demo to begin.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <h3 className="text-sm font-medium text-zinc-950">Transactions</h3>
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-600">
          {transactions.length}
        </span>
      </div>

      <div className="border-t border-zinc-950/5">
        <ScrollArea className="h-[420px]">
          {transactions.map((tx, i) => (
            <TransactionRow key={tx.id} tx={tx} isFirst={i === 0} />
          ))}
        </ScrollArea>
      </div>
    </div>
  );
}
