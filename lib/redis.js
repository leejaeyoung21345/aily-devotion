import { Redis } from "@upstash/redis";

// Vercel 마켓플레이스 Upstash 연동 시 KV_REST_API_* 가 주입됨.
// 직접 Upstash 사용 시 UPSTASH_REDIS_REST_* 도 허용.
export const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

export const KEYS = {
  subs: "devotion:subscriptions",   // hash: endpoint -> subscription
  overrides: "devotion:overrides",  // hash: "YYYY-MM-DD" -> devotion
};
