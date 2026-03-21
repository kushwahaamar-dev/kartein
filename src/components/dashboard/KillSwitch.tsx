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

/* ── Concentric expanding rings (radar pulse) ── */
function PulseRings() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-[#ff3366]/30"
          initial={{ width: 60, height: 60, opacity: 0.6 }}
          animate={{
            width: [60, 200],
            height: [60, 200],
            opacity: [0.4, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 1,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
}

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
    <div className="data-panel relative overflow-hidden p-6">
      {/* Status dots */}
      <div className="mb-4 flex items-center justify-center gap-4 text-[11px]">
        <div className="flex items-center gap-1.5">
          <div
            className={`size-2 rounded-full ${
              activeCount > 0
                ? 'bg-[#14f195] shadow-[0_0_8px_rgba(20,241,149,0.5)]'
                : 'bg-zinc-700'
            }`}
          />
          <span className="font-[var(--font-mono)] text-zinc-400">{activeCount}</span>
          <span className="text-zinc-600">active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className={`size-2 rounded-full ${
              frozenCount > 0
                ? 'bg-[#ff3366] shadow-[0_0_8px_rgba(255,51,102,0.5)]'
                : 'bg-zinc-700'
            }`}
          />
          <span className="font-[var(--font-mono)] text-zinc-400">{frozenCount}</span>
          <span className="text-zinc-600">frozen</span>
        </div>
      </div>

      {allFrozen ? (
        /* ── ALL FROZEN state ── */
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-center"
          >
            <p className="font-[var(--font-display)] text-lg uppercase tracking-[0.25em] text-[#ff3366] neon-text-red">
              ALL SYSTEMS FROZEN
            </p>
          </motion.div>

          <motion.div
            className="w-full"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button
              size="lg"
              className="w-full border-0 bg-[rgba(0,212,255,0.15)] font-[var(--font-mono)] text-sm uppercase tracking-wider text-[#00d4ff] hover:bg-[rgba(0,212,255,0.25)]"
              onClick={unfreezeAll}
            >
              <ShieldOff className="size-4" />
              UNFREEZE ALL
            </Button>
          </motion.div>
        </div>
      ) : (
        /* ── Kill switch button ── */
        <div className="relative flex flex-col items-center">
          <PulseRings />

          <motion.button
            onClick={() => setDialogOpen(true)}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="relative z-10 w-full cursor-pointer"
          >
            {/* Hexagonal / angular shape via clip-path */}
            <div
              className="relative mx-auto flex items-center justify-center px-8 py-5"
              style={{
                background: 'linear-gradient(135deg, #cc1a4a, #ff3366, #cc1a4a)',
                clipPath: 'polygon(8% 0%, 92% 0%, 100% 30%, 100% 70%, 92% 100%, 8% 100%, 0% 70%, 0% 30%)',
                boxShadow: '0 0 40px rgba(255,51,102,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
              }}
            >
              {/* Pulsing glow overlay */}
              <motion.div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(8% 0%, 92% 0%, 100% 30%, 100% 70%, 92% 100%, 8% 100%, 0% 70%, 0% 30%)',
                  background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.1), transparent)',
                }}
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />

              <div className="relative flex flex-col items-center gap-1">
                <ShieldAlert className="size-6 text-white" style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))' }} />
                <span className="font-[var(--font-display)] text-xs uppercase tracking-[0.2em] text-white">
                  EMERGENCY FREEZE ALL
                </span>
              </div>
            </div>
          </motion.button>

          {/* Unfreeze partial (if some frozen) */}
          {frozenCount > 0 && (
            <motion.div
              className="mt-4 w-full"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button
                size="sm"
                className="w-full border-0 bg-[rgba(0,212,255,0.1)] font-[var(--font-mono)] text-[11px] uppercase tracking-wider text-[#00d4ff] hover:bg-[rgba(0,212,255,0.2)]"
                onClick={unfreezeAll}
              >
                <ShieldOff className="size-3.5" />
                UNFREEZE ALL
              </Button>
            </motion.div>
          )}
        </div>
      )}

      {/* ── Confirmation Dialog ── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="border-[#ff3366]/30 bg-[#0a101f] sm:max-w-md">
          <div className="absolute inset-0 rounded-lg bg-[rgba(255,51,102,0.03)]" />
          <DialogHeader className="relative">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full border border-[#ff3366]/30 bg-[rgba(255,51,102,0.1)]">
              <AlertTriangle
                className="size-8 text-[#ff3366]"
                style={{ filter: 'drop-shadow(0 0 10px rgba(255,51,102,0.5))' }}
              />
            </div>
            <DialogTitle className="text-center font-[var(--font-display)] text-lg uppercase tracking-wider text-[#ff3366] neon-text-red">
              EMERGENCY FREEZE
            </DialogTitle>
            <DialogDescription className="text-center text-zinc-400">
              This will immediately freeze{' '}
              <strong className="font-[var(--font-mono)] text-white">{activeCount}</strong> active
              agent{activeCount !== 1 ? 's' : ''}. All pending and future transactions will be
              blocked until agents are manually unfrozen.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="relative flex gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1 border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800"
              onClick={() => setDialogOpen(false)}
            >
              CANCEL
            </Button>
            <button
              className="btn-neon-red flex-1 rounded-lg px-4 py-2 font-[var(--font-mono)] text-sm font-bold uppercase tracking-wider text-white"
              onClick={handleFreezeAll}
            >
              <span className="flex items-center justify-center gap-2">
                <ShieldAlert className="size-4" />
                FREEZE ALL NOW
              </span>
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
