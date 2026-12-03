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

export default function VisitorCounter({ compact = false }: { compact?: boolean }) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const load = (method: "GET" | "POST") =>
      fetch("/api/visit", { method }).then((r) => r.json()).then(setStats).catch(() => {});
    load(recorded ? "GET" : "POST");
    recorded = true;
    const id = setInterval(() => load("GET"), 20_000);
    return () => clearInterval(id);
  }, []);

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white/80 backdrop-blur">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        <Ticker value={stats?.visitors ?? 0} /> visitors
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-stretch justify-center gap-3">
      {[
        { label: "developers visited", value: stats?.visitors ?? 0, live: true },
        { label: "wraps unwrapped", value: stats?.wraps ?? 0 },
        { label: "total page views", value: stats?.views ?? 0 },
      ].map((s) => (
        <div
          key={s.label}
          className="min-w-40 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-left backdrop-blur-md"
        >
          <div className="flex items-center gap-2 text-3xl font-bold">
            {s.live && (
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
            )}
            <Ticker value={s.value} />
          </div>
          <div className="mt-1 text-xs uppercase tracking-widest text-white/50">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
