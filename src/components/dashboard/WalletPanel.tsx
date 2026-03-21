'use client';

import { useCallback, useEffect, useState } from 'react';
import { Keypair, PublicKey } from '@solana/web3.js';
import { Copy, ExternalLink, RefreshCw, Loader2, Check, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  getOrCreateKeypair,
  getBalance,
  requestAirdrop,
  truncateAddress,
  getExplorerAddressUrl,
} from '@/lib/solana';

export function WalletPanel() {
  const [keypair, setKeypair] = useState<Keypair | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [airdropping, setAirdropping] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTx, setLastTx] = useState<string | null>(null);

  useEffect(() => {
    const kp = getOrCreateKeypair();
    setKeypair(kp);
  }, []);

  const refreshBalance = useCallback(async () => {
    if (!keypair) return;
    setLoading(true);
    setError(null);
    try {
      const bal = await getBalance(keypair.publicKey);
      setBalance(bal);
    } catch (err) {
      setError('Failed to fetch balance');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [keypair]);

  useEffect(() => {
    if (keypair) refreshBalance();
  }, [keypair, refreshBalance]);

  const handleAirdrop = async () => {
    if (!keypair) return;
    setAirdropping(true);
    setError(null);
    try {
      const sig = await requestAirdrop(keypair.publicKey, 1);
      setLastTx(sig);
      await refreshBalance();
    } catch (err) {
      setError('Airdrop failed. You may be rate-limited — try again in a few seconds.');
      console.error(err);
    } finally {
      setAirdropping(false);
    }
  };

  const copyAddress = () => {
    if (!keypair) return;
    navigator.clipboard.writeText(keypair.publicKey.toBase58());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!keypair) return null;

  const address = keypair.publicKey.toBase58();

  return (
    <Card className="border-zinc-200 shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-zinc-900">
            <Wallet className="h-4 w-4" />
            Devnet Wallet
          </CardTitle>
          <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700 text-[10px]">
            Solana Devnet
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Address */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <code className="font-mono text-xs text-zinc-600">
              {truncateAddress(address, 6)}
            </code>
            <button onClick={copyAddress} className="text-zinc-400 hover:text-zinc-600 transition-colors">
              {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
            </button>
            <a
              href={getExplorerAddressUrl(address)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Balance */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Balance</p>
            <p className="font-mono text-lg font-semibold text-zinc-900 tabular-nums">
              {loading ? (
                <span className="text-zinc-400">...</span>
              ) : balance !== null ? (
                `${balance.toFixed(4)} SOL`
              ) : (
                '—'
              )}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={refreshBalance}
            disabled={loading}
            className="text-zinc-500"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {/* Airdrop button */}
        <Button
          onClick={handleAirdrop}
          disabled={airdropping}
          className="w-full bg-zinc-900 text-white hover:bg-zinc-800"
          size="sm"
        >
          {airdropping ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Requesting airdrop...
            </>
          ) : (
            'Request 1 SOL Airdrop'
          )}
        </Button>

        {/* Error */}
        {error && (
          <p className="text-xs text-red-500">{error}</p>
        )}

        {/* Last tx */}
        {lastTx && (
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-zinc-400">Last tx:</span>
            <a
              href={`https://explorer.solana.com/tx/${lastTx}?cluster=devnet`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-zinc-600 hover:text-zinc-900 transition-colors underline underline-offset-2"
            >
              {truncateAddress(lastTx, 8)}
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
