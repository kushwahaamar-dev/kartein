/**
 * Locus Payment API client for Base chain integration.
 * Locus provides agent payment infrastructure on Base (Ethereum L2).
 * API docs: https://beta-api.paywithlocus.com/api
 */

const LOCUS_API_BASE = 'https://beta-api.paywithlocus.com/api';

function getApiKey(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('kartein_locus_key');
  }
  return process.env.NEXT_PUBLIC_LOCUS_API_KEY || null;
}

export function setLocusApiKey(key: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('kartein_locus_key', key);
  }
}

export function hasLocusKey(): boolean {
  return !!getApiKey();
}

async function locusRequest(path: string, options: RequestInit = {}): Promise<Response> {
  const key = getApiKey();
  if (!key) throw new Error('Locus API key not set');

  return fetch(`${LOCUS_API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
      ...options.headers,
    },
  });
}

// Check USDC balance on Base
export async function getLocusBalance(): Promise<{ balance: string; address: string }> {
  const res = await locusRequest('/pay/balance');
  if (!res.ok) throw new Error('Failed to fetch balance');
  return res.json();
}

// Base chain constants
export const BASE_CHAIN = {
  id: 8453,
  name: 'Base',
  rpcUrl: 'https://mainnet.base.org',
  explorer: 'https://basescan.org',
  usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  usdcDecimals: 6,
};

export function getBaseScanAddressUrl(address: string): string {
  return `${BASE_CHAIN.explorer}/address/${address}`;
}
