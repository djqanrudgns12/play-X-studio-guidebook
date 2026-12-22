---
id: adr-0007-what-to-include
category: decisions
status: accepted
updated: 2026-12-22
code_refs:
  - atlas/site/content/tree.mjs
  - atlas/site/content/library.mjs
  - atlas/site/content/v2/terms.json
  - atlas/site/ui/catalog.js
---

# ADR-0007 — 넣을 것과 버릴 것의 기준

## 맥락
글 186편과 용어 1,254개 가운데 종료가 예고된 서비스, 더 나은 대안이 있는 도구, 만드는 데 쓰이지 않는 옛 기술이 섞여 있었습니다. 반대로 관리 화면과 AI 답변에서 바로 만나는 기능 이름(Supabase Realtime, Upsert 등)은 빠져 있었습니다. 항목 수가 아니라 쓰임으로 고릅니다.

## 결정
독자는 AI에게 시켜 수업용 게임과 앱을 만드는 교사입니다.

**넣습니다.** 하나 이상 해당하고, 어디서 마주치는지 한 줄로 적을 수 있어야 합니다.
1. AI가 쓴 코드나 답에 나옵니다.
2. 관리 화면의 메뉴나 설정 이름입니다.
3. 오류나 경고 문구에 나옵니다.
4. 도구나 요금제를 고를 때 뜻을 알아야 합니다.
5. 이 낱말을 쓰면 AI에게 한 문장으로 정확히 시킬 수 있습니다.

**버립니다.** 하나라도 해당하면 뺍니다.
1. 서비스나 지원이 끝났거나 종료가 예고됐습니다.
2. 더 나은 대안이 가이드북에 있고, 이 도구를 고를 상황을 적을 수 없습니다.
3. 역사나 내부 규격처럼 만드는 데 쓰이지 않습니다.
4. 이미 있는 항목과 뜻이 같습니다. 새 항목 대신 다른 이름(`aka`)에 넣습니다.

오래된 기술이라도 지금 마주치면 남깁니다. `XMLHttpRequest`는 파일 로딩 오류 문구에, `OpenGL`은 Godot의 화면 설정에, `Deno`는 Supabase 함수 코드에 나옵니다.

## 뺀 글을 처리하는 법
- `tree.mjs`의 `retired`에 `옛 id: 'read/대신 볼 글'`을 남깁니다. `retiredPath()`(`catalog.js`)가 공유된 링크와 책갈피를 이어 줍니다.
- 추천표(`rankings.mjs`, `situations.mjs`)는 순서가 곧 주소(`#recommend/16`)입니다. 표를 지우지 말고 같은 자리에서 내용을 바꿉니다.
- 이미 뺀 id는 다시 쓰지 않습니다. 빌드가 겹침을 막습니다.

## 2026-12-22에 뺀 것
- 글 19편: Deno Deploy, Codeberg Pages, Surge, GitLab Pages, Wails, Neutralinojs, Qt Quick, Avalonia, NativeScript, Jolt, Planck.js, libGDX, MonoGame, Bevy, LÖVE, Compose Multiplatform, Preact, SolidJS, 지원 종료 기록
- 용어 52개: Bower, SVN, ActiveX, Silverlight, CGI, SOAP, Word2Vec처럼 지금 만드는 과정에서 만나지 않는 이름
