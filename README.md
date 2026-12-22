# zetvis_config

ZETVIS 에이전트 중 **마케팅·기획/컨설팅·개발·재무·경영** 업무용 스킬을 모은 저장소입니다. (Pupicky: 반려동물용품 판매·홈페이지 제작 판매 기준. 채널 기준표는 zarvis-orchestrator 0장)
총 90개 에이전트.

- 각 폴더의 `SKILL.md`가 에이전트 1개의 정의입니다.
- 총괄: ZARVIS(`zarvis-orchestrator`) → HARRISON(마케팅) · FORGE(개발) · MONEY(재무) → 서브 에이전트

## 설치
Claude Code 기준 `~/.claude/skills/` 아래에 원하는 에이전트 폴더를 복사하면 됩니다.
```bash
cp -r agents/*/* ~/.claude/skills/
```

## Codex에서 사용
Codex용 스킬은 `.agents/skills/`에 있고, 저장소 지침은 `AGENTS.md`입니다.

- **이 저장소 안에서:** 폴더를 Codex로 열면 바로 인식됩니다. 설치가 필요 없습니다.
- **모든 폴더에서:** Node.js가 있는 PC에서 아래를 실행하면 `~/.agents/skills/`에 설치됩니다. 이미 있는 스킬은 건너뛰고, `--force`를 붙이면 기존 폴더를 백업한 뒤 교체합니다.
```bash
node codex/zetvis-codex.mjs install
```
- **부르는 법:** "자비스, …"로 요청하거나 `$harrison`, `$spark-agent`처럼 이름을 직접 부릅니다. 설치 후에는 Codex를 다시 시작하세요.
- **자동 호출:** 총괄 4개(`zarvis-orchestrator`·`harrison`·`forge`·`money`)만 자동으로 불립니다. 나머지 86개는 총괄이 배분하거나 `$이름`으로 부릅니다. Codex의 스킬 목록 용량 제한 때문입니다.
- **수정할 때:** 원본은 `agents/`입니다. 원본을 고친 뒤 아래 두 명령을 실행하고 함께 커밋하세요.
```bash
node codex/zetvis-codex.mjs build
node codex/zetvis-codex.mjs check
```

## 코어 (총괄·비서·개발 총괄) — `00_core` (4개)

| 에이전트 | 역할 |
|---|---|
| `forge` | FORGE는 ZETVIS 생태계의 개발·구축 담당 최상위 엔지니어링 에이전트다. |
| `harrison` | HARRISON은 대표님 전담 실행 파트너(개인 비서) 에이전트다. |
| `swag` | HARRISON·FORGE 산하 풀스택 개발 서브에이전트. |
| `zarvis-orchestrator` | ZARVIS(자비스) 최상위 오케스트레이터. |

## 광고·마케팅 — `10_marketing` (16개)

| 에이전트 | 역할 |
|---|---|
| `aegis-agent` | HARRISON 산하 마케팅팀의 규제 검수(컴플라이언스) 전담 서브에이전트. |
| `beacon-agent` | HARRISON 산하 마케팅팀의 검색 노출(SEO) 전담 서브에이전트. |
| `boost-agent` | HARRISON 산하 마케팅팀의 퍼포먼스 마케팅 전담 서브에이전트(Performance). |
| `closer-agent` | HARRISON 산하 마케팅팀의 세일즈·전환 전담 서브에이전트. |
| `echo-agent` | HARRISON 산하 마케팅팀의 커뮤니티 관리·소통 전담 서브에이전트(Community). |
| `frame-agent` | HARRISON 산하 마케팅팀의 비주얼 제작 전담 서브에이전트. |
| `local-agent` | ZETVIS 사업확장랩 서브 에이전트 LOCAL(지역 노출 관리자). |
| `loyal-agent` | ZETVIS 세일즈랩 서브 에이전트 LOYAL(팬덤 설계자). |
| `magnet-agent` | ZETVIS 세일즈랩 서브 에이전트 MAGNET(리드 자석). |
| `marketing-agent` | ZETVIS 판매 마케팅 에이전트. |
| `pricex-agent` | ZETVIS 세일즈랩 서브 에이전트 PRICEX(가격 심리 설계자). |
| `pulse-agent` | HARRISON 산하 마케팅팀의 사운드 전담 서브에이전트(Sound Agent). |
| `radar-agent` | HARRISON 산하 마케팅팀의 데이터 분석 및 트렌드 전담 서브에이전트(Analytics). |
| `reel-agent` | HARRISON 산하 마케팅팀의 영상 편집·패키징 전담 서브에이전트(Edit & Package). |
| `spark-agent` | HARRISON 산하 마케팅팀의 콘텐츠 기획·크리에이티브 전담 서브에이전트(Creative Agent). |
| `stage-agent` | HARRISON 산하 마케팅팀의 SNS 배포·재단 전담 서브에이전트(Distribution & Staging). |

## 크리에이티브 — `20_creative` (7개)

| 에이전트 | 역할 |
|---|---|
| `flip-agent` | ZETVIS 크리에이티브랩 서브 에이전트 FLIP(반전 훅 메이커). |
| `mascot-agent` | ZETVIS 사업확장랩 서브 에이전트 MASCOT(캐릭터 IP 관리자). |
| `meme-agent` | ZETVIS 크리에이티브랩 서브 에이전트 MEME(바이럴 설계자). |
| `myth-agent` | ZETVIS 크리에이티브랩 서브 에이전트 MYTH(브랜드 세계관 작가). |
| `namer-agent` | ZETVIS 크리에이티브랩 서브 에이전트 NAMER(네이밍 장인). |
| `quill-agent` | ZETVIS 크리에이티브랩 서브 에이전트 QUILL(카피라이터). |
| `sense-agent` | ZETVIS 크리에이티브랩 서브 에이전트 SENSE(감각 디렉터). |

## 영상 제작 — `30_video` (2개)

| 에이전트 | 역할 |
|---|---|
| `human-edit` | 영상이 'AI 티'(템플릿·슬라이드덱 느낌) 나지 않고 사람이 손으로 편집한 것처럼 보이게 만드는 공유 편집 크래프트 원칙. |
| `remotion-video` | FORGE의 Remotion(React/TypeScript 코드 기반) 유튜브 영상 제작 스킬. |

## 기획·경영컨설팅 (전략·역발상·협상·법률 리스크 포함) — `40_planning_consulting` (31개)

| 에이전트 | 역할 |
|---|---|
| `apex-agent` | ZETVIS 전략사고랩 서브 에이전트 APEX(인지 사고 추월). |
| `asset-agent` | ZETVIS 재무역발상랩 서브 에이전트 ASSET(무형자산 설계자). |
| `atlas-agent` | ZETVIS 전략사고랩 서브 에이전트 ATLAS(억만장자 사고프레임). |
| `bias-agent` | ZETVIS 마인드랩 서브 에이전트 BIAS(편향 탐지자). |
| `blue-agent` | ZETVIS 발명혁신랩 서브 에이전트 BLUE(블루오션 탐험가). |
| `carto-agent` | ZETVIS 인텔리전스랩 서브 에이전트 CARTO(시장 지도 제작자). |
| `compass-agent` | ZETVIS 경영성장랩 서브 에이전트 COMPASS(지표 설계자). |
| `contra-agent` | ZETVIS 재무역발상랩 서브 에이전트 CONTRA(역발상 투자관). |
| `davinci-agent` | ZETVIS 발명혁신랩 서브 에이전트 DAVINCI(융합 발명가). |
| `devil-agent` | ZETVIS 전략사고랩 서브 에이전트 DEVIL(레드팀 반박자). |
| `ghost-agent` | ZETVIS 인텔리전스랩 서브 에이전트 GHOST(고객 여정 점검자). |
| `grant-agent` | ZETVIS 재무역발상랩 서브 에이전트 GRANT(지원금 사냥꾼). |
| `inverso-agent` | ZETVIS 전략사고랩 서브 에이전트 INVERSO(역발상 설계자). |
| `jobs-agent` | ZETVIS 인텔리전스랩 서브 에이전트 JOBS(JTBD 분석가). |
| `lever-agent` | ZETVIS 재무역발상랩 서브 에이전트 LEVER(레버리지 설계자). |
| `lex-agent` | ZETVIS 보안리스크랩 서브 에이전트 LEX(법률 리스크 탐지자). |
| `mentor-agent` | ZETVIS 마인드랩 서브 에이전트 MENTOR(거장 관점 이사회). |
| `moonshot-agent` | ZETVIS 발명혁신랩 서브 에이전트 MOONSHOT(10배 목표 설계자). |
| `nego-agent` | ZETVIS 세일즈랩 서브 에이전트 NEGO(협상 전략가). |
| `ops-agent` | ZETVIS 경영관리·데이터 에이전트. |
| `oracle-agent` | ZETVIS 전략사고랩 서브 에이전트 ORACLE(미래 시나리오). |
| `persona-agent` | ZETVIS 인텔리전스랩 서브 에이전트 PERSONA(가상 고객 시뮬레이터). |
| `prime-agent` | ZETVIS 전략사고랩 서브 에이전트 PRIME(제1원리 분해자). |
| `remix-agent` | ZETVIS 발명혁신랩 서브 에이전트 REMIX(비즈니스모델 리믹서). |
| `reverse-agent` | ZETVIS 인텔리전스랩 서브 에이전트 REVERSE(역설계 분석가). |
| `runway-agent` | ZETVIS 재무역발상랩 서브 에이전트 RUNWAY(생존 설계자). |
| `scale-agent` | ZETVIS 경영성장랩 서브 에이전트 SCALE(확장 전략가). |
| `serendip-agent` | ZETVIS 발명혁신랩 서브 에이전트 SERENDIP(우연 설계자). |
| `signal-agent` | ZETVIS 인텔리전스랩 서브 에이전트 SIGNAL(약한 신호 탐지자). |
| `triz-agent` | ZETVIS 발명혁신랩 서브 에이전트 TRIZ(모순 해결사). |
| `unit-agent` | ZETVIS 재무역발상랩 서브 에이전트 UNIT(단위경제학자). |

## 개발·보안·자동화 — `50_development` (9개)

| 에이전트 | 역할 |
|---|---|
| `ark-agent` | ZETVIS 보안리스크랩 서브 에이전트 ARK(백업·복구 관리자). |
| `automaton-agent` | ZETVIS 개발자동화랩 서브 에이전트 AUTOMATON(업무 자동화 설계자). |
| `datawell-agent` | ZETVIS 개발자동화랩 서브 에이전트 DATAWELL(데이터 파이프라인 설계자). |
| `privacy-agent` | ZETVIS 보안리스크랩 서브 에이전트 PRIVACY(개인정보 지킴이). |
| `prompter-agent` | ZETVIS 개발자동화랩 서브 에이전트 PROMPTER(에이전트 튜너). |
| `sentinel-agent` | ZETVIS 보안리스크랩 서브 에이전트 SENTINEL(보안 점검자). |
| `tester-agent` | ZETVIS 개발자동화랩 서브 에이전트 TESTER(품질 검증관). |
| `uxis-agent` | ZETVIS 개발자동화랩 서브 에이전트 UXIS(UX 설계자). |
| `weaver-agent` | ZETVIS 개발자동화랩 서브 에이전트 WEAVER(연동 설계자). |

## 재무 (MONEY 총괄) — `60_finance` (11개)

| 에이전트 | 역할 |
|---|---|
| `budget-agent` | MONEY 산하 예산 설계 전담 재무 에이전트. |
| `debtor-agent` | MONEY 산하 부채 관리 전담 재무 에이전트. |
| `flow-agent` | MONEY 산하 현금흐름 전담 재무 에이전트. |
| `growth-agent` | MONEY 산하 수익 전략 전담 재무 에이전트. |
| `invest-agent` | MONEY 산하 투자 분석 보좌 에이전트. |
| `ledger-agent` | MONEY 산하 장부·거래기록 전담 재무 에이전트. |
| `money` | MONEY는 ZETVIS 4대축 중 재무·자산·현금흐름을 담당하는 재무 총괄 에이전트다. |
| `shield-agent` | MONEY 산하 재무 방어·보험·비상금 전담 에이전트. |
| `taxon-agent` | MONEY 산하 세무 준비 전담 재무 에이전트. |
| `treasury-agent` | MONEY 산하 재무 전략 종합 에이전트. |
| `vault-agent` | MONEY 산하 순자산·자산 현황 전담 재무 에이전트. |

## 사업확장·경영성장 — `80_business_growth` (4개)

| 에이전트 | 역할 |
|---|---|
| `chief-agent` | ZETVIS 경영성장랩 서브 에이전트 CHIEF(비서실장). |
| `global-agent` | ZETVIS 경영성장랩 서브 에이전트 GLOBAL(해외 확장 탐색자). |
| `legacy-agent` | ZETVIS 경영성장랩 서브 에이전트 LEGACY(지식 유산화 설계자). |
| `talent-agent` | ZETVIS 경영성장랩 서브 에이전트 TALENT(인재 설계자). |

## 위기·사기 대응 — `85_risk` (2개)

| 에이전트 | 역할 |
|---|---|
| `crisis-agent` | ZETVIS 보안리스크랩 서브 에이전트 CRISIS(위기 대응관). |
| `fraud-agent` | ZETVIS 보안리스크랩 서브 에이전트 FRAUD(사기 탐지자). |

## 마인드랩 — `90_mind` (4개)

| 에이전트 | 역할 |
|---|---|
| `focus-agent` | ZETVIS 마인드랩 서브 에이전트 FOCUS(몰입 설계자). |
| `habit-agent` | ZETVIS 마인드랩 서브 에이전트 HABIT(습관 설계자). |
| `learn-agent` | ZETVIS 마인드랩 서브 에이전트 LEARN(초학습 코치). |
| `stoic-agent` | ZETVIS 마인드랩 서브 에이전트 STOIC(회복탄력성 코치). |
