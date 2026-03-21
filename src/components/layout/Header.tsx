'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { KarteinLogo } from '@/components/KarteinLogo';
import { useState } from 'react';

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-950/5 bg-white/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-70">
          <KarteinLogo size={22} />
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-zinc-950">
            Kartein
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {[
            { href: '/dashboard', label: 'Dashboard' },
            { href: 'https://github.com/kushwahaamar-dev/kartein', label: 'GitHub', external: true },
          ].map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md px-3 py-1.5 text-[13px] font-medium text-zinc-500 transition-colors duration-150 hover:text-zinc-950"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  isDashboard && link.href === '/dashboard'
                    ? 'text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* CTA */}
        <div className="hidden md:block">
          <Link href="/dashboard">
            <button className="h-8 rounded-lg bg-zinc-950 px-3.5 text-[13px] font-medium text-white transition-all duration-150 hover:bg-zinc-800 active:translate-y-px active:bg-zinc-700">
              Launch App
            </button>
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:text-zinc-950 md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-zinc-950/5 bg-white p-4 md:hidden">
          <nav className="flex flex-col gap-1">
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-[13px] font-medium text-zinc-600 hover:text-zinc-950"
            >
              Dashboard
            </Link>
            <a
              href="https://github.com/kushwahaamar-dev/kartein"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-3 py-2 text-[13px] font-medium text-zinc-600 hover:text-zinc-950"
            >
              GitHub
            </a>
            <div className="mt-2 border-t border-zinc-950/5 pt-3">
              <Link href="/dashboard" onClick={() => setOpen(false)}>
                <button className="w-full rounded-lg bg-zinc-950 px-4 py-2 text-[13px] font-medium text-white">
                  Launch App
                </button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
