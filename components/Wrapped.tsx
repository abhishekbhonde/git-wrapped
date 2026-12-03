"use client";

import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Download,
  Eye,
  GitCommitHorizontal,
  GitPullRequest,
  Link2,
  Pause,
  Play,
  Star,
  X,
} from "lucide-react";
import { animate, AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WrappedData } from "@/lib/github";
import Logo from "./Logo";
import VisitorCounter from "./VisitorCounter";

const SLIDE_MS = 7000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Slide accents, matching the --color-data-* tokens in globals.css.
const C = { brand: "#3fd68b", blue: "#5b9dff", amber: "#f5b544", violet: "#a48bff", rose: "#f2709c" };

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
  hidden: { opacity: 0, y: 16 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } }),
};

function R({ i = 0, children, className }: { i?: number; children: ReactNode; className?: string }) {
  return (
    <motion.div variants={rise} initial="hidden" animate="show" custom={i} className={className}>
      {children}
    </motion.div>
  );
}

const Kicker = ({ children }: { children: ReactNode }) => (
  <R className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-faint">{children}</R>
);

const Title = ({ i = 1, children }: { i?: number; children: ReactNode }) => (
  <R i={i} className="text-balance mt-3 text-[2.1rem] font-semibold leading-[1.1] tracking-tight text-ink">
    {children}
  </R>
);

const Note = ({ i, children }: { i: number; children: ReactNode }) => (
  <R i={i} className="mt-6 text-[15px] leading-relaxed text-ink-muted">
    {children}
  </R>
);

type Slide = { key: string; accent: string; body: ReactNode };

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
      accent: C.brand,
      body: (
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.1 }}
            className="rounded-full p-[3px]"
            style={{ background: `conic-gradient(from 180deg, ${C.brand}, ${C.blue}, ${C.violet}, ${C.brand})` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.avatarUrl} alt="" className="h-28 w-28 rounded-full border-4 border-[#0b0d10] object-cover" />
          </motion.div>
          <R i={1} className="mt-8 text-[11px] font-medium uppercase tracking-[0.22em] text-ink-faint">
            @{d.login}
          </R>
          <R i={2} className="mt-3 text-4xl font-semibold tracking-tight text-ink">
            Hi {first}.
          </R>
          <R i={3} className="mt-3 max-w-[16rem] text-lg leading-relaxed text-ink-muted">
            {d.year} was quite a year in code. Let&apos;s look back at it.
          </R>
          <R i={5} className="mt-14 inline-flex items-center gap-1.5 text-xs text-ink-faint">
            Tap to continue <ArrowRight className="h-3.5 w-3.5" />
          </R>
        </div>
      ),
    },
    {
      key: "total",
      accent: C.brand,
      body: (
        <div>
          <Kicker>This year you made</Kicker>
          <R i={1} className="mt-3 font-mono text-[5rem] font-semibold leading-none tracking-tighter" >
            <span style={{ color: C.brand }}>
              <CountUp to={d.total} />
            </span>
          </R>
          <R i={2} className="mt-1 text-2xl font-semibold text-ink">contributions</R>
          <R i={3} className="mt-8 grid grid-cols-2 gap-2.5">
            {(
              [
                ["Commits", d.commits, GitCommitHorizontal],
                ["Pull requests", d.prs, GitPullRequest],
                ["Issues", d.issues, CircleDot],
                ["Reviews", d.reviews, Eye],
              ] as const
            ).map(([label, n, Icon]) => (
              <div key={label} className="rounded-xl border border-line bg-white/[0.03] p-4">
                <Icon className="h-4 w-4 text-ink-faint" />
                <div className="mt-3 font-mono text-xl font-semibold text-ink">{fmt(n)}</div>
                <div className="text-xs text-ink-faint">{label}</div>
              </div>
            ))}
          </R>
          <Note i={4}>
            That&apos;s about <span className="font-medium text-ink">{perDay.toFixed(1)}</span> contributions every
            day of the year.
          </Note>
        </div>
      ),
    },
    {
      key: "calendar",
      accent: C.brand,
      body: (
        <div>
          <Kicker>Your year in squares</Kicker>
          <Title>
            You showed up on <span style={{ color: C.brand }}>{d.activeDays}</span> days
          </Title>
          {/* Two half-year rows so the squares stay readable on a phone. */}
          <div className="mt-8 space-y-4 rounded-xl border border-line bg-white/[0.03] p-3.5">
            {[0, 1].map((half) => {
              const cells = [...Array<null>(startPad).fill(null), ...d.days].slice(half * 27 * 7, (half + 1) * 27 * 7);
              return (
                <div key={half}>
                  <div className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-ink-faint">
                    {half ? "Jul – Dec" : "Jan – Jun"}
                  </div>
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
                                ? "rgb(255 255 255 / 0.06)"
                                : `rgb(63 214 139 / ${0.25 + 0.75 * Math.sqrt(day.count / maxDay)})`,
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
          <Note i={6}>
            {d.days.length - d.activeDays === 0
              ? "Not a single day off. Remarkable."
              : `You were active on ${Math.round((d.activeDays / Math.max(1, d.days.length)) * 100)}% of the days so far this year.`}
          </Note>
        </div>
      ),
    },
    {
      key: "streak",
      accent: C.amber,
      body: (
        <div>
          <Kicker>Longest streak</Kicker>
          <R i={1} className="mt-4 flex items-baseline gap-3">
            <span className="font-mono text-[6.5rem] font-semibold leading-none tracking-tighter" style={{ color: C.amber }}>
              <CountUp to={d.longestStreak.length} delay={0.5} />
            </span>
            <span className="text-2xl font-semibold text-ink">days</span>
          </R>
          <Title i={2}>in a row, without breaking the chain.</Title>
          {d.longestStreak.start && (
            <R i={3} className="mt-8 flex items-center gap-3">
              <div className="rounded-lg border border-line bg-white/[0.03] px-3 py-2 font-mono text-sm text-ink">
                {fmtDate(d.longestStreak.start)}
              </div>
              <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${C.amber}, ${C.amber}33)` }} />
              <div className="rounded-lg border border-line bg-white/[0.03] px-3 py-2 font-mono text-sm text-ink">
                {fmtDate(d.longestStreak.end)}
              </div>
            </R>
          )}
          <Note i={4}>
            {d.longestStreak.length >= 30
              ? "A month or more of daily progress. That's real discipline."
              : d.longestStreak.length >= 7
                ? "Over a week of shipping, every single day."
                : "Rest days are part of the process, too."}
          </Note>
        </div>
      ),
    },
    {
      key: "months",
      accent: C.blue,
      body: (
        <div>
          <Kicker>Peak season</Kicker>
          <Title>
            <span style={{ color: C.blue }}>{MONTHS_LONG[peakMonth]}</span> was your busiest month
          </Title>
          <div className="mt-10 flex h-44 items-end gap-1.5">
            {d.months.map((m, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(2, (m / maxMonth) * 100)}%` }}
                  transition={{ delay: 0.5 + i * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full rounded-[4px]"
                  style={{ background: i === peakMonth ? C.blue : "rgb(255 255 255 / 0.12)" }}
                />
                <span className="text-[10px] text-ink-faint">{MONTHS[i][0]}</span>
              </div>
            ))}
          </div>
          <Note i={5}>
            <span className="font-medium text-ink">{fmt(d.months[peakMonth])}</span> contributions in{" "}
            {MONTHS_LONG[peakMonth]}.
            {d.bestDay.date && (
              <>
                {" "}
                Your biggest single day was <span className="font-medium text-ink">{fmtDate(d.bestDay.date)}</span>, with{" "}
                <span className="font-medium text-ink">{d.bestDay.count}</span>.
              </>
            )}
          </Note>
        </div>
      ),
    },
    {
      key: "weekdays",
      accent: C.rose,
      body: (
        <div>
          <Kicker>Your weekly rhythm</Kicker>
          <Title>
            You did your best work on <span style={{ color: C.rose }}>{WEEKDAYS[peakWeekday]}s</span>
          </Title>
          <div className="mt-8 space-y-2.5">
            {[1, 2, 3, 4, 5, 6, 0].map((w, i) => (
              <div key={w} className="flex items-center gap-3">
                <span className="w-8 text-xs text-ink-faint">{WEEKDAYS[w].slice(0, 3)}</span>
                <div className="h-5 flex-1 overflow-hidden rounded-[4px] bg-white/[0.05]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(d.weekdays[w] / maxWeekday) * 100}%` }}
                    transition={{ delay: 0.5 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-[4px]"
                    style={{ background: w === peakWeekday ? C.rose : "rgb(255 255 255 / 0.16)" }}
                  />
                </div>
                <span className="w-10 text-right font-mono text-xs text-ink-muted">{fmt(d.weekdays[w])}</span>
              </div>
            ))}
          </div>
          <Note i={5}>
            <span className="font-medium text-ink">{Math.round(d.weekendShare * 100)}%</span> of your activity happened
            on weekends.{" "}
            {d.weekendShare > 0.3
              ? "Side projects clearly don't take days off."
              : d.weekendShare < 0.08
                ? "Healthy boundaries, well kept."
                : "A good balance."}
          </Note>
        </div>
      ),
    },
  ];

  if (d.languages.length) {
    const [top, ...rest] = d.languages;
    slides.push({
      key: "languages",
      accent: C.violet,
      body: (
        <div>
          <Kicker>Most used language</Kicker>
          <R i={1} className="mt-4 flex items-center gap-4">
            <span className="h-4 w-4 rounded-full" style={{ background: top.color, boxShadow: `0 0 24px ${top.color}` }} />
            <span className="text-5xl font-semibold tracking-tight text-ink">{top.name}</span>
          </R>
          <R i={2} className="mt-3 text-ink-muted">
            <span className="font-mono text-ink">{Math.round(top.share * 100)}%</span> of your commits
          </R>
          {rest.length > 0 && (
            <div className="mt-10 rounded-xl border border-line bg-white/[0.03] p-5">
              <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-faint">Also spoken</div>
              <div className="mt-4 space-y-4">
                {rest.map((l, i) => (
                  <R key={l.name} i={3 + i}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-ink">{l.name}</span>
                      <span className="font-mono text-ink-faint">{Math.round(l.share * 100)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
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
          )}
        </div>
      ),
    });
  }

  if (d.topRepos.length) {
    slides.push({
      key: "repos",
      accent: C.brand,
      body: (
        <div>
          <Kicker>Where you spent your time</Kicker>
          <Title>Your top repositories</Title>
          <ol className="mt-8 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white/[0.03]">
            {d.topRepos.map((r, i) => {
              const [owner, name] = r.name.split("/");
              return (
                <R key={r.name} i={2 + i}>
                  <li className="flex items-center gap-4 px-4 py-3.5">
                    <span className="w-4 font-mono text-sm text-ink-faint">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink">{name}</div>
                      <div className="mt-0.5 flex items-center gap-3 text-xs text-ink-faint">
                        <span className="truncate">{owner}</span>
                        {r.language && (
                          <span className="flex shrink-0 items-center gap-1">
                            <span className="h-2 w-2 rounded-full" style={{ background: r.color ?? "#888" }} />
                            {r.language}
                          </span>
                        )}
                        {r.stars > 0 && (
                          <span className="flex shrink-0 items-center gap-1">
                            <Star className="h-3 w-3" /> {fmt(r.stars)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-semibold text-ink">{fmt(r.commits)}</div>
                      <div className="text-[10px] text-ink-faint">commits</div>
                    </div>
                  </li>
                </R>
              );
            })}
          </ol>
          {d.newRepos > 0 && (
            <Note i={8}>
              You also started <span className="font-medium text-ink">{d.newRepos}</span> new repositor
              {d.newRepos === 1 ? "y" : "ies"} this year
              {d.starsEarned > 0 && (
                <>
                  , earning <span className="font-medium text-ink">{fmt(d.starsEarned)}</span> stars
                </>
              )}
              .
            </Note>
          )}
        </div>
      ),
    });
  }

  slides.push(
    {
      key: "archetype",
      accent: C.violet,
      body: (
        <div className="flex flex-col items-center text-center">
          <Kicker>Your developer personality</Kicker>
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.7 }}
            className="mt-10 flex h-36 w-36 items-center justify-center rounded-full border border-line-strong text-7xl"
            style={{ background: `radial-gradient(circle, ${C.violet}33, transparent 70%)`, boxShadow: `0 0 80px -10px ${C.violet}66` }}
          >
            {d.archetype.emoji}
          </motion.div>
          <R i={6} className="mt-8 text-4xl font-semibold tracking-tight text-ink">
            {d.archetype.title}
          </R>
          <R i={7} className="mt-4 max-w-xs text-[15px] leading-relaxed text-ink-muted">
            {d.archetype.blurb}
          </R>
        </div>
      ),
    },
    {
      key: "summary",
      accent: C.brand,
      body: <Summary d={d} shareUrl={shareUrl} />,
    },
  );

  return slides;
}

function XIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function Summary({ d, shareUrl }: { d: WrappedData; shareUrl: string }) {
  const [copied, setCopied] = useState(false);
  const tweet = `My ${d.year} on GitHub:\n\n${fmt(d.total)} contributions\n${d.longestStreak.length}-day streak\n${d.languages[0] ? `Mostly ${d.languages[0].name}\n` : ""}${d.archetype.emoji} ${d.archetype.title}\n\nSee yours:`;
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  const btn =
    "inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium transition active:scale-[0.98]";

  return (
    <div onClick={stop} onPointerDown={stop}>
      <R className="overflow-hidden rounded-2xl border border-line-strong bg-surface/80 backdrop-blur">
        <div className="flex items-center gap-3 border-b border-line p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.avatarUrl} alt="" className="h-11 w-11 rounded-full" />
          <div className="min-w-0">
            <div className="truncate font-semibold text-ink">{d.name ?? d.login}</div>
            <div className="text-xs text-ink-faint">@{d.login} · {d.year} Wrapped</div>
          </div>
        </div>
        <div className="grid grid-cols-2">
          {[
            ["Contributions", fmt(d.total)],
            ["Longest streak", `${d.longestStreak.length}d`],
            ["Active days", fmt(d.activeDays)],
            ["Top language", d.languages[0]?.name ?? "—"],
          ].map(([k, v], idx) => (
            <div key={k} className={`border-line p-4 ${idx % 2 ? "border-l" : ""} ${idx >= 2 ? "border-t" : ""}`}>
              <div className="truncate font-mono text-xl font-semibold text-ink">{v}</div>
              <div className="mt-0.5 text-[11px] uppercase tracking-wider text-ink-faint">{k}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t border-line px-4 py-3 text-sm">
          <span>{d.archetype.emoji}</span>
          <span className="font-medium text-ink">{d.archetype.title}</span>
        </div>
      </R>

      <R i={2} className="mt-4 grid grid-cols-2 gap-2">
        <a
          href={`https://x.com/intent/post?text=${encodeURIComponent(tweet)}&url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noreferrer"
          className={`${btn} bg-brand font-semibold text-[#04150c] hover:bg-brand-strong`}
        >
          <XIcon /> Share
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noreferrer"
          className={`${btn} border border-line-strong bg-white/[0.04] text-ink hover:bg-white/[0.08]`}
        >
          <LinkedInIcon /> LinkedIn
        </a>
        <a href={`/api/card/${d.login}?download=1`} className={`${btn} border border-line-strong bg-white/[0.04] text-ink hover:bg-white/[0.08]`}>
          <Download className="h-4 w-4" /> Save image
        </a>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(shareUrl).then(() => setCopied(true));
            setTimeout(() => setCopied(false), 1800);
          }}
          className={`${btn} border border-line-strong bg-white/[0.04] text-ink hover:bg-white/[0.08]`}
        >
          {copied ? <Check className="h-4 w-4 text-brand" /> : <Link2 className="h-4 w-4" />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </R>
      <R i={3} className="mt-5 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition hover:text-ink">
          Try another username <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <VisitorCounter variant="pill" />
      </R>
    </div>
  );
}

export default function Wrapped({ data, siteUrl }: { data: WrappedData; siteUrl: string }) {
  const shareUrl = `${siteUrl}/${data.login}`;

  const slides = useMemo(() => buildSlides(data, shareUrl), [data, shareUrl]);
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [stopped, setStopped] = useState(false);
  const pressStart = useRef(0);
  const last = slides.length - 1;
  const paused = held || stopped;

  const go = useCallback((dir: 1 | -1) => setI((x) => Math.min(last, Math.max(0, x + dir))), [last]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === " ") {
        e.preventDefault();
        setStopped((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const slide = slides[i];
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      {/* Desktop top bar; on phones the story fills the screen */}
      <header className="hidden h-16 items-center justify-between border-b border-line px-6 sm:flex">
        <Logo />
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-1.5 text-sm font-semibold text-[#04150c] transition hover:bg-brand-strong"
        >
          Get your own <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <main className="relative flex flex-1 items-center justify-center gap-6 sm:p-8">
        <div className="bg-grid pointer-events-none absolute inset-0 hidden sm:block" />

        <button
          onClick={() => go(-1)}
          disabled={i === 0}
          aria-label="Previous"
          className="relative hidden h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-muted transition hover:text-ink disabled:opacity-30 sm:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div
          className="relative h-dvh w-full select-none overflow-hidden bg-[#0b0d10] sm:h-[min(820px,calc(100dvh-8rem))] sm:max-w-[420px] sm:rounded-[1.75rem] sm:border sm:border-line-strong sm:shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
          onPointerDown={() => {
            pressStart.current = Date.now();
            setHeld(true);
          }}
          onPointerUp={() => setHeld(false)}
          onPointerLeave={() => setHeld(false)}
          onClick={(e) => {
            if (Date.now() - pressStart.current > 350) return; // long-press = pause, not navigate
            const rect = e.currentTarget.getBoundingClientRect();
            go(e.clientX - rect.left < rect.width * 0.3 ? -1 : 1);
          }}
        >
          <AnimatePresence>
            <motion.div
              key={`bg-${slide.key}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(120% 60% at 50% 0%, ${slide.accent}2b, transparent 65%), radial-gradient(90% 40% at 50% 105%, ${slide.accent}14, transparent 70%)`,
              }}
            />
          </AnimatePresence>

          {/* progress bars */}
          <div className="absolute inset-x-0 top-0 z-20 flex gap-1 px-4 pt-4">
            {slides.map((s, idx) => (
              <div key={s.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/15">
                <div
                  key={idx === i ? `active-${i}` : s.key}
                  className="h-full rounded-full bg-ink"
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

          <div className="absolute inset-x-0 top-8 z-20 flex items-center justify-between px-4">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-faint">
              Git Wrapped {data.year}
            </span>
            <div className="flex items-center gap-1" onClick={stop} onPointerDown={stop}>
              {i !== last && (
                <button
                  onClick={() => setStopped((s) => !s)}
                  aria-label={stopped ? "Play" : "Pause"}
                  className="rounded-full p-2 text-ink-muted transition hover:bg-white/10 hover:text-ink"
                >
                  {stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              )}
              <Link href="/" aria-label="Close" className="rounded-full p-2 text-ink-muted transition hover:bg-white/10 hover:text-ink">
                <X className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.section
              key={slide.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.3 }}
              className="relative z-10 flex h-full flex-col justify-center px-7 pb-10 pt-20"
            >
              {slide.body}
            </motion.section>
          </AnimatePresence>
        </div>

        <button
          onClick={() => go(1)}
          disabled={i === last}
          aria-label="Next"
          className="relative hidden h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-muted transition hover:text-ink disabled:opacity-30 sm:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </main>
    </div>
  );
}
