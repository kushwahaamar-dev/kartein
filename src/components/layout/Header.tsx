'use client';

import Link from 'next/link';
import { Shield, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e4e4e7] bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-[#09090b]" />
          <span className="text-sm font-semibold tracking-tight text-[#09090b]">
            Kartein
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          {[
            { href: '/dashboard', label: 'Dashboard' },
            { href: '#docs', label: 'Docs' },
            { href: 'https://github.com', label: 'GitHub', external: true },
          ].map((link) => {
            const cls =
              'text-sm text-[#71717a] transition-colors hover:text-[#09090b]';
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

        {/* Right side: CTA */}
        <div className="hidden items-center md:flex">
          <Link href="/dashboard">
            <Button size="sm" className="h-8 rounded-lg bg-[#09090b] px-4 text-xs font-medium text-white hover:bg-[#09090b]/90">
              Launch App
            </Button>
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:text-[#09090b] md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-[#e4e4e7] bg-white md:hidden">
          <nav className="flex flex-col gap-1 p-4">
            {[
              { href: '/dashboard', label: 'Dashboard' },
              { href: '#docs', label: 'Docs' },
              { href: 'https://github.com', label: 'GitHub', external: true },
            ].map((link) => {
              const cls =
                'rounded-lg px-3 py-2.5 text-sm text-[#71717a] transition-colors hover:text-[#09090b] hover:bg-[#f4f4f5]';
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
            <div className="mt-2 border-t border-[#e4e4e7] pt-3">
              <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                <Button className="w-full bg-[#09090b] text-white hover:bg-[#09090b]/90">
                  Launch App
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
