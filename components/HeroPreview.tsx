import { Flame } from "lucide-react";
import { LogoMark } from "./Logo";

// Deterministic sample heatmap so the preview renders identically on server and client.
const SAMPLE = Array.from({ length: 26 * 7 }, (_, i) => {
  const v = (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const r = Math.abs(v);
  return r < 0.35 ? 0 : r < 0.6 ? 1 : r < 0.82 ? 2 : r < 0.94 ? 3 : 4;
});
const SHADES = ["rgb(255 255 255 / 0.06)", "rgb(63 214 139 / 0.3)", "rgb(63 214 139 / 0.5)", "rgb(63 214 139 / 0.75)", "#3fd68b"];

const LANGS = [
  { name: "TypeScript", share: 46, color: "#3178c6" },
  { name: "Go", share: 27, color: "#00add8" },
  { name: "Python", share: 18, color: "#3572a5" },
];

export default function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[380px]" aria-hidden>
      {/* phone */}
      <div className="relative rounded-[2.25rem] border border-line-strong bg-elevated p-2 shadow-[0_40px_120px_-30px_rgba(63,214,139,0.35)]">
        <div className="overflow-hidden rounded-[1.75rem] border border-line bg-[radial-gradient(120%_70%_at_50%_0%,rgba(63,214,139,0.18),transparent_60%),#0b0d10] px-5 pb-6 pt-4">
          <div className="flex gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`h-0.5 flex-1 rounded-full ${i < 5 ? "bg-ink" : "bg-ink/20"}`} />
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.2em] text-ink-faint">
            <span className="flex items-center gap-1.5">
              <LogoMark className="h-3 w-3" /> Git Wrapped 2026
            </span>
          </div>

          <p className="mt-8 text-[11px] font-medium uppercase tracking-[0.2em] text-ink-faint">This year you made</p>
          <p className="mt-1 font-mono text-6xl font-semibold tracking-tighter text-brand">2,847</p>
          <p className="text-lg font-semibold text-ink">contributions</p>

          <div className="mt-6 rounded-xl border border-line bg-white/[0.03] p-3">
            <div className="grid grid-flow-col grid-rows-7 gap-[3px]" style={{ gridTemplateColumns: "repeat(26, 1fr)" }}>
              {SAMPLE.map((l, i) => (
                <div key={i} className="aspect-square rounded-[2px]" style={{ background: SHADES[l] }} />
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["1,412", "Commits"],
              ["186", "PRs"],
              ["241", "Reviews"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-xl border border-line bg-white/[0.03] py-2.5">
                <div className="font-mono text-sm font-semibold text-ink">{n}</div>
                <div className="text-[10px] text-ink-faint">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* floating cards */}
      <div className="absolute -left-14 bottom-8 hidden w-44 rounded-2xl border border-line-strong bg-surface/90 p-4 shadow-2xl backdrop-blur-xl [animation:float_6s_ease-in-out_infinite] lg:block">
        <div className="flex items-center gap-2 text-xs text-ink-faint">
          <Flame className="h-3.5 w-3.5 text-data-amber" /> Longest streak
        </div>
        <div className="mt-1 font-mono text-3xl font-semibold text-ink">
          64 <span className="text-sm font-normal text-ink-muted">days</span>
        </div>
      </div>

      <div className="absolute -right-14 top-14 hidden w-52 rounded-2xl border border-line-strong bg-surface/90 p-4 shadow-2xl backdrop-blur-xl [animation:float_7s_ease-in-out_-2s_infinite] lg:block">
        <div className="text-xs text-ink-faint">Top languages</div>
        <div className="mt-3 space-y-2.5">
          {LANGS.map((l) => (
            <div key={l.name}>
              <div className="flex justify-between text-xs">
                <span className="text-ink">{l.name}</span>
                <span className="font-mono text-ink-faint">{l.share}%</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full" style={{ width: `${l.share * 2}%`, background: l.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
