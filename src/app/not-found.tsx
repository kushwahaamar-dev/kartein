import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
      <div className="flex max-w-md flex-col items-center gap-6 text-center">
        <div className="font-mono text-6xl font-semibold text-zinc-200">404</div>
        <h1 className="text-xl font-semibold text-zinc-950">Page not found</h1>
        <p className="text-sm text-zinc-500">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link href="/">
          <button className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-zinc-800 active:translate-y-px">
            Go home
          </button>
        </Link>
      </div>
    </div>
  );
}
