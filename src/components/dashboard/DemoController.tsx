'use client';

import { Play, Square, RotateCcw, Presentation } from 'lucide-react';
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
  const guidedDemoRunning = useStore((s) => s.guidedDemoRunning);
  const guidedDemoNarration = useStore((s) => s.guidedDemoNarration);
  const guidedDemoStep = useStore((s) => s.guidedDemoStep);
  const startGuidedDemo = useStore((s) => s.startGuidedDemo);
  const stopGuidedDemo = useStore((s) => s.stopGuidedDemo);

  const isAnyRunning = demoRunning || guidedDemoRunning;

  return (
    <div className="space-y-3">
      {/* Main controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-50 px-5 py-3 ring-1 ring-zinc-950/[0.04]">
        {/* Left: Label + status */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-zinc-950">Demo</span>
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                isAnyRunning ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-300'
              }`}
            />
            <span className="text-sm text-zinc-600">
              {guidedDemoRunning ? 'Guided' : demoRunning ? 'Running' : 'Stopped'}
            </span>
          </div>
        </div>

        {/* Center: Buttons */}
        <div className="flex items-center gap-2">
          {/* Guided demo button */}
          {!isAnyRunning && (
            <button
              onClick={startGuidedDemo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-1.5 text-xs font-medium text-white active:translate-y-px"
            >
              <Presentation className="h-3 w-3" />
              Guided Demo
            </button>
          )}

          {/* Random demo button */}
          {!isAnyRunning && (
            <button
              onClick={startDemo}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-950/10 active:translate-y-px"
            >
              <Play className="h-3 w-3" />
              Free Run
            </button>
          )}

          {/* Stop button */}
          {isAnyRunning && (
            <button
              onClick={() => { stopDemo(); stopGuidedDemo(); }}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium text-red-500 ring-1 ring-red-500/20 active:translate-y-px"
            >
              <Square className="h-3 w-3" />
              Stop
            </button>
          )}
        </div>

        {/* Right: Speed selector + Reset */}
        <div className="flex items-center gap-3">
          {!guidedDemoRunning && (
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
          )}

          <button
            onClick={() => { stopDemo(); stopGuidedDemo(); resetAll(); }}
            className="inline-flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-zinc-950"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Narration bar — shows during guided demo */}
      {(guidedDemoRunning || guidedDemoNarration) && (
        <div className="flex items-center gap-3 rounded-xl bg-zinc-950 px-5 py-3 text-white">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {guidedDemoRunning && (
              <span className="font-mono text-[10px] text-zinc-400 tabular-nums shrink-0">
                {String(guidedDemoStep + 1).padStart(2, '0')}/14
              </span>
            )}
            <span className="text-sm truncate">
              {guidedDemoNarration}
            </span>
          </div>
          {guidedDemoRunning && (
            <div className="flex gap-0.5 shrink-0">
              {Array.from({ length: 14 }, (_, i) => (
                <div
                  key={i}
                  className={`h-1 w-3 rounded-full transition-colors ${
                    i <= guidedDemoStep ? 'bg-white' : 'bg-zinc-700'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
