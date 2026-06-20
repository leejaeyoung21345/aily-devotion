# 오늘의 묵상 (Daily Devotion)

매일 새벽, 말씀 + 묵상 + 기도를 보여주는 페이지(1단계)와
구독자에게 자동으로 푸시 알림을 보내는 기능(2단계)이 들어있는 Next.js 앱입니다.

- 기본 31편이 날짜에 따라 자동 순환
- 특정 날짜만 `/admin`에서 직접 교체 가능 (자동순환 + 가끔 교체)
- 구역원·지인이 페이지에서 "알림 받기"를 누르면 구독 등록
- 매일 새벽(한국시간 5~6시) Vercel 크론이 그날의 말씀을 푸시 발송
- "묵상 나누기" 버튼으로 말씀+묵상+기도가 복사돼 카톡에 바로 공유

---

## 폴더 구조

```
app/
  page.jsx              메인 묵상 페이지
  admin/page.jsx        교체/테스트 관리 화면
  layout.jsx            폰트·메타
  globals.css           스타일
  api/
    overrides/route.js  교체본 목록 (공개 읽기)
    today/route.js      오늘 결정된 묵상 (확인용)
    subscribe/route.js  구독 저장
    unsubscribe/route.js구독 해지
    override/route.js   관리자: 저장/되돌리기/테스트발송
    cron/route.js       새벽 자동 발송 (Vercel 크론이 호출)
lib/
  devotions.js          기본 묵상 31편 (여기 추가/수정)
  content.js            날짜·순환 로직 (순수 함수)
  redis.js              Upstash Redis 클라이언트
  push.js               웹 푸시 발송 로직
public/
  manifest.json         PWA 설정
  sw.js                 서비스워커 (알림 수신)
  icon-192.png / icon-512.png
vercel.json             크론 스케줄
```

---

## 배포 순서

### 1) GitHub에 올리기
이 폴더를 본인 GitHub 저장소에 올립니다. (프차신호등과 동일하게 웹 에디터로 올려도 됩니다)
※ Hobby(무료) 플랜은 개인 저장소만 연결됩니다. 조직(Organization) 저장소는 안 됩니다.

### 2) Vercel 프로젝트 생성
Vercel에서 New Project → 저장소 import → Framework는 Next.js 자동 인식 → Deploy.
(환경변수 없이 첫 배포는 페이지만 뜨고 알림은 아직 동작 안 함 — 정상)

### 3) Upstash Redis 연결 (구독자·교체본 저장소)
- Vercel 프로젝트 → **Storage** 탭 → **Marketplace** → **Upstash** → Redis 생성
- 프로젝트에 연결하면 `KV_REST_API_URL`, `KV_REST_API_TOKEN`이 환경변수로 자동 주입됩니다.

### 4) 웹 푸시 VAPID 키 생성
로컬 터미널에서 한 번만:
```
npx web-push generate-vapid-keys
```
출력된 Public/Private Key를 환경변수에 등록합니다.

### 5) 환경변수 등록 (Vercel → Settings → Environment Variables)
| 이름 | 값 |
|---|---|
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | 위에서 생성한 Public Key |
| `VAPID_PRIVATE_KEY` | 위에서 생성한 Private Key |
| `VAPID_SUBJECT` | `mailto:본인이메일@example.com` |
| `CRON_SECRET` | 아무 긴 랜덤 문자열 (크론 보호용) |
| `ADMIN_PASSWORD` | `/admin` 접속용 비밀번호 |

(`KV_REST_API_*` 두 개는 3)에서 자동 등록됨)

### 6) 다시 배포 (Redeploy)
환경변수를 넣었으면 Deployments → 최신 빌드 → Redeploy. 이제 알림까지 동작합니다.

---

## 사용법

### 구독 (구역원·지인)
1. 배포된 주소(예: `https://내앱.vercel.app`) 접속
2. **아이폰**: 사파리 공유 → "홈 화면에 추가" → 홈 화면 아이콘으로 실행 → "매일 새벽 알림 받기"
   - ⚠️ 아이폰은 홈 화면에 추가한 앱에서만 웹 푸시가 동작합니다. 사파리에서 바로는 안 됩니다.
3. **안드로이드**: 그냥 "매일 새벽 알림 받기" 누르고 권한 허용 (홈 화면 추가는 선택)

### 관리자 (말씀 교체)
- `https://내앱.vercel.app/admin` 접속
- 비밀번호(`ADMIN_PASSWORD`) 입력 → 날짜 선택 → 내용 수정 → **이 날짜 교체 저장**
- 되돌리려면 **기본으로 되돌리기**
- **지금 한 번 발송(테스트)**: 새벽까지 기다리지 않고 즉시 구독자에게 발송 (동작 확인용)

---

## 알림 시각 바꾸기

`vercel.json`의 크론은 **UTC 기준**입니다. (Vercel 크론은 UTC만 지원)

```
UTC 시각 = (원하는 KST 시각 - 9 + 24) % 24
```

| 원하는 한국시간 | vercel.json schedule |
|---|---|
| 새벽 5~6시 (기본) | `0 20 * * *` |
| 아침 7~8시 | `0 22 * * *` |
| 아침 8~9시 | `0 23 * * *` |

※ 무료(Hobby) 플랜은 "지정한 시(時) 안의 임의 시각"에 실행됩니다.
예: `0 20 * * *` → 20:00~20:59 UTC = 한국시간 새벽 5:00~5:59 사이 발송.
분 단위 정확한 시각이 필요하면 Pro 플랜이 필요합니다.

---

## 묵상 추가/수정
`lib/devotions.js` 배열에 `{ ref, verse, reflection, prayer }` 객체를 추가하면 순환에 포함됩니다.
(현재 31편 → 추가할수록 순환 주기가 길어짐)

---

## 저작권 안내
기본 본문은 개역개정(대한성서공회 저작권)입니다.
개인·소규모 묵상 용도는 일반적으로 무방하나, 외부에 크게 공개·배포할 계획이면
대한성서공회 사용 허락을 받거나 저작권이 자유로운 번역으로 교체하는 것을 권장합니다.
