import { devotions } from "./devotions";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// KST(UTC+9) 기준 날짜 정보. getTime()은 타임존 무관 epoch라 서버/클라 결과가 동일.
export function kstDateInfo(offsetDays = 0) {
  const now = new Date();
  const shifted = new Date(now.getTime() + 9 * 3600000 + offsetDays * 86400000);
  const y = shifted.getUTCFullYear();
  const mon = shifted.getUTCMonth();
  const day = shifted.getUTCDate();
  const weekday = shifted.getUTCDay();
  const doy = Math.floor((Date.UTC(y, mon, day) - Date.UTC(y, 0, 0)) / 86400000);
  const dateStr = `${y}-${String(mon + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const label = `${y}년 ${mon + 1}월 ${day}일 ${WEEKDAYS[weekday]}요일`;
  return { y, mon, day, weekday, doy, dateStr, label };
}

export function doyFromDateStr(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86400000);
}

export function baseDevotion(doy) {
  const n = devotions.length;
  const idx = (((doy - 1) % n) + n) % n;
  return { ...devotions[idx], idx };
}

export function eyebrowLabel(offset) {
  const map = { "-2": "그제의 묵상", "-1": "어제의 묵상", "0": "오늘의 묵상", "1": "내일의 묵상", "2": "모레의 묵상" };
  return map[String(offset)] || `${Math.abs(offset)}일 ${offset < 0 ? "전" : "후"} 묵상`;
}
