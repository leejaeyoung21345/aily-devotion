"use client";

import { useEffect, useState } from "react";
import { kstDateInfo, baseDevotion, doyFromDateStr } from "@/lib/content";

const EMPTY = { ref: "", verse: "", context: "", keyword: "", reflection: "", question: "", crossRefs: "", prayer: "" };

export default function Admin() {
  const [pw, setPw] = useState("");
  const [date, setDate] = useState("");
  const [overrides, setOverrides] = useState({});
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDate(kstDateInfo(0).dateStr);
    fetch("/api/overrides")
      .then((r) => r.json())
      .then((d) => setOverrides(d.overrides || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!date) return;
    const r = overrides[date] || baseDevotion(doyFromDateStr(date));
    setForm({ ...EMPTY, ...r });
  }, [date, overrides]);

  const isOverridden = !!overrides[date];
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function call(action) {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw, date, devotion: form, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "요청에 실패했어요");
      } else if (action === "save") {
        setOverrides((o) => ({ ...o, [date]: { ...form } }));
        setMsg("저장됐어요. 이 날짜는 교체본이 나갑니다.");
      } else if (action === "reset") {
        setOverrides((o) => {
          const n = { ...o };
          delete n[date];
          return n;
        });
        setMsg("기본 순환 말씀으로 되돌렸어요.");
      } else if (action === "test") {
        setMsg(`발송 완료 · 보냄 ${data.sent} / 정리 ${data.removed} / 실패 ${data.failed}`);
      }
    } catch (e) {
      setMsg("요청 중 문제가 생겼어요");
    }
    setBusy(false);
  }

  return (
    <div className="admin">
      <h1>묵상 관리</h1>
      <p className="hint">기본은 31편 자동 순환이에요. 특정 날짜만 직접 교체할 수 있고, ‘지금 발송’으로 알림을 미리 테스트할 수 있어요.</p>

      <label>관리자 비밀번호</label>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="환경변수 ADMIN_PASSWORD 값" />

      <label>날짜</label>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <p className={isOverridden ? "state on" : "state off"}>
        {isOverridden ? "● 이 날짜는 현재 교체본이 적용돼 있어요." : "○ 현재 기본 순환 말씀이에요."}
      </p>

      <label>출처 (예: 시편 23편 1절)</label>
      <input value={form.ref} onChange={set("ref")} />

      <label>말씀 본문</label>
      <textarea value={form.verse} onChange={set("verse")} />

      <label>배경 (깊이 보기)</label>
      <textarea className="tall" value={form.context} onChange={set("context")} />

      <label>핵심 단어 (깊이 보기)</label>
      <textarea value={form.keyword} onChange={set("keyword")} />

      <label>묵상</label>
      <textarea className="tall" value={form.reflection} onChange={set("reflection")} />

      <label>오늘의 질문</label>
      <textarea value={form.question} onChange={set("question")} />

      <label>함께 읽기 (예: 시편 27:14 · 마태복음 11:28–30)</label>
      <input value={form.crossRefs} onChange={set("crossRefs")} />

      <label>기도</label>
      <textarea className="tall" value={form.prayer} onChange={set("prayer")} />

      <div className="row">
        <button className="save" disabled={busy} onClick={() => call("save")}>이 날짜 교체 저장</button>
        <button className="reset" disabled={busy} onClick={() => call("reset")}>기본으로 되돌리기</button>
        <button className="test" disabled={busy} onClick={() => call("test")}>지금 한 번 발송(테스트)</button>
      </div>
      <p className="msg">{msg}</p>
    </div>
  );
}
