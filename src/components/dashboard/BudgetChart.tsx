'use client';

import { useMemo } from 'react';
import { Activity } from 'lucide-react';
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
    <div className="glass rounded-lg border border-[rgba(20,241,149,0.15)] px-3 py-2 shadow-2xl">
      <p className="mb-1.5 font-[var(--font-mono)] text-[10px] text-zinc-500">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-6 text-[11px]">
          <div className="flex items-center gap-1.5">
            <div
              className="size-2 rounded-full"
              style={{
                backgroundColor: entry.color,
                boxShadow: `0 0 4px ${entry.color}`,
              }}
            />
            <span className="text-zinc-400">
              {entry.dataKey === 'cumulativeSpent'
                ? 'Cumulative'
                : entry.dataKey === 'approved'
                  ? 'Approved'
                  : 'Blocked'}
            </span>
          </div>
          <span className="font-[var(--font-mono)] font-medium text-zinc-100">
            {entry.dataKey === 'cumulativeSpent'
              ? `$${entry.value.toFixed(2)}`
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Custom legend ── */
function CustomLegend() {
  const items = [
    { label: 'Cumulative Spent', color: '#14f195' },
    { label: 'Approved', color: '#00d4ff' },
    { label: 'Blocked', color: '#ff3366' },
  ];

  return (
    <div className="flex items-center justify-center gap-4 pt-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5 text-[10px]">
          <div
            className="size-2 rounded-full"
            style={{
              backgroundColor: item.color,
              boxShadow: `0 0 4px ${item.color}`,
            }}
          />
          <span className="font-[var(--font-mono)] text-zinc-500">{item.label}</span>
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
      <div className="data-panel flex h-[300px] flex-col items-center justify-center gap-2">
        <div className="font-[var(--font-mono)] text-sm text-zinc-600">
          <span className="text-[#14f195]/40">&gt;</span>{' '}
          <span className="terminal-cursor">AWAITING DATA STREAM...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="data-panel overflow-hidden">
      {/* Header */}
      <div className="data-panel-header flex items-center gap-2 px-4 py-2.5">
        <Activity className="size-3.5 text-[#14f195]/60" />
        <h3 className="text-xs font-[var(--font-display)] uppercase tracking-[0.15em] text-zinc-300">
          SPENDING ANALYTICS
        </h3>
      </div>

      <div className="p-4" style={{ background: '#030712' }}>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id="spentGradientCyber" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14f195" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#14f195" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(20,241,149,0.06)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: '#3f3f46', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(20,241,149,0.1)' }}
              interval="preserveStartEnd"
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#3f3f46', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `$${v}`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#3f3f46', fontSize: 9, fontFamily: 'var(--font-mono)' }}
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
              stroke="#14f195"
              strokeWidth={2}
              fill="url(#spentGradientCyber)"
              dot={false}
              activeDot={{
                r: 4,
                fill: '#14f195',
                stroke: '#030712',
                strokeWidth: 2,
                style: { filter: 'drop-shadow(0 0 4px rgba(20,241,149,0.6))' },
              }}
              style={{ filter: 'drop-shadow(0 0 3px rgba(20,241,149,0.3))' }}
            />
            <Bar
              yAxisId="right"
              dataKey="approved"
              fill="#00d4ff"
              opacity={0.6}
              radius={[2, 2, 0, 0]}
              barSize={6}
            />
            <Bar
              yAxisId="right"
              dataKey="blocked"
              fill="#ff3366"
              opacity={0.6}
              radius={[2, 2, 0, 0]}
              barSize={6}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
