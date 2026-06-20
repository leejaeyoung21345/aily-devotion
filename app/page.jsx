"use client";

import { useEffect, useState } from "react";
import { kstDateInfo, baseDevotion } from "@/lib/content";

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
  const [overrides, setOverrides] = useState({});
  const [subscribed, setSubscribed] = useState(false);
  const [deepOpen, setDeepOpen] = useState(false);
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

  const info = kstDateInfo(0);
  const d = overrides[info.dateStr] || baseDevotion(info.doy);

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
    const parts = [
      `📖 오늘의 묵상 · ${info.label}`,
      ``,
      d.ref,
      `“${d.verse}”`,
      ``,
      `[묵상] ${d.reflection}`,
      ``,
      `[오늘의 질문] ${d.question}`,
      ``,
      `[기도] ${d.prayer}`,
    ];
    if (d.crossRefs) parts.push(``, `함께 읽기 · ${d.crossRefs}`);
    try {
      await navigator.clipboard.writeText(parts.join("\n"));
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
          <p className="eyebrow reveal d1">오늘의 묵상</p>
          <p className="date reveal d1">{info.label}</p>

          <p className="ref reveal d2">{d.ref}</p>
          <p className="verse reveal d2">{d.verse}</p>

          {(d.context || d.keyword) && (
            <div className="reveal d2">
              <button
                className={deepOpen ? "deepen open" : "deepen"}
                onClick={() => setDeepOpen((v) => !v)}
                aria-expanded={deepOpen}
              >
                깊이 보기 <span className="chev">⌄</span>
              </button>
              {deepOpen && (
                <div className="deep-box">
                  {d.context && (
                    <div className="deep-section">
                      <p className="deep-label">배경</p>
                      <p className="deep-text">{d.context}</p>
                    </div>
                  )}
                  {d.keyword && (
                    <div className="deep-section">
                      <p className="deep-label">핵심 단어</p>
                      <p className="deep-text">{d.keyword}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="divider reveal d3" />

          <div className="reveal d3">
            <p className="block-label">묵 상</p>
            <p className="reflection">{d.reflection}</p>
          </div>

          {d.question && (
            <div className="question-box reveal d3">
              <p className="question-label">오늘의 질문</p>
              <p className="question-text">{d.question}</p>
            </div>
          )}

          <div className="reveal d4">
            <div className="prayer-mark" />
            <p className="block-label">기 도</p>
            <p className="prayer">{d.prayer}</p>
          </div>

          {d.crossRefs && (
            <p className="crossrefs reveal d4">
              <span className="cross-label">함께 읽기</span> {d.crossRefs}
            </p>
          )}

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
