import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Geist_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'AgentVault — Spending Firewall for AI Agents on Solana',
  description:
    'The first on-chain programmable spending control system for autonomous AI agents. Set limits, enforce policies, and stay in control on Solana.',
  keywords: [
    'Solana',
    'AI Agents',
    'x402',
    'Spending Controls',
    'DeFi',
    'Web3',
    'AgentVault',
  ],
  openGraph: {
    title: 'AgentVault — Spending Firewall for AI Agents on Solana',
    description:
      'The first on-chain programmable spending control system for autonomous AI agents.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-white">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
