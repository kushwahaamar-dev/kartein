import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Instrument_Serif } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const geist = Geist({
  variable: '--font-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-serif',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'Kartein — Spending Firewall for AI Agents on Solana',
  description:
    'The first programmable spending control layer for autonomous AI agents. Set limits, enforce policies, stay in control. Built on Solana.',
  keywords: ['Solana', 'AI Agents', 'x402', 'Spending Controls', 'DeFi', 'Kartein'],
  openGraph: {
    title: 'Kartein — Spending Firewall for AI Agents on Solana',
    description: 'Programmable spending controls for autonomous AI agents on Solana.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable} antialiased`}
    >
      <body className="grain min-h-svh bg-white text-zinc-950 font-[family-name:var(--font-sans)]">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
