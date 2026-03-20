'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ShieldOff, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  const hasActiveAgents = activeCount > 0;
  const hasFrozenAgents = frozenCount > 0;

  const handleFreezeAll = () => {
    freezeAll();
    setDialogOpen(false);
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-zinc-800/60 bg-zinc-950/50 p-6">
      {/* Status Indicator */}
      <div className="flex items-center gap-3 text-sm">
        <div className="flex items-center gap-2">
          <div className={`size-2 rounded-full ${hasActiveAgents ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.4)]' : 'bg-zinc-600'}`} />
          <span className="tabular-nums text-zinc-300">{activeCount}</span>
          <span className="text-zinc-500">active</span>
        </div>
        {hasFrozenAgents && (
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.4)]" />
            <span className="tabular-nums text-zinc-300">{frozenCount}</span>
            <span className="text-zinc-500">frozen</span>
          </div>
        )}
      </div>

      {/* Kill Switch Button */}
      {hasActiveAgents && (
        <motion.button
          onClick={() => setDialogOpen(true)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="relative w-full cursor-pointer rounded-xl bg-gradient-to-b from-red-600 to-red-700 px-8 py-4 text-center font-bold text-white shadow-[0_0_30px_rgba(239,68,68,0.3),inset_0_1px_0_rgba(255,255,255,0.1)] transition-shadow hover:shadow-[0_0_40px_rgba(239,68,68,0.5),inset_0_1px_0_rgba(255,255,255,0.15)]"
        >
          {/* Pulse animation ring */}
          <motion.div
            className="absolute inset-0 rounded-xl border-2 border-red-400/30"
            animate={{
              opacity: [0.3, 0.8, 0.3],
              scale: [1, 1.02, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <div className="flex items-center justify-center gap-2">
            <ShieldAlert className="size-5" />
            <span className="text-sm uppercase tracking-wider">Emergency Freeze All</span>
          </div>
        </motion.button>
      )}

      {/* Unfreeze All Button */}
      {hasFrozenAgents && (
        <motion.div
          className="w-full"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="outline"
            size="lg"
            className="w-full border-blue-500/30 bg-blue-500/5 text-blue-400 hover:bg-blue-500/15 hover:text-blue-300"
            onClick={unfreezeAll}
          >
            <ShieldOff className="size-4" />
            Unfreeze All Agents
          </Button>
        </motion.div>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-zinc-950 ring-red-500/20 sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-red-500/10">
              <AlertTriangle className="size-7 text-red-500" />
            </div>
            <DialogTitle className="text-center text-lg text-zinc-100">
              Emergency Freeze All Agents
            </DialogTitle>
            <DialogDescription className="text-center text-zinc-400">
              This will immediately freeze <strong className="text-zinc-200">{activeCount}</strong> active
              agent{activeCount !== 1 ? 's' : ''}. All pending and future transactions will be
              blocked until agents are manually unfrozen.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1 bg-zinc-900 text-zinc-300"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1 bg-red-600 text-white hover:bg-red-700"
              onClick={handleFreezeAll}
            >
              <ShieldAlert className="size-4" />
              Freeze All Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
