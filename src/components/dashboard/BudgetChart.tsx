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

  const sorted = [...transactions].reverse();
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
    <div className="rounded-lg bg-white px-3 py-2 shadow-lg ring-1 ring-zinc-950/[0.06]">
      <p className="mb-1.5 font-mono text-[10px] text-zinc-400">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-6 text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-zinc-400">
              {entry.dataKey === 'cumulativeSpent'
                ? 'Spent'
                : entry.dataKey === 'approved'
                  ? 'Approved'
                  : 'Blocked'}
            </span>
          </div>
          <span className="font-mono font-medium text-zinc-950">
            {entry.dataKey === 'cumulativeSpent'
              ? `$${entry.value.toFixed(2)}`
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function CustomLegend() {
  const items = [
    { label: 'Cumulative Spent', color: '#09090b' },
    { label: 'Approved', color: '#10b981' },
    { label: 'Blocked', color: '#f87171' },
  ];

  return (
    <div className="flex items-center justify-center gap-4 pt-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5 text-[10px]">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-zinc-400">{item.label}</span>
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
      <div className="flex h-[300px] flex-col items-center justify-center rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
        <p className="text-sm text-zinc-400">No data yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
      {/* Header */}
      <div className="px-4 py-3">
        <h3 className="text-sm font-medium text-zinc-950">Spending</h3>
      </div>

      <div className="border-t border-zinc-950/5 p-4">
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id="spentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#09090b" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#09090b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="#f4f4f5"
              strokeDasharray="none"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `$${v}`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="cumulativeSpent"
              stroke="#09090b"
              strokeWidth={1.5}
              fill="url(#spentGradient)"
              dot={false}
              activeDot={{
                r: 3,
                fill: '#09090b',
                stroke: '#ffffff',
                strokeWidth: 2,
              }}
            />
            <Bar
              yAxisId="right"
              dataKey="approved"
              fill="#10b981"
              opacity={0.7}
              radius={[2, 2, 0, 0]}
              barSize={5}
            />
            <Bar
              yAxisId="right"
              dataKey="blocked"
              fill="#f87171"
              opacity={0.7}
              radius={[2, 2, 0, 0]}
              barSize={5}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
