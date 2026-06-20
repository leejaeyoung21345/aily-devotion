"use client";

import { useEffect, useState } from "react";
import { kstDateInfo, baseDevotion, eyebrowLabel } from "@/lib/content";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

export default function Home() {
  const [offset, setOffset] = useState(0);
  const [overrides, setOverrides] = useState({});
  const [subscribed, setSubscribed] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/overrides")
      .then((r) => r.json())
      .then((d) => setOverrides(d.overrides || {}))
      .catch(() => {});
    if ("serviceWorker" in navigator && "PushManager" in window) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        reg?.pushManager.getSubscription().then((s) => setSubscribed(!!s)).catch(() => {});
      });
    }
  }, []);

  const info = kstDateInfo(offset);
  const resolved = overrides[info.dateStr] || baseDevotion(info.doy);

  function ping(msg) {
    setToast(msg);
    clearTimeout(window.__t);
    window.__t = setTimeout(() => setToast(""), 2400);
  }

  async function toggleSubscribe() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window))
      return ping("이 브라우저는 알림을 지원하지 않아요");
    if (!VAPID) return ping("알림이 아직 설정되지 않았어요");
    const isiOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    if (isiOS && !standalone) return ping("아이폰은 ‘홈 화면에 추가’ 후 알림을 받을 수 있어요");
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      if (existing) {
        await fetch("/api/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: existing.endpoint }),
        });
        await existing.unsubscribe();
        setSubscribed(false);
        return ping("알림을 껐어요");
      }
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return ping("알림 권한이 필요해요");
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID),
      });
      await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub }),
      });
      setSubscribed(true);
      ping("알림 신청 완료! 매일 새벽에 받아보세요");
    } catch (e) {
      ping("알림 설정 중 문제가 생겼어요");
    }
  }

  async function share() {
    const text =
      `📖 ${eyebrowLabel(offset)}\n${resolved.ref}\n“${resolved.verse}”\n\n` +
      `[묵상] ${resolved.reflection}\n\n[기도] ${resolved.prayer}`;
    try {
      await navigator.clipboard.writeText(text);
      ping("복사되었어요 · 카톡에 붙여넣어 보세요");
    } catch {
      ping("길게 눌러 직접 복사해 주세요");
    }
  }

  return (
    <div className="stage">
      <div className="card">
        <div className="dawn" />
        <div className="horizon" />
        <div className="content">
          <p className="eyebrow reveal d1">{eyebrowLabel(offset)}</p>
          <p className="date reveal d1">{info.label}</p>

          <p className="ref reveal d2">{resolved.ref}</p>
          <p className="verse reveal d2">{resolved.verse}</p>

          <div className="divider reveal d3" />

          <div className="reveal d3">
            <p className="block-label">묵 상</p>
            <p className="reflection">{resolved.reflection}</p>
          </div>

          <div className="reveal d4">
            <div className="prayer-mark" />
            <p className="block-label">기 도</p>
            <p className="prayer">{resolved.prayer}</p>
          </div>

          <div className="nav reveal d4">
            <button onClick={() => setOffset((o) => o - 1)} aria-label="이전 묵상">‹ 이전</button>
            <button className="today" onClick={() => setOffset(0)}>오늘</button>
            <button onClick={() => setOffset((o) => o + 1)} aria-label="다음 묵상">다음 ›</button>
          </div>

          <div className="actions reveal d4">
            <button className={subscribed ? "bell on" : "bell"} onClick={toggleSubscribe}>
              {subscribed ? "알림 끄기" : "매일 새벽 알림 받기"}
            </button>
            <button className="share" onClick={share}>묵상 나누기</button>
          </div>
        </div>
      </div>
      <div className={toast ? "toast show" : "toast"}>{toast}</div>
    </div>
  );
}
