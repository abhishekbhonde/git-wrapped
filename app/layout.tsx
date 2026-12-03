import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Git Wrapped 2026 — Your year on GitHub",
  description:
    "Turn your 2026 GitHub activity into a beautiful story: contributions, streaks, languages, top repositories and your developer personality.",
  openGraph: { siteName: "Git Wrapped", type: "website" },
};

export const viewport: Viewport = { themeColor: "#08090b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
