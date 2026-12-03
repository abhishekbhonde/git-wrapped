"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export default function UsernameForm({ autoFocus = false, className = "" }: { autoFocus?: boolean; className?: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className={`flex w-full max-w-md flex-col gap-2 rounded-2xl border border-line-strong bg-surface p-1.5 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.6)] focus-within:border-brand/50 sm:flex-row ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const login = value.trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//, "").split("/")[0];
        if (login) startTransition(() => router.push(`/${encodeURIComponent(login)}`));
      }}
    >
      <label className="flex flex-1 items-center px-3">
        <span className="font-mono text-sm text-ink-faint">github.com/</span>
        <input
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="username"
          aria-label="GitHub username"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full bg-transparent py-3 pl-0.5 font-mono text-sm text-ink outline-none placeholder:text-ink-faint/70"
        />
      </label>
      <button
        type="submit"
        disabled={pending || !value.trim()}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-[#04150c] transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Generating
          </>
        ) : (
          <>
            Get my Wrapped <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
