'use client';

import {
  Connection,
  clusterApiUrl,
  Keypair,
  PublicKey,
  LAMPORTS_PER_SOL,
  Transaction,
  SystemProgram,
  sendAndConfirmTransaction,
} from '@solana/web3.js';

// Devnet connection
const DEVNET_URL = clusterApiUrl('devnet');

export function getConnection(): Connection {
  return new Connection(DEVNET_URL, 'confirmed');
}

// Keypair management — stored in localStorage for demo purposes (devnet only)
const STORAGE_KEY = 'kartein_devnet_keypair';

export function getOrCreateKeypair(): Keypair {
  if (typeof window === 'undefined') {
    return Keypair.generate();
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const secretKey = Uint8Array.from(JSON.parse(stored));
      return Keypair.fromSecretKey(secretKey);
    } catch {
      // Corrupted data — regenerate
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  const keypair = Keypair.generate();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(keypair.secretKey)));
  return keypair;
}

export function clearKeypair(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function truncateAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

// SOL operations
export async function requestAirdrop(publicKey: PublicKey, solAmount: number = 1): Promise<string> {
  const connection = getConnection();
  const lamports = Math.min(solAmount, 2) * LAMPORTS_PER_SOL;
  const signature = await connection.requestAirdrop(publicKey, lamports);

  const latestBlockhash = await connection.getLatestBlockhash();
  await connection.confirmTransaction({
    signature,
    blockhash: latestBlockhash.blockhash,
    lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
  });

  return signature;
}

export async function getBalance(publicKey: PublicKey): Promise<number> {
  const connection = getConnection();
  const lamports = await connection.getBalance(publicKey);
  return lamports / LAMPORTS_PER_SOL;
}

export async function transferSol(
  from: Keypair,
  toAddress: string,
  solAmount: number,
): Promise<string> {
  const connection = getConnection();
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: from.publicKey,
      toPubkey: new PublicKey(toAddress),
      lamports: Math.floor(solAmount * LAMPORTS_PER_SOL),
    }),
  );

  const signature = await sendAndConfirmTransaction(connection, transaction, [from]);
  return signature;
}

// Explorer URLs
export function getExplorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}

export function getExplorerAddressUrl(address: string): string {
  return `https://explorer.solana.com/address/${address}?cluster=devnet`;
}
