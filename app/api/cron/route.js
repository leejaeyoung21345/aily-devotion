import { sendTodayToAll } from "@/lib/push";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const auth = req.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const result = await sendTodayToAll();
    return Response.json({ ok: true, ...result });
  } catch (e) {
    return Response.json({ error: e?.message || "발송 실패" }, { status: 500 });
  }
}
