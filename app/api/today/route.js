import { redis, KEYS } from "@/lib/redis";
import { kstDateInfo, baseDevotion } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  const info = kstDateInfo(0);
  let overrides = {};
  try { overrides = (await redis.hgetall(KEYS.overrides)) || {}; } catch (e) {}
  const devotion = overrides[info.dateStr] || baseDevotion(info.doy);
  return Response.json({ date: info.dateStr, label: info.label, devotion });
}
