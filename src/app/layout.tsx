import type { Metadata } from 'next';
import { Syne, Outfit, JetBrains_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const syne = Syne({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['700', '800'],
});

const outfit = Outfit({
  variable: '--font-body',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '700'],
});

export const metadata: Metadata = {
  title: 'AgentVault — Spending Firewall for AI Agents on Solana',
  description:
    'The first on-chain programmable spending control system for autonomous AI agents. Set limits, enforce policies, and stay in control on Solana.',
  keywords: ['Solana', 'AI Agents', 'x402', 'Spending Controls', 'DeFi', 'Web3', 'AgentVault'],
  openGraph: {
    title: 'AgentVault — Spending Firewall for AI Agents on Solana',
    description: 'The first on-chain programmable spending control system for autonomous AI agents.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${outfit.variable} ${jetbrainsMono.variable} dark antialiased`}
    >
      <body className="min-h-screen bg-[#030712] text-white" style={{ fontFamily: 'var(--font-body)' }}>
        {children}
        <Toaster position="bottom-right" theme="dark" />
      </body>
    </html>
  );
}
