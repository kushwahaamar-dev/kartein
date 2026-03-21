import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'Kartein Policy Engine',
    version: '1.0.0',
    chains: {
      solana: { network: 'devnet', protocol: 'x402' },
      base: { network: 'mainnet', protocol: 'x402', provider: 'Locus' },
    },
    timestamp: new Date().toISOString(),
  });
}
