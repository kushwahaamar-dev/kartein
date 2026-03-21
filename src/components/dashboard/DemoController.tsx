'use client';

import { Play, Square, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
    <Card className="border-[#e4e4e7] bg-white shadow-none">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Left: Label + status */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#71717a]">
            Demo
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                demoRunning ? 'bg-[#059669]' : 'bg-[#d4d4d8]'
              }`}
            />
            <span className="font-mono text-[10px] text-[#71717a]">
              {demoRunning ? 'Running' : 'Stopped'}
            </span>
          </div>
        </div>

        {/* Center: Play/Stop */}
        <div className="flex items-center gap-2">
          {!demoRunning ? (
            <Button
              size="sm"
              className="h-7 gap-1.5 bg-[#09090b] px-3 text-xs font-medium text-white hover:bg-[#09090b]/90"
              onClick={startDemo}
            >
              <Play className="h-3 w-3" />
              Start
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="h-7 gap-1.5 border-[#e4e4e7] px-3 text-xs font-medium text-[#09090b] hover:bg-[#fafafa]"
              onClick={stopDemo}
            >
              <Square className="h-3 w-3" />
              Stop
            </Button>
          )}
        </div>

        {/* Right: Speed selector + Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 rounded-lg border border-[#e4e4e7] p-0.5">
            {SPEED_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setDemoSpeed(option.value)}
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                  demoSpeed === option.value
                    ? 'bg-[#09090b] text-white'
                    : 'text-[#a1a1aa] hover:text-[#71717a]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            onClick={resetAll}
            className="flex items-center gap-1 text-xs text-[#a1a1aa] transition-colors hover:text-[#71717a]"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </Card>
  );
}
