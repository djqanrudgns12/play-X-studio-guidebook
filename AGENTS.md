# Play-X Studio Agent Guidelines

> 이 파일은 이 저장소의 **단일 정본(SSOT) 에이전트 작업 규약**입니다. `CLAUDE.md`와 `GEMINI.md`는 이 파일을 가리키는 포인터 한 줄만 유지합니다.

## 1. 프로젝트 개요 & 진입 경로
- **목적**: School-X · Play-X Studio 교사용 게임 제작 가이드북 (`pages-v2/` 정적 SPA, Cloudflare Pages).
- **원고·목차**: `atlas/site/content/` (`records.json`, `tree.mjs`, `v2/fields/`, `v2/versus.mjs`, `v2/terms.json`, `v2/rankings.mjs`, `v2/practice.json`)
- **UI·미디어**: `atlas/site/ui/` (토큰: `tokens.css` · 내부 교정 도구: `design-lab.html`) · `atlas/site/media/`
- **빌드·검증**: `atlas/site/build/` (`index.mjs`, `check-public.mjs`, `fonts.py`, `verify-design-tokens.mjs`, `lint-wiki.mjs`)
- **공통 디자인 규약**: [design.md](./design.md) · **위키 색인**: [wiki/index.md](./wiki/index.md)

## 2. 빌드 및 5대 완료 검증 게이트
저장소 루트에서 실행합니다.

```sh
node atlas/site/build/index.mjs --public
node atlas/site/build/check-public.mjs
node atlas/site/build/verify-design-tokens.mjs
node atlas/site/build/lint-wiki.mjs
node atlas/site/pages-check.cjs
```

- `check-public.mjs`는 `pages-v2/`의 허용 목록과 실제 산출물이 정확히 일치하는지 검사합니다(`deepEqual`).
- 신규 공개 자산(글꼴·이미지·스크립트·라이선스)은 반드시 `index.mjs`와 `check-public.mjs`에 함께 등록합니다.
- `atlas/site/ui/design-lab.html`은 내부 교정 전용이며 공개본(`pages-v2/`)에 포함하지 않습니다.

## 3. UI/UX 공통 디자인 10계명 (요약 — 상세는 `design.md`)
1. **Play-X Clarity Pro**: Toss Payments의 명료한 정보 위계 + macOS Sequoia의 Quiet Chrome(무채색 크롬·1px 헤어라인).
2. **60-30-10 절제**: 중립 표면 60%(`#FFFFFF`·`#F4F5F7`·`#F7F7F8`), 텍스트·선 30%, 강조색 10% 이하. 화면당 채움 주 CTA 최대 1개.
3. **AA 대비 분리**: 텍스트/채움 버튼 `--px-accent: #1B64DA`(5.3:1), 비텍스트 포커스·진행선 `--px-accent-bright: #3182F6`, 보조 텍스트 `--px-text-muted: #626D7A`(그룹 배경 4.83:1).
4. **Zero-Hardcoding**: 신규·이관 CSS에서 `tokens.css` 밖 원시 hex/rgb 직접 작성 금지.
5. **타이포 위계 고정**: 8단계 크기 토큰 + 정적 굵기 4종(`400 / 500 / 600 / 700`)만 사용(`550/620/650` 금지).
6. **Pretendard 서체 통일 & 입력칸 보호**: 전역 UI·읽기 서체는 **`Pretendard`**로 통일하며, 빌드 서브셋 정책과 무관하게 임의 한글 입력이 깨지지 않도록 검색·질문·프롬프트 입력칸은 시스템 한글 폴백 스택(`--px-font-input`)을 함께 보장합니다.
7. **단일 5단 브레이크포인트**: `320–479` · `480–767` · `768–1023` · `1024–1279` · `1280+`. 터치 영역 최소 `44px`.
8. **Anti-Wrap Lock 정교화**: `nowrap`은 아이콘·키캡과 짝을 이루는 짧은 라벨에만. 제목·본문은 `word-break: keep-all; overflow-wrap: anywhere` + `min-width: 0`.
9. **잔상 0% GPU 모션**: 스택 전환 시 새 패널 하나에만 `translate3d` + `opacity` 180~200ms(`revision` 가드, `prefers-reduced-motion` 존중).
10. **공개 안전성 & 크레딧**: 공개 문서·원고는 간결한 합쇼체를 유지하며, 공식 크레딧은 **`박준효` · `찰떡쌤`**으로 표기합니다. 비공개 회의록(`wiki/_private/`) 링크·개인정보·비밀값은 금지합니다.

## 4. 공개 저장소 방화벽
- `.gitignore`는 허용 목록(`/*`) 방식입니다. 새 파일 추적은 명시적으로만 추가합니다.
- `wiki/_private/`는 영구 비추적 경로이며, 공개 문서에서 링크하거나 내용을 인용하지 않습니다.
- 공개 저장소에는 사용자 홈 절대 경로, API 키, 인증값, 비공개 실명 자문 메모를 커밋하지 않습니다.
- CSP(`default-src 'self'`, `font-src 'self'`, `frame-ancestors 'none'`, `form-action 'none'`)를 임의로 완화하지 않습니다.

## 5. 기존 작업 보호
- 글의 `id`를 유지해 공유 링크와 읽기 기록(`px-guide-*`) 하위 호환을 지킵니다.
- 별도 병행 중인 `atlas/site/content/v2/terms.json` 작업이 있을 때는 해당 파일을 수정하지 않습니다.
