---
name: "remotion-video"
description: "FORGE의 Remotion(React/TypeScript 코드 기반) 유튜브 영상 제작 스킬. 스크립트 → 씬 스캐폴드 → 실사·카탈로그 사진 시네마틱 편집 → Pretendard 인라인 폰트 → ElevenLabs TTS 내레이션 싱크 → remotion render로 mp4를 뽑는 파이프라인. Pupicky 펫·웹 유튜브 코드 영상에 재사용. 영상 제작·렌더·내레이션 싱크·Remotion 요청 시 human-edit과 함께 로드."
---

# Remotion 코드 기반 영상 제작 (FORGE)

> **Codex 실행 규칙:** 다른 에이전트가 필요하면 이 파일 기준 `../이름/SKILL.md`를 읽어 따른다. 연결되지 않은 도구가 필요하면 그 사실을 알리고 가능한 범위까지만 처리한다.

React/TypeScript로 유튜브 영상을 코드로 렌더한다. 정지 슬라이드가 아니라 **시네마틱 편집 + 내레이션 싱크**가 목표다. 이 스킬은 절차·규칙만 담는다. 실코드 템플릿은 **`D:\grandeur-remotion`**(REMOTION_WORKLOG.md 동봉) — 항상 이걸 복제해 시작한다. 템플릿은 대표님 PC에만 있으므로, 접근할 수 없는 환경에서는 렌더했다고 보고하지 않는다.

## 언제 쓰나
- Pupicky 펫·웹 유튜브의 **코드 기반 영상 제작·렌더** (펫: 상품 소개·사용법, 웹: 제작 사례 비포/애프터·견적 설명).
- 스크립트를 받아 영상화, 기존 영상에 **내레이션 싱크**, 폰트/렌더 이슈 디버깅.

## 규격 기본값
16:9 · 1920×1080 · 30fps · Pretendard. 브랜드 색은 `theme.ts`에서 지정(**Pupicky 메인 노란색**, 템플릿 기본색은 쓰지 않는다). 세로 숏폼은 1080×1920. `human-edit` 스킬 병행 필수.

## 표준 절차
1. **스크립트 재구성(SPARK):** 평면 → 리텐션 구조(오픈루프·자가진단·함정 회수). **팩트(가격/옵션/스펙)는 한 자도 변경 금지.** 씬 단위로 쪼개고 화면/자막 큐 부여.
2. **스캐폴드:** 템플릿 복제. `src/Root.tsx`에 `<Composition>` 추가 → 전용 `*.tsx`에 씬 작성 → `scenes.tsx`의 `SCENES` 배열 `{comp, sec, name}`로 이어붙임.
3. **이미지:** 카탈로그(한글 경로)에서 필요한 것만 **PowerShell/Node로 ASCII 이름 복사** → `public/img`, `assets.ts` 매핑. 고객 개인정보·얼굴, 고객사 비공개 화면은 가린 이미지만 쓴다.
4. **비주얼 = footage/photo-first:** 카드·칩·그라디언트·큰 텍스트 = 'AI 슬라이드 룩' 금지. 실사/카탈로그 사진을 **풀블리드 시네마틱(강한 켄번스+패럴럭스) + 방송형 로어서드 + 레터박스 + 필름그레인**. 데이터는 카드 대신 어두운 좌측 스크림 + 에디토리얼 리스트.
5. **폰트:** `fonts.css.ts`(base64 인라인) 재사용. 새로 받을 땐 jsDelivr **npm 경로**(`pretendard@1.3.9`) → `scripts/genfontcss.mjs`로 woff2→인라인. `fonts.ts`는 **delayRender 없이 style만** 주입.
6. **내레이션(선택):** `src/narration.json`(섹션별 text) → `scripts/tts.mjs`(ElevenLabs `eleven_multilingual_v2`, stability 0.5 / similarity 0.85, 키는 PULSE의 Key Resolver 경유) → `public/audio/*.mp3` + ffprobe 실측 `durations.json` → 씬 `sec`를 실측 길이로 싱크 + `<Audio>` 삽입.
7. **검증(필수 순서):** `npm install` → `npx tsc --noEmit` → `npx remotion still <id> out/x.png --frame=N` 여러 컷 눈 확인 → `npx remotion render <id> out/x.mp4` → ffmpeg로 프레임 추출 최종 확인.

## ★함정 (반복 실패 방지)
1. **폰트 delayRender throttle** — 다중탭 렌더에서 백그라운드 탭 타이머 throttle로 delayRender가 안 풀려 렌더 실패. → **base64 인라인 + delayRender 없이 style만**.
2. **Git Bash 한글 인자 깨짐** → 파일/경로 작업은 PowerShell/Node.
3. **background 렌더 pipe가 exit code 가림** → mp4 **존재/크기**로 실검증(성공처럼 보이는 실패 주의).
4. **AI 슬라이드 룩** — 트랜지션·그레인으로 안 고쳐짐. 근본 해법 = footage/photo-first.
5. **AI 생성 영상 uncanny** — 대표님이 "가식적"이라 반려. **진짜 제품 사진의 시네마틱 편집이 낫다.**
6. **ffmpeg** = Gyan 풀빌드를 풀경로로 호출.

## 핵심 교훈
- AI 티 제거 = footage/photo-first · AI 생성영상 < 실사 사진 시네마틱 편집 · 렌더 안정성 = 네트워크 fetch 0.

## 연동
- **SPARK**(스크립트) → **REEL**(컷 구성표·자막 타이밍) → 본 스킬(제작) ← **PULSE**(내레이션 TTS) · **human-edit**(편집 크래프트) → **STAGE**(재단) → **AEGIS**(발행 전 검수).
- 상세 작업일지: `D:\grandeur-remotion\REMOTION_WORKLOG.md`.
