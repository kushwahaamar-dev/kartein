'use client';

import { useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useStore } from '@/lib/store';
import type { Transaction } from '@/lib/types';

interface ChartDataPoint {
  time: string;
  cumulativeSpent: number;
  approved: number;
  blocked: number;
}

function buildChartData(transactions: Transaction[]): ChartDataPoint[] {
  if (transactions.length === 0) return [];

  // Process transactions in chronological order (oldest first)
  const sorted = [...transactions].reverse();

  // Group into time buckets (every ~10 transactions or by time)
  const bucketSize = Math.max(1, Math.floor(sorted.length / 30));
  const data: ChartDataPoint[] = [];
  let cumulativeSpent = 0;

  for (let i = 0; i < sorted.length; i += bucketSize) {
    const bucket = sorted.slice(i, i + bucketSize);
    let approvedCount = 0;
    let blockedCount = 0;

    for (const tx of bucket) {
      if (tx.status === 'approved') {
        cumulativeSpent += tx.amount;
        approvedCount++;
      } else {
        blockedCount++;
      }
    }

    const timestamp = new Date(bucket[0].timestamp);
    const timeLabel = timestamp.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    data.push({
      time: timeLabel,
      cumulativeSpent: Math.round(cumulativeSpent * 100) / 100,
      approved: approvedCount,
      blocked: blockedCount,
    });
  }

  return data;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
  }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 shadow-xl">
      <p className="mb-1.5 text-[11px] text-zinc-400">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div
              className="size-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-zinc-300">
              {entry.dataKey === 'cumulativeSpent'
                ? 'Cumulative'
                : entry.dataKey === 'approved'
                  ? 'Approved'
                  : 'Blocked'}
            </span>
          </div>
          <span className="tabular-nums font-medium text-zinc-100">
            {entry.dataKey === 'cumulativeSpent'
              ? `$${entry.value.toFixed(2)}`
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BudgetChart() {
  const transactions = useStore((s) => s.transactions);

  const chartData = useMemo(() => buildChartData(transactions), [transactions]);

  if (chartData.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-xl border border-zinc-800/60 bg-zinc-950/50">
        <p className="text-sm text-zinc-600">Chart data will appear when transactions start flowing.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800/60 bg-zinc-950/50 p-4">
      <h3 className="mb-4 text-sm font-semibold text-zinc-200">Spending & Activity</h3>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="spentGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#27272a"
            vertical={false}
          />
          <XAxis
            dataKey="time"
            tick={{ fill: '#71717a', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: '#27272a' }}
            interval="preserveStartEnd"
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: '#71717a', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => `$${v}`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#71717a', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }}
            formatter={(value: string) => {
              const labels: Record<string, string> = {
                cumulativeSpent: 'Cumulative Spent',
                approved: 'Approved',
                blocked: 'Blocked',
              };
              return labels[value] || value;
            }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="cumulativeSpent"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#spentGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#10b981', stroke: '#0a0a0a', strokeWidth: 2 }}
          />
          <Bar
            yAxisId="right"
            dataKey="approved"
            fill="#3b82f6"
            opacity={0.7}
            radius={[2, 2, 0, 0]}
            barSize={8}
          />
          <Bar
            yAxisId="right"
            dataKey="blocked"
            fill="#ef4444"
            opacity={0.7}
            radius={[2, 2, 0, 0]}
            barSize={8}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
