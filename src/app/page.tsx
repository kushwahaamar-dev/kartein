'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Shield,
  Settings2,
  Radio,
  BrainCircuit,
  LayoutDashboard,
  ArrowRight,
  ExternalLink,
  Terminal,
  Activity,
  Lock,
  ChevronRight,
  AlertTriangle,
  Wallet,
  Zap,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/layout/Header';

/* ═══════════════════════════════════════════════════════════
   ANIMATION VARIANTS
   ═══════════════════════════════════════════════════════════ */

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.8 } },
};

const slideInLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: 'easeOut' as const } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const staggerFast = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const layerStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.18, delayChildren: 0.2 } },
};

/* ═══════════════════════════════════════════════════════════
   TERMINAL LOG DATA
   ═══════════════════════════════════════════════════════════ */

const TERMINAL_LINES = [
  { time: '03:22:15', type: 'check', agent: 'research-01', amount: '$2.50 USDC', target: 'openai.api', status: 'approved' },
  { time: '03:22:16', type: 'check', agent: 'trading-bot', amount: '$450.00 USDC', target: 'unknown', status: 'blocked', reason: 'exceeds limit' },
  { time: '03:22:17', type: 'alert', agent: 'research-01', message: 'spending 3x above baseline' },
  { time: '03:22:19', type: 'check', agent: 'data-miner', amount: '$0.85 USDC', target: 'coingecko.api', status: 'approved' },
  { time: '03:22:21', type: 'check', agent: 'shopping-bot', amount: '$124.99 USDC', target: 'amazon.api', status: 'blocked', reason: 'not whitelisted' },
  { time: '03:22:23', type: 'check', agent: 'research-01', amount: '$1.20 USDC', target: 'anthropic.api', status: 'approved' },
  { time: '03:22:25', type: 'alert', agent: 'trading-bot', message: 'kill switch triggered by admin' },
  { time: '03:22:27', type: 'check', agent: 'devops-agent', amount: '$5.00 USDC', target: 'github.api', status: 'approved' },
  { time: '03:22:29', type: 'check', agent: 'data-miner', amount: '$2,100.00 USDC', target: 'premium-feed', status: 'blocked', reason: 'daily cap exceeded' },
  { time: '03:22:31', type: 'check', agent: 'research-01', amount: '$0.50 USDC', target: 'serper.api', status: 'approved' },
  { time: '03:22:33', type: 'alert', agent: 'shopping-bot', message: '12 blocked requests in 60s - possible exploit' },
  { time: '03:22:35', type: 'check', agent: 'devops-agent', amount: '$12.00 USDC', target: 'aws.api', status: 'approved' },
  { time: '03:22:37', type: 'check', agent: 'quant-alpha', amount: '$75.00 USDC', target: 'deribit.api', status: 'approved' },
  { time: '03:22:39', type: 'alert', agent: 'data-miner', message: 'budget 87% consumed - threshold warning' },
  { time: '03:22:41', type: 'check', agent: 'research-01', amount: '$3.00 USDC', target: 'perplexity.api', status: 'approved' },
];

function formatTerminalLine(line: (typeof TERMINAL_LINES)[number]) {
  if (line.type === 'alert') {
    return `[${line.time}] ALERT ── anomaly detected ── agent:${line.agent} ${line.message}`;
  }
  const statusStr = line.status === 'approved' ? '✓ APPROVED' : `✗ BLOCKED (${line.reason})`;
  return `[${line.time}] POLICY CHECK ── agent:${line.agent} ── ${line.amount} ── ${line.target} ── ${statusStr}`;
}

/* ═══════════════════════════════════════════════════════════
   ANIMATED COUNTER HOOK
   ═══════════════════════════════════════════════════════════ */

function useAnimatedCounter(end: number, duration: number = 2000, startOnView: boolean = true) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startOnView) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasStarted, startOnView]);

  useEffect(() => {
    if (!hasStarted) return;
    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [hasStarted, end, duration]);

  return { count, ref };
}

/* ═══════════════════════════════════════════════════════════
   FLOATING GEOMETRIC SHAPES
   ═══════════════════════════════════════════════════════════ */

function FloatingShapes() {
  const shapes = [
    { x: '10%', y: '20%', size: 8, delay: 0, duration: 18, rotation: 45 },
    { x: '85%', y: '15%', size: 6, delay: 2, duration: 22, rotation: 0 },
    { x: '70%', y: '70%', size: 10, delay: 4, duration: 20, rotation: 30 },
    { x: '15%', y: '75%', size: 7, delay: 1, duration: 16, rotation: 60 },
    { x: '50%', y: '10%', size: 5, delay: 3, duration: 24, rotation: 15 },
    { x: '30%', y: '50%', size: 9, delay: 5, duration: 19, rotation: 75 },
    { x: '90%', y: '45%', size: 6, delay: 2.5, duration: 21, rotation: 20 },
    { x: '60%', y: '85%', size: 8, delay: 1.5, duration: 17, rotation: 50 },
    { x: '5%', y: '45%', size: 4, delay: 4.5, duration: 23, rotation: 90 },
    { x: '40%', y: '30%', size: 5, delay: 3.5, duration: 15, rotation: 10 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {shapes.map((shape, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: shape.x, top: shape.y }}
          animate={{
            y: [0, -30, 10, -20, 0],
            x: [0, 15, -10, 20, 0],
            rotate: [shape.rotation, shape.rotation + 90, shape.rotation + 180, shape.rotation + 270, shape.rotation + 360],
            opacity: [0.15, 0.3, 0.15, 0.25, 0.15],
          }}
          transition={{
            duration: shape.duration,
            repeat: Infinity,
            delay: shape.delay,
            ease: 'linear',
          }}
        >
          <div
            className="border border-[#14f195]/20"
            style={{
              width: shape.size,
              height: shape.size,
              transform: `rotate(${shape.rotation}deg)`,
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TYPEWRITER TEXT
   ═══════════════════════════════════════════════════════════ */

function TypewriterText({ text, className }: { text: string; className?: string }) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStarted(true);
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) {
        setDisplayed(text.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 45);
    return () => clearInterval(interval);
  }, [started, text]);

  return (
    <span ref={ref} className={className}>
      {displayed}
      <span className="terminal-cursor" />
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════
   LIVE TERMINAL COMPONENT
   ═══════════════════════════════════════════════════════════ */

function LiveTerminal() {
  const [lines, setLines] = useState<string[]>([]);
  const [lineIndex, setLineIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Start with first 3 lines immediately
    const initial = TERMINAL_LINES.slice(0, 3).map(formatTerminalLine);
    setLines(initial);
    setLineIndex(3);
  }, []);

  useEffect(() => {
    if (lineIndex === 0) return;
    const interval = setInterval(() => {
      setLineIndex((prev) => {
        const next = prev >= TERMINAL_LINES.length ? 0 : prev;
        const newLine = formatTerminalLine(TERMINAL_LINES[next]);
        setLines((prevLines) => {
          const updated = [...prevLines, newLine];
          return updated.length > 12 ? updated.slice(-12) : updated;
        });
        return next + 1;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [lineIndex]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <div className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-xl border border-[#14f195]/10 bg-[#030712]/95 shadow-2xl shadow-[#14f195]/5">
      {/* CRT curvature overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-10 rounded-xl"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 65%, rgba(0,0,0,0.3) 100%)',
        }}
      />
      {/* Scanlines */}
      <div className="scanlines pointer-events-none absolute inset-0 z-10 rounded-xl opacity-30" />
      {/* Terminal header */}
      <div className="flex items-center gap-2 border-b border-[#14f195]/10 bg-[#0a101f]/80 px-4 py-2.5">
        <div className="flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ff3366]/70" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#ffb800]/70" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#14f195]/70" />
        </div>
        <span className="ml-2 font-[var(--font-mono)] text-[10px] tracking-widest text-[#14f195]/40 uppercase">
          agentvault://policy-monitor
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#14f195] opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#14f195]" />
          </span>
          <span className="font-[var(--font-mono)] text-[9px] text-[#14f195]/50">LIVE</span>
        </div>
      </div>
      {/* Terminal body */}
      <div
        ref={scrollRef}
        className="h-[200px] overflow-y-auto p-4 font-[var(--font-mono)] text-xs leading-relaxed sm:h-[180px]"
        style={{ scrollBehavior: 'smooth' }}
      >
        {lines.map((line, i) => (
          <motion.div
            key={`${i}-${line.slice(0, 20)}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className={`whitespace-nowrap py-0.5 ${
              line.includes('BLOCKED') || line.includes('✗')
                ? 'text-[#ff3366]'
                : line.includes('ALERT')
                ? 'text-[#ffb800]'
                : 'text-[#14f195]/80'
            }`}
          >
            {line}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN LANDING PAGE
   ═══════════════════════════════════════════════════════════ */

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  /* Stat counters */
  const stat1 = useAnimatedCounter(24, 2200);  // will display as $2.4M
  const stat2 = useAnimatedCounter(97, 2000);
  const stat3 = useAnimatedCounter(0, 100);

  return (
    <div className="min-h-screen bg-[#030712] text-white overflow-x-hidden">
      <Header />

      {/* ════════════════════════════════════════════════════════
          SECTION 1: HERO
          ════════════════════════════════════════════════════════ */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
        {/* ── Animated background layers ── */}
        <div className="pointer-events-none absolute inset-0">
          {/* Deep base gradient */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(20,241,149,0.08)_0%,_transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(153,69,255,0.08)_0%,_transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(0,212,255,0.05)_0%,_transparent_40%)]" />

          {/* Pulsing green orb */}
          <div
            className="hero-glow-1 absolute left-1/2 top-1/3 h-[700px] w-[700px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(20,241,149,0.12) 0%, transparent 70%)',
            }}
          />
          {/* Pulsing purple orb */}
          <div
            className="hero-glow-2 absolute right-[10%] top-[20%] h-[500px] w-[500px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(153,69,255,0.1) 0%, transparent 70%)',
            }}
          />
          {/* Pulsing cyan orb */}
          <div
            className="hero-glow-1 absolute bottom-[10%] left-[15%] h-[400px] w-[400px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)',
              animationDelay: '4s',
              animationDuration: '10s',
            }}
          />

          {/* Grid overlay */}
          <div className="grid-bg absolute inset-0" />

          {/* Floating geometric shapes */}
          <FloatingShapes />

          {/* Vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_40%,_#030712_100%)]" />
        </div>

        {/* ── Hero content ── */}
        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="relative z-10 mx-auto max-w-6xl px-4 py-32 text-center sm:px-6 lg:px-8"
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="flex flex-col items-center gap-8"
          >
            {/* Top badge */}
            <motion.div variants={fadeUp}>
              <div className="inline-flex items-center gap-3 rounded-full border border-[#14f195]/20 bg-[#14f195]/5 px-5 py-2 font-[var(--font-mono)] text-[11px] tracking-[0.2em] text-[#14f195]/70 uppercase">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#14f195] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#14f195]" />
                </span>
                Solana Devnet
                <span className="text-[#14f195]/30">//</span>
                x402 Protocol
                <span className="text-[#14f195]/30">//</span>
                Live
              </div>
            </motion.div>

            {/* Massive headline */}
            <motion.h1
              variants={fadeUp}
              className="max-w-5xl font-[var(--font-display)] text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl"
            >
              <span className="block text-white/90">THE</span>
              <span className="neon-text block text-[#14f195]">
                SPENDING FIREWALL
              </span>
              <span className="block text-white/90">
                FOR AUTONOMOUS{' '}
                <span className="bg-gradient-to-r from-[#9945ff] to-[#00d4ff] bg-clip-text text-transparent">
                  AI AGENTS
                </span>
              </span>
            </motion.h1>

            {/* Typewriter subheadline */}
            <motion.div variants={fadeUp} className="h-8">
              <p className="font-[var(--font-mono)] text-base tracking-wide text-zinc-400 sm:text-lg">
                <TypewriterText text="Set limits. Enforce policies. Stay in control. On Solana." />
              </p>
            </motion.div>

            {/* CTAs */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col items-center gap-4 pt-4 sm:flex-row"
            >
              <Link href="/dashboard">
                <button className="btn-neon-green group flex h-14 items-center gap-3 rounded-xl px-10 font-[var(--font-display)] text-base font-bold tracking-wide text-[#030712] uppercase">
                  Launch Dashboard
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                <div className="gradient-border group flex h-14 cursor-pointer items-center gap-3 rounded-xl px-10 font-[var(--font-display)] text-base font-bold tracking-wide text-white/80 uppercase transition-colors hover:text-white">
                  View Protocol
                  <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </a>
            </motion.div>

            {/* Live terminal readout */}
            <motion.div variants={fadeUp} className="w-full pt-8">
              <LiveTerminal />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Bottom fade to next section */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#030712] to-transparent" />
      </section>

      {/* ════════════════════════════════════════════════════════
          SECTION 2: THE PROBLEM
          ════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#030712] py-32 sm:py-40">
        {/* Subtle red ambient glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,_rgba(255,51,102,0.06)_0%,_transparent_70%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
            className="flex flex-col items-center gap-20"
          >
            {/* Section label */}
            <motion.div variants={fadeUp} className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#ff3366]" />
                <span className="font-[var(--font-mono)] text-xs tracking-[0.3em] text-[#ff3366] uppercase">
                  The Problem
                </span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#ff3366]" />
              </div>
              <h2 className="max-w-4xl text-center font-[var(--font-display)] text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                Your AI Agents Have{' '}
                <span className="neon-text-red text-[#ff3366]">Unlimited Access</span>{' '}
                to Your Wallet
              </h2>
            </motion.div>

            {/* Stat cards */}
            <motion.div variants={stagger} className="grid w-full gap-6 md:grid-cols-3">
              {/* Card 1: $2.4M */}
              <motion.div variants={scaleIn}>
                <div
                  ref={stat1.ref}
                  className="glow-card group relative overflow-hidden rounded-2xl border border-[#ff3366]/15 bg-gradient-to-b from-[#0a101f] to-[#030712] p-8 transition-all hover:border-[#ff3366]/30"
                >
                  <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#ff3366]/10">
                    <Wallet className="h-5 w-5 text-[#ff3366]/60" />
                  </div>
                  <div className="flex flex-col gap-3">
                    <span className="neon-text-red font-[var(--font-display)] text-5xl font-extrabold text-[#ff3366] sm:text-6xl">
                      ${(stat1.count / 10).toFixed(1)}M
                    </span>
                    <p className="text-sm leading-relaxed text-zinc-400">
                      Lost to rogue AI agents in 2025. Unauthorized transactions, prompt injections, and unchecked spending.
                    </p>
                  </div>
                  {/* Red glow line at bottom */}
                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#ff3366]/40 to-transparent" />
                </div>
              </motion.div>

              {/* Card 2: 97% */}
              <motion.div variants={scaleIn}>
                <div
                  ref={stat2.ref}
                  className="glow-card group relative overflow-hidden rounded-2xl border border-[#ffb800]/15 bg-gradient-to-b from-[#0a101f] to-[#030712] p-8 transition-all hover:border-[#ffb800]/30"
                >
                  <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#ffb800]/10">
                    <AlertTriangle className="h-5 w-5 text-[#ffb800]/60" />
                  </div>
                  <div className="flex flex-col gap-3">
                    <span className="font-[var(--font-display)] text-5xl font-extrabold text-[#ffb800] sm:text-6xl" style={{ textShadow: '0 0 7px rgba(255,184,0,0.4), 0 0 20px rgba(255,184,0,0.2)' }}>
                      {stat2.count}%
                    </span>
                    <p className="text-sm leading-relaxed text-zinc-400">
                      Of enterprises running AI agents report spending control failures. Zero guardrails. Zero oversight.
                    </p>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#ffb800]/40 to-transparent" />
                </div>
              </motion.div>

              {/* Card 3: 0 */}
              <motion.div variants={scaleIn}>
                <div
                  ref={stat3.ref}
                  className="glow-card group relative overflow-hidden rounded-2xl border border-[#14f195]/15 bg-gradient-to-b from-[#0a101f] to-[#030712] p-8 transition-all hover:border-[#14f195]/30"
                >
                  <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#14f195]/10">
                    <Shield className="h-5 w-5 text-[#14f195]/60" />
                  </div>
                  <div className="flex flex-col gap-3">
                    <span className="neon-text font-[var(--font-display)] text-5xl font-extrabold text-[#14f195] sm:text-6xl">
                      {stat3.count}
                    </span>
                    <p className="text-sm leading-relaxed text-zinc-400">
                      On-chain solutions existed.{' '}
                      <span className="font-semibold text-[#14f195]">Until now.</span>{' '}
                      AgentVault is the first programmable spending firewall on Solana.
                    </p>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#14f195]/40 to-transparent" />
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          SECTION 3: FIVE LAYERS OF DEFENSE (ARCHITECTURE)
          ════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#0a101f] py-32 sm:py-40">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-0 top-1/2 h-[800px] w-[600px] -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,_rgba(0,212,255,0.06)_0%,_transparent_70%)]" />
          <div className="absolute right-0 bottom-0 h-[500px] w-[500px] bg-[radial-gradient(ellipse_at_center,_rgba(153,69,255,0.05)_0%,_transparent_70%)]" />
          <div className="grid-bg absolute inset-0 opacity-50" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
            className="flex flex-col items-center gap-20"
          >
            {/* Section header */}
            <motion.div variants={fadeUp} className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#00d4ff]" />
                <span className="font-[var(--font-mono)] text-xs tracking-[0.3em] text-[#00d4ff] uppercase">
                  Architecture
                </span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#00d4ff]" />
              </div>
              <h2 className="neon-text-cyan text-center font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-[#00d4ff] sm:text-4xl md:text-5xl">
                FIVE LAYERS OF DEFENSE
              </h2>
              <p className="max-w-2xl text-center text-base text-zinc-400">
                A defense-in-depth architecture between your AI agents and your wallet.
                Every transaction must pass through all five layers.
              </p>
            </motion.div>

            {/* Five layers - vertical stack */}
            <motion.div variants={layerStagger} className="flex w-full flex-col items-center gap-0">
              {[
                {
                  num: '01',
                  title: 'VAULT',
                  description: 'Secure USDC deposit pool with per-agent budget isolation. Funds stay locked until policy-approved withdrawal.',
                  icon: Lock,
                  color: '#14f195',
                },
                {
                  num: '02',
                  title: 'POLICY ENGINE',
                  description: 'Programmable spending rules enforced on every transaction. Per-agent limits, whitelists, time windows, categories.',
                  icon: Settings2,
                  color: '#9945ff',
                },
                {
                  num: '03',
                  title: 'x402 PROXY',
                  description: 'Intercepts HTTP 402 payment requests before settlement. The gateway between agent intent and on-chain execution.',
                  icon: Radio,
                  color: '#00d4ff',
                },
                {
                  num: '04',
                  title: 'AI MONITOR',
                  description: 'Real-time anomaly detection on spending patterns. Flags unusual behavior. Auto-escalates to human review.',
                  icon: BrainCircuit,
                  color: '#ffb800',
                },
                {
                  num: '05',
                  title: 'DASHBOARD',
                  description: 'Human oversight with kill switch and full audit trail. Freeze agents instantly. Review every transaction.',
                  icon: LayoutDashboard,
                  color: '#ff3366',
                },
              ].map((layer, index) => {
                const Icon = layer.icon;
                return (
                  <motion.div key={layer.num} variants={slideInLeft} className="w-full">
                    {/* Connecting line (not on first) */}
                    {index > 0 && (
                      <div className="flex justify-center">
                        <div
                          className="h-10 w-px"
                          style={{
                            background: `linear-gradient(to bottom, ${
                              [
                                '#14f195',
                                '#9945ff',
                                '#00d4ff',
                                '#ffb800',
                                '#ff3366',
                              ][index - 1]
                            }40, ${layer.color}40)`,
                          }}
                        />
                      </div>
                    )}
                    {/* Layer card */}
                    <div
                      className="glow-card group relative flex items-center gap-6 rounded-xl border bg-[#111827]/60 p-6 backdrop-blur-sm transition-all duration-300 hover:bg-[#111827]/90 sm:p-8"
                      style={{
                        borderColor: `${layer.color}15`,
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = `${layer.color}40`;
                        (e.currentTarget as HTMLElement).style.boxShadow = `0 0 40px ${layer.color}10, inset 0 0 40px ${layer.color}05`;
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = `${layer.color}15`;
                        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                      }}
                    >
                      {/* Layer number */}
                      <div
                        className="hidden shrink-0 font-[var(--font-mono)] text-5xl font-bold opacity-10 sm:block"
                        style={{ color: layer.color }}
                      >
                        {layer.num}
                      </div>
                      {/* Icon */}
                      <div
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl transition-all duration-300"
                        style={{
                          background: `${layer.color}10`,
                          border: `1px solid ${layer.color}20`,
                        }}
                      >
                        <Icon className="h-6 w-6" style={{ color: layer.color }} />
                      </div>
                      {/* Content */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-3">
                          <span className="font-[var(--font-mono)] text-[10px] tracking-[0.3em] text-zinc-500 uppercase sm:hidden">
                            Layer {layer.num}
                          </span>
                        </div>
                        <h3
                          className="font-[var(--font-display)] text-lg font-bold tracking-wide sm:text-xl"
                          style={{ color: layer.color }}
                        >
                          {layer.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-zinc-400">
                          {layer.description}
                        </p>
                      </div>
                      {/* Arrow indicator */}
                      <ChevronRight
                        className="ml-auto hidden h-5 w-5 shrink-0 opacity-0 transition-all group-hover:opacity-100 sm:block"
                        style={{ color: layer.color }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          SECTION 4: LIVE DEMO / DASHBOARD PREVIEW
          ════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#030712] py-32 sm:py-40">
        {/* Background effects */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,_rgba(20,241,149,0.05)_0%,_transparent_60%)]" />
          <div className="grid-bg absolute inset-0 opacity-30" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
            className="flex flex-col items-center gap-16"
          >
            {/* Section header */}
            <motion.div variants={fadeUp} className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#14f195]" />
                <span className="font-[var(--font-mono)] text-xs tracking-[0.3em] text-[#14f195] uppercase">
                  Dashboard
                </span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#14f195]" />
              </div>
              <h2 className="text-center font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                SEE IT IN{' '}
                <span className="neon-text text-[#14f195]">ACTION</span>
              </h2>
              <p className="max-w-xl text-center text-base text-zinc-400">
                Real-time visibility into every agent, every transaction, every policy decision.
                Full control at your fingertips.
              </p>
            </motion.div>

            {/* Mock dashboard */}
            <motion.div variants={scaleIn} className="w-full">
              <div className="relative overflow-hidden rounded-2xl border border-[#14f195]/10 bg-[#0a101f] shadow-2xl shadow-[#14f195]/5">
                {/* Dashboard header bar */}
                <div className="flex items-center justify-between border-b border-white/5 bg-[#111827]/80 px-6 py-3">
                  <div className="flex items-center gap-3">
                    <Shield className="h-4 w-4 text-[#14f195]" />
                    <span className="font-[var(--font-display)] text-sm font-bold tracking-wide text-white">
                      AGENTVAULT
                    </span>
                    <Badge className="border-[#14f195]/20 bg-[#14f195]/10 text-[10px] font-medium text-[#14f195]">
                      DEVNET
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden items-center gap-2 sm:flex">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#14f195] opacity-75" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#14f195]" />
                      </span>
                      <span className="font-[var(--font-mono)] text-[10px] text-zinc-500">3 agents online</span>
                    </div>
                    <span className="font-[var(--font-mono)] text-[10px] text-zinc-600">7xKX...gAsU</span>
                  </div>
                </div>

                {/* Dashboard grid */}
                <div className="grid gap-4 p-6 sm:grid-cols-4">
                  {/* Stat cards row */}
                  {[
                    { label: 'Vault Balance', value: '$625.00', sub: 'USDC', color: '#14f195' },
                    { label: 'Active Agents', value: '3', sub: 'of 5 slots', color: '#9945ff' },
                    { label: 'Blocked Today', value: '7', sub: 'transactions', color: '#ff3366' },
                    { label: 'Approved Today', value: '42', sub: 'transactions', color: '#00d4ff' },
                  ].map((stat, i) => (
                    <div key={i} className="rounded-xl border border-white/5 bg-[#111827]/50 p-4">
                      <p className="font-[var(--font-mono)] text-[10px] tracking-wider text-zinc-500 uppercase">
                        {stat.label}
                      </p>
                      <p className="mt-1 font-[var(--font-display)] text-2xl font-bold" style={{ color: stat.color }}>
                        {stat.value}
                      </p>
                      <p className="font-[var(--font-mono)] text-[10px] text-zinc-600">{stat.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Agent list preview */}
                <div className="border-t border-white/5 px-6 py-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                      Active Agents
                    </span>
                    <Activity className="h-3.5 w-3.5 text-zinc-600" />
                  </div>
                  <div className="space-y-2">
                    {[
                      {
                        name: 'research-01',
                        status: 'active',
                        spent: '$47.50',
                        limit: '$100.00',
                        pct: 47,
                        color: '#14f195',
                      },
                      {
                        name: 'trading-bot',
                        status: 'frozen',
                        spent: '$0.00',
                        limit: '$500.00',
                        pct: 0,
                        color: '#ff3366',
                      },
                      {
                        name: 'data-miner',
                        status: 'active',
                        spent: '$23.80',
                        limit: '$50.00',
                        pct: 48,
                        color: '#14f195',
                      },
                    ].map((agent) => (
                      <div
                        key={agent.name}
                        className="flex items-center gap-4 rounded-lg border border-white/5 bg-[#030712]/50 px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="h-2 w-2 rounded-full"
                            style={{
                              background: agent.status === 'active' ? '#14f195' : '#ff3366',
                              boxShadow: `0 0 6px ${agent.status === 'active' ? '#14f195' : '#ff3366'}60`,
                            }}
                          />
                          <span className="font-[var(--font-mono)] text-xs text-zinc-300">
                            {agent.name}
                          </span>
                        </div>
                        {agent.status === 'frozen' && (
                          <Badge className="border-[#ff3366]/20 bg-[#ff3366]/10 text-[9px] font-bold text-[#ff3366]">
                            FROZEN
                          </Badge>
                        )}
                        <div className="ml-auto flex items-center gap-3">
                          <div className="hidden items-center gap-2 sm:flex">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/5">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${agent.pct}%`,
                                  background: agent.pct > 80 ? '#ff3366' : agent.pct > 50 ? '#ffb800' : '#14f195',
                                }}
                              />
                            </div>
                          </div>
                          <span className="font-[var(--font-mono)] text-[10px] text-zinc-500">
                            {agent.spent}/{agent.limit}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent transactions preview */}
                <div className="border-t border-white/5 px-6 py-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
                      Recent Transactions
                    </span>
                    <Terminal className="h-3.5 w-3.5 text-zinc-600" />
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { time: '03:22:15', agent: 'research-01', amount: '$2.50', target: 'openai.api', status: 'approved' },
                      { time: '03:22:16', agent: 'trading-bot', amount: '$450.00', target: 'unknown', status: 'blocked' },
                      { time: '03:22:19', agent: 'data-miner', amount: '$0.85', target: 'coingecko.api', status: 'approved' },
                      { time: '03:22:21', agent: 'shopping-bot', amount: '$124.99', target: 'amazon.api', status: 'blocked' },
                    ].map((tx, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-md px-3 py-2 font-[var(--font-mono)] text-[11px] transition-colors hover:bg-white/[0.02]">
                        <span className="text-zinc-600">{tx.time}</span>
                        <span className="text-zinc-400">{tx.agent}</span>
                        <span className="text-zinc-300">{tx.amount}</span>
                        <span className="hidden text-zinc-500 sm:inline">{tx.target}</span>
                        <span className="ml-auto flex items-center gap-1.5">
                          {tx.status === 'approved' ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-[#14f195]" />
                              <span className="text-[#14f195]">APPROVED</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3 text-[#ff3366]" />
                              <span className="text-[#ff3366]">BLOCKED</span>
                            </>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom shimmer effect */}
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#14f195]/20 to-transparent" />
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div variants={fadeUp}>
              <Link href="/dashboard">
                <button className="btn-neon-green group flex h-14 items-center gap-3 rounded-xl px-12 font-[var(--font-display)] text-base font-bold tracking-wide text-[#030712] uppercase">
                  Try the Live Demo
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          SECTION 5: HOW IT WORKS - FLOW
          ════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#0a101f] py-32 sm:py-40">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-0 h-[600px] w-[600px] bg-[radial-gradient(ellipse_at_center,_rgba(153,69,255,0.06)_0%,_transparent_70%)]" />
          <div className="grid-bg absolute inset-0 opacity-30" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
            className="flex flex-col items-center gap-20"
          >
            {/* Section header */}
            <motion.div variants={fadeUp} className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#9945ff]" />
                <span className="font-[var(--font-mono)] text-xs tracking-[0.3em] text-[#9945ff] uppercase">
                  Protocol Flow
                </span>
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#9945ff]" />
              </div>
              <h2 className="text-center font-[var(--font-display)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
                HOW IT{' '}
                <span className="neon-text-purple text-[#9945ff]">WORKS</span>
              </h2>
            </motion.div>

            {/* Three step flow */}
            <motion.div variants={stagger} className="grid w-full gap-8 lg:grid-cols-3">
              {/* Step 1 */}
              <motion.div variants={fadeUp}>
                <div className="relative flex h-full flex-col gap-5 rounded-2xl border border-[#9945ff]/10 bg-[#111827]/40 p-8 transition-all hover:border-[#9945ff]/25">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9945ff]/30 bg-[#9945ff]/10 font-[var(--font-display)] text-sm font-bold text-[#9945ff]">
                      1
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-[#9945ff]/30 to-transparent" />
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                    Agent Hits a Paywall
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Your AI agent encounters a service requiring payment. It sends an HTTP 402 request through the AgentVault proxy.
                  </p>
                  {/* Mini code block */}
                  <div className="mt-auto overflow-hidden rounded-lg border border-white/5 bg-[#030712]/80">
                    <div className="flex items-center gap-2 border-b border-white/5 px-3 py-1.5">
                      <Terminal className="h-3 w-3 text-zinc-600" />
                      <span className="font-[var(--font-mono)] text-[9px] text-zinc-600">x402 request</span>
                    </div>
                    <pre className="overflow-x-auto p-3 font-[var(--font-mono)] text-[11px] leading-relaxed">
                      <code>
                        <span className="text-[#9945ff]">POST</span>{' '}
                        <span className="text-zinc-500">/api/x402/pay</span>{'\n'}
                        <span className="text-zinc-600">{'{'}</span>{'\n'}
                        {'  '}<span className="text-[#00d4ff]">&quot;agent&quot;</span>: <span className="text-[#14f195]">&quot;research-01&quot;</span>{'\n'}
                        {'  '}<span className="text-[#00d4ff]">&quot;amount&quot;</span>: <span className="text-[#ffb800]">2.50</span>{'\n'}
                        {'  '}<span className="text-[#00d4ff]">&quot;target&quot;</span>: <span className="text-[#14f195]">&quot;openai.api&quot;</span>{'\n'}
                        <span className="text-zinc-600">{'}'}</span>
                      </code>
                    </pre>
                  </div>
                </div>
              </motion.div>

              {/* Step 2 */}
              <motion.div variants={fadeUp}>
                <div className="relative flex h-full flex-col gap-5 rounded-2xl border border-[#9945ff]/10 bg-[#111827]/40 p-8 transition-all hover:border-[#9945ff]/25">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9945ff]/30 bg-[#9945ff]/10 font-[var(--font-display)] text-sm font-bold text-[#9945ff]">
                      2
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-[#9945ff]/30 to-transparent" />
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                    Policy Engine Decides
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Every request passes through five layers of validation. Rules are programmable and enforced on-chain.
                  </p>
                  {/* Policy checks visual */}
                  <div className="mt-auto flex flex-col gap-1.5 rounded-lg border border-white/5 bg-[#030712]/80 p-3">
                    {[
                      { label: 'Per-transaction limit ($100)', pass: true },
                      { label: 'Daily spending cap ($200)', pass: true },
                      { label: 'Recipient whitelist', pass: true },
                      { label: 'Anomaly score < threshold', pass: true },
                      { label: 'Time window (24/7)', pass: true },
                    ].map((check, i) => (
                      <div key={i} className="flex items-center gap-2 rounded px-2 py-1 font-[var(--font-mono)] text-[10px]">
                        {check.pass ? (
                          <CheckCircle2 className="h-3 w-3 shrink-0 text-[#14f195]" />
                        ) : (
                          <XCircle className="h-3 w-3 shrink-0 text-[#ff3366]" />
                        )}
                        <span className="text-zinc-400">{check.label}</span>
                        <span className={`ml-auto font-bold ${check.pass ? 'text-[#14f195]' : 'text-[#ff3366]'}`}>
                          {check.pass ? 'PASS' : 'FAIL'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Step 3 */}
              <motion.div variants={fadeUp}>
                <div className="relative flex h-full flex-col gap-5 rounded-2xl border border-[#9945ff]/10 bg-[#111827]/40 p-8 transition-all hover:border-[#9945ff]/25">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#9945ff]/30 bg-[#9945ff]/10 font-[var(--font-display)] text-sm font-bold text-[#9945ff]">
                      3
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-[#9945ff]/30 to-transparent" />
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-white">
                    Approve, Block, or Alert
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Approved transactions settle on Solana. Blocked ones are logged with reason codes. Anomalies trigger alerts.
                  </p>
                  {/* Result visual */}
                  <div className="mt-auto flex flex-col gap-2 rounded-lg border border-white/5 bg-[#030712]/80 p-3">
                    <div className="flex items-center gap-2 rounded-md bg-[#14f195]/5 px-3 py-2 font-[var(--font-mono)] text-[10px]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#14f195]" />
                      <span className="text-[#14f195]">APPROVED</span>
                      <span className="ml-auto text-zinc-500">$2.50 USDC</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md bg-[#ff3366]/5 px-3 py-2 font-[var(--font-mono)] text-[10px]">
                      <XCircle className="h-3.5 w-3.5 text-[#ff3366]" />
                      <span className="text-[#ff3366]">BLOCKED</span>
                      <span className="ml-auto text-zinc-500">exceeds limit</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md bg-[#ffb800]/5 px-3 py-2 font-[var(--font-mono)] text-[10px]">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#ffb800]" />
                      <span className="text-[#ffb800]">ALERT</span>
                      <span className="ml-auto text-zinc-500">anomaly flagged</span>
                    </div>
                    {/* Solana tx link */}
                    <div className="mt-1 flex items-center gap-2 font-[var(--font-mono)] text-[9px] text-zinc-600">
                      <Zap className="h-2.5 w-2.5" />
                      <span>Settled on Solana: 5xHn...kQ2p</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          SECTION 6: TECH & CREDIBILITY BAR
          ════════════════════════════════════════════════════════ */}
      <section className="relative border-t border-white/5 bg-[#030712] py-20">
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerFast}
            className="flex flex-col items-center gap-10"
          >
            <motion.p variants={fadeIn} className="font-[var(--font-mono)] text-[10px] tracking-[0.4em] text-zinc-600 uppercase">
              Built With
            </motion.p>
            <motion.div variants={staggerFast} className="flex flex-wrap items-center justify-center gap-3">
              {[
                { name: 'Solana', color: '#9945ff' },
                { name: 'x402 Protocol', color: '#14f195' },
                { name: 'Anchor', color: '#00d4ff' },
                { name: 'Next.js', color: '#ffffff' },
                { name: 'TypeScript', color: '#3178c6' },
                { name: 'Zustand', color: '#ffb800' },
                { name: 'Tailwind CSS', color: '#06b6d4' },
              ].map((tech) => (
                <motion.div key={tech.name} variants={scaleIn}>
                  <div
                    className="rounded-lg border px-4 py-2 font-[var(--font-mono)] text-xs transition-all hover:bg-white/[0.02]"
                    style={{
                      borderColor: `${tech.color}20`,
                      color: `${tech.color}90`,
                    }}
                  >
                    {tech.name}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════
          FOOTER
          ════════════════════════════════════════════════════════ */}
      <footer className="relative border-t border-white/5 bg-[#030712] py-16">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute bottom-0 left-1/2 h-[300px] w-[600px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,_rgba(20,241,149,0.03)_0%,_transparent_70%)]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-8">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#14f195]/20 bg-[#14f195]/10">
                <Shield className="h-5 w-5 text-[#14f195]" />
              </div>
              <span className="font-[var(--font-display)] text-xl font-bold tracking-wide text-white">
                AGENTVAULT
              </span>
            </div>

            {/* Tagline */}
            <p className="max-w-md text-center text-sm text-zinc-500">
              Programmable spending firewall for autonomous AI agents on Solana.
            </p>

            {/* Links */}
            <div className="flex items-center gap-8">
              <Link
                href="/dashboard"
                className="font-[var(--font-mono)] text-xs text-zinc-500 transition-colors hover:text-[#14f195]"
              >
                Dashboard
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-[var(--font-mono)] text-xs text-zinc-500 transition-colors hover:text-[#14f195]"
              >
                GitHub
              </a>
              <a
                href="https://solana.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-[var(--font-mono)] text-xs text-zinc-500 transition-colors hover:text-[#14f195]"
              >
                Solana
              </a>
              <a
                href="https://www.x402.org"
                target="_blank"
                rel="noopener noreferrer"
                className="font-[var(--font-mono)] text-xs text-zinc-500 transition-colors hover:text-[#14f195]"
              >
                x402 Protocol
              </a>
            </div>

            {/* Divider */}
            <div className="h-px w-full max-w-xs bg-gradient-to-r from-transparent via-white/5 to-transparent" />

            {/* Built at */}
            <p className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-zinc-700 uppercase">
              Built at Sol Hack3rs 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
