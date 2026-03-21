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
import { Card } from '@/components/ui/card';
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
    <div className="rounded-lg border border-[#e4e4e7] bg-white px-3 py-2 shadow-sm">
      <p className="mb-1.5 font-mono text-[10px] text-[#a1a1aa]">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-6 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-[#71717a]">
              {entry.dataKey === 'cumulativeSpent'
                ? 'Spent'
                : entry.dataKey === 'approved'
                  ? 'Approved'
                  : 'Blocked'}
            </span>
          </div>
          <span className="font-mono font-medium text-[#09090b]">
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
    { label: 'Approved', color: '#059669' },
    { label: 'Blocked', color: '#ef4444' },
  ];

  return (
    <div className="flex items-center justify-center gap-4 pt-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5 text-[10px]">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-[#a1a1aa]">{item.label}</span>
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
      <Card className="flex h-[300px] flex-col items-center justify-center gap-2 border-[#e4e4e7] bg-white shadow-none">
        <p className="text-sm text-[#a1a1aa]">No data yet</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-[#e4e4e7] bg-white shadow-none">
      {/* Header */}
      <div className="border-b border-[#e4e4e7] px-4 py-3">
        <h3 className="text-sm font-medium text-[#09090b]">Spending</h3>
      </div>

      <div className="p-4">
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id="spentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#09090b" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#09090b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#f4f4f5"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: '#a1a1aa', fontSize: 9 }}
              tickLine={false}
              axisLine={{ stroke: '#e4e4e7' }}
              interval="preserveStartEnd"
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#a1a1aa', fontSize: 9 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `$${v}`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#a1a1aa', fontSize: 9 }}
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
              fill="#059669"
              opacity={0.7}
              radius={[2, 2, 0, 0]}
              barSize={5}
            />
            <Bar
              yAxisId="right"
              dataKey="blocked"
              fill="#ef4444"
              opacity={0.7}
              radius={[2, 2, 0, 0]}
              barSize={5}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
