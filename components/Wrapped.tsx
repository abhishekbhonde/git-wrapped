"use client";

import { animate, AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WrappedData } from "@/lib/github";
import VisitorCounter from "./VisitorCounter";

const SLIDE_MS = 7000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const fmt = (n: number) => n.toLocaleString("en-US");
const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) : "";

function CountUp({ to, delay = 0.3 }: { to: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const c = animate(0, to, {
      duration: 1.8,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = fmt(Math.round(v));
      },
    });
    return () => c.stop();
  }, [to, delay]);
  return <span ref={ref} className="tabular-nums">0</span>;
}

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.18, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } }),
};

function R({ i = 0, children, className }: { i?: number; children: ReactNode; className?: string }) {
  return (
    <motion.div variants={rise} initial="hidden" animate="show" custom={i} className={className}>
      {children}
    </motion.div>
  );
}

const Kicker = ({ children }: { children: ReactNode }) => (
  <R className="text-sm font-semibold uppercase tracking-[0.25em] text-white/60">{children}</R>
);

type Slide = { key: string; bg: string; body: ReactNode };

function buildSlides(d: WrappedData, shareUrl: string): Slide[] {
  const first = (d.name ?? d.login).split(" ")[0];
  const perDay = d.days.length ? d.total / d.days.length : 0;
  const peakMonth = d.months.indexOf(Math.max(...d.months));
  const peakWeekday = d.weekdays.indexOf(Math.max(...d.weekdays));
  const maxMonth = Math.max(1, ...d.months);
  const maxWeekday = Math.max(1, ...d.weekdays);
  const maxDay = Math.max(1, ...d.days.map((x) => x.count));
  const startPad = d.days[0]?.weekday ?? 0;

  const slides: Slide[] = [
    {
      key: "intro",
      bg: "from-[#1a0b3d] via-[#3b0f6b] to-[#0b0221]",
      body: (
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.1 }}
            className="rounded-full bg-gradient-to-tr from-fuchsia-500 via-amber-300 to-emerald-400 p-1"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.avatarUrl} alt="" className="h-28 w-28 rounded-full border-4 border-[#1a0b3d] object-cover" />
          </motion.div>
          <R i={1} className="mt-8 text-5xl font-extrabold tracking-tight">Hey {first} 👋</R>
          <R i={2} className="mt-4 text-xl text-white/75">
            {d.year} was quite a year.
            <br />
            Let&apos;s unwrap it.
          </R>
          <R i={4} className="mt-16 text-sm text-white/40">tap to continue →</R>
        </div>
      ),
    },
    {
      key: "total",
      bg: "from-[#0f2b1d] via-[#065f46] to-[#022c22]",
      body: (
        <div>
          <Kicker>This year you made</Kicker>
          <R i={1} className="mt-3 text-[5.5rem] font-extrabold leading-none tracking-tighter text-emerald-300">
            <CountUp to={d.total} />
          </R>
          <R i={2} className="text-3xl font-bold">contributions</R>
          <R i={3} className="mt-8 grid grid-cols-2 gap-3">
            {[
              ["Commits", d.commits, "💾"],
              ["Pull requests", d.prs, "🔀"],
              ["Issues", d.issues, "🐛"],
              ["Reviews", d.reviews, "👀"],
            ].map(([label, n, e]) => (
              <div key={label as string} className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <div className="text-2xl font-bold">
                  {e} {fmt(n as number)}
                </div>
                <div className="text-sm text-white/60">{label}</div>
              </div>
            ))}
          </R>
          <R i={4} className="mt-6 text-white/70">
            That&apos;s about <b className="text-white">{perDay.toFixed(1)}</b> every single day.
          </R>
        </div>
      ),
    },
    {
      key: "calendar",
      bg: "from-[#0b1020] via-[#14213d] to-[#0b1020]",
      body: (
        <div>
          <Kicker>Your year in squares</Kicker>
          <R i={1} className="mt-3 text-4xl font-extrabold leading-tight">
            You showed up on <span className="text-emerald-300">{d.activeDays}</span> days
          </R>
          {/* Two half-year rows so the squares stay readable on a phone. */}
          <div className="mt-8 space-y-3 rounded-2xl bg-white/5 p-3">
            {[0, 1].map((half) => {
              const cells = [...Array<null>(startPad).fill(null), ...d.days].slice(half * 27 * 7, (half + 1) * 27 * 7);
              return (
                <div key={half}>
                  <div className="mb-1 text-[10px] uppercase tracking-widest text-white/40">{half ? "Jul – Dec" : "Jan – Jun"}</div>
                  <div className="grid grid-flow-col grid-rows-7 gap-[3px]" style={{ gridTemplateColumns: "repeat(27, 1fr)" }}>
                    {cells.map((day, i) =>
                      day ? (
                        <motion.div
                          key={day.date}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.5 + half * 0.6 + Math.floor(i / 7) * 0.025, duration: 0.25 }}
                          title={`${day.date}: ${day.count}`}
                          className="aspect-square rounded-[2px]"
                          style={{
                            background:
                              day.count === 0
                                ? "rgba(255,255,255,0.07)"
                                : `rgba(74,222,128,${0.25 + 0.75 * Math.sqrt(day.count / maxDay)})`,
                          }}
                        />
                      ) : (
                        <div key={`p${i}`} />
                      ),
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <R i={6} className="mt-6 text-white/70">
            {d.days.length - d.activeDays === 0
              ? "Not a single day off. Respect. 🫡"
              : `${Math.round((d.activeDays / Math.max(1, d.days.length)) * 100)}% of the year had your fingerprints on it.`}
          </R>
        </div>
      ),
    },
    {
      key: "streak",
      bg: "from-[#3b0a0a] via-[#9a3412] to-[#1c0505]",
      body: (
        <div className="text-center">
          <Kicker>Longest streak</Kicker>
          <motion.div
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.15, 1], opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="mt-6 text-8xl"
          >
            🔥
          </motion.div>
          <R i={2} className="mt-2 text-[6rem] font-extrabold leading-none tracking-tighter text-amber-300">
            <CountUp to={d.longestStreak.length} delay={0.6} />
          </R>
          <R i={3} className="text-3xl font-bold">days in a row</R>
          {d.longestStreak.start && (
            <R i={4} className="mt-6 text-white/70">
              {fmtDate(d.longestStreak.start)} → {fmtDate(d.longestStreak.end)}
            </R>
          )}
          <R i={5} className="mt-2 text-white/50">
            {d.longestStreak.length >= 30
              ? "Absolutely relentless."
              : d.longestStreak.length >= 7
                ? "A full week+ without breaking the chain."
                : "Rest days are a feature, not a bug."}
          </R>
        </div>
      ),
    },
    {
      key: "months",
      bg: "from-[#0c1445] via-[#1e3a8a] to-[#0c1445]",
      body: (
        <div>
          <Kicker>Peak season</Kicker>
          <R i={1} className="mt-3 text-4xl font-extrabold leading-tight">
            <span className="text-sky-300">{MONTHS_LONG[peakMonth]}</span> was your month
          </R>
          <div className="mt-10 flex h-48 items-end gap-1.5">
            {d.months.map((m, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(2, (m / maxMonth) * 100)}%` }}
                  transition={{ delay: 0.5 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full rounded-t-md ${i === peakMonth ? "bg-sky-300" : "bg-white/25"}`}
                />
                <span className="text-[10px] text-white/50">{MONTHS[i][0]}</span>
              </div>
            ))}
          </div>
          <R i={5} className="mt-8 text-white/70">
            {fmt(d.months[peakMonth])} contributions in {MONTHS_LONG[peakMonth]}.
            {d.bestDay.date && (
              <>
                {" "}
                Your biggest day was <b className="text-white">{fmtDate(d.bestDay.date)}</b> with{" "}
                <b className="text-white">{d.bestDay.count}</b>.
              </>
            )}
          </R>
        </div>
      ),
    },
    {
      key: "weekdays",
      bg: "from-[#2e0b3d] via-[#831843] to-[#1a0614]",
      body: (
        <div>
          <Kicker>Your rhythm</Kicker>
          <R i={1} className="mt-3 text-4xl font-extrabold leading-tight">
            <span className="text-pink-300">{WEEKDAYS[peakWeekday]}s</span> hit different
          </R>
          <div className="mt-8 space-y-2.5">
            {[1, 2, 3, 4, 5, 6, 0].map((w, i) => (
              <div key={w} className="flex items-center gap-3">
                <span className="w-9 text-sm text-white/60">{WEEKDAYS[w].slice(0, 3)}</span>
                <div className="h-6 flex-1 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(d.weekdays[w] / maxWeekday) * 100}%` }}
                    transition={{ delay: 0.5 + i * 0.07, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className={`h-full rounded-full ${w === peakWeekday ? "bg-pink-300" : "bg-white/35"}`}
                  />
                </div>
              </div>
            ))}
          </div>
          <R i={5} className="mt-8 text-white/70">
            <b className="text-white">{Math.round(d.weekendShare * 100)}%</b> of your work happened on weekends.{" "}
            {d.weekendShare > 0.3 ? "Touch grass? Never heard of it. 🌱" : d.weekendShare < 0.08 ? "Healthy boundaries. We love to see it." : "A balanced life."}
          </R>
        </div>
      ),
    },
  ];

  if (d.languages.length) {
    const [top, ...rest] = d.languages;
    slides.push({
      key: "languages",
      bg: "from-[#111827] via-[#312e81] to-[#030712]",
      body: (
        <div>
          <Kicker>Your mother tongue this year</Kicker>
          <R i={1} className="mt-4 flex items-center gap-4">
            <span className="h-10 w-10 rounded-full" style={{ background: top.color, boxShadow: `0 0 40px ${top.color}` }} />
            <span className="text-6xl font-extrabold tracking-tight">{top.name}</span>
          </R>
          <R i={2} className="mt-2 text-white/60">{Math.round(top.share * 100)}% of your commits</R>
          <div className="mt-10 space-y-4">
            {rest.map((l, i) => (
              <R key={l.name} i={3 + i}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{l.name}</span>
                  <span className="text-white/50">{Math.round(l.share * 100)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(3, l.share * 100)}%` }}
                    transition={{ delay: 0.8 + i * 0.15, duration: 0.8 }}
                    className="h-full rounded-full"
                    style={{ background: l.color }}
                  />
                </div>
              </R>
            ))}
          </div>
        </div>
      ),
    });
  }

  if (d.topRepos.length) {
    slides.push({
      key: "repos",
      bg: "from-[#042f2e] via-[#115e59] to-[#020617]",
      body: (
        <div>
          <Kicker>Where you lived</Kicker>
          <R i={1} className="mt-3 text-4xl font-extrabold leading-tight">
            Your top repos
          </R>
          <ol className="mt-8 space-y-3">
            {d.topRepos.map((r, i) => (
              <R key={r.name} i={2 + i}>
                <li className="flex items-center gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur">
                  <span className="text-3xl font-extrabold text-teal-300">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-sm font-semibold">{r.name}</div>
                    <div className="mt-0.5 flex items-center gap-3 text-xs text-white/60">
                      {r.language && (
                        <span className="flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full" style={{ background: r.color ?? "#888" }} />
                          {r.language}
                        </span>
                      )}
                      {r.stars > 0 && <span>★ {fmt(r.stars)}</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{fmt(r.commits)}</div>
                    <div className="text-[10px] uppercase text-white/50">commits</div>
                  </div>
                </li>
              </R>
            ))}
          </ol>
          {d.newRepos > 0 && (
            <R i={8} className="mt-6 text-white/70">
              Plus <b className="text-white">{d.newRepos}</b> brand-new repo{d.newRepos === 1 ? "" : "s"} born this year
              {d.starsEarned > 0 && <>, earning <b className="text-white">★ {fmt(d.starsEarned)}</b></>}.
            </R>
          )}
        </div>
      ),
    });
  }

  slides.push(
    {
      key: "archetype",
      bg: "from-[#1e1b4b] via-[#7c3aed] to-[#db2777]",
      body: (
        <div className="text-center">
          <Kicker>Your coding personality is</Kicker>
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.8 }}
            className="mt-10 text-[7rem] leading-none"
          >
            {d.archetype.emoji}
          </motion.div>
          <R i={6} className="mt-8 text-5xl font-extrabold tracking-tight">
            {d.archetype.title}
          </R>
          <R i={8} className="mx-auto mt-5 max-w-xs text-lg text-white/80">
            {d.archetype.blurb}
          </R>
        </div>
      ),
    },
    {
      key: "summary",
      bg: "from-[#0b0221] via-[#2a0a5e] to-[#0e5c63]",
      body: <Summary d={d} shareUrl={shareUrl} />,
    },
  );

  return slides;
}

function Summary({ d, shareUrl }: { d: WrappedData; shareUrl: string }) {
  const [copied, setCopied] = useState(false);
  const tweet = `My ${d.year} on GitHub 🎁\n\n${fmt(d.total)} contributions\n🔥 ${d.longestStreak.length}-day streak\n${d.languages[0] ? `💬 Mostly ${d.languages[0].name}\n` : ""}${d.archetype.emoji} ${d.archetype.title}\n\nUnwrap yours 👇`;
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div onClick={stop} onPointerDown={stop}>
      <R className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.avatarUrl} alt="" className="h-12 w-12 rounded-full" />
          <div className="min-w-0">
            <div className="truncate font-bold">{d.name ?? d.login}</div>
            <div className="text-sm text-white/60">@{d.login} · {d.year} Wrapped</div>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4">
          {[
            ["Contributions", fmt(d.total)],
            ["Longest streak", `${d.longestStreak.length} days`],
            ["Active days", fmt(d.activeDays)],
            ["Top language", d.languages[0]?.name ?? "—"],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="text-2xl font-extrabold">{v}</div>
              <div className="text-xs uppercase tracking-wider text-white/50">{k}</div>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-2xl bg-black/25 px-4 py-3 text-center font-bold">
          {d.archetype.emoji} {d.archetype.title}
        </div>
      </R>

      <R i={2} className="mt-5 grid grid-cols-2 gap-3">
        <a
          href={`https://x.com/intent/post?text=${encodeURIComponent(tweet)}&url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl bg-white py-3 text-center font-bold text-black transition active:scale-95"
        >
          Share on 𝕏
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl bg-[#0a66c2] py-3 text-center font-bold transition active:scale-95"
        >
          LinkedIn
        </a>
        <a
          href={`/api/card/${d.login}?download=1`}
          className="rounded-2xl bg-white/15 py-3 text-center font-semibold transition active:scale-95"
        >
          ⬇ Save card
        </a>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(shareUrl).then(() => setCopied(true));
            setTimeout(() => setCopied(false), 1800);
          }}
          className="rounded-2xl bg-white/15 py-3 font-semibold transition active:scale-95"
        >
          {copied ? "✓ Copied" : "🔗 Copy link"}
        </button>
      </R>
      <R i={3} className="mt-5 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold text-white/80 underline-offset-4 hover:underline">
          Unwrap someone else →
        </Link>
        <VisitorCounter compact />
      </R>
    </div>
  );
}

export default function Wrapped({ data, siteUrl }: { data: WrappedData; siteUrl: string }) {
  const shareUrl = `${siteUrl}/${data.login}`;

  const slides = useMemo(() => buildSlides(data, shareUrl), [data, shareUrl]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const pressStart = useRef(0);
  const last = slides.length - 1;

  const go = useCallback((dir: 1 | -1) => setI((x) => Math.min(last, Math.max(0, x + dir))), [last]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const slide = slides[i];

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#07010f] sm:p-6">
      <div
        className={`relative h-dvh w-full select-none overflow-hidden bg-gradient-to-br ${slide.bg} transition-colors duration-700 sm:h-[min(860px,92dvh)] sm:max-w-[440px] sm:rounded-[2rem] sm:shadow-[0_0_120px_-20px_rgba(167,139,250,0.5)]`}
        onPointerDown={() => {
          pressStart.current = Date.now();
          setPaused(true);
        }}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
        onClick={(e) => {
          if (Date.now() - pressStart.current > 350) return; // long-press = pause, not navigate
          const rect = e.currentTarget.getBoundingClientRect();
          go(e.clientX - rect.left < rect.width * 0.3 ? -1 : 1);
        }}
      >
        <div className="grain" />

        {/* progress bars */}
        <div className="absolute inset-x-0 top-0 z-20 flex gap-1 p-3">
          {slides.map((s, idx) => (
            <div key={s.key} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <div
                key={idx === i ? `active-${i}` : s.key}
                className="h-full rounded-full bg-white"
                style={
                  idx < i
                    ? { width: "100%" }
                    : idx === i && i !== last
                      ? { animation: `fill ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }
                      : { width: idx === i ? "100%" : "0%" }
                }
                onAnimationEnd={() => idx === i && go(1)}
              />
            </div>
          ))}
        </div>

        <div className="absolute inset-x-0 top-6 z-20 flex items-center justify-between px-4">
          <span className="text-xs font-semibold tracking-widest text-white/60">GIT WRAPPED {data.year}</span>
          <Link
            href="/"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Close"
            className="rounded-full p-2 text-white/70 hover:bg-white/10"
          >
            ✕
          </Link>
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={slide.key}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex h-full flex-col justify-center px-7 pb-10 pt-20"
          >
            {slide.body}
          </motion.section>
        </AnimatePresence>
      </div>
      <style>{`@keyframes fill { from { width: 0% } to { width: 100% } }`}</style>
    </main>
  );
}
