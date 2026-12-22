---
id: design-typography
category: design
status: active
updated: 2026-12-22
code_refs:
  - atlas/site/ui/tokens.css
  - atlas/site/ui/design-lab.html
  - atlas/site/build/fonts.py
---

# 타이포그래피 & 서체 규격

## 8단계 스케일
| 단계 | 데스크톱 | 모바일 | 줄간격 | 굵기 |
|---|---:|---:|---:|---|
| `--px-fs-display` | 40px | 30px | 1.2 | 700 |
| `--px-fs-title1` | 32px | 26px | 1.28 | 700 |
| `--px-fs-title2` | 24px | 20px | 1.34 | 700 |
| `--px-fs-title3` | 20px | 18px | 1.38 | 600 |
| `--px-fs-body-l` | 18px | 17px | 1.72 | 400 |
| `--px-fs-body` | 16px | 16px | 1.6 | 400 |
| `--px-fs-label` | 15px | 15px | 1.35 | 500/600 |
| `--px-fs-caption` | 13px | 13px | 1.45 | 500 |

## 굵기 및 글리프 규칙
- 전역 UI·읽기 서체는 **`Pretendard`**(`v1.3.9`, `SIL OFL 1.1`) 기반 단일 가변 파생 서브셋 **`fonts/ui.woff2`**(내부·CSS 패밀리명 **`"PX Guide"`**)로 통일합니다.
- OFL 예약 글꼴 이름 준수를 위해 0·13·14번(저작권·라이선스)을 제외한 모든 `name` 레코드(`nameID 25` 및 `fvar 256+` 인스턴스 PS명 포함)에서 `Pretendard`를 제거하며, CSS에서도 `Pretendard` 계열 이름을 쓰지 않습니다.
- 정적/가변 굵기 기준 4종(`400 / 500 / 600 / 700`)만 선언합니다. 중간값(`550`, `620`, `650`)과 `font-variation-settings`는 금지하고, 기본 규칙에 `font-synthesis-weight: none`을 둡니다.
- **입력칸 글리프 보호**: 한글 IME 조합 중 혼합 서체와 기준선 흔들림을 막기 위해 검색·질문·프롬프트 입력칸과 사용자 입력 재표시 영역은 **시스템 서체 우선** `--px-font-input`(`system-ui, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif`)을 적용합니다.
- 빌드 산출물 `guide.css` 내 `@font-face`는 **`PX Guide` 정확히 1개**여야 하며, 굵기 허용 목록(`400/500/600/700`, `normal`, `bold`, `inherit`, `var(--px-fw-*)`)을 `verify-design-tokens.mjs`로 검사합니다.
- 숫자와 수치는 `font-variant-numeric: tabular-nums`, 제목은 `text-wrap: balance`, 리드문은 `text-wrap: pretty`를 권장합니다.
- 배포 전략·예산·폴백 조건(상한 `360 KB` 초과 또는 Windows 100% 13·15px 가독성 실패 시 정적 4종 A2 비교 전환)은 [ADR-0002](../decisions/ADR-0002-typography-and-font-calibration.md)에 확정했습니다.
