export type TransactionStatus = 'approved' | 'blocked' | 'pending' | 'frozen';

export type PolicyViolation =
  | 'max_per_transaction'
  | 'daily_cap_exceeded'
  | 'unauthorized_recipient'
  | 'time_restriction'
  | 'agent_frozen'
  | 'category_limit'
  | 'invalid_amount';

export interface Policy {
  id: string;
  maxPerTransaction: number; // max USDC per single tx
  dailyCap: number; // max USDC per day
  whitelistedRecipients: string[]; // allowed Solana addresses
  blockedRecipients: string[]; // explicitly blocked addresses
  categoryLimits: Record<string, number>; // category -> max daily USDC
  timeRestrictions: {
    enabled: boolean;
    allowedHoursStart: number; // 0-23
    allowedHoursEnd: number; // 0-23
    timezone: string;
  };
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  walletAddress: string;
  budget: number; // total allocated USDC
  spent: number; // total spent USDC
  dailySpent: number; // today's spent USDC
  lastResetDate: string; // ISO date when dailySpent was last reset
  status: 'active' | 'frozen' | 'paused';
  policy: Policy;
  createdAt: string;
  transactionCount: number;
  blockedCount: number;
}

export interface Transaction {
  id: string;
  agentId: string;
  agentName: string;
  amount: number;
  recipient: string;
  recipientLabel?: string;
  category: string;
  status: TransactionStatus;
  violation?: PolicyViolation;
  violationMessage?: string;
  timestamp: string;
  txSignature?: string; // Solana tx signature if settled
  x402RequestId?: string;
  metadata?: Record<string, unknown>;
}

export interface PolicyCheckResult {
  approved: boolean;
  violation?: PolicyViolation;
  message: string;
  details: {
    requestedAmount: number;
    currentDailySpent: number;
    dailyCap: number;
    maxPerTx: number;
    remainingBudget: number;
  };
}

export interface DemoScenario {
  id: string;
  name: string;
  description: string;
  transactions: Array<{
    amount: number;
    recipient: string;
    recipientLabel: string;
    category: string;
    delayMs: number;
    shouldBlock: boolean;
    blockReason?: string;
  }>;
}

export interface VaultStats {
  totalDeposited: number;
  totalSpent: number;
  totalBlocked: number;
  activeAgents: number;
  frozenAgents: number;
  transactionsToday: number;
  blockedToday: number;
  approvalRate: number;
}
