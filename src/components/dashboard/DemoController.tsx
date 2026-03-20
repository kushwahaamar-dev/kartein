'use client';

import { motion } from 'framer-motion';
import { Play, Square, RotateCcw, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';

const SPEED_OPTIONS = [
  { label: 'Slow', value: 3000 },
  { label: 'Medium', value: 2000 },
  { label: 'Fast', value: 500 },
] as const;

export function DemoController() {
  const demoRunning = useStore((s) => s.demoRunning);
  const demoSpeed = useStore((s) => s.demoSpeed);
  const startDemo = useStore((s) => s.startDemo);
  const stopDemo = useStore((s) => s.stopDemo);
  const setDemoSpeed = useStore((s) => s.setDemoSpeed);
  const resetAll = useStore((s) => s.resetAll);

  return (
    <div className="rounded-xl border border-zinc-800/60 bg-zinc-950/50 p-5 space-y-5">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-200">Demo Simulation</h3>
          {/* Status indicator */}
          <div className="flex items-center gap-2">
            {demoRunning ? (
              <motion.div
                className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="size-1.5 rounded-full bg-emerald-400" />
                <span className="text-[11px] font-medium text-emerald-400">Running</span>
              </motion.div>
            ) : (
              <div className="flex items-center gap-1.5 rounded-full bg-zinc-800/60 px-2.5 py-1">
                <div className="size-1.5 rounded-full bg-zinc-500" />
                <span className="text-[11px] font-medium text-zinc-500">Stopped</span>
              </div>
            )}
          </div>
        </div>
        <p className="text-xs leading-relaxed text-zinc-500">
          Simulate AI agents making x402 payment requests. Watch the policy engine approve or
          block transactions in real-time.
        </p>
      </div>

      {/* Start / Stop buttons */}
      <div className="flex gap-2">
        {!demoRunning ? (
          <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              size="lg"
              className="w-full bg-emerald-600 text-white hover:bg-emerald-500"
              onClick={startDemo}
            >
              <Play className="size-4" />
              Start Demo
            </Button>
          </motion.div>
        ) : (
          <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="destructive"
              size="lg"
              className="w-full"
              onClick={stopDemo}
            >
              <Square className="size-4" />
              Stop Demo
            </Button>
          </motion.div>
        )}
      </div>

      {/* Speed Control */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Gauge className="size-3.5" />
          <span className="font-medium">Speed</span>
        </div>
        <div className="flex gap-1.5">
          {SPEED_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => setDemoSpeed(option.value)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                demoSpeed === option.value
                  ? 'bg-zinc-700 text-white shadow-sm'
                  : 'bg-zinc-800/40 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-400'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reset */}
      <Button
        variant="secondary"
        size="sm"
        className="w-full bg-zinc-800/60 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300"
        onClick={resetAll}
      >
        <RotateCcw className="size-3.5" />
        Reset All
      </Button>
    </div>
  );
}
