import type { Metadata } from "next";
import Link from "next/link";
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
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="text-6xl">🫥</div>
      <h1 className="text-3xl font-bold">Couldn&apos;t unwrap that one</h1>
      <p className="max-w-md text-white/60">{result.error}</p>
      <Link href="/" className="rounded-2xl bg-white px-6 py-3 font-bold text-black">
        Try another username
      </Link>
    </main>
  );
}
