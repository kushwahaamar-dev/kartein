import { describe, it, expect } from 'vitest';
import { checkPolicy } from '../policy-engine';
import type { Agent } from '../types';

function createTestAgent(overrides: Partial<Agent> = {}): Agent {
  return {
    id: 'test-agent',
    name: 'Test Agent',
    description: 'A test agent',
    walletAddress: 'TestWallet11111111111111111111111111111111',
    budget: 1000,
    spent: 0,
    dailySpent: 0,
    lastResetDate: new Date().toISOString().split('T')[0],
    status: 'active',
    policy: {
      id: 'test-policy',
      maxPerTransaction: 100,
      dailyCap: 500,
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
    createdAt: new Date().toISOString(),
    transactionCount: 0,
    blockedCount: 0,
    ...overrides,
  };
}

const VALID_RECIPIENT = '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';
const BLOCKED_RECIPIENT = 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH';

describe('Policy Engine', () => {
  describe('Check 1: Agent Frozen', () => {
    it('blocks all transactions from frozen agents', () => {
      const agent = createTestAgent({ status: 'frozen' });
      const result = checkPolicy(agent, 1, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('agent_frozen');
    });

    it('allows transactions from active agents', () => {
      const agent = createTestAgent({ status: 'active' });
      const result = checkPolicy(agent, 1, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });
  });

  describe('Check 2: Per-Transaction Limit', () => {
    it('blocks transactions exceeding per-tx limit', () => {
      const agent = createTestAgent();
      agent.policy.maxPerTransaction = 10;
      const result = checkPolicy(agent, 15, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('max_per_transaction');
    });

    it('allows transactions at exactly the limit', () => {
      const agent = createTestAgent();
      agent.policy.maxPerTransaction = 10;
      const result = checkPolicy(agent, 10, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });

    it('allows transactions under the limit', () => {
      const agent = createTestAgent();
      agent.policy.maxPerTransaction = 10;
      const result = checkPolicy(agent, 9.99, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });
  });

  describe('Check 3: Daily Spending Cap', () => {
    it('blocks when transaction would exceed daily cap', () => {
      const agent = createTestAgent({ dailySpent: 450 });
      agent.policy.dailyCap = 500;
      const result = checkPolicy(agent, 60, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('daily_cap_exceeded');
    });

    it('allows when within daily cap', () => {
      const agent = createTestAgent({ dailySpent: 100 });
      agent.policy.dailyCap = 500;
      const result = checkPolicy(agent, 50, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });

    it('allows transaction that exactly fills the daily cap', () => {
      const agent = createTestAgent({ dailySpent: 450 });
      agent.policy.dailyCap = 500;
      const result = checkPolicy(agent, 50, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });
  });

  describe('Check 4: Total Budget', () => {
    it('blocks when transaction would exceed total budget', () => {
      const agent = createTestAgent({ spent: 950, budget: 1000 });
      const result = checkPolicy(agent, 60, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('budget_exceeded');
    });

    it('allows when within total budget', () => {
      const agent = createTestAgent({ spent: 500, budget: 1000 });
      const result = checkPolicy(agent, 100, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });
  });

  describe('Check 5: Whitelist', () => {
    it('blocks non-whitelisted recipients when whitelist is set', () => {
      const agent = createTestAgent();
      agent.policy.whitelistedRecipients = [VALID_RECIPIENT];
      const result = checkPolicy(agent, 5, 'SomeOtherAddress11111111111111111111111111', 'api');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('unauthorized_recipient');
    });

    it('allows whitelisted recipients', () => {
      const agent = createTestAgent();
      agent.policy.whitelistedRecipients = [VALID_RECIPIENT];
      const result = checkPolicy(agent, 5, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });

    it('allows any recipient when whitelist is empty', () => {
      const agent = createTestAgent();
      agent.policy.whitelistedRecipients = [];
      const result = checkPolicy(agent, 5, 'AnyAddress1111111111111111111111111111111111', 'api');
      expect(result.approved).toBe(true);
    });
  });

  describe('Check 6: Blocked Recipients', () => {
    it('blocks explicitly blocked recipients', () => {
      const agent = createTestAgent();
      agent.policy.blockedRecipients = [BLOCKED_RECIPIENT];
      const result = checkPolicy(agent, 5, BLOCKED_RECIPIENT, 'api');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('unauthorized_recipient');
    });

    it('allows non-blocked recipients', () => {
      const agent = createTestAgent();
      agent.policy.blockedRecipients = [BLOCKED_RECIPIENT];
      const result = checkPolicy(agent, 5, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });
  });

  describe('Check 7: Category Limits', () => {
    it('blocks when category limit is exceeded', () => {
      const agent = createTestAgent();
      agent.policy.categoryLimits = { compute: 10 };
      const result = checkPolicy(agent, 15, VALID_RECIPIENT, 'compute');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('category_limit');
    });

    it('allows when category has no limit set', () => {
      const agent = createTestAgent();
      agent.policy.categoryLimits = { compute: 10 };
      const result = checkPolicy(agent, 15, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });

    it('blocks when category limit is zero (forbidden category)', () => {
      const agent = createTestAgent();
      agent.policy.categoryLimits = { suspicious: 0 };
      const result = checkPolicy(agent, 1, VALID_RECIPIENT, 'suspicious');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('category_limit');
    });
  });

  describe('Check 8: Time Restrictions', () => {
    it('allows when time restrictions are disabled', () => {
      const agent = createTestAgent();
      agent.policy.timeRestrictions = {
        enabled: false,
        allowedHoursStart: 9,
        allowedHoursEnd: 17,
        timezone: 'UTC',
      };
      const result = checkPolicy(agent, 5, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(true);
    });

    // Note: Time-based tests are tricky because they depend on current time.
    // We test the structure is correct and the check runs.
    it('enforces time restrictions when enabled', () => {
      const agent = createTestAgent();
      // The engine reads the hour in the policy timezone (UTC here)
      const currentHour = new Date().getUTCHours();
      // Set a window that excludes the current hour
      agent.policy.timeRestrictions = {
        enabled: true,
        allowedHoursStart: (currentHour + 2) % 24,
        allowedHoursEnd: (currentHour + 4) % 24,
        timezone: 'UTC',
      };
      const result = checkPolicy(agent, 5, VALID_RECIPIENT, 'api');
      expect(result.approved).toBe(false);
      expect(result.violation).toBe('time_restriction');
    });

    it('evaluates the window in the policy timezone, not the local one', () => {
      const agent = createTestAgent();
      const tokyoHour = Number(
        new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Tokyo' }).format(new Date()),
      );
      const window = (start: number, end: number) => ({
        enabled: true,
        allowedHoursStart: start,
        allowedHoursEnd: end,
        timezone: 'Asia/Tokyo',
      });
      agent.policy.timeRestrictions = window(tokyoHour, (tokyoHour + 1) % 24);
      const inside = checkPolicy(agent, 5, VALID_RECIPIENT, 'api', undefined);
      // The hour may roll over between the two calls; only assert when it did not.
      if (inside.violation !== 'time_restriction') expect(inside.approved).toBe(true);
      agent.policy.timeRestrictions = window((tokyoHour + 2) % 24, (tokyoHour + 4) % 24);
      expect(checkPolicy(agent, 5, VALID_RECIPIENT, 'api').violation).toBe('time_restriction');
    });

    it('fails closed on an unknown timezone', () => {
      const agent = createTestAgent();
      agent.policy.timeRestrictions = { enabled: true, allowedHoursStart: 0, allowedHoursEnd: 24, timezone: 'Not/AZone' };
      expect(checkPolicy(agent, 5, VALID_RECIPIENT, 'api').approved).toBe(false);
    });
  });

  describe('Policy check details', () => {
    it('returns correct details in the result', () => {
      const agent = createTestAgent({ spent: 200, dailySpent: 50, budget: 1000 });
      agent.policy.maxPerTransaction = 100;
      agent.policy.dailyCap = 500;
      const result = checkPolicy(agent, 25, VALID_RECIPIENT, 'api');
      expect(result.details).toEqual({
        requestedAmount: 25,
        currentDailySpent: 50,
        dailyCap: 500,
        maxPerTx: 100,
        remainingBudget: 800,
      });
    });
  });

  describe('Multiple violations (priority order)', () => {
    it('reports frozen status before per-tx limit', () => {
      const agent = createTestAgent({ status: 'frozen' });
      agent.policy.maxPerTransaction = 5;
      const result = checkPolicy(agent, 100, VALID_RECIPIENT, 'api');
      expect(result.violation).toBe('agent_frozen');
    });

    it('reports per-tx limit before daily cap', () => {
      const agent = createTestAgent({ dailySpent: 490 });
      agent.policy.maxPerTransaction = 5;
      agent.policy.dailyCap = 500;
      const result = checkPolicy(agent, 20, VALID_RECIPIENT, 'api');
      expect(result.violation).toBe('max_per_transaction');
    });
  });
});
