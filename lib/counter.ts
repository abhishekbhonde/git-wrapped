import { Redis } from "@upstash/redis";

// Works with either the Upstash Marketplace integration env names or the legacy KV names.
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

if (!redis && process.env.NODE_ENV === "production") {
  console.warn("[counter] No Redis configured; visitor counts are in-memory and will reset.");
}

// Dev fallback so the app runs without Redis.
const mem = { visitors: 0, views: 0, wrapped: new Set<string>() };

const K = { visitors: "gw:visitors", views: "gw:views", wrapped: "gw:wrapped" };

export type Stats = { visitors: number; views: number; wraps: number };

export async function getStats(): Promise<Stats> {
  if (!redis) return { visitors: mem.visitors, views: mem.views, wraps: mem.wrapped.size };
  const [visitors, views, wraps] = await Promise.all([
    redis.get<number>(K.visitors),
    redis.get<number>(K.views),
    redis.scard(K.wrapped),
  ]);
  return { visitors: Number(visitors ?? 0), views: Number(views ?? 0), wraps: Number(wraps ?? 0) };
}

export async function recordVisit(isNewVisitor: boolean): Promise<Stats> {
  if (!redis) {
    mem.views++;
    if (isNewVisitor) mem.visitors++;
    return getStats();
  }
  const p = redis.pipeline();
  p.incr(K.views);
  if (isNewVisitor) p.incr(K.visitors);
  await p.exec();
  return getStats();
}

export async function recordWrap(login: string) {
  const key = login.toLowerCase();
  if (!redis) {
    mem.wrapped.add(key);
    return;
  }
  await redis.sadd(K.wrapped, key);
}
