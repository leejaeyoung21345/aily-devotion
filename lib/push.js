import webpush from "web-push";
import { redis, KEYS } from "./redis";
import { kstDateInfo, baseDevotion } from "./content";

let vapidReady = false;
function ensureVapid() {
  if (vapidReady) return;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) throw new Error("VAPID 키가 설정되지 않았습니다");
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", pub, priv);
  vapidReady = true;
}

export async function resolveToday() {
  const info = kstDateInfo(0);
  const overrides = (await redis.hgetall(KEYS.overrides)) || {};
  return overrides[info.dateStr] || baseDevotion(info.doy);
}

export async function sendTodayToAll() {
  ensureVapid();
  const dev = await resolveToday();
  const subsObj = (await redis.hgetall(KEYS.subs)) || {};
  const payload = JSON.stringify({ title: "오늘의 묵상", ref: dev.ref, verse: dev.verse });
  const result = { total: 0, sent: 0, removed: 0, failed: 0 };
  for (const [endpoint, sub] of Object.entries(subsObj)) {
    result.total++;
    try {
      await webpush.sendNotification(sub, payload);
      result.sent++;
    } catch (err) {
      if (err && (err.statusCode === 404 || err.statusCode === 410)) {
        await redis.hdel(KEYS.subs, endpoint);
        result.removed++;
      } else {
        result.failed++;
      }
    }
  }
  return result;
}
