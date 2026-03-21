'use client';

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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-50 px-5 py-3 ring-1 ring-zinc-950/[0.04]">
      {/* Left: Label + status */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-zinc-950">Demo</span>
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              demoRunning ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-300'
            }`}
          />
          <span className="text-sm text-zinc-600">
            {demoRunning ? 'Running' : 'Stopped'}
          </span>
        </div>
      </div>

      {/* Center: Play/Stop */}
      <div className="flex items-center gap-2">
        {!demoRunning ? (
          <button
            onClick={startDemo}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white active:translate-y-px"
          >
            <Play className="h-3 w-3" />
            Start
          </button>
        ) : (
          <button
            onClick={stopDemo}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-950/10 active:translate-y-px"
          >
            <Square className="h-3 w-3" />
            Stop
          </button>
        )}
      </div>

      {/* Right: Speed selector + Reset */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-0.5 rounded-lg p-0.5 ring-1 ring-zinc-950/10">
          {SPEED_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => setDemoSpeed(option.value)}
              className={`rounded-md px-2.5 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                demoSpeed === option.value
                  ? 'bg-zinc-950 text-white'
                  : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          onClick={resetAll}
          className="inline-flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-zinc-950"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>
    </div>
  );
}
