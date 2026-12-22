# Play-X Studio Wiki 스키마 (`SCHEMA.md`)

이 위키는 에이전트와 사람이 **최소 토큰으로 설계 원칙·코드 실체·의사결정 근거를 찾게 하는 컴파일된 지도**입니다.

## 1. 권위 사슬
1. 사용자의 최신 직접 지시
2. [AGENTS.md](../AGENTS.md) — 진입 규약·검증 게이트·공개 방화벽
3. [design.md](../design.md) — UI/UX 공통 디자인 규약
4. 실제 코드 (`atlas/site/ui/`, `atlas/site/build/`, `atlas/site/content/`)
5. 컴파일 지식 (`wiki/**`)

## 2. 디렉터리 구조
- `wiki/index.md` — 1홉 라우터 (80줄 이하)
- `wiki/log.md` — append-only 변경 기록
- `wiki/design/` — 디자인 토큰, 타이포, 컴포넌트, 반응형, 모션, 접근성 규격
- `wiki/architecture/` — 라우트·상태·빌드·CSP 계약
- `wiki/content/` — 문체·표기 규약
- `wiki/decisions/` — ADR 의사결정 기록 (`ADR-NNNN-slug.md`)
- `wiki/_private/` — 영구 비추적 (회의록, 실명 자문, 학교 정보)

## 3. 불변 규칙
1. **Extend, don't create**: 기존 토픽이 있으면 날짜별 문서를 쌓지 말고 해당 페이지를 갱신하고 `log.md`에 1줄 추가합니다.
2. **ASCII kebab-case 파일명**: `[a-z0-9-]+\.md` 또는 `ADR-[0-9]{4}-[a-z0-9-]+\.md`.
3. **필수 Frontmatter**: `id`, `category`, `status`, `updated` (`code_refs` 권장).
4. **Public-Private 방화벽**: `wiki/_private/` 링크·인용, 사용자 홈 절대경로, 비공개 실명 정보를 공개 문서에 기록하지 않습니다.
5. **자동 검증**: 위키 수정 후 반드시 `node atlas/site/build/lint-wiki.mjs`를 통과합니다.
