"use client";

import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Stats = { visitors: number; views: number; wraps: number };

// Module-level guard so React StrictMode's double effect doesn't double-count a visit.
let recorded = false;

function Ticker({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-US");
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value]);
  return <span ref={ref} className="tabular-nums">0</span>;
}

function LiveDot() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
    </span>
  );
}

function useStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    const load = (method: "GET" | "POST") =>
      fetch("/api/visit", { method }).then((r) => r.json()).then(setStats).catch(() => {});
    load(recorded ? "GET" : "POST");
    recorded = true;
    const id = setInterval(() => load("GET"), 20_000);
    return () => clearInterval(id);
  }, []);
  return stats;
}

export default function VisitorCounter({ variant = "band" }: { variant?: "band" | "pill" }) {
  const stats = useStats();

  if (variant === "pill") {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink-muted">
        <LiveDot />
        <span className="font-medium text-ink">
          <Ticker value={stats?.visitors ?? 0} />
        </span>
        visitors
      </div>
    );
  }

  const items = [
    { label: "Developers visited", value: stats?.visitors ?? 0, live: true },
    { label: "Years unwrapped", value: stats?.wraps ?? 0 },
    { label: "Page views", value: stats?.views ?? 0 },
  ];

  return (
    <div className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/60 backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {items.map((s) => (
        <div key={s.label} className="px-6 py-6 sm:px-8">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-faint">
            {s.live && <LiveDot />}
            {s.label}
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            <Ticker value={s.value} />
          </div>
        </div>
      ))}
    </div>
  );
}
