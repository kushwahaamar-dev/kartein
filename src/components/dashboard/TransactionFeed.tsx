'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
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

function TransactionRow({ tx }: { tx: Transaction }) {
  const [relativeTime, setRelativeTime] = useState(formatRelativeTime(tx.timestamp));

  useEffect(() => {
    const interval = setInterval(() => {
      setRelativeTime(formatRelativeTime(tx.timestamp));
    }, 5000);
    return () => clearInterval(interval);
  }, [tx.timestamp]);

  const isApproved = tx.status === 'approved';

  return (
    <div className="border-b border-[#f4f4f5] px-4 py-3 transition-colors hover:bg-[#fafafa]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          {/* Status dot */}
          <div className="mt-1.5 shrink-0">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                isApproved ? 'bg-[#059669]' : 'bg-[#ef4444]'
              }`}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            {/* Top line */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`font-mono text-[10px] font-medium uppercase ${
                  isApproved ? 'text-[#059669]' : 'text-[#ef4444]'
                }`}
              >
                {isApproved ? 'Approved' : 'Blocked'}
              </span>
              <span className="text-xs text-[#71717a]">
                {tx.agentName}
              </span>
              <span className="font-mono text-sm font-medium text-[#09090b] tabular-nums">
                ${tx.amount.toFixed(2)}
              </span>
            </div>

            {/* Second line: Recipient + Category */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-mono text-[#a1a1aa]">
                {truncateAddress(tx.recipient)}
              </span>
              {tx.recipientLabel && (
                <span className="text-[#a1a1aa]">({tx.recipientLabel})</span>
              )}
              <Badge
                variant="secondary"
                className="rounded border-0 bg-[#f4f4f5] px-1.5 py-0 font-mono text-[9px] text-[#71717a]"
              >
                {tx.category}
              </Badge>
            </div>

            {/* Violation reason */}
            {!isApproved && tx.violationMessage && (
              <p className="text-[11px] leading-relaxed text-[#ef4444]">
                {tx.violationMessage}
              </p>
            )}

            {/* Tx signature link */}
            {isApproved && tx.txSignature && (
              <a
                href={`https://explorer.solana.com/tx/${tx.txSignature}?cluster=devnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#a1a1aa] transition-colors hover:text-[#09090b]"
              >
                {truncateSignature(tx.txSignature)}
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
          </div>
        </div>

        {/* Timestamp */}
        <span className="mt-0.5 shrink-0 font-mono text-[10px] text-[#a1a1aa]">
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
      <Card className="flex h-[420px] flex-col items-center justify-center gap-2 border-[#e4e4e7] bg-white shadow-none">
        <p className="text-sm text-[#a1a1aa]">No transactions yet</p>
        <p className="text-xs text-[#d4d4d8]">
          Start the simulation to see live data.
        </p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-[#e4e4e7] bg-white shadow-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#e4e4e7] px-4 py-3">
        <h3 className="text-sm font-medium text-[#09090b]">Transactions</h3>
        <Badge
          variant="secondary"
          className="rounded bg-[#f4f4f5] font-mono text-[10px] text-[#71717a]"
        >
          {transactions.length}
        </Badge>
      </div>

      <ScrollArea className="h-[420px]">
        {transactions.map((tx) => (
          <TransactionRow key={tx.id} tx={tx} />
        ))}
      </ScrollArea>
    </Card>
  );
}
