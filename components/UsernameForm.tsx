"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export default function UsernameForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        const login = value.trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//, "").split("/")[0];
        if (login) startTransition(() => router.push(`/${encodeURIComponent(login)}`));
      }}
    >
      <label className="flex flex-1 items-center rounded-2xl border border-white/15 bg-white/10 px-4 backdrop-blur-md focus-within:border-white/40">
        <span className="font-mono text-sm text-white/40">github.com/</span>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="username"
          aria-label="GitHub username"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full bg-transparent py-4 pl-0.5 font-mono text-base text-white outline-none placeholder:text-white/30"
        />
      </label>
      <button
        type="submit"
        disabled={pending || !value.trim()}
        className="rounded-2xl bg-white px-6 py-4 font-bold text-black transition hover:scale-[1.03] active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
      >
        {pending ? "Unwrapping…" : "Unwrap →"}
      </button>
    </form>
  );
}
