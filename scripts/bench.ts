import { performance } from 'node:perf_hooks';
import { checkPolicy, computeVaultStats } from '../src/lib/policy-engine';
import type { Agent, Transaction } from '../src/lib/types';

function makeAgent(whitelistSize: number, blocklistSize: number, timeEnabled: boolean): Agent {
  const whitelist = Array.from({ length: whitelistSize }, (_, i) => `RecipientAddr${String(i).padStart(32, '0')}`);
  const blocklist = Array.from({ length: blocklistSize }, (_, i) => `BlockedAddrXX${String(i).padStart(32, '0')}`);
  return {
    id: 'bench-agent',
    name: 'Bench Agent',
    description: 'Benchmark agent',
    walletAddress: 'BenchWallet111111111111111111111111111111',
    budget: 100000,
    spent: 1000,
    dailySpent: 50,
    lastResetDate: '2026-03-21',
    status: 'active',
    policy: {
      id: 'bench-policy',
      maxPerTransaction: 100,
      dailyCap: 5000,
      whitelistedRecipients: whitelist,
      blockedRecipients: blocklist,
      categoryLimits: { suspicious: 0, compute: 50, api: 100 },
      timeRestrictions: {
        enabled: timeEnabled,
        allowedHoursStart: 0,
        allowedHoursEnd: 24,
        timezone: 'UTC',
      },
    },
    createdAt: '2026-03-21T00:00:00.000Z',
    transactionCount: 10,
    blockedCount: 1,
  };
}

function stats(samples: number[]) {
  const sorted = [...samples].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return {
    runs: samples.length,
    median,
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
}

function bench(name: string, iterations: number, runs: number, fn: () => number) {
  // Warmup
  for (let i = 0; i < Math.min(iterations, 2000); i++) fn();

  const msPerRun: number[] = [];
  let sink = 0;
  for (let r = 0; r < runs; r++) {
    const t0 = performance.now();
    for (let i = 0; i < iterations; i++) {
      sink += fn();
    }
    msPerRun.push(performance.now() - t0);
  }
  const s = stats(msPerRun);
  const nsPerOp = (s.median * 1e6) / iterations;
  console.log(
    `${name}: median=${s.median.toFixed(2)}ms (min=${s.min.toFixed(2)}ms, max=${s.max.toFixed(2)}ms, runs=${s.runs}, iters=${iterations}) => ${nsPerOp.toFixed(1)} ns/op [sink=${sink}]`
  );
}

const smallAgent = makeAgent(5, 1, false);
const smallTarget = smallAgent.policy.whitelistedRecipients[4]; // worst-case hit

const largeAgent = makeAgent(500, 200, false);
const largeTarget = largeAgent.policy.whitelistedRecipients[499]; // worst-case hit

const timeAgent = makeAgent(5, 1, true);
const timeTarget = timeAgent.policy.whitelistedRecipients[4];

console.log('=== Kartein Policy Engine Benchmark ===');
bench('checkPolicy (small list: 5 wl / 1 bl, time off)', 200_000, 11, () => {
  return checkPolicy(smallAgent, 12.5, smallTarget, 'api').approved ? 1 : 0;
});

bench('checkPolicy (large list: 500 wl / 200 bl, time off)', 100_000, 11, () => {
  return checkPolicy(largeAgent, 12.5, largeTarget, 'api').approved ? 1 : 0;
});

bench('checkPolicy (small list: 5 wl / 1 bl, time on)', 200_000, 11, () => {
  return checkPolicy(timeAgent, 12.5, timeTarget, 'api').approved ? 1 : 0;
});

bench('checkPolicy (small list: 5 wl / 1 bl, time on, hour injected)', 200_000, 11, () => {
  return checkPolicy(timeAgent, 12.5, timeTarget, 'api', 12).approved ? 1 : 0;
});

// Benchmark vault stats computation (mirrors store.ts getStats)
const today = new Date().toISOString().split('T')[0];
const agents: Agent[] = Array.from({ length: 50 }, (_, i) => ({
  ...smallAgent,
  id: `agent-${i}`,
  status: i % 5 === 0 ? 'frozen' : 'active',
}));
const txs: Transaction[] = Array.from({ length: 5000 }, (_, i) => ({
  id: `tx-${i}`,
  agentId: `agent-${i % 50}`,
  agentName: 'Bench Agent',
  amount: 5,
  recipient: smallTarget,
  category: 'api',
  status: i % 4 === 0 ? 'blocked' : 'approved',
  timestamp: i < 2500 ? `${today}T12:00:00.000Z` : '2026-03-20T12:00:00.000Z',
}));

function legacyGetStats(agentList: Agent[], txList: Transaction[]) {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTxs = txList.filter((t) => t.timestamp.startsWith(todayStr));
  const totalSpent = agentList.reduce((sum, a) => sum + a.spent, 0);
  const totalBudget = agentList.reduce((sum, a) => sum + a.budget, 0);
  const activeAgents = agentList.filter((a) => a.status === 'active').length;
  const frozenAgents = agentList.filter((a) => a.status === 'frozen').length;
  const approvedToday = todayTxs.filter((t) => t.status === 'approved').length;
  const blockedToday = todayTxs.filter((t) => t.status === 'blocked').length;
  const totalToday = approvedToday + blockedToday;
  return {
    totalDeposited: totalBudget,
    totalSpent,
    totalBlocked: txList.filter((t) => t.status === 'blocked').length,
    activeAgents,
    frozenAgents,
    transactionsToday: totalToday,
    blockedToday,
    approvalRate: totalToday > 0 ? (approvedToday / totalToday) * 100 : 100,
  };
}

bench('getStats legacy (50 agents, 5000 txs)', 5_000, 11, () => {
  return legacyGetStats(agents, txs).transactionsToday;
});

bench('computeVaultStats single-pass (50 agents, 5000 txs)', 5_000, 11, () => {
  return computeVaultStats(agents, txs).transactionsToday;
});
