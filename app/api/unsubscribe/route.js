import { redis, KEYS } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { endpoint } = await req.json();
    if (endpoint) await redis.hdel(KEYS.subs, endpoint);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: "해지 실패" }, { status: 500 });
  }
}
