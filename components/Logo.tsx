import Link from "next/link";

// 3×3 contribution-grid mark with a stepped fill.
export function LogoMark({ className = "h-6 w-6" }: { className?: string }) {
  const levels = [0.25, 0.5, 1, 0.5, 1, 0.5, 1, 0.5, 0.25];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {levels.map((o, i) => (
        <rect key={i} x={(i % 3) * 8 + 1} y={Math.floor(i / 3) * 8 + 1} width="6" height="6" rx="1.5" fill="#3fd68b" opacity={o} />
      ))}
    </svg>
  );
}

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-ink">
      <LogoMark />
      <span>
        Git Wrapped <span className="font-normal text-ink-faint">2026</span>
      </span>
    </Link>
  );
}
