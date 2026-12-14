---
name: "as-blog-photo-prep"
description: "Pupicky AS 블로그 전체 파이프라인: 카톡 홍보방 정비 사진·설명 → 사진 폴더+원고.txt 정리 → SPARK 정보성_원고.txt 작성 → 네이버 블로그(camman_as_center) 입력·임시저장까지 할 때 사용."
---

# AS 블로그 파이프라인 (카톡 정비 보고 → 정보성 원고 → 네이버 블로그 임시저장)

## 전체 흐름과 담당
| 단계 | 담당 (라우팅) | 산출물 |
|---|---|---|
| 1. 자료 정리 | 이 스킬 (스크립트) | `사진\N.jpg, N-001.jpg…` + `원고.txt` (카톡 원문) |
| 2. 정보성 원고 작성 | **SPARK** (`spark-agent` 로드, HARRISON 경유) | `정보성_원고.txt` |
| 3. 블로그 입력 | 이 스킬 (Claude in Chrome) | 네이버 블로그 임시저장 글 |
| 4. 보고 | HARRISON → 대표님 | 요약 + 발행 승인 요청 |

- 대표님이 "AS 블로그 준비/올려줘"라고만 해도 1→4를 이어서 진행. "사진만 정리", "원고만", "블로그만 올려"처럼 단계를 지정하면 해당 단계부터/까지만.
- 각 단계 끝에서 산출물이 있는지 확인하고 다음 단계로. 이미 `원고.txt`나 `정보성_원고.txt`가 있으면 덮어쓰지 말고 그 단계는 건너뛸지 확인.

## 폴더 구조
```
<AS 루트>\YYYYMMDD\
  ├─ 사진\        1.jpg, 2-001.jpg, 2-002.jpg, 3-001.jpg … (단독=N, 묶음=N-001부터 3자리)
  ├─ 원고.txt       "사진 N" + 카톡 설명 원문  (1단계)
  └─ 정보성_원고.txt  블로그용 완성 원고          (2단계)
```
- AS 루트: **Z:\** 가 주 작업 드라이브 → `Z:\캠맨\캠맨 자료\SNS\블로그\AS` 우선. 없으면 `D:\캠맨\캠맨 자료\SNS\블로그\AS`. 애매하면 한 번 확인.
- 날짜 폴더명 = 작업일(YYYYMMDD).

---

## 1단계. 자료 정리 (카톡 → 사진 + 원고.txt)

### 매칭 규칙
- 발신자: 홍보방의 정비 담당 **김성현** 메시지만 사용 (다른 사람 메시지 제외).
- 사진 메시지(단독/묶음) 하나 = 사진 번호 하나. 묶음 사진은 같은 번호에 -001, -002…
- 사진 N의 설명 = 사진 N 다음부터 사진 N+1 전까지 온 텍스트. 첫 사진보다 먼저 온 텍스트(예: "오늘 정비차량은 ○○입니다")는 사진 1 설명 앞에 붙임.
- 카톡 저장 파일명 `KakaoTalk_YYYYMMDD_HHMMSSmmm(_01,_02…).jpg` 은 전송 시각이므로 파일명 정렬 = 대화 순서.

### 진행 순서
1. **입력 확보 (카톡은 API가 없어 이 단계만 대표님 or 화면 조작)**
   - 홍보방 → 메뉴 → **대화 내용 내보내기(텍스트 저장)** → txt 1개.
   - 홍보방 → 채팅방 서랍 → 사진 → 해당 정비 건 사진 **전체 선택 후 저장** (묶음은 '묶음사진 전체저장') → 기본 `문서\카카오톡 받은 파일`.
   - 대표님이 직접 못 하면 computer-use로 KakaoTalk만 조작(마우스 분리 원칙: 다른 방법이 없을 때만).
2. **파일 가져오기**: device_request_folder_access 로 `카카오톡 받은 파일`(또는 저장 폴더)과 AS 루트 연결 → device_stage_files 로 txt + 대상 사진을 작업공간에 스테이징 (50개씩 나눠서).
3. **매칭 실행**: 아래 스크립트를 `--dry-run`으로 먼저 돌려 그룹 수·사진 수·매핑표 확인 → 이상 없으면 실제 실행.
   `python3 as_blog_prep.py <export.txt> <사진폴더> <출력폴더> --since YYYY-MM-DD [--sender 김성현]`
   - `--since` = 정비 건 시작 날짜(그 이전 대화·사진 제외).
   - 사진 수가 안 맞으면 스크립트가 중단함 → 누락/중복 저장 확인 후 재실행. 절대 추측으로 맞추지 말 것.
4. **PC에 저장**: device_commit_files 로 `<AS 루트>\YYYYMMDD\사진\…` 과 `원고.txt` 기록. 기존 파일은 덮어쓰지 않음(같은 날짜 폴더 있으면 확인).

### 스크립트 as_blog_prep.py
```python
#!/usr/bin/env python3
"""카카오톡 대화 내보내기(txt) + 저장 사진 -> AS 블로그 자료(사진/N.jpg, N-001.jpg / 원고.txt)"""
import argparse, re, shutil, sys
from pathlib import Path
from datetime import date

DATE_RE = re.compile(r"^-+\s*(\d{4})년 (\d{1,2})월 (\d{1,2})일")
MSG_RE = re.compile(r"^\[(.+?)\] \[(오전|오후) (\d{1,2}):(\d{2})\] (.*)$")
PHOTO_RE = re.compile(r"^사진(?: (\d+)장)?$")

def parse(path, sender, since):
    cur, events = None, []
    for raw in Path(path).read_text(encoding="utf-8-sig").splitlines():
        m = DATE_RE.match(raw)
        if m:
            cur = date(*map(int, m.groups())); continue
        m = MSG_RE.match(raw)
        if m:
            who, _, _, _, body = m.groups()
            keep = who == sender and cur and cur >= since
            if not keep:
                events.append(None); continue
            p = PHOTO_RE.match(body.strip())
            events.append(("photo", int(p.group(1) or 1)) if p else ["text", body])
        elif events and isinstance(events[-1], list):
            events[-1][1] += "\n" + raw   # 여러 줄 메시지 이어붙이기
    return [e for e in events if e]

def group(events):
    groups, intro = [], []
    for e in events:
        if e[0] == "photo":
            if groups and not groups[-1]["text"] and not intro:
                groups[-1]["count"] += e[1]   # 텍스트 없이 연달아 온 사진은 같은 번호로
            else:
                groups.append({"count": e[1], "text": intro}); intro = []
        else:
            (groups[-1]["text"] if groups else intro).append(e[1].strip())
    if intro and groups: groups[-1]["text"] += intro
    return groups

def photo_files(folder, since):
    fs = [f for f in Path(folder).glob("KakaoTalk_*.jpg")
          if re.match(r"KakaoTalk_(\d{8})", f.name) and f.name[10:18] >= since.strftime("%Y%m%d")]
    return sorted(fs, key=lambda f: f.stem)  # 파일명 = 전송시각(+_01,_02) 이므로 정렬=대화순서

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("export"); ap.add_argument("photos"); ap.add_argument("out")
    ap.add_argument("--sender", default="김성현"); ap.add_argument("--since", required=True, help="YYYY-MM-DD")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    since = date.fromisoformat(a.since)
    groups = group(parse(a.export, a.sender, since))
    files = photo_files(a.photos, since)
    need = sum(g["count"] for g in groups)
    print(f"사진 그룹 {len(groups)}개 / 필요 사진 {need}장 / 폴더 사진 {len(files)}장")
    if need != len(files):
        sys.exit("사진 수 불일치 — 저장 누락/중복 확인 후 다시 실행 (매칭 중단)")
    out = Path(a.out); (out / "사진").mkdir(parents=True, exist_ok=True)
    lines, i = [], 0
    for n, g in enumerate(groups, 1):
        for k in range(g["count"]):
            name = f"{n}.jpg" if g["count"] == 1 else f"{n}-{k+1:03d}.jpg"
            print(f"  {files[i].name} -> 사진/{name}")
            if not a.dry_run: shutil.copy2(files[i], out / "사진" / name)
            i += 1
        lines += [f"사진 {n}", "", *g["text"], ""]
    if not a.dry_run: (out / "원고.txt").write_text("\n".join(lines), encoding="utf-8-sig")
    print("\n".join(lines))

if __name__ == "__main__": main()
```

---

## 2단계. 정보성 원고 작성 → SPARK에 배분

`spark-agent`(SPARK)를 로드해 아래 지시서로 작성시킨다. Pupicky 표현 규칙은 marketing-agent 규칙을 따른다. 결과는 HARRISON 검토 형식으로 받는다.

```text
[HARRISON to SPARK] AS 블로그 정보성 원고 작성
입력: <날짜폴더>\원고.txt (사진 N + 정비 담당 설명), 사진 파일 목록
출력: <날짜폴더>\정보성_원고.txt  (spark-agent의 'AS 블로그 정보성 원고 형식' 준수)
```

- SPARK 결과를 받으면 이 스킬에서 **형식 검증** 후 저장:
  - 첫 줄이 `제목 : `로 시작하는지
  - 제목에 `반려동물용품수리`가 붙여 쓴 그대로 들어갔는지, 모든 단락 본문에 `반려동물용품`와 `수리`가 함께 들어갔는지 (서비스 센터 블로그 필수 키워드 규칙, 2026-12-05. 정보성·후기성 공통이며 서비스 센터 블로그에만 적용. 빠진 단락이 있으면 SPARK에 수정 요청)
  - 모든 단락이 `[N단락 이미지] 파일, 파일…` → `■ 소제목` → 본문 순서인지
  - 사진 폴더의 모든 파일이 정확히 한 번씩, 번호 순서대로 배정됐는지 (누락·중복·없는 파일명 → SPARK에 수정 요청)
  - 숫자·부품 가격 등 확인 안 된 수치는 `[RADAR 확인 요망]`으로 남았는지 (남아 있으면 3단계 전에 대표님께 확인)
- 저장: device_commit_files 로 `정보성_원고.txt` (UTF-8 BOM). 저장 후 미리보기(제목 + 단락 소제목 목록)를 대표님께 보여 주고, 수정 요청이 없으면 3단계 진행.

---

## 3단계. 네이버 블로그 입력 (Claude in Chrome)

- 블로그: `https://blog.naver.com/camman_as_center?Redirect=Write&`
- 원고 파싱: `제목 :` → 제목 / `[N단락 이미지]` → 사진 목록 / `■ ` 줄 → 인용구 소제목 / 나머지 → 본문.

1. Claude in Chrome(대표님 실제 마우스 사용 금지)으로 새 탭에서 글쓰기 URL 이동. 이전 임시저장 글 불러오기 팝업은 대표님 지시 없이 불러오지 않는다.
2. **제목 입력**.
3. **단락마다 아래 순서로 반복**:
   1. **사진**: 툴바 `사진` → 해당 단락 파일 업로드(`file_upload`, 원고 순서) → 여러 장이면 첨부 방식 **콜라주**.
   2. **인용구**: 툴바 `인용구`의 세로선(왼쪽 막대형) 스타일 → `■` 뺀 소제목 입력. 출처 칸은 비움.
   3. **본문**: 인용구 블록 아래로 나와 입력. 나눔스퀘어 16, **가운데 정렬**.
      - 한 줄이 약 20~22자를 넘으면 의미 단위(쉼표·조사·연결어미 뒤)에서 줄바꿈.
        예) `전륜 휠 안쪽이 온통 기름으로 범벅이 되어 있었습니다.` → `전륜 휠 안쪽이 온통 기름으로` / `범벅이 되어 있었습니다.`
      - 원고의 빈 줄(문단 구분)은 빈 줄 하나로 유지. 문장 내용은 바꾸지 않는다.
4. **확인**: 끝까지 스크롤하며 단락 수·사진 수·소제목이 원고와 일치하는지 점검. 대표 사진이 1.jpg인지 확인.
5. **저장**: 임시저장까지만. **`발행`은 대표님 확인 후에만.**
- 사진 업로드 실패·순서 꼬임 시 같은 동작을 3회 이상 반복하지 말고 보고 후 대기. Chrome 업로드가 막히면 사진 단계만 computer-use로 대체(최후 수단).

---

## 4단계. 보고 (HARRISON 형식)
- 사진 그룹 수·총 장수, 정보성 원고 제목과 단락 소제목, 블로그 단락별 사진 수, 누락·불일치 항목, 임시저장 시각
- 상태 표기 구분: "파일 생성 완료"(작업공간) / "PC 저장 완료"(commit 성공 확인 후) / "임시저장 완료" / "발행 완료"(대표님 승인 후 실제 발행 시에만)

## 주의
- 카톡 PC 내보내기 형식(`[이름] [오후 11:50] 내용`, 날짜 구분선 `--- 2026년 11월 17일 ---`)이 바뀌면 정규식부터 점검.
- 사진 묶음을 텍스트 없이 연달아 보내면 한 번호로 합쳐짐 → dry-run 매핑표에서 확인.
- txt 파일은 UTF-8(BOM) 저장 — 메모장에서 바로 열림.
- 정비 담당 설명에 없는 작업·부품·수치를 원고에 지어내지 않는다.