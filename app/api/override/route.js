import { redis, KEYS } from "@/lib/redis";
import { sendTodayToAll } from "@/lib/push";

export const dynamic = "force-dynamic";

const FIELDS = ["ref", "verse", "context", "keyword", "reflection", "question", "crossRefs", "prayer"];

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch (e) { return Response.json({ error: "잘못된 요청" }, { status: 400 }); }

  if (!process.env.ADMIN_PASSWORD || body.password !== process.env.ADMIN_PASSWORD) {
    return Response.json({ error: "비밀번호가 올바르지 않아요" }, { status: 401 });
  }

  if (body.action === "reset") {
    if (body.date) await redis.hdel(KEYS.overrides, body.date);
    return Response.json({ ok: true, action: "reset" });
  }

  if (body.action === "test") {
    try {
      const result = await sendTodayToAll();
      return Response.json({ ok: true, action: "test", ...result });
    } catch (e) {
      return Response.json({ error: "발송 실패: " + (e?.message || "") }, { status: 500 });
    }
  }

  // save
  const src = body.devotion || {};
  if (!src.ref || !src.verse) {
    return Response.json({ error: "출처와 말씀 본문은 필수예요" }, { status: 400 });
  }
  const devotion = {};
  for (const k of FIELDS) devotion[k] = src[k] || "";
  await redis.hset(KEYS.overrides, { [body.date]: devotion });
  return Response.json({ ok: true, action: "save" });
}
