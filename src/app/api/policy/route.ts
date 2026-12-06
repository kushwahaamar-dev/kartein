import { NextRequest, NextResponse } from 'next/server';
import { checkPolicy } from '@/lib/policy-engine';
import type { Agent } from '@/lib/types';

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
