import UsernameForm from "@/components/UsernameForm";
import VisitorCounter from "@/components/VisitorCounter";
import { YEAR } from "@/lib/github";

// Decorative contribution grid that "lights up" in a wave.
function GridBackdrop() {
  const cells = Array.from({ length: 7 * 40 });
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 grid h-48 grid-flow-col grid-rows-7 gap-1 px-4 opacity-40 [mask-image:linear-gradient(to_top,black,transparent)]"
    >
      {cells.map((_, i) => {
        const col = Math.floor(i / 7);
        const seed = (i * 9301 + 49297) % 233280;
        const level = seed % 5;
        return (
          <div
            key={i}
            className="rounded-[3px]"
            style={{
              background: level === 0 ? "rgba(255,255,255,0.05)" : `rgba(74,222,128,${0.15 * level + 0.1})`,
              animation: `glow 3s ease-in-out ${(col * 0.08).toFixed(2)}s infinite`,
            }}
          />
        );
      })}
    </div>
  );
}

export default function Home() {
  return (
    <main className="grain relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <div className="blob left-[-10%] top-[-10%] h-[28rem] w-[28rem] bg-violet-600" />
      <div className="blob right-[-10%] top-[20%] h-[24rem] w-[24rem] bg-fuchsia-600 [animation-delay:-6s]" />
      <div className="blob bottom-[-10%] left-[30%] h-[26rem] w-[26rem] bg-emerald-500 [animation-delay:-12s]" />
      <GridBackdrop />

      <div className="relative z-10 flex max-w-3xl flex-col items-center">
        <div className="mb-6 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/70 backdrop-blur">
          ✨ {YEAR} edition is live
        </div>
        <h1 className="text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
          Your year in code,
          <br />
          <span className="text-gradient">wrapped.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-white/65 sm:text-xl">
          Commits, streaks, languages and your coding personality from {YEAR}. Type your GitHub username and press
          play.
        </p>

        <UsernameForm />

        <div className="mt-14">
          <VisitorCounter />
        </div>
      </div>

      <footer className="relative z-10 mt-16 text-xs text-white/40">
        Public GitHub data only · Not affiliated with GitHub
      </footer>
    </main>
  );
}
