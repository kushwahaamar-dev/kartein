import { Agent, PolicyCheckResult, PolicyViolation } from './types';

export function checkPolicy(
  agent: Agent,
  amount: number,
  recipient: string,
  category: string,
): PolicyCheckResult {
  const policy = agent.policy;
  const now = new Date();

  // Base details for all responses
  const details = {
    requestedAmount: amount,
    currentDailySpent: agent.dailySpent,
    dailyCap: policy.dailyCap,
    maxPerTx: policy.maxPerTransaction,
    remainingBudget: agent.budget - agent.spent,
  };

  // Check 1: Agent frozen
  if (agent.status === 'frozen') {
    return {
      approved: false,
      violation: 'agent_frozen',
      message: `Agent "${agent.name}" is frozen. All transactions blocked.`,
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
  if (agent.dailySpent + amount > policy.dailyCap) {
    return {
      approved: false,
      violation: 'daily_cap_exceeded',
      message: `Transaction would push daily spending to $${(agent.dailySpent + amount).toFixed(2)}, exceeding daily cap of $${policy.dailyCap.toFixed(2)}.`,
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
  if (policy.whitelistedRecipients.length > 0 && !policy.whitelistedRecipients.includes(recipient)) {
    return {
      approved: false,
      violation: 'unauthorized_recipient',
      message: `Recipient ${recipient.slice(0, 8)}...${recipient.slice(-4)} is not on the whitelist.`,
      details,
    };
  }

  // Check 6: Blocked recipients
  if (policy.blockedRecipients.includes(recipient)) {
    return {
      approved: false,
      violation: 'unauthorized_recipient',
      message: `Recipient ${recipient.slice(0, 8)}...${recipient.slice(-4)} is explicitly blocked.`,
      details,
    };
  }

  // Check 7: Category limits
  if (policy.categoryLimits[category] !== undefined) {
    // For demo, we track category spending in dailySpent (simplified)
    if (amount > policy.categoryLimits[category]) {
      return {
        approved: false,
        violation: 'category_limit',
        message: `Transaction exceeds category limit for "${category}" ($${policy.categoryLimits[category].toFixed(2)}).`,
        details,
      };
    }
  }

  // Check 8: Time restrictions
  if (policy.timeRestrictions.enabled) {
    const hour = now.getHours();
    const start = policy.timeRestrictions.allowedHoursStart;
    const end = policy.timeRestrictions.allowedHoursEnd;

    let isAllowed = false;
    if (start <= end) {
      // Normal range: e.g., 9-17
      isAllowed = hour >= start && hour < end;
    } else {
      // Overnight range: e.g., 22-6
      isAllowed = hour >= start || hour < end;
    }

    if (!isAllowed) {
      return {
        approved: false,
        violation: 'time_restriction',
        message: `Transaction blocked: outside allowed hours (${start}:00-${end}:00).`,
        details,
      };
    }
  }

  // All checks passed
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
