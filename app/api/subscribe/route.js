import { redis, KEYS } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { subscription } = await req.json();
    if (!subscription || !subscription.endpoint) {
      return Response.json({ error: "유효하지 않은 구독 정보" }, { status: 400 });
    }
    await redis.hset(KEYS.subs, { [subscription.endpoint]: subscription });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: "저장 실패" }, { status: 500 });
  }
}
