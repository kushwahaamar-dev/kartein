import { NextRequest, NextResponse } from 'next/server';
import { checkPolicy } from '@/lib/policy-engine';
import type { Agent } from '@/lib/types';

const AGENT_NUMBERS = ['budget', 'spent', 'dailySpent'] as const;
const POLICY_NUMBERS = ['maxPerTransaction', 'dailyCap'] as const;

function isAgentShape(value: unknown): value is Agent {
  if (!value || typeof value !== 'object') return false;
  const agent = value as Record<string, unknown>;
  const policy = agent.policy as Record<string, unknown> | null | undefined;
  const time = policy?.timeRestrictions as Record<string, unknown> | null | undefined;
  return (
    typeof agent.status === 'string' &&
    AGENT_NUMBERS.every(k => typeof agent[k] === 'number') &&
    !!policy &&
    typeof policy === 'object' &&
    POLICY_NUMBERS.every(k => typeof policy[k] === 'number') &&
    Array.isArray(policy.whitelistedRecipients) &&
    Array.isArray(policy.blockedRecipients) &&
    !!policy.categoryLimits &&
    typeof policy.categoryLimits === 'object' &&
    !!time &&
    typeof time === 'object' &&
    typeof time.enabled === 'boolean' &&
    typeof time.timezone === 'string'
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { agent, amount, recipient, category } = body as {
      agent: Agent;
      amount: number;
      recipient: string;
      category: string;
    };

    if (!agent || typeof amount !== 'number' || !recipient || !category) {
      return NextResponse.json(
        { error: 'Missing required fields: agent, amount, recipient, category' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be a finite positive number' },
        { status: 400 }
      );
    }

    if (!isAgentShape(agent)) {
      return NextResponse.json(
        { error: 'Malformed agent: expected budget, spent, dailySpent, status and a full policy' },
        { status: 400 }
      );
    }

    const result = checkPolicy(agent, amount, recipient, category);

    return NextResponse.json({
      ...result,
      timestamp: new Date().toISOString(),
      x402RequestId: `x402-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
