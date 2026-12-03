import { cookies } from "next/headers";
import { getStats, recordVisit } from "@/lib/counter";

const COOKIE = "gw_vid";

export async function GET() {
  return Response.json(await getStats(), { headers: { "Cache-Control": "no-store" } });
}

// Counts one view per page load and one unique visitor per browser (cookie-based).
export async function POST() {
  const jar = await cookies();
  const isNew = !jar.get(COOKIE);
  if (isNew) {
    jar.set(COOKIE, crypto.randomUUID(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365 * 2,
      path: "/",
    });
  }
  const stats = await recordVisit(isNew);
  return Response.json(stats, { headers: { "Cache-Control": "no-store" } });
}
