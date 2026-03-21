'use client';

import { motion } from 'framer-motion';
import { Play, Square, RotateCcw } from 'lucide-react';
import { useStore } from '@/lib/store';

const SPEED_OPTIONS = [
  { label: '1x', value: 3000 },
  { label: '2x', value: 2000 },
  { label: '5x', value: 500 },
] as const;

export function DemoController() {
  const demoRunning = useStore((s) => s.demoRunning);
  const demoSpeed = useStore((s) => s.demoSpeed);
  const startDemo = useStore((s) => s.startDemo);
  const stopDemo = useStore((s) => s.stopDemo);
  const setDemoSpeed = useStore((s) => s.setDemoSpeed);
  const resetAll = useStore((s) => s.resetAll);

  return (
    <div className="data-panel overflow-hidden">
      <div className="data-panel-header flex items-center justify-between gap-4 px-4 py-2.5">
        {/* Left: Label + status */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-[var(--font-display)] uppercase tracking-[0.2em] text-zinc-400">
            SIMULATION
          </span>
          <div className="flex items-center gap-1.5">
            {demoRunning ? (
              <motion.div
                className="flex items-center gap-1.5"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="size-1.5 rounded-full bg-[#14f195] shadow-[0_0_6px_rgba(20,241,149,0.6)]" />
                <span className="font-[var(--font-mono)] text-[10px] text-[#14f195]">RUNNING</span>
              </motion.div>
            ) : (
              <div className="flex items-center gap-1.5">
                <div className="size-1.5 rounded-full bg-zinc-600" />
                <span className="font-[var(--font-mono)] text-[10px] text-zinc-600">STANDBY</span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Play/Stop */}
        <div className="flex items-center gap-2">
          {!demoRunning ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-neon-green flex items-center gap-1.5 rounded-lg px-4 py-1.5 font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-[#030712]"
              onClick={startDemo}
            >
              <Play className="size-3.5" />
              START
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-neon-red flex items-center gap-1.5 rounded-lg px-4 py-1.5 font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-white"
              onClick={stopDemo}
            >
              <Square className="size-3" />
              STOP
            </motion.button>
          )}
        </div>

        {/* Right: Speed selector */}
        <div className="flex items-center gap-1">
          {SPEED_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => setDemoSpeed(option.value)}
              className={`rounded px-2.5 py-1 font-[var(--font-mono)] text-[10px] font-bold transition-all ${
                demoSpeed === option.value
                  ? 'bg-[rgba(20,241,149,0.15)] text-[#14f195] shadow-[0_0_8px_rgba(20,241,149,0.2)]'
                  : 'text-zinc-600 hover:text-zinc-400'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex items-center justify-between px-4 py-1.5">
        <p className="text-[10px] text-zinc-600">
          Simulate AI agent x402 payment requests in real-time.
        </p>
        <button
          onClick={resetAll}
          className="flex items-center gap-1 font-[var(--font-mono)] text-[10px] text-zinc-600 transition-colors hover:text-zinc-400"
        >
          <RotateCcw className="size-2.5" />
          Reset
        </button>
      </div>
    </div>
  );
}
