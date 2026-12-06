import type { Agent, PolicyCheckResult, PolicyViolation, Transaction, VaultStats } from './types';

// Cache Set lookups for large recipient lists keyed by array reference.
// Invalidates automatically if array length changes via in-place push/pop.
const SET_THRESHOLD = 8;
const recipientSetCache = new WeakMap<readonly string[], { len: number; set: Set<string> }>();

function listIncludes(list: readonly string[], target: string): boolean {
  const len = list.length;
  if (len === 0) return false;
  if (len <= SET_THRESHOLD) {
    for (let i = 0; i < len; i++) {
      if (list[i] === target) return true;
    }
    return false;
  }
  let cached = recipientSetCache.get(list);
  if (!cached || cached.len !== len) {
    cached = { len, set: new Set(list) };
    recipientSetCache.set(list, cached);
  }
  return cached.set.has(target);
}

const hasOwn = Object.prototype.hasOwnProperty;

export function checkPolicy(
  agent: Agent,
  amount: number,
  recipient: string,
  category: string,
  nowHour?: number,
): PolicyCheckResult {
  const policy = agent.policy;

  const details = {
    requestedAmount: amount,
    currentDailySpent: agent.dailySpent,
    dailyCap: policy.dailyCap,
    maxPerTx: policy.maxPerTransaction,
    remainingBudget: agent.budget - agent.spent,
  };

  // Check 1: Agent must be active (blocks both frozen and paused — fail-closed)
  if (agent.status !== 'active') {
    return {
      approved: false,
      violation: 'agent_frozen',
      message: `Agent "${agent.name}" is ${agent.status}. All transactions blocked.`,
      details,
    };
  }

  // Check 1b: Fail-closed on non-positive or non-finite amount / corrupted numeric state
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isFinite(agent.budget) ||
    !Number.isFinite(agent.spent) ||
    !Number.isFinite(agent.dailySpent) ||
    !Number.isFinite(policy.maxPerTransaction) ||
    !Number.isFinite(policy.dailyCap)
  ) {
    return {
      approved: false,
      violation: 'invalid_amount',
      message: `Transaction rejected: amount (${amount}) and agent limits must be finite positive values.`,
      details,
    };
  }

  // Check 2: Per-transaction limit
  if (amount > policy.maxPerTransaction) {
    return {
      approved: false,
      violation: 'max_per_transaction',
      message: `Transaction of $${amount.toFixed(2)} exceeds per-transaction limit of $${policy.maxPerTransaction.toFixed(2)}.`,
      details,
    };
  }

  // Check 3: Daily spending cap
  const projectedDaily = agent.dailySpent + amount;
  if (projectedDaily > policy.dailyCap) {
    return {
      approved: false,
      violation: 'daily_cap_exceeded',
      message: `Transaction would push daily spending to $${projectedDaily.toFixed(2)}, exceeding daily cap of $${policy.dailyCap.toFixed(2)}.`,
      details,
    };
  }

  // Check 4: Total budget
  if (agent.spent + amount > agent.budget) {
    return {
      approved: false,
      violation: 'daily_cap_exceeded',
      message: `Transaction would exceed total budget. Remaining: $${(agent.budget - agent.spent).toFixed(2)}.`,
      details,
    };
  }

  // Check 5: Whitelisted recipients (if whitelist is non-empty)
  if (policy.whitelistedRecipients.length > 0 && !listIncludes(policy.whitelistedRecipients, recipient)) {
    return {
      approved: false,
      violation: 'unauthorized_recipient',
      message: `Recipient ${recipient.slice(0, 8)}...${recipient.slice(-4)} is not on the whitelist.`,
      details,
    };
  }

  // Check 6: Blocked recipients (denylist always overrides allowlist)
  if (listIncludes(policy.blockedRecipients, recipient)) {
    return {
      approved: false,
      violation: 'unauthorized_recipient',
      message: `Recipient ${recipient.slice(0, 8)}...${recipient.slice(-4)} is explicitly blocked.`,
      details,
    };
  }

  // Check 7: Category limits (own-property check avoids Object.prototype collisions)
  if (hasOwn.call(policy.categoryLimits, category)) {
    const limit = policy.categoryLimits[category];
    if (!Number.isFinite(limit) || amount > limit) {
      return {
        approved: false,
        violation: 'category_limit',
        message: `Transaction exceeds category limit for "${category}" ($${Number.isFinite(limit) ? limit.toFixed(2) : 'invalid'}).`,
        details,
      };
    }
  }

  // Check 8: Time restrictions (Date only allocated when enabled and no hour injected)
  if (policy.timeRestrictions.enabled) {
    const hour = nowHour ?? new Date().getHours();
    const start = policy.timeRestrictions.allowedHoursStart;
    const end = policy.timeRestrictions.allowedHoursEnd;

    const validRange =
      Number.isFinite(hour) &&
      hour >= 0 &&
      hour < 24 &&
      Number.isFinite(start) &&
      start >= 0 &&
      start <= 24 &&
      Number.isFinite(end) &&
      end >= 0 &&
      end <= 24;

    const isAllowed =
      validRange &&
      (start <= end ? hour >= start && hour < end : hour >= start || hour < end);

    if (!isAllowed) {
      return {
        approved: false,
        violation: 'time_restriction',
        message: `Transaction blocked: outside allowed hours (${start}:00-${end}:00).`,
        details,
      };
    }
  }

  return {
    approved: true,
    message: `Transaction approved. $${amount.toFixed(2)} within all policy limits.`,
    details,
  };
}

export function getViolationSeverity(violation: PolicyViolation): 'low' | 'medium' | 'high' | 'critical' {
  switch (violation) {
    case 'agent_frozen': return 'critical';
    case 'unauthorized_recipient': return 'high';
    case 'invalid_amount': return 'high';
    case 'daily_cap_exceeded': return 'medium';
    case 'max_per_transaction': return 'medium';
    case 'category_limit': return 'low';
    case 'time_restriction': return 'low';
    default: return 'medium';
  }
}

export function getViolationColor(violation?: PolicyViolation): string {
  if (!violation) return 'text-emerald-400';
  switch (getViolationSeverity(violation)) {
    case 'critical': return 'text-red-500';
    case 'high': return 'text-orange-500';
    case 'medium': return 'text-yellow-500';
    case 'low': return 'text-blue-400';
    default: return 'text-gray-400';
  }
}

export function computeVaultStats(
  agents: readonly Agent[],
  transactions: readonly Transaction[],
  today: string = new Date().toISOString().slice(0, 10),
): VaultStats {
  let totalDeposited = 0;
  let totalSpent = 0;
  let activeAgents = 0;
  let frozenAgents = 0;

  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    totalDeposited += a.budget;
    totalSpent += a.spent;
    if (a.status === 'active') activeAgents++;
    else if (a.status === 'frozen') frozenAgents++;
  }

  let totalBlocked = 0;
  let approvedToday = 0;
  let blockedToday = 0;

  for (let i = 0; i < transactions.length; i++) {
    const t = transactions[i];
    const isBlocked = t.status === 'blocked';
    if (isBlocked) totalBlocked++;
    if (t.timestamp.startsWith(today)) {
      if (t.status === 'approved') approvedToday++;
      else if (isBlocked) blockedToday++;
    }
  }

  const transactionsToday = approvedToday + blockedToday;

  return {
    totalDeposited,
    totalSpent,
    totalBlocked,
    activeAgents,
    frozenAgents,
    transactionsToday,
    blockedToday,
    approvalRate: transactionsToday > 0 ? (approvedToday / transactionsToday) * 100 : 100,
  };
}
