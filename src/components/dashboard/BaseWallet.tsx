'use client';

import { useCallback, useEffect, useState } from 'react';
import { Copy, ExternalLink, RefreshCw, Loader2, Check, Wallet, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  setLocusApiKey,
  hasLocusKey,
  getLocusBalance,
  getBaseScanAddressUrl,
} from '@/lib/locus';

function truncateAddress(addr: string, chars = 6): string {
  if (addr.length <= chars * 2 + 2) return addr;
  return `${addr.slice(0, chars + 2)}...${addr.slice(-chars)}`;
}

export function BaseWallet() {
  const [connected, setConnected] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [balance, setBalance] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hasLocusKey()) {
      setConnected(true);
    }
  }, []);

  const fetchBalance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getLocusBalance();
      setBalance(data.balance);
      setAddress(data.address);
    } catch (err) {
      setError('Failed to fetch balance');
      void err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (connected) fetchBalance();
  }, [connected, fetchBalance]);

  const handleConnect = () => {
    const key = apiKeyInput.trim();
    if (!key) return;
    setLocusApiKey(key);
    setApiKeyInput('');
    setConnected(true);
  };

  const copyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Not connected — show connect prompt
  if (!connected) {
    return (
      <Card className="border-zinc-200 shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-900">
              <Wallet className="h-4 w-4" />
              Base Wallet
            </CardTitle>
            <Badge variant="outline" className="border-indigo-200 bg-indigo-50 text-indigo-700 text-[10px]">
              Base Mainnet
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-zinc-500">
            Connect your Locus API key to manage USDC payments on Base.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleConnect()}
              placeholder="claw_dev_..."
              className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <Button
              onClick={handleConnect}
              disabled={!apiKeyInput.trim()}
              size="sm"
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Connect
            </Button>
          </div>
          <p className="text-[11px] text-zinc-400">
            Get your key at{' '}
            <a
              href="https://beta.paywithlocus.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-zinc-600"
            >
              beta.paywithlocus.com
            </a>
          </p>
        </CardContent>
      </Card>
    );
  }

  // Connected — show wallet info
  return (
    <Card className="border-zinc-200 shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-900">
            <Wallet className="h-4 w-4" />
            Base Wallet
          </CardTitle>
          <Badge variant="outline" className="border-indigo-200 bg-indigo-50 text-indigo-700 text-[10px]">
            Base Mainnet
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Address */}
        {address && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <code className="font-mono text-xs text-zinc-600">
                {truncateAddress(address)}
              </code>
              <button onClick={copyAddress} className="text-zinc-400 hover:text-zinc-600 transition-colors">
                {copied ? <Check className="h-3 w-3 text-indigo-600" /> : <Copy className="h-3 w-3" />}
              </button>
              <a
                href={getBaseScanAddressUrl(address)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-zinc-600 transition-colors"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        )}

        {/* Balance */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">USDC Balance</p>
            <p className="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
              {loading ? (
                <span className="text-zinc-400">...</span>
              ) : balance !== null ? (
                `${balance} USDC`
              ) : (
                '—'
              )}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchBalance}
            disabled={loading}
            className="text-zinc-500"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {/* Send button (disabled in demo) */}
        <Button
          disabled
          className="w-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
          size="sm"
        >
          <Send className="h-3.5 w-3.5" />
          Send USDC
        </Button>

        {/* Error */}
        {error && (
          <p className="text-xs text-red-500">{error}</p>
        )}
      </CardContent>
    </Card>
  );
}
