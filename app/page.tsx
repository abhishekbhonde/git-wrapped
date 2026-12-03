import { CalendarDays, Code2, Flame, FolderGit2, Share2, Sparkles } from "lucide-react";
import HeroPreview from "@/components/HeroPreview";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import UsernameForm from "@/components/UsernameForm";
import VisitorCounter from "@/components/VisitorCounter";
import { YEAR } from "@/lib/github";

const FEATURES = [
  {
    icon: CalendarDays,
    title: "Your full year at a glance",
    body: "Every contribution from January to December, shown as a heatmap with your active days and busiest moments.",
  },
  {
    icon: Flame,
    title: "Streaks and rhythm",
    body: "Your longest run of consecutive days, your peak month, your favourite weekday and how much happened on weekends.",
  },
  {
    icon: Code2,
    title: "Languages you shipped in",
    body: "A breakdown of the languages behind your commits, weighted by where you actually spent your time.",
  },
  {
    icon: FolderGit2,
    title: "Top repositories",
    body: "The projects that got the most of your commits this year, plus the new repositories you started.",
  },
  {
    icon: Sparkles,
    title: "Developer personality",
    body: "Builder, Guardian, Weekend Warrior or Machine? We read your patterns and give you a title to match.",
  },
  {
    icon: Share2,
    title: "Made for sharing",
    body: "A polished summary card with one-click sharing to X and LinkedIn, and a rich link preview for every profile.",
  },
];

const STEPS = [
  { n: "01", title: "Enter your username", body: "No sign-in and no permissions. Just your public GitHub handle." },
  { n: "02", title: "Watch your story", body: `A short, animated walkthrough of your ${YEAR} in about a minute.` },
  { n: "03", title: "Share your card", body: "Post it, download it, or send your link to your team." },
];

const FAQ = [
  {
    q: "Do I need to sign in or grant access?",
    a: "No. Git Wrapped only reads public data that GitHub already shows on your profile. Nothing is stored except an anonymous visit count.",
  },
  {
    q: "Are private contributions included?",
    a: "Only if you have enabled “Include private contributions on my profile” in your GitHub settings. Then they appear as counts, with no repository details.",
  },
  {
    q: "Why do my numbers differ slightly from my profile?",
    a: `We count activity from January 1, ${YEAR} up to today in UTC. Results are cached for a few hours, so very recent activity may take a little while to show up.`,
  },
  {
    q: "How is my personality picked?",
    a: "It is based on your active days, streaks, weekend activity, review-to-PR ratio, language variety and new repositories.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="bg-grid pointer-events-none absolute inset-0" />
          <div className="bg-glow pointer-events-none absolute inset-0" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-4 pb-20 pt-16 sm:px-6 md:pt-24 lg:grid-cols-[1.1fr_1fr] lg:pb-28">
            <div>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1 text-xs font-medium text-ink-muted transition hover:text-ink"
              >
                <span className="rounded-full bg-brand-soft px-2 py-0.5 text-brand">New</span>
                The {YEAR} edition is here
              </a>
              <h1 className="text-balance mt-6 text-5xl font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-7xl">
                Your year on GitHub, <span className="text-brand">beautifully wrapped.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-muted">
                See your {YEAR} in code as a short, shareable story: contributions, streaks, languages, top projects and
                your developer personality.
              </p>
              <UsernameForm autoFocus className="mt-10" />
              <p className="mt-4 text-sm text-ink-faint">Free · No sign-in · Public data only</p>
            </div>
            <HeroPreview />
          </div>
        </section>

        {/* Live stats */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6">
          <VisitorCounter />
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6 md:py-32">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-brand">What&apos;s inside</p>
            <h2 className="text-balance mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Everything that made your year, in one story
            </h2>
            <p className="mt-4 text-ink-muted">
              Ten slides built from your real activity. Each one is designed to be clear at a glance and good-looking
              enough to share.
            </p>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-canvas p-8 transition hover:bg-surface">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line-strong bg-surface">
                  <f.icon className="h-5 w-5 text-brand" />
                </div>
                <h3 className="mt-5 font-semibold text-ink">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-surface/40">
          <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-28">
            <p className="text-sm font-medium text-brand">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Ready in under ten seconds</h2>
            <div className="mt-14 grid gap-10 md:grid-cols-3">
              {STEPS.map((s) => (
                <div key={s.n} className="border-t border-line-strong pt-6">
                  <div className="font-mono text-sm text-brand">{s.n}</div>
                  <h3 className="mt-3 text-lg font-semibold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-24 sm:px-6 md:py-32">
          <h2 className="text-center text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Questions & answers</h2>
          <div className="mt-12 divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium text-ink">
                  {f.q}
                  <span className="text-xl leading-none text-ink-faint transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-surface px-6 py-16 text-center sm:px-16">
            <div className="bg-glow pointer-events-none absolute inset-0" />
            <div className="relative flex flex-col items-center">
              <h2 className="text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                It&apos;s been a big year. See it all.
              </h2>
              <p className="mt-4 max-w-md text-ink-muted">Look back on your {YEAR} in code and share it with the world.</p>
              <UsernameForm className="mt-8" />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
