'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
      <div className="flex max-w-md flex-col items-center gap-6 text-center">
        <div className="font-mono text-sm text-zinc-400">Something went wrong</div>
        <h1 className="text-2xl font-semibold text-zinc-950">
          An unexpected error occurred
        </h1>
        <p className="text-sm text-zinc-500">
          The application encountered an error. This has been logged.
        </p>
        <button
          onClick={reset}
          className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-zinc-800 active:translate-y-px"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
