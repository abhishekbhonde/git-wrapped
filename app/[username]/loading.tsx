import { LogoMark } from "@/components/Logo";

export default function Loading() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-canvas">
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 21 }).map((_, i) => (
          <div
            key={i}
            className="h-3.5 w-3.5 rounded-[3px] bg-brand"
            style={{ animation: `glow 1.2s ease-in-out ${(i % 7) * 0.1 + Math.floor(i / 7) * 0.15}s infinite` }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2 text-sm text-ink-muted">
        <LogoMark className="h-4 w-4" /> Gathering your year…
      </div>
    </main>
  );
}
