'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useStore } from '@/lib/store';

export function KillSwitch() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const agents = useStore((s) => s.agents);
  const freezeAll = useStore((s) => s.freezeAll);
  const unfreezeAll = useStore((s) => s.unfreezeAll);

  const activeCount = agents.filter((a) => a.status === 'active').length;
  const frozenCount = agents.filter((a) => a.status === 'frozen').length;
  const allFrozen = activeCount === 0 && frozenCount > 0;

  const handleFreezeAll = () => {
    freezeAll();
    setDialogOpen(false);
  };

  return (
    <div className="rounded-xl bg-white ring-1 ring-zinc-950/[0.06]">
      <div className="p-5">
        {/* Status dots */}
        <div className="mb-4 flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                activeCount > 0 ? 'bg-emerald-500' : 'bg-zinc-300'
              }`}
            />
            <span className="font-mono tabular-nums text-zinc-600">{activeCount}</span>
            <span className="text-zinc-400">active</span>
          </div>
          {frozenCount > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
              <span className="font-mono tabular-nums text-zinc-600">{frozenCount}</span>
              <span className="text-zinc-400">frozen</span>
            </div>
          )}
        </div>

        {allFrozen ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-red-500">All agents frozen</p>
            <button
              onClick={unfreezeAll}
              className="w-full rounded-lg bg-zinc-950 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 active:translate-y-px"
            >
              Unfreeze All
            </button>
          </div>
        ) : (
          <button
            onClick={() => setDialogOpen(true)}
            className="w-full rounded-lg bg-red-500 py-2.5 text-sm font-medium text-white hover:bg-red-600 active:translate-y-px"
          >
            Freeze All Agents
          </button>
        )}

        {/* Confirmation Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-white sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold text-zinc-950">
                Freeze all agents?
              </DialogTitle>
              <DialogDescription className="text-sm text-zinc-600">
                This will immediately block all transactions.{' '}
                <span className="font-mono font-medium text-zinc-950">{activeCount}</span> active
                agent{activeCount !== 1 ? 's' : ''} will be frozen.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <button
                onClick={() => setDialogOpen(false)}
                className="flex-1 rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 ring-1 ring-zinc-950/10 hover:bg-zinc-50 active:translate-y-px"
              >
                Cancel
              </button>
              <button
                onClick={handleFreezeAll}
                className="flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 active:translate-y-px"
              >
                Freeze All
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
