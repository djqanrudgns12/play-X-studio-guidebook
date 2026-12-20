# School-X · Play-X Studio 게임 제작 가이드북

[**가이드북 열기**](https://play-x-studio.pages.dev/) · [상황별 추천](https://play-x-studio.pages.dev/#recommend/0) · [3D 열차 시연](https://play-x-studio.pages.dev/#read/station) · [빌드와 배포 기록](https://github.com/djqanrudgns12/play-X-studio-guidebook/actions/workflows/pages.yml)

초·중·고 교사를 위한 게임 제작 가이드입니다. 어떤 도구를 고를지 고민할 때는 상황별 추천에서 시작합니다. 도구의 동작을 먼저 보고 싶다면 시연을 열고 정차 위치나 충돌 결과를 비교합니다.

## 원고와 화면 수정

| 수정할 내용 | 파일 |
| --- | --- |
| 기본 원고와 목차 | [원고](../atlas/site/content/records.json) · [분류](../atlas/site/content/tree.mjs) |
| 비교 기준과 사례 | [상황별 추천](../atlas/site/content/v2/rankings.mjs) · [추가 조건](../atlas/site/content/v2/situations.mjs) · [구현 사례](../atlas/site/content/v2/cases.json) |
| 용어와 질문 예시 | [용어](../atlas/site/content/v2/terms.json) · [실무 질문](../atlas/site/content/v2/practice.json) |
| 화면과 시연 | [읽기 화면](../atlas/site/ui/) · [실행 모듈](../atlas/site/media/) |

제목을 바꿀 때 기존 글의 `id`를 유지하면 공유 링크와 읽기 기록이 이어집니다. 공개본의 질문 검색은 브라우저에서 처리합니다.

## 공개본 빌드

Node.js 24, npm, ImageMagick 7(또는 Ubuntu의 ImageMagick 6), uv가 필요합니다. 저장소 루트에서 실행합니다.

```sh
npm ci --prefix atlas
node atlas/site/build/index.mjs --public
node atlas/site/build/check-public.mjs
python3 -m http.server 8790 --bind 127.0.0.1 --directory pages-v2
```

브라우저에서 [로컬 가이드북](http://127.0.0.1:8790/)을 엽니다. 공개용 출력 폴더는 `pages-v2/`입니다. 새 파일과 이전 파일이 섞이지 않도록 빈 폴더에서 빌드합니다. 글꼴과 라이브러리의 [이용 조건](../docs/evidence/licenses/)은 빌드 시 각 패키지의 라이선스와 함께 포함합니다.

## 게시

[GitHub Actions](workflows/pages.yml)가 풀 리퀘스트에서 공개본을 빌드하고 검사합니다. `main`에 푸시하면 검사를 통과한 파일만 기존 Cloudflare Pages 프로젝트 `play-x-studio`로 전송합니다. 배포 후 운영 주소의 첫 화면과 목차를 빌드 결과와 대조합니다.

저장소의 Actions 시크릿은 `CLOUDFLARE_ACCOUNT_ID`와 `CLOUDFLARE_API_TOKEN`입니다. 토큰은 대상 계정의 [Cloudflare Pages 편집 권한](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)을 사용합니다. 인증 정보가 비어 있으면 배포를 건너뛰고 검사한 파일만 7일간 보관합니다. 설정을 마친 뒤 Actions에서 **가이드북 빌드 및 배포 → Run workflow → main**을 선택하면 같은 커밋으로 배포할 수 있습니다.

문제가 생기면 [Pages의 이전 운영 배포로 복원](https://developers.cloudflare.com/pages/configuration/rollbacks/)하고 원인이 된 변경을 저장소에서 되돌립니다.
