export default function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
      <div className="aspect-[4/3] bg-zinc-800/80" />
      <div className="space-y-3 p-4"><div className="h-3 w-1/3 rounded bg-zinc-800" /><div className="h-4 w-5/6 rounded bg-zinc-800" /><div className="h-6 w-1/2 rounded bg-zinc-800" /><div className="h-9 w-full rounded-lg bg-zinc-800" /></div>
    </div>
  );
}
