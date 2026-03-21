'use client';

import Link from 'next/link';
import { Shield, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-[rgba(20,241,149,0.08)]">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative flex h-8 w-8 items-center justify-center">
            <Shield
              className="h-5 w-5 text-[#14f195] transition-all group-hover:scale-110"
              style={{ filter: 'drop-shadow(0 0 8px rgba(20,241,149,0.5))' }}
            />
          </div>
          <span className="font-[var(--font-display)] text-sm uppercase tracking-[0.25em] text-white">
            AGENTVAULT
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {[
            { href: '/dashboard', label: 'DASHBOARD' },
            { href: '#how-it-works', label: 'HOW IT WORKS' },
            { href: 'https://github.com', label: 'GITHUB', external: true },
          ].map((link) => {
            const cls =
              'rounded px-3 py-1.5 font-[var(--font-mono)] text-[11px] uppercase tracking-wider text-zinc-500 transition-colors hover:text-[#14f195] hover:bg-[rgba(20,241,149,0.05)]';
            if (link.external) {
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cls}
                >
                  {link.label}
                </a>
              );
            }
            return (
              <Link key={link.label} href={link.href} className={cls}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side: status + CTA */}
        <div className="hidden items-center gap-4 md:flex">
          {/* Status bar */}
          <div className="flex items-center gap-1.5">
            <div className="size-1.5 rounded-full bg-[#14f195] status-live" />
            <span className="font-[var(--font-mono)] text-[10px] text-zinc-600">SOLANA DEVNET</span>
          </div>

          {/* Launch button */}
          <Link href="/dashboard">
            <div className="gradient-border rounded-lg">
              <button className="rounded-[11px] bg-[#0a101f] px-4 py-1.5 font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-[#14f195] transition-colors hover:bg-[#111827]">
                LAUNCH APP
              </button>
            </div>
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:text-[#14f195] md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[rgba(20,241,149,0.06)] glass md:hidden"
          >
            <nav className="flex flex-col gap-1 p-4">
              {[
                { href: '/dashboard', label: 'DASHBOARD' },
                { href: '#how-it-works', label: 'HOW IT WORKS' },
                { href: 'https://github.com', label: 'GITHUB', external: true },
              ].map((link) => {
                const cls =
                  'rounded-lg px-3 py-2.5 font-[var(--font-mono)] text-[11px] uppercase tracking-wider text-zinc-500 transition-colors hover:text-[#14f195] hover:bg-[rgba(20,241,149,0.05)]';
                if (link.external) {
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cls}
                    >
                      {link.label}
                    </a>
                  );
                }
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cls}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-2 border-t border-[rgba(20,241,149,0.06)] pt-3">
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <button className="btn-neon-green w-full rounded-lg px-4 py-2 font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-[#030712]">
                    LAUNCH APP
                  </button>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
