import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'AgentVault Policy Engine',
    version: '1.0.0',
    network: 'solana-devnet',
    protocol: 'x402',
    timestamp: new Date().toISOString(),
  });
}
