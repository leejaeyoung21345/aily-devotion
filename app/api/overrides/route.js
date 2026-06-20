import { redis, KEYS } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const all = (await redis.hgetall(KEYS.overrides)) || {};
    return Response.json({ overrides: all });
  } catch (e) {
    return Response.json({ overrides: {} });
  }
}
