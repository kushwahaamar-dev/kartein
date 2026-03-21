'use client';

import { useState } from 'react';
import { ShieldAlert, ShieldOff, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
    <Card className="border-[#e4e4e7] bg-white shadow-none">
      <CardContent className="p-5">
        {/* Status dots */}
        <div className="mb-4 flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                activeCount > 0 ? 'bg-[#059669]' : 'bg-[#d4d4d8]'
              }`}
            />
            <span className="font-mono text-[#71717a]">{activeCount}</span>
            <span className="text-[#a1a1aa]">active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                frozenCount > 0 ? 'bg-[#ef4444]' : 'bg-[#d4d4d8]'
              }`}
            />
            <span className="font-mono text-[#71717a]">{frozenCount}</span>
            <span className="text-[#a1a1aa]">frozen</span>
          </div>
        </div>

        {allFrozen ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-[#ef4444]">
              All agents frozen
            </p>
            <Button
              variant="outline"
              className="w-full border-[#e4e4e7] text-[#09090b] hover:bg-[#fafafa]"
              onClick={unfreezeAll}
            >
              <ShieldOff className="mr-2 h-4 w-4" />
              Unfreeze All
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Button
              className="w-full bg-[#ef4444] text-white hover:bg-[#dc2626]"
              onClick={() => setDialogOpen(true)}
            >
              <ShieldAlert className="mr-2 h-4 w-4" />
              Freeze All Agents
            </Button>

            {frozenCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="w-full border-[#e4e4e7] text-[#71717a] hover:bg-[#fafafa]"
                onClick={unfreezeAll}
              >
                <ShieldOff className="mr-2 h-3.5 w-3.5" />
                Unfreeze All
              </Button>
            )}
          </div>
        )}

        {/* Confirmation Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="border-[#e4e4e7] bg-white sm:max-w-md">
            <DialogHeader>
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#ef4444]/20 bg-[#ef4444]/5">
                <AlertTriangle className="h-6 w-6 text-[#ef4444]" />
              </div>
              <DialogTitle className="text-center text-lg font-semibold text-[#09090b]">
                Freeze all agents
              </DialogTitle>
              <DialogDescription className="text-center text-sm text-[#71717a]">
                This will immediately freeze{' '}
                <strong className="font-mono text-[#09090b]">{activeCount}</strong> active
                agent{activeCount !== 1 ? 's' : ''}. All pending and future transactions
                will be blocked until agents are manually unfrozen.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex gap-2 sm:flex-row">
              <Button
                variant="outline"
                className="flex-1 border-[#e4e4e7] text-[#71717a] hover:bg-[#fafafa]"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-[#ef4444] text-white hover:bg-[#dc2626]"
                onClick={handleFreezeAll}
              >
                <ShieldAlert className="mr-2 h-4 w-4" />
                Freeze All
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
