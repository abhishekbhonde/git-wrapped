export default function Loading() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#07010f]">
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 21 }).map((_, i) => (
          <div
            key={i}
            className="h-4 w-4 rounded-[4px] bg-emerald-400"
            style={{ animation: `glow 1.2s ease-in-out ${(i % 7) * 0.1 + Math.floor(i / 7) * 0.15}s infinite` }}
          />
        ))}
      </div>
      <p className="text-white/60">Counting your commits…</p>
    </main>
  );
}
