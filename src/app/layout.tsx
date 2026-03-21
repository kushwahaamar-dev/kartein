import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Kartein — Spending Firewall for AI Agents on Solana',
  description:
    'Kartein sits between your AI agents and your wallet. Every transaction is validated, logged, and controllable.',
  keywords: ['Solana', 'AI Agents', 'x402', 'Spending Controls', 'DeFi', 'Web3', 'Kartein'],
  openGraph: {
    title: 'Kartein — Spending Firewall for AI Agents on Solana',
    description: 'Kartein sits between your AI agents and your wallet. Every transaction is validated, logged, and controllable.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-white text-[#09090b]">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
