# Play-X Studio Wiki 변경 기록 (append-only)

## [2026-12-23] create | 화면 용어 도감을 용어 백과의 탭으로 공개
- `#ui`에서 용어 160개를 만져 보는 실물, 비교 18장, 화면에서 짚어 보기, 이름 떠올리기, 설명집 13장 552개를 엽니다. 백과에 새 용어 63개를 더하고 도감과 서로 이었습니다.
- 도감 파일은 처음 열 때만 받습니다. 찾기는 처음 보는 질문 117개에서 상위 3개 안 정답 94.0%입니다.
- `check-ui-demos.mjs`와 `pages-check.cjs`의 `runUiAtlas()`가 실물과 문장, 화면 넷을 확인합니다. 남은 일은 [구현 계획](architecture/ui-atlas-build.md) 11절에 있습니다.

## [2026-12-23] propose | 화면 용어 도감 PRD와 구현 계획
- 용어 백과 안에 모습으로 이름을 찾는 `화면 도감` 탭을 두기로 정했습니다(ADR-0011). 용어 160개, 비교 18장, 설명집 490개를 정하고 5단계 구현 순서를 적었습니다. 코드는 아직 바꾸지 않았습니다.

## [2026-12-23] proposal | 수준별 내용 구분과 현재 UI/UX 문제 정리
- 입문·전문가 등 수준에 따라 내용을 나누는 요구와 화면 점검 결과를 [ADR-0010](decisions/ADR-0010-content-by-level.md)에 제안으로 적었습니다. 화면과 원고는 바꾸지 않았습니다.

## [2026-12-23] update | 바이브냥과 집을 홈 그림과 같은 파스텔 점토 모형으로 바꿈
- 바이브냥은 모양·뼈대·표정 부품·동작을 그대로 두고 색과 표면만 바꿈. 색은 `source/tone.mjs`가 남색 원본의 무늬에서 부위와 그늘을 읽어 다시 칠함
- 광택 코팅을 빼고 `stage.mjs`의 `clay()`가 손자국과 고운 결을 그림. 몸을 따라 붙는 3차원 무늬라 이음매가 없고 모형 용량도 거의 늘지 않음
- 집은 새 모형으로 바꿈. 색은 `source/home.py`가 부위별로 새로 칠하고, 앉은 바이브냥의 귀가 가리지 않게 문을 높이고 집 안 크기를 0.94에서 0.80으로 줄임

## [2026-12-23] update | 사이드바 여닫기 버튼 위치와 글자 위계 정리
- 접기 버튼을 상단 바에서 사이드바 머리글 오른쪽 끝으로 옮기고, 접었을 때만 상단 바 왼쪽 끝에 펼치기 버튼을 보임. 사이드바가 열려 있을 때 두 번 보이던 로고를 하나로 줄임
- 묶음 제목을 13px 회색에서 15px 굵은 글자로 올리고, 분야는 보통 굵기와 16px 아이콘으로 낮춤. 드로어의 묶음 제목과 닫기 버튼은 44px 터치 영역을 지킴
- `pages-check.cjs`가 두 버튼의 위치 · 초점과 글자 위계를 확인함

## [2026-12-23] update | 챗봇이 새 용어 3,149개와 9개 분야 첫 화면을 찾도록 자료 갱신
- 바뀐 조각 3,192개의 예상 질문과 뜻 벡터를 만들었습니다. 전체 조각은 5,348개입니다.
- `chat-questions.mjs`와 `chat-vectors.mjs`가 만든 만큼 저장해, 무료 사용량이 끝나거나 연결이 끊겨도 이어서 만듭니다(ADR-0009).

## [2026-12-23] update | 9개 분야 첫 화면을 바이브 코딩 탭과 같은 틀로 통일
- 나머지 8개 분야에 묶음 띠, `이럴 때 봅니다` 43문장, 막힌 증상 48개, 글마다 한 줄 판단, 시연과 부품 표시를 넣었습니다. 증상과 한 줄 판단은 글에 있는 문장을 그대로 읽습니다.
- `renderTopicCategory()` 하나로 합치고 `taskRoute` · `renderStepCategory` · `renderCategoryEntryPanel`과 쓰지 않는 스타일을 지웠습니다.
- `pages-check.cjs`가 9개 분야를 1440 · 390 두 폭에서 열어 묶음 · 글 · 판단 문장 · 증상 · 전환 단추 · 가로 넘침을 확인합니다.

## [2026-12-23] update | 용어 백과를 3,149개로 넓힘
- 새 용어 1,980개를 더하고, 수업용 앱을 만들 때 쓸 일이 없는 33개를 빼고, 남은 용어 1,169개의 문장을 고침(ADR-0008). `학교와 권리` 분야를 새로 만듦
- 용어마다 한 줄 뜻·풀이·예시·차이·요청문·보는 곳·공식 문서 주소를 모두 채움. 한 줄 뜻은 명사로 끝냄
- 글 아래에 보일 핵심 용어를 `term-picks.mjs`에서 직접 고름. 점수로만 고르면 본문에 우연히 나온 낱말이 자리를 차지했음
- 점수·속도·폴더처럼 풀이 없이도 읽히는 말은 그 글에 연결된 용어일 때만 제목 아래에서 풀이함(`term-links.mjs`)
- 용어 주소로 들어갔을 때 이름이 다른 용어의 별칭과 겹치면 설명이 펼쳐지지 않던 문제를 고침(Git·Commit·MCP 등 58개). 이름이 똑같은 용어를 맨 앞에 두고 펼침(`reading.js`)

## [2026-12-23] update | 비교 문장 159쌍 완성
- `v2/versus.mjs`를 82쌍에서 159쌍으로 늘리고, 앞서 실은 문장도 원문과 다시 대조해 고침. 두 도구에 똑같이 맞던 상황은 한쪽에만 있는 기능이나 조건으로 바꿈
- 모든 비교 묶음에서 처음 두 도구의 문장을 채움. 문장이 없는 쌍은 비교표만 보임
- 비교 요약의 칸마다 `근거 문서` 링크를 붙임. 어느 묶음에도 없어 열 수 없던 17쌍은 새 묶음 7개(37~43번)와 모바일 묶음에 넣음
- `pages-check.cjs`의 대화 검사를 마스코트 검사와도 나눔(`talk`). 두 가지를 한 브라우저에서 하면 GitHub 기계에서 36~56초가 걸려 55초 제한을 넘나들었음. 확인 항목과 제한 시간은 그대로임
- 고양이를 확인하지 않는 크롬 검사는 '가만히 있기'로 엶(`calm`). 그래픽 카드 없는 조건을 흉내 내어 재니 글·목록 검사가 12초에서 7초, 사이드바 검사가 30초에서 8초로 줄었음
- 폭 320px에서 연 메뉴의 링크를 바이브냥과 집이 가리던 문제를 고침. 메뉴가 열린 동안 메뉴를 바이브냥보다 위에 둠(`shell.css`)

## [2026-12-23] update | 8개 분야 원고를 새 규약으로 다시 쓰고 도구 글을 보탬
- 배포·백엔드·엔진·프런트엔드·앱 플랫폼·기능·설계·아트 글을 `fields/<분야>.mjs`로 옮기고, 공식 문서 인용으로 확인한 근거를 달아 다시 씀(글 185편)
- 새 글을 비교 묶음과 상황별 추천에 연결함. 추천 번호는 공개 주소라 기존 번호를 그대로 두고 끝에 52~59번을 더함
- `pages-check.cjs`의 크롬 검사를 마스코트·대화(`pet`)와 글·목록(`read`)으로 갈라 브라우저를 따로 씀. 그래픽 카드가 없는 CI에서 3D를 CPU로 그려 55초 제한에 걸리던 문제를 해결함. 확인 항목과 제한 시간은 그대로임

## [2026-12-23] update | 바이브냥 집 끌기와 여백 산책
- 집을 끌거나 화살표 키로 옮기고 자리를 기억함. 들면 흔들리고 놓으면 눌렸다 튀어 오르며, 그림자는 그림에서 떼어 바닥에 따로 그림
- 바이브냥이 가끔 스스로 집에 들러 쉬다 나옴. 직접 넣었을 때는 꺼낼 때까지 머묾
- 뛰는 동작을 본문 양옆 여백으로 제한하고 간격을 둠. 스크롤해서 글을 가리면 비켜섬(`design.md` 7절, ADR-0009)

## [2026-12-23] update | 바이브냥 보강
- 챗봇 이름을 '바이브냥'으로 정하고 모형·재질·조명을 새로 만들어 흐림을 없앰
- 동작을 75가지로 늘리고, 놓은 자리에 내려앉기·글과 카드 위 산책·집(`#petHome`)을 추가
- 자유롭게 걷게 하면서 '빈 바닥에서만 걷기' 규칙을 없앰(`design.md` 7절, ADR-0009)

## [2026-12-22] update | 떠 있는 고양이와 채팅창
- 상단 질문 패널을 없애고 `#pet`·`#chat`으로 교체, ADR-0009와 마스코트 모션 예외 추가
- 원고에서 챗봇 자료를 자동 생성하고 공개 검사에 등록. 뜻 검색 서버(`/api/find`), 보충 지식 192건, 답변 채점 도구 추가

## [2026-12-22] update | 오류 메시지 사전 `#errors/<slug>` 70건 · O(N) 최적화 · 전 자산 해시 · 경계/확대 E2E 완료 (ADR-0007 Phase 5 인프라)
- `atlas/site/content/v2/errors.json`(70건: 오류 문구 56 · 화면 증상 14) 수록 및 빌드 검증(`index.mjs` · `check-public.mjs`)·지연 로드 번들(`scripts/errors.js`) 연결
- `#errors` / `#errors/<slug>` 목록·필터·원인 판별 순서·딥네이비 AI 질문 복사 스테이지·주의/완료 카드 구현(`hybrid.js` · `components.css` · `shell.js` · `app.js`), 용어 백과 상단 2탭 전환 바(`.px-lex-switch`) 추가(사이드바 16개 상한 유지)
- `⌘K` 검색과 사전 검색에 오류 문구 정규화 매칭(`normalizeErrorText`, 따옴표·경로·행/열 숫자 정리 및 HTTP 4xx/5xx 보존) 추가
- `catalog.js` O(N) 색인(`termsByArticle` Map), `index.mjs` `relatedTerms` 빌드 사전 계산(`reading.js` O(1) 조회), `PX_VERSION` 전 공개 자산 해시, `#scenes` `observe[0]` 투영 반영
- `pages-check.cjs`에 `#errors` · `⌘K` 붙여넣기 매칭, 브레이크포인트 `±1px`(`479/480` · `767/768` · `1023/1024` · `1279/1280` · 높이 `479/480/481`), 200% 텍스트 확대 가로 넘침 0 검증 추가 및 공개 위키 현행화

## [2026-12-22] update | 하이브리드 체계 전역 코드 기반 구현 (ADR-0007 Phase 0b · 1a · 1b)
- `atlas/site/content/v2/fields/` 9개 분야 파일 분할 + `versus.mjs` + `library.mjs` 14키·칸별 SSOT·7대 금지선 검증 + `check-public.mjs` 초기 번들·허용 키 예산 검사 구현
- P0 결함 10건 전수 수정, 3축 반응형(`@container` · 가로 480px · 전자칠판 1280×720), 4-`kind` 통합 렌더러, 일반 분야 상위 진입 패널(`deploy` 5단계 · `mechanics` 6묶음 · `backend` 공유 흐름), CI 5번째 게이트(`pages.yml` + `pages-check.cjs` 8케이스) 편입

## [2026-12-22] update | 하이브리드 체계 전역 확장 정본 반영 (ADR-0007, 문서 전용)
- `ADR-0007` 신설: 분야 파일 `fields/<분야>.mjs`(원고 `body` + 확장 `extras`)와 칸별 단일 출처 검사, 글 단위 `kind`(`do` · `concept` · `tool` · `service`) × `depth`(A · B · C), 확장 키 14종, P0 결함 10건, 3축 반응형, 성능 예산, Phase 0~5 순서, 오류 메시지 사전 `#errors/<slug>`
- `style-guide.md`(키 계약·`quick` 고정 키·깊이별 예산·조사 대응표·상투 방지 7대 금지선), `components.md`(10절 전역 확장 부품), `responsive.md`(3축·정본 치수 `244/236px` · `870px` · `160px`·필수 8케이스), `a11y.md`, `routes-and-state.md`, `build-and-csp.md`(낡은 Phase 1a/1b 예정 문구 현행화), `design.md`(5·8·9·10절), `ADR-0006` 갱신 메모
- 코드와 `terms.json`은 바꾸지 않음. 예정 항목은 각 문서에 "예정(Phase N)"으로 표시

## [2026-12-22] update | 수록 기준을 정하고 글 19편·용어 52개를 정리
- 기준과 목록은 [ADR-0008](decisions/ADR-0008-what-to-include.md)에 있습니다. 옛 주소는 `tree.mjs`의 `retired`로 이어집니다.
- 빌드의 실무 원고 최소 개수는 Compose 글이 빠진 만큼 21에서 20으로 바꿨습니다.

## [2026-12-22] update | 토스×Stripe×클리닉 하이브리드 소개 개편 (ADR-0006, 1차 `바이브 코딩 6단계` 17편)
- `atlas/site/ui/v2/hybrid.js` · `components.css` · `tokens.css`에 토스페이먼츠 Clarity × Stripe 결정 스펙 × Before/After 클리닉 하이브리드 컴포넌트 구현(중첩 테두리 0, 광학 좌측 정렬, 6단계 세로 스파인, 증상 진단 바, 50:50 클리닉, 딥네이비 복사 스테이지, 칩 조립 빌더, 완료 확인표 `px-guide-progress`, 네이티브 `<details>` 트러블슈터)
- `catalog.js` `rich()`(Escape-then-Transform) · `stripMarkup()` 도입 및 `library.mjs` Zero-Conflict 오버레이·Plain-Only·균형 마크업·금지 글리프·합쇼체 빌드 게이트 신설
- `바이브 코딩 6단계` 상위 탭과 17편 전체를 **별 받기 30초** 공통 예제로 전면 개편(`extras.mjs`, `guides.mjs`, `records.json`, `teaching.mjs`, `tree.mjs`)
- `wiki/content/style-guide.md`(4트랙 규약), `wiki/architecture/routes-and-state.md`(`px-guide-progress`), `wiki/design/components.md`, `ADR-0006` 정본 문서화 완료

## [2026-12-22] update | 사이드바 재편과 절차 원고 추가 (ADR-0005)
- 분야 15개와 준비 중인 실험실을 **9개 분야 · 5개 묶음**으로 합치고, 사이드바에 바로 보이는 항목을 23개에서 16개로 줄임. 옛 분류 주소 67개는 `moved`로 새 위치에 연결
- `바이브 코딩`을 6단계 절차(만들 것 정하기 → 작업 환경 준비 → 요청하기 → 실행하고 확인하기 → 고치고 되돌리기 → 공개 전 점검)로, `게임 구현 기법`을 기능별 6묶음으로 다시 나눔
- 새 글 14편과 절차 원고 33편(`guides.mjs`) 추가, 본문에 `하는 순서` · `막힐 때` · 이전/다음 단계 표시

## [2026-12-22] update | Phase 1~3 UI/UX 전면 리뉴얼 구현 완료 (래칫 0 달성)
- **Phase 1**: `PretendardVariable.woff2`(SHA-256 검증) + `Pretendard-OFL.txt` 교체, `fonts.py` `stdin` 코퍼스·`subset→instancer`·`fvar 400/400/700`·`PX Guide` 전면 개명(`ui.woff2` 151,752 B), `PX_VERSION` 전체 CSS·서체 해시, `preload` 완전 일치, `1023/1024px` 경계, `#main` 조기 반환 순서 수정, `pages.yml`·`pages-check.cjs` 확장
- **Phase 2**: Tier-1 7종(144×144, 12,458 B)·Tier-2 4종(480×270, 40,250 B)·Simple Icons CC0(`brand-icons.mjs`)·`creators.json`(`박준효`·`찰떡쌤` 5채널), 수준 게이트·WAI Disclosure·Quiet Chrome 셸·15종 브레드크럼(PC 4/태블릿 3/모바일 2단)·수준 스위처·팔로우 모달/시트·WAAPI 스택 전환·모바일 4탭
- **Phase 3**: 레거시 CSS 6종 완전 토큰 이관(`hex=0`, `rgb/rgba=0`, `badWeight=0`, 5단 `@media` 통일), `@layer reset, tokens, base, shell, components, views, demos;` 승격, `introgenre`·모바일 `.picks` 가로 스냅 레일(`IntersectionObserver`+도트), 검색 빈 상태 `t2-empty-search`, `PX_FOLLOW` 퀴즈 완료 훅, `verify-design-tokens.mjs` 래칫 0 엄격 모드 전환

## [2026-12-22] update | 2차 PRD 보강안(v2.0) 설계 검토 3차 합의 반영
- 설계 검토 3차 합동 합의 결과를 `tokens.css`, `design.md`, `typography.md`, `components.md`, `routes-and-state.md`, `build-and-csp.md`, `ADR-0002`에 동기화
- `Pretendard v1.3.9` 예약 이름 준수 단일 가변 파생 서브셋(`fonts/ui.woff2`, 패밀리명 `PX Guide`) 및 시스템 서체 우선 `--px-font-input` 확정
- Tier-1/2/3 에셋(`atlas/site/media/tier/`), 가로 레일·자동 캐러셀 금지, 전 라우트 15종 브레드크럼, `박준효`·`찰떡쌤` 5채널 팔로우(`creators.json`·`px-guide-follow`), CSS 8계층 `@layer`, Phase 1a/1b 분리 반영
- 병행 작업 보호 파일 11개·`.gitignore`·`pages.yml` 무수정 유지

## [2026-12-22] update | 사용자 4대 확정 결정 반영 (PRD v2.0 준비)
- 전역 서체 **`Pretendard`** 통일 확정 (`tokens.css`, `AGENTS.md`, `design.md`, `typography.md`, `ADR-0002`, `design-lab.html`)
- 공개 크레딧 **`박준효` · `찰떡쌤`** 확정 및 공식 채널 5종(YouTube `UCjv6N0MMoHqUd_5Ze8AE_9w` = `찰떡쌤` 실측 확인) 반영
- 팔로우 유도 교사·일반 공개용 포함 및 준비 중 카드 미리보기(커리큘럼 + 입문 글 3편) 확정

## [2026-12-22] update | Phase 0 UI/UX 공통 규약·위키·토큰·교정 페이지 신설
- `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` / `design.md` 및 `wiki/` 초기 구조 구축
- `atlas/site/ui/tokens.css` 3계층 토큰(`--px-*`, AA 대비 검증값) 추가
- `atlas/site/build/verify-design-tokens.mjs` · `atlas/site/build/lint-wiki.mjs` 자동 검증 신설
- `atlas/site/ui/design-lab.html` 내부 전용 라이브 폰트·토큰 교정 데모 페이지 추가
- `.gitignore` 허용 목록에 공개 규약·위키·검증 스크립트 등록 (`wiki/_private/` 비추적 유지)
- 기존 병행 작업 파일(원고·빌드·기존 UI 11개)은 무수정 보존
