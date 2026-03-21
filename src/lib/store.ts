'use client';

import { create } from 'zustand';
import { Agent, Transaction, VaultStats } from './types';
import { checkPolicy } from './policy-engine';
import { v4 as uuidv4 } from 'uuid';
import { getOrCreateKeypair, transferSol, getExplorerTxUrl } from './solana';

// Demo data — realistic AI agent payment recipients
const DEMO_RECIPIENTS = [
  { address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', label: 'OpenAI API' },
  { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', label: 'Anthropic API' },
  { address: '3Kh9aCNfNiyUriJkFE2dZWpQ1QgP5xkMxgS5th1Cv4rH', label: 'Pinecone DB' },
  { address: '5ZWj7a1f8tWkjBESHKgrLmXshuXxqeY9SYcfbshpAqPG', label: 'AWS Compute' },
  { address: 'DRpbCBMxVnDK7maPM5tGv6MvB3v1sRMC86PZ8okm21hy', label: 'Replicate API' },
  { address: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH', label: 'Unknown Wallet' },
];

const DEMO_CATEGORIES = ['compute', 'api', 'data', 'services', 'infrastructure', 'suspicious'];

function createDemoAgents(): Agent[] {
  return [
    {
      id: 'agent-1',
      name: 'Research Assistant',
      description: 'AI agent that fetches data from APIs for market research',
      walletAddress: 'AkT5yz4JhXFGxvYLxj7qzR2X6YPiApx5SEaLhZqLJd',
      budget: 100,
      spent: 0,
      dailySpent: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
      status: 'active',
      policy: {
        id: 'policy-1',
        maxPerTransaction: 10,
        dailyCap: 50,
        whitelistedRecipients: DEMO_RECIPIENTS.slice(0, 5).map(r => r.address),
        blockedRecipients: [DEMO_RECIPIENTS[5].address],
        categoryLimits: { suspicious: 0, compute: 30 },
        timeRestrictions: { enabled: false, allowedHoursStart: 0, allowedHoursEnd: 24, timezone: 'UTC' },
      },
      createdAt: new Date().toISOString(),
      transactionCount: 0,
      blockedCount: 0,
    },
    {
      id: 'agent-2',
      name: 'Trading Bot',
      description: 'Automated DeFi trading agent for yield optimization',
      walletAddress: 'BkT5yz4JhXFGxvYLxj7qzR2X6YPiApx5SEaLhZqLJd',
      budget: 500,
      spent: 0,
      dailySpent: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
      status: 'active',
      policy: {
        id: 'policy-2',
        maxPerTransaction: 50,
        dailyCap: 200,
        whitelistedRecipients: [],
        blockedRecipients: [DEMO_RECIPIENTS[5].address],
        categoryLimits: { suspicious: 0 },
        timeRestrictions: { enabled: true, allowedHoursStart: 6, allowedHoursEnd: 22, timezone: 'UTC' },
      },
      createdAt: new Date().toISOString(),
      transactionCount: 0,
      blockedCount: 0,
    },
    {
      id: 'agent-3',
      name: 'Content Curator',
      description: 'Scrapes and organizes web content for knowledge base',
      walletAddress: 'CkT5yz4JhXFGxvYLxj7qzR2X6YPiApx5SEaLhZqLJd',
      budget: 25,
      spent: 0,
      dailySpent: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
      status: 'active',
      policy: {
        id: 'policy-3',
        maxPerTransaction: 2,
        dailyCap: 10,
        whitelistedRecipients: DEMO_RECIPIENTS.slice(0, 3).map(r => r.address),
        blockedRecipients: [],
        categoryLimits: { suspicious: 0 },
        timeRestrictions: { enabled: false, allowedHoursStart: 0, allowedHoursEnd: 24, timezone: 'UTC' },
      },
      createdAt: new Date().toISOString(),
      transactionCount: 0,
      blockedCount: 0,
    },
  ];
}

interface StoreState {
  // Data
  agents: Agent[];
  transactions: Transaction[];

  // Demo state
  demoRunning: boolean;
  demoSpeed: number;
  demoIntervalId: ReturnType<typeof setInterval> | null;

  // Actions
  getStats: () => VaultStats;
  freezeAgent: (agentId: string) => void;
  unfreezeAgent: (agentId: string) => void;
  resetAgent: (agentId: string) => void;
  freezeAll: () => void;
  unfreezeAll: () => void;
  resetAll: () => void;
  startDemo: () => void;
  stopDemo: () => void;
  setDemoSpeed: (speed: number) => void;
  simulateTransaction: () => void;
}

export const useStore = create<StoreState>((set, get) => ({
  agents: createDemoAgents(),
  transactions: [],
  demoRunning: false,
  demoSpeed: 2000,
  demoIntervalId: null,

  getStats: () => {
    const { agents, transactions } = get();
    const today = new Date().toISOString().split('T')[0];
    const todayTxs = transactions.filter(t => t.timestamp.startsWith(today));
    const totalSpent = agents.reduce((sum, a) => sum + a.spent, 0);
    const totalBudget = agents.reduce((sum, a) => sum + a.budget, 0);
    const activeAgents = agents.filter(a => a.status === 'active').length;
    const frozenAgents = agents.filter(a => a.status === 'frozen').length;
    const approvedToday = todayTxs.filter(t => t.status === 'approved').length;
    const blockedToday = todayTxs.filter(t => t.status === 'blocked').length;
    const totalToday = approvedToday + blockedToday;

    return {
      totalDeposited: totalBudget,
      totalSpent,
      totalBlocked: transactions.filter(t => t.status === 'blocked').length,
      activeAgents,
      frozenAgents,
      transactionsToday: totalToday,
      blockedToday,
      approvalRate: totalToday > 0 ? (approvedToday / totalToday) * 100 : 100,
    };
  },

  freezeAgent: (agentId: string) => {
    set(state => ({
      agents: state.agents.map(a =>
        a.id === agentId ? { ...a, status: 'frozen' as const } : a
      ),
    }));
  },

  unfreezeAgent: (agentId: string) => {
    set(state => ({
      agents: state.agents.map(a =>
        a.id === agentId ? { ...a, status: 'active' as const } : a
      ),
    }));
  },

  resetAgent: (agentId: string) => {
    set(state => ({
      agents: state.agents.map(a =>
        a.id === agentId
          ? { ...a, spent: 0, dailySpent: 0, transactionCount: 0, blockedCount: 0, status: 'active' as const }
          : a
      ),
      transactions: state.transactions.filter(t => t.agentId !== agentId),
    }));
  },

  freezeAll: () => {
    set(state => ({
      agents: state.agents.map(a => ({ ...a, status: 'frozen' as const })),
    }));
  },

  unfreezeAll: () => {
    set(state => ({
      agents: state.agents.map(a => ({ ...a, status: 'active' as const })),
    }));
  },

  resetAll: () => {
    const { demoIntervalId } = get();
    if (demoIntervalId) clearInterval(demoIntervalId);
    set({
      agents: createDemoAgents(),
      transactions: [],
      demoRunning: false,
      demoIntervalId: null,
    });
  },

  startDemo: () => {
    const { demoRunning, demoSpeed } = get();
    if (demoRunning) return;

    const intervalId = setInterval(() => {
      get().simulateTransaction();
    }, demoSpeed);

    set({ demoRunning: true, demoIntervalId: intervalId });
  },

  stopDemo: () => {
    const { demoIntervalId } = get();
    if (demoIntervalId) clearInterval(demoIntervalId);
    set({ demoRunning: false, demoIntervalId: null });
  },

  setDemoSpeed: (speed: number) => {
    const { demoRunning, demoIntervalId } = get();
    if (demoRunning && demoIntervalId) {
      clearInterval(demoIntervalId);
      const newIntervalId = setInterval(() => {
        get().simulateTransaction();
      }, speed);
      set({ demoSpeed: speed, demoIntervalId: newIntervalId });
    } else {
      set({ demoSpeed: speed });
    }
  },

  simulateTransaction: () => {
    const { agents } = get();
    const activeAgents = agents.filter(a => a.status !== 'paused');
    if (activeAgents.length === 0) return;

    const agent = activeAgents[Math.floor(Math.random() * activeAgents.length)];

    // Generate somewhat realistic amounts with occasional policy violations
    const shouldTryViolation = Math.random() < 0.3;
    let amount: number;
    let recipientInfo: typeof DEMO_RECIPIENTS[number];
    let category: string;

    if (shouldTryViolation) {
      const violationType = Math.floor(Math.random() * 4);
      switch (violationType) {
        case 0: // Exceed per-tx limit
          amount = agent.policy.maxPerTransaction + Math.random() * 500;
          recipientInfo = DEMO_RECIPIENTS[Math.floor(Math.random() * 5)];
          category = DEMO_CATEGORIES[Math.floor(Math.random() * 4)];
          break;
        case 1: // Unknown recipient
          amount = Math.random() * 50 + 5;
          recipientInfo = DEMO_RECIPIENTS[5]; // Unknown / blocked
          category = 'suspicious';
          break;
        case 2: // Large amount near daily cap
          amount = agent.policy.dailyCap * 0.8;
          recipientInfo = DEMO_RECIPIENTS[Math.floor(Math.random() * 5)];
          category = DEMO_CATEGORIES[Math.floor(Math.random() * 4)];
          break;
        default: // Category violation
          amount = Math.random() * 30 + 5;
          recipientInfo = DEMO_RECIPIENTS[Math.floor(Math.random() * 5)];
          category = 'suspicious';
          break;
      }
    } else {
      amount = Math.random() * (agent.policy.maxPerTransaction * 0.5) + 1;
      recipientInfo = DEMO_RECIPIENTS[Math.floor(Math.random() * 5)];
      category = DEMO_CATEGORIES[Math.floor(Math.random() * 4)];
    }

    amount = Math.round(amount * 100) / 100;

    const result = checkPolicy(agent, amount, recipientInfo.address, category);

    // Generate a placeholder signature for immediate UI feedback
    const placeholderSig = result.approved
      ? Array.from({ length: 88 }, () =>
          'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789'[Math.floor(Math.random() * 58)]
        ).join('')
      : undefined;

    const tx: Transaction = {
      id: uuidv4(),
      agentId: agent.id,
      agentName: agent.name,
      amount,
      recipient: recipientInfo.address,
      recipientLabel: recipientInfo.label,
      category,
      status: result.approved ? 'approved' : 'blocked',
      violation: result.violation,
      violationMessage: result.approved ? undefined : result.message,
      timestamp: new Date().toISOString(),
      txSignature: placeholderSig,
      x402RequestId: uuidv4(),
      metadata: result.approved ? { onChain: undefined } : undefined, // pending settlement
    };

    // Add transaction to state immediately for UI responsiveness
    set(state => ({
      transactions: [tx, ...state.transactions],
      agents: state.agents.map(a => {
        if (a.id !== agent.id) return a;
        if (result.approved) {
          return {
            ...a,
            spent: Math.round((a.spent + amount) * 100) / 100,
            dailySpent: Math.round((a.dailySpent + amount) * 100) / 100,
            transactionCount: a.transactionCount + 1,
          };
        } else {
          return {
            ...a,
            transactionCount: a.transactionCount + 1,
            blockedCount: a.blockedCount + 1,
          };
        }
      }),
    }));

    // Attempt real on-chain transfer in background for approved transactions
    if (result.approved) {
      (async () => {
        try {
          if (typeof window === 'undefined') return;
          const keypair = getOrCreateKeypair();
          // Self-transfer: send a micro-transaction (0.000001 SOL = 1000 lamports)
          // Using self-transfer so it always works regardless of recipient validity
          const realSig = await transferSol(keypair, keypair.publicKey.toBase58(), 0.000001);
          // Update the transaction with real on-chain signature
          set(state => ({
            transactions: state.transactions.map(t =>
              t.id === tx.id
                ? { ...t, txSignature: realSig, metadata: { ...t.metadata, onChain: true } }
                : t
            ),
          }));
        } catch {
          // On-chain transfer failed (no balance, rate limit, etc.) — keep placeholder sig
          set(state => ({
            transactions: state.transactions.map(t =>
              t.id === tx.id
                ? {
                    ...t,
                    metadata: {
                      ...t.metadata,
                      onChain: false,
                      settlementError: 'Insufficient SOL balance. Request an airdrop first.',
                    },
                  }
                : t
            ),
          }));
        }
      })();
    }
  },
}));
