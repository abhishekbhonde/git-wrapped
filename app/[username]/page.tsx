import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import UsernameForm from "@/components/UsernameForm";
import Wrapped from "@/components/Wrapped";
import { recordWrap } from "@/lib/counter";
import { siteUrl } from "@/lib/site";
import { getWrapped, WrappedError, YEAR } from "@/lib/github";

export async function generateMetadata({ params }: PageProps<"/[username]">): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `@${username}'s ${YEAR} Git Wrapped`,
    description: `See @${username}'s year on GitHub — and unwrap your own.`,
    twitter: { card: "summary_large_image" },
  };
}

export default async function Page({ params }: PageProps<"/[username]">) {
  const { username } = await params;
  const result = await getWrapped(decodeURIComponent(username)).then(
    (data) => ({ data }),
    (e) => ({ error: e instanceof WrappedError ? e.message : "Something went wrong fetching your year." }),
  );

  if ("data" in result) {
    await recordWrap(result.data.login).catch(() => {});
    return <Wrapped data={result.data} siteUrl={siteUrl} />;
  }

  return (
    <>
      <SiteHeader />
      <main className="relative flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <div className="bg-glow pointer-events-none absolute inset-0" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-line-strong bg-surface">
          <SearchX className="h-5 w-5 text-ink-muted" />
        </div>
        <h1 className="relative mt-6 text-3xl font-semibold tracking-tight text-ink">We couldn&apos;t load that profile</h1>
        <p className="relative mt-3 max-w-md text-ink-muted">{result.error}</p>
        <UsernameForm autoFocus className="relative mt-8" />
      </main>
      <SiteFooter />
    </>
  );
}
