import { describe, it, expect } from 'vitest';
import { checkPolicy, computeVaultStats } from '../policy-engine';
import { GET as healthGET } from '../../app/api/health/route';
import { POST as policyPOST } from '../../app/api/policy/route';
import { NextRequest } from 'next/server';
import type { Agent, Transaction } from '../types';

// Deterministic seeded PRNG (Mulberry32) for reproducible property-based tests
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randFloat(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(randFloat(rng, min, max + 1));
}

function makeRandomAgent(rng: () => number, overrides: Partial<Agent> = {}): Agent {
  const budget = Math.round(randFloat(rng, 10, 5000) * 100) / 100;
  const spent = Math.round(randFloat(rng, 0, budget) * 100) / 100;
  const dailyCap = Math.round(randFloat(rng, 5, budget) * 100) / 100;
  const dailySpent = Math.round(randFloat(rng, 0, dailyCap) * 100) / 100;
  const maxPerTransaction = Math.round(randFloat(rng, 1, dailyCap) * 100) / 100;

  return {
    id: `agent-${randInt(rng, 1, 9999)}`,
    name: 'Prop Agent',
    description: 'Property test agent',
    walletAddress: 'PropWallet11111111111111111111111111111111',
    budget,
    spent,
    dailySpent,
    lastResetDate: '2026-03-21',
    status: 'active',
    policy: {
      id: 'prop-policy',
      maxPerTransaction,
      dailyCap,
      whitelistedRecipients: [],
      blockedRecipients: [],
      categoryLimits: {},
      timeRestrictions: {
        enabled: false,
        allowedHoursStart: 0,
        allowedHoursEnd: 24,
        timezone: 'UTC',
      },
    },
    createdAt: '2026-03-21T00:00:00.000Z',
    transactionCount: 0,
    blockedCount: 0,
    ...overrides,
  };
}

const ADDR_POOL = Array.from({ length: 40 }, (_, i) => `Addr${String(i).padStart(36, '0')}`);
const CATEGORIES = ['api', 'compute', 'data', 'services', 'suspicious', 'infra'];

describe('Property-Based & Bug-History Tests', () => {
  it('P1 (Z3 I1 / fail-closed): non-positive and non-finite amounts are ALWAYS rejected', () => {
    const rng = createRng(0x1111);
    const badAmounts = [0, -0, -0.01, -1, -1e9, NaN, Infinity, -Infinity];

    for (let trial = 0; trial < 200; trial++) {
      const agent = makeRandomAgent(rng);
      const amt = trial < badAmounts.length ? badAmounts[trial] : -randFloat(rng, 0, 10000);
      const res = checkPolicy(agent, amt, ADDR_POOL[0], 'api', 12);
      expect(res.approved).toBe(false);
      expect(res.violation).toBe('invalid_amount');
    }
  });

  it('P2 (Z3 I2 & commit 99714b2): non-active agents (frozen or paused) are ALWAYS blocked', () => {
    const rng = createRng(0x2222);

    for (let trial = 0; trial < 200; trial++) {
      const status = trial % 2 === 0 ? 'frozen' : 'paused';
      const agent = makeRandomAgent(rng, { status });
      const amt = Math.max(0.01, Math.min(agent.policy.maxPerTransaction, agent.budget - agent.spent, agent.policy.dailyCap - agent.dailySpent));
      const res = checkPolicy(agent, amt, ADDR_POOL[0], 'api', 12);
      expect(res.approved).toBe(false);
      expect(res.violation).toBe('agent_frozen');
    }
  });

  it('P3 (Z3 I3): denylist ALWAYS overrides allowlist across small and large lists', () => {
    const rng = createRng(0x3333);

    for (let trial = 0; trial < 200; trial++) {
      const listSize = trial % 2 === 0 ? randInt(rng, 1, 6) : randInt(rng, 12, 35);
      const wl = ADDR_POOL.slice(0, listSize);
      const target = wl[randInt(rng, 0, wl.length - 1)];
      const bl = [target, ...ADDR_POOL.slice(listSize, listSize + randInt(rng, 0, 12))];

      const agent = makeRandomAgent(rng, { spent: 0, dailySpent: 0, budget: 1000 });
      agent.policy.maxPerTransaction = 500;
      agent.policy.dailyCap = 1000;
      agent.policy.whitelistedRecipients = wl;
      agent.policy.blockedRecipients = bl;

      const res = checkPolicy(agent, 1, target, 'api', 12);
      expect(res.approved).toBe(false);
      expect(res.violation).toBe('unauthorized_recipient');
    }
  });

  it('P4 (Z3 I4): sequential spending conservation holds over arbitrary transaction streams', () => {
    const rng = createRng(0x4444);

    for (let run = 0; run < 100; run++) {
      const agent = makeRandomAgent(rng, { spent: 0, dailySpent: 0 });
      const initialSpent = agent.spent;
      const initialDaily = agent.dailySpent;

      for (let step = 0; step < 40; step++) {
        const raw = rng() < 0.15
          ? -randFloat(rng, 0, 50)
          : rng() < 0.05
            ? NaN
            : Math.round(randFloat(rng, 0.01, agent.budget * 0.4) * 100) / 100;

        const res = checkPolicy(agent, raw, ADDR_POOL[step % ADDR_POOL.length], CATEGORIES[step % CATEGORIES.length], 12);
        if (res.approved) {
          expect(Number.isFinite(raw) && raw > 0).toBe(true);
          expect(raw).toBeLessThanOrEqual(agent.policy.maxPerTransaction);
          agent.spent += raw;
          agent.dailySpent += raw;
          expect(agent.spent).toBeLessThanOrEqual(agent.budget + 1e-9);
          expect(agent.dailySpent).toBeLessThanOrEqual(agent.policy.dailyCap + 1e-9);
          expect(agent.spent).toBeGreaterThanOrEqual(initialSpent);
          expect(agent.dailySpent).toBeGreaterThanOrEqual(initialDaily);
        }
      }
    }
  });

  it('P5 (commit 30e0cc8 / category & prototype safety): category limits enforced and prototype keys safe', () => {
    const rng = createRng(0x5555);
    const protoKeys = ['toString', 'constructor', 'valueOf', '__proto__', 'hasOwnProperty'];

    for (let trial = 0; trial < 150; trial++) {
      const agent = makeRandomAgent(rng, { spent: 0, dailySpent: 0, budget: 1000 });
      agent.policy.maxPerTransaction = 500;
      agent.policy.dailyCap = 1000;
      const limit = trial % 3 === 0 ? 0 : Math.round(randFloat(rng, 1, 200) * 100) / 100;
      agent.policy.categoryLimits = { compute: limit };

      const over = checkPolicy(agent, limit + 0.01, ADDR_POOL[0], 'compute', 12);
      expect(over.approved).toBe(false);
      expect(over.violation).toBe('category_limit');

      if (limit > 0) {
        const atLimit = checkPolicy(agent, limit, ADDR_POOL[0], 'compute', 12);
        expect(atLimit.approved).toBe(true);
      }

      // Prototype keys must not trigger false category_limit or throw
      const pKey = protoKeys[trial % protoKeys.length];
      const protoRes = checkPolicy(agent, 1, ADDR_POOL[0], pKey, 12);
      expect(protoRes.approved).toBe(true);
    }
  });

  it('P6 (commit 30e0cc8 / time windows): normal, overnight, empty, and invalid hours behave soundly', () => {
    const rng = createRng(0x6666);

    for (let trial = 0; trial < 300; trial++) {
      const start = randInt(rng, 0, 23);
      const end = randInt(rng, 0, 24);
      const hour = randInt(rng, 0, 23);

      const agent = makeRandomAgent(rng, { spent: 0, dailySpent: 0, budget: 1000 });
      agent.policy.maxPerTransaction = 500;
      agent.policy.dailyCap = 1000;
      agent.policy.timeRestrictions = {
        enabled: true,
        allowedHoursStart: start,
        allowedHoursEnd: end,
        timezone: 'UTC',
      };

      // Independent oracle: the window is `length` consecutive hours from start, wrapping at midnight.
      const length = end >= start ? end - start : 24 - start + end;
      const allowedHours = new Set<number>();
      for (let i = 0; i < length; i++) allowedHours.add((start + i) % 24);
      const expected = allowedHours.has(hour);
      const res = checkPolicy(agent, 1, ADDR_POOL[0], 'api', hour);
      expect(res.approved).toBe(expected);
      if (!expected) expect(res.violation).toBe('time_restriction');
    }

    // Invalid hour / range fails closed
    const agent = makeRandomAgent(rng, { spent: 0, dailySpent: 0, budget: 1000 });
    agent.policy.timeRestrictions = { enabled: true, allowedHoursStart: 0, allowedHoursEnd: 24, timezone: 'UTC' };
    expect(checkPolicy(agent, 1, ADDR_POOL[0], 'api', -1).approved).toBe(false);
    expect(checkPolicy(agent, 1, ADDR_POOL[0], 'api', 24).approved).toBe(false);
    expect(checkPolicy(agent, 1, ADDR_POOL[0], 'api', NaN).approved).toBe(false);
  });

  it('P7 (WeakMap Set cache consistency): large recipient lists match linear scan even after push/pop', () => {
    const rng = createRng(0x7777);
    const wl = ADDR_POOL.slice(0, 15);
    const agent = makeRandomAgent(rng, { spent: 0, dailySpent: 0, budget: 1000 });
    agent.policy.maxPerTransaction = 500;
    agent.policy.dailyCap = 1000;
    agent.policy.whitelistedRecipients = wl;

    for (const addr of ADDR_POOL) {
      expect(checkPolicy(agent, 1, addr, 'api', 12).approved).toBe(wl.includes(addr));
    }

    // Mutate in place via push & pop and verify cache invalidates
    wl.push(ADDR_POOL[30]);
    expect(checkPolicy(agent, 1, ADDR_POOL[30], 'api', 12).approved).toBe(true);
    wl.pop();
    expect(checkPolicy(agent, 1, ADDR_POOL[30], 'api', 12).approved).toBe(false);
  });

  it('P8 (single-pass computeVaultStats): exact equivalence with reference specification', () => {
    const rng = createRng(0x8888);
    const today = '2026-03-21';

    for (let trial = 0; trial < 100; trial++) {
      const nAgents = randInt(rng, 0, 12);
      const nTxs = randInt(rng, 0, 60);
      const statuses: Agent['status'][] = ['active', 'frozen', 'paused'];
      const txStatuses: Transaction['status'][] = ['approved', 'blocked', 'pending', 'frozen'];

      const agents: Agent[] = Array.from({ length: nAgents }, () =>
        makeRandomAgent(rng, { status: statuses[randInt(rng, 0, 2)] })
      );
      const txs: Transaction[] = Array.from({ length: nTxs }, (_, i) => ({
        id: `tx-${i}`,
        agentId: 'agent-1',
        agentName: 'A',
        amount: randFloat(rng, 1, 50),
        recipient: ADDR_POOL[0],
        category: 'api',
        status: txStatuses[randInt(rng, 0, 3)],
        timestamp: rng() < 0.6 ? `${today}T10:00:00.000Z` : '2026-03-20T10:00:00.000Z',
      }));

      const got = computeVaultStats(agents, txs, today);
      const todayTxs = txs.filter(t => t.timestamp.startsWith(today));
      const approvedToday = todayTxs.filter(t => t.status === 'approved').length;
      const blockedToday = todayTxs.filter(t => t.status === 'blocked').length;
      const totalToday = approvedToday + blockedToday;

      expect(got.totalDeposited).toBeCloseTo(agents.reduce((s, a) => s + a.budget, 0), 8);
      expect(got.totalSpent).toBeCloseTo(agents.reduce((s, a) => s + a.spent, 0), 8);
      expect(got.totalBlocked).toBe(txs.filter(t => t.status === 'blocked').length);
      expect(got.activeAgents).toBe(agents.filter(a => a.status === 'active').length);
      expect(got.frozenAgents).toBe(agents.filter(a => a.status === 'frozen').length);
      expect(got.transactionsToday).toBe(totalToday);
      expect(got.blockedToday).toBe(blockedToday);
      expect(got.approvalRate).toBeCloseTo(totalToday > 0 ? (approvedToday / totalToday) * 100 : 100, 8);
      expect(got.approvalRate).toBeGreaterThanOrEqual(0);
      expect(got.approvalRate).toBeLessThanOrEqual(100);
    }
  });

  it('P9 (commit 8c5ed9f & API route hardening): /api/health branding and /api/policy fail-closed on non-finite/non-positive', async () => {
    const healthRes = await healthGET();
    expect(healthRes.status).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.status).toBe('healthy');
    expect(healthJson.service).toContain('Kartein');
    expect(healthJson.service).not.toContain('AgentVault');

    const agent = makeRandomAgent(createRng(0x9999));
    for (const badAmount of [0, -10]) {
      const req = new NextRequest('http://localhost/api/policy', {
        method: 'POST',
        body: JSON.stringify({ agent, amount: badAmount, recipient: ADDR_POOL[0], category: 'api' }),
        headers: { 'content-type': 'application/json' },
      });
      const res = await policyPOST(req);
      expect(res.status).toBe(400);
    }
  });
});
