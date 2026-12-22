// 배포와 호스팅(deploy) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 deploy:{
  lead:'Cloudflare Pages는 완성한 웹 파일을 올리면 정적 요청을 무료로 내보냅니다. 다만 새로 만드는 프로젝트에는 Workers로 시작하라고 권고합니다.',
  fit:'이미 연결된 저장소의 작업 브랜치에서 변경 요청(PR) 미리보기로 수정본을 검수할 때 고릅니다. 학교의 기존 도메인 설정(DNS)을 유지한 채 하위 도메인만 연결(CNAME)할 때도 맞습니다.',
  risk:'새 정적 웹게임이나 서버 기능이 붙는 수업 앱을 처음 만든다면 Cloudflare Workers 정적 자산으로 시작합니다. 25 MiB를 넘는 단일 파일을 나눌 수 없으면 공개 가능한 파일만 R2로 옮깁니다.',
  howto:{
   steps:[
    ['내장 Git 연동 여부를 먼저 정합니다','저장소에 푸시할 때 자동 배포하려면 Git 연동을 고릅니다. 이미 만든 폴더만 올린다면 Direct Upload를 선택합니다. Direct Upload로 만든 프로젝트에는 나중에 내장 Git 연동을 붙일 수 없으므로 **처음에 방식을 확정**합니다.'],
    ['폴더의 파일 수와 최대 크기를 잽니다','Direct Upload 한도에서 명령줄 도구인 Wrangler는 **20,000개**, 대시보드 끌어 놓기는 1,000개까지 올릴 수 있습니다. 두 방식 모두 파일 한 개가 25 MiB 이하여야 합니다. 파일이 1,500개인 폴더라면 끌어 놓기 대신 Wrangler를 고릅니다.'],
    ['시험 브랜치에 먼저 올려 확인합니다','운영 브랜치가 `main`이고 출력 폴더가 `dist`라면 대상 프로젝트 이름을 확인한 뒤 `npx wrangler pages deploy dist --branch=dev`를 실행합니다. `dev` 브랜치 별칭 주소에서 새 게임을 열고, **운영 주소에는 기존 버전**을 남깁니다.']
   ],
   done:'dev 브랜치 별칭 주소에서 새 게임이 정상으로 열리고, 운영 주소에는 기존 버전이 그대로 남아 있으면 준비가 끝납니다.',
   traps:[
    ['같은 경로에 Cache-Control 규칙을 두 번 적었더니 캐시 시간이 어긋납니다','`_headers`에서 같은 헤더가 여러 규칙에 걸리면 값이 **쉼표로 합쳐집니다**.'],
    ['새 버전을 올렸는데 사용자 지정 도메인에서만 옛 화면이 계속 뜹니다','프록시를 거친 사용자 지정 도메인에 **별도 캐시 규칙**이 남아 있을 수 있습니다.'],
    ['대시보드에 폴더를 끌어 놓았더니 functions 폴더의 API가 실행되지 않습니다','대시보드 끌어 놓기 배포는 **`functions/` 폴더 컴파일**을 지원하지 않습니다.']
   ]
  },
  essay:[
   ['새 프로젝트는 Workers부터 살핍니다','Cloudflare 공식 문서는 새로 만드는 정적 사이트와 풀스택 웹앱에 Pages 대신 **Cloudflare Workers**로 시작하라고 권고합니다. 이미 Pages로 운영하는 저장소를 이어 가거나, 학교 도메인 전체를 옮기지 않고 `game.example.com` 같은 하위 도메인만 CNAME으로 붙일 때 Pages를 유지합니다. 반대로 루트 도메인을 붙이려면 도메인 전체를 Cloudflare 존으로 들여와야 합니다. 자동 배포가 필요하면 처음부터 Direct Upload 대신 Git 연동으로 프로젝트를 여는 편이 다시 만드는 수고를 덜어 줍니다.'],
   ['루트 404.html과 assets/404.html을 나눕니다','Pages는 요청한 경로에 정적 파일도 적용 가능한 `404.html`도 없을 때 루트 `index.html`을 돌려줍니다. 한 페이지 앱(SPA)은 이 동작 덕분에 하위 주소를 새로고침해도 열리지만, **경로 중간의 `404.html`**도 루트 대체를 막습니다. 그래서 루트 `404.html`을 빼고 `assets/404.html`만 두면 없는 이미지나 JS 요청만 404로 걸러 낼 수 있습니다. Pages는 일부 구간만 끊어 받는 HTTP Range 요청에도 `206 Partial Content` 대신 전체 파일(`200`)을 보냅니다. 긴 영상의 구간 탐색이 필요하면 호스트를 고르기 전에 206과 `Content-Range` 응답을 먼저 시험합니다.'],
   ['_headers는 정적 파일 응답에만 붙습니다','브라우저 응답 헤더를 적는 `_headers` 파일에는 최대 100개 규칙과 한 줄 2,000자까지 넣을 수 있습니다. 학생 30명씩 여섯 반의 경로에 규칙을 하나씩 두면 180개가 되므로 같은 설정은 패턴으로 묶습니다. 이 파일의 규칙은 **Pages Functions가 만든 응답**에는 적용되지 않습니다. Functions에서 API나 HTML을 만든다면 교차 출처 격리(COOP·COEP)나 허용 출처(CORS) 헤더를 코드의 `Response` 객체에 직접 넣습니다. 유료 요금제에서 사이트당 파일 상한을 100,000개로 늘릴 때도 프로젝트 환경 변수에 `PAGES_WRANGLER_MAJOR_VERSION=4`를 설정해야 합니다.'],
   ['미리보기 주소는 기본으로 열려 있습니다','같은 저장소의 작업 브랜치에서 연 변경 요청(PR)에는 미리보기 주소가 생기지만, **포크 저장소의 PR**에는 생기지 않습니다. 만들어진 미리보기 주소는 기본 공개 상태여서 링크를 아는 누구나 접속할 수 있습니다. 미완성 화면이나 답안이 든 브랜치를 검수할 때는 Settings의 General에서 Cloudflare Access 정책을 켜 교사만 허용합니다. Pages를 처음 쓰는 48시간 동안은 새 프로젝트 생성 수가 추가로 제한되므로 연수 당일 대량 생성은 피합니다.']
  ],
  prompt:'Cloudflare Pages에 올릴 Vite SPA의 dist 폴더를 점검해 주십시오. 각 파일이 25 MiB 이하인지와 전체 파일 수가 끌어 놓기 기준 1,000개, Wrangler 기준 20,000개 이내인지 확인합니다. index.html은 루트에 두고 루트 404.html이 있으면 보고하며, JS가 들어가는 assets 폴더에만 404.html을 넣습니다. 시험 브랜치에 올린 뒤 정상 SPA 경로의 새로고침과 /assets/missing.js의 404 응답을 모두 확인해 주십시오.',
  refs:[
   ['Cloudflare: Pages 개요와 Workers 시작 권고 (영어)','https://developers.cloudflare.com/pages/'],
   ['Cloudflare: Pages 플랫폼 한도 (영어)','https://developers.cloudflare.com/pages/platform/limits/'],
   ['Cloudflare: Pages 응답 헤더 설정 (영어)','https://developers.cloudflare.com/pages/configuration/headers/'],
   ['Cloudflare: Pages 파일 제공과 SPA 대체 규칙 (영어)','https://developers.cloudflare.com/pages/configuration/serving-pages/'],
   ['Cloudflare: Pages 미리보기 배포와 접근 제한 (영어)','https://developers.cloudflare.com/pages/configuration/preview-deployments/'],
   ['Cloudflare: Pages Direct Upload (영어)','https://developers.cloudflare.com/pages/get-started/direct-upload/'],
   ['Cloudflare: Pages 알려진 문제 (영어)','https://developers.cloudflare.com/pages/platform/known-issues/'],
   ['Cloudflare: Pages 사용자 지정 도메인 (영어)','https://developers.cloudflare.com/pages/configuration/custom-domains/'],
   ['Cloudflare: Pages Functions 요금과 정적 요청 (영어)','https://developers.cloudflare.com/pages/functions/pricing/']
  ],
  next:['cloudflareworkers','r2','responsive']
 },
 workersstatic:{
  lead:'웹 게임 파일과 점수 API를 같은 주소에서 운영합니다. 기본 정적 요청은 무료지만 Workers Cache를 켜면 정적 파일도 요청 단가로 셉니다.',
  fit:'새 정적 웹게임과 Durable Objects 같은 서버 기능을 Worker 하나에서 운영할 때 고릅니다. 기본 정적 파일 요청에 횟수 제한이 없어 여러 반이 반복 접속하는 수업에 맞습니다.',
  risk:'단일 파일이 25 MiB를 넘으면 올릴 수 없으므로 큰 Unity나 Godot 파일은 Cloudflare R2로 분리합니다. 별도 코드 없이 영상 구간 탐색의 206 응답이 필요하면 구간 요청을 지원하는 미디어 호스트를 고릅니다.',
  essay:[
   ['무료인 요청과 집계되는 요청을 가릅니다','기본 설정에서 정적 파일과 일치하는 요청은 Worker 코드를 거치지 않고 무료로 나갑니다. 다만 별도의 **Workers Cache를 켜면** 보통 무료인 정적 파일 요청까지 표준 Worker 요청 단가로 계산합니다. 무료 일일 한도 100,000건은 UTC 자정인 한국 시간 오전 9시에 초기화되어 1교시 시작 전후로 전날과 당일 사용량이 갈립니다. 유료 지출 제한을 걸 때는 기본료를 제외한 초과 요청·CPU 비용이 기준이며, 한도에 닿으면 같은 계정의 모든 Worker가 멈출 수 있습니다.'],
   ['Pages에서 옮길 때 빠뜨리기 쉬운 설정입니다','Pages에서는 실시간 방 상태를 관리하는 Durable Objects를 쓰려면 별도 Worker를 만들어 운영과 미리보기 환경에 각각 연결해야 합니다. Workers에서는 **게임과 서버 기능을 한 Worker**에 묶어 운영할 수 있습니다. Pages의 `_routes.json`에서 `/api/*`는 `/api`까지 포함했지만, Workers의 `run_worker_first`에서는 포함하지 않으므로 `/api`와 `/api/*`를 따로 적습니다. 이관을 마친 뒤 출력 폴더에 `_routes.json`이 남아 있으면 정적 파일로 그대로 공개되므로 삭제하거나 `.assetsignore`에 `/_routes.json`을 넣습니다.'],
   ['응답 헤더와 구간 요청은 Pages와 다르게 움직입니다','Workers의 `_headers` 파일은 줄 순서가 아니라 경로·URL 패턴의 **UTF-8 바이트 순서**로 실행됩니다. `/*`가 `/a/*`보다 먼저 적용되므로 같은 헤더를 덮어쓸 때 파일의 줄 순서만 바꿔서는 풀리지 않습니다. `_headers` 규칙은 정적 파일에만 적용되고 Worker 스크립트가 만든 `/api/*` 응답에는 붙지 않으므로 API 헤더는 `new Response` 안에서 직접 넣습니다. 정적 자산에 HTTP Range 요청이 들어와도 `206 Partial Content` 대신 전체 파일(`200 OK`)이 나갑니다. `Content-Range` 헤더도 없으므로 긴 영상 탐색은 Worker에서 206 응답을 직접 처리해야 합니다.']
  ],
  prompt:'Phaser 게임의 공개 빌드 폴더 ./dist와 인증된 점수 API(/api, /api/*)를 Cloudflare Workers 정적 자산으로 배포할 wrangler.jsonc와 핸들러를 작성해 주십시오. 공개 정적 파일은 Worker를 거치지 않게 두고, assets.run_worker_first에 /api와 /api/*를 모두 넣으며 기존 보호 경로는 유지합니다. SPA라면 not_found_handling을 single-page-application으로 지정합니다. 빌드 뒤 25 MiB 초과 파일이나 비공개 파일이 있으면 배포를 멈추고, 정상 이미지는 핸들러 호출 없이 열리며 무인증 API 요청은 거부되는지 확인해 주십시오.',
  refs:[
   ['Cloudflare Workers: 정적 자산 과금과 제한 (영어)','https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/'],
   ['Cloudflare Workers: 플랫폼 한도 (영어)','https://developers.cloudflare.com/workers/platform/limits/'],
   ['Cloudflare Workers: 요금과 지출 제한 (영어)','https://developers.cloudflare.com/workers/platform/pricing/'],
   ['Cloudflare Workers: SPA 라우팅 (영어)','https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/'],
   ['Cloudflare Workers: 응답 헤더 설정 (영어)','https://developers.cloudflare.com/workers/static-assets/headers/'],
   ['Cloudflare Workers: Pages에서 옮기기 (영어)','https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/'],
   ['Cloudflare Workers: Workers Cache 과금 (영어)','https://developers.cloudflare.com/workers/cache/'],
   ['Cloudflare Workers: 버전 차이와 정적 자산 (영어)','https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/']
  ],
  next:['deploy','r2','durableobjects']
 },
 netlify:{
  lead:'Netlify는 완성한 정적 게임 폴더나 저장소를 웹 주소로 공개합니다. 2025년 9월 4일 이후 새 계정은 월 300크레딧이 끝나면 팀 전체가 멈춥니다.',
  fit:'변경 요청(PR)마다 생기는 Deploy Preview 주소로 학교 기기에서 먼저 검수하고 완성본만 운영 주소에 반영할 때 고릅니다. 개인 식별 정보를 받지 않는 짧은 피드백 폼을 Netlify Forms로 붙일 때도 맞습니다.',
  risk:'20 MB 게임을 여섯 반이 20일 받으면 전송만 1,440크레딧이므로 전송량을 줄이거나 Workers 정적 자산을 씁니다. 사전 압축 파일의 Content-Encoding 수동 지정이 필요하면 비압축 빌드로 바꾸거나 압축을 인식하는 호스트를 고릅니다.',
  essay:[
   ['예전 계정과 새 계정의 요금제가 다릅니다','2025년 9월 4일부터 새로 만드는 Netlify 계정은 모두 크레딧 기반 요금제를 씁니다. 예전에 만든 Legacy 계정이라면 대시보드에서 현재 요금제를 먼저 확인합니다. 한 번 크레딧 요금제로 바꾸면 **원래 요금제로 돌아갈 수 없습니다**. 월 크레딧의 남은 몫은 Pro에서 월 5,000크레딧 이상일 때만 한 달 더 쓸 수 있습니다. Personal이나 기본 Pro에서는 방학에 남긴 크레딧을 개학 달 예산에 더하지 않습니다.'],
   ['미리보기 주소 방문도 크레딧에 들어갑니다','성공한 운영 배포는 한 번에 15크레딧을 씁니다. 그래서 수정본은 PR에서 열리는 Deploy Preview로 먼저 검수한 뒤 완성본만 운영 브랜치에 합칩니다. 다만 배포 크레딧과 달리 **활성 브랜치 배포와 Deploy Preview로 들어오는 웹 요청**도 사용량에 잡힙니다. 한 화면을 열 때 받는 HTML과 JS, 이미지 요청을 모두 합하므로 교사의 반복 검수와 미리보기 방문량까지 월 300크레딧에서 함께 뺍니다.'],
   ['응답 헤더 예외와 함수 기본 위치를 살핍니다','게시 폴더의 `_headers`나 `netlify.toml`에 적은 사용자 지정 헤더는 Netlify가 직접 내보내는 정적 파일에만 적용됩니다. 특히 압축 방식을 알리는 `Content-Encoding` 같은 예외 헤더는 웹 서버가 직접 관리해 사용자 지정 값을 **보통 무시합니다**. 새 사이트의 Netlify Functions 기본 리전은 미국 오하이오(`cmh`)입니다. 학교 데이터베이스와 연결한다면 Cloud compute의 Functions Region에서 실제 설정을 확인합니다. 공식 요금 문서는 사용자가 명시적으로 동의하지 않으면 사용자 코드로 AI 모델을 학습하지 않는다고 밝힙니다.']
  ],
  prompt:'Netlify Free 크레딧 플랜에서 Godot 정적 빌드를 PR Deploy Preview로 검수한 뒤에만 운영 브랜치에 배포하도록 설정해 주십시오. 30명씩 여섯 반이 20일 동안 하루 한 번 캐시 없이 열 때의 전송 MB와 요청 수, 성공한 운영 배포(1회 15크레딧), 미리보기 방문과 같은 팀의 다른 사용량을 더해 300크레딧 이상이면 공개 전에 줄일 항목을 제시합니다. 스레드 빌드가 필요하면 정적 /game/* 경로에만 COOP와 COEP 헤더를 적고, 무시되는 Content-Encoding은 넣지 말아 주십시오.',
  refs:[
   ['Netlify: 요금과 AI 학습 정책 (영어)','https://www.netlify.com/pricing/'],
   ['Netlify: 크레딧 기반 요금제 (영어)','https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/'],
   ['Netlify: 크레딧 차감과 Forms 안내 (영어)','https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/'],
   ['Netlify: 사용자 지정 응답 헤더 (영어)','https://docs.netlify.com/manage/routing/headers/'],
   ['Netlify: Functions 리전과 페이로드 한도 (영어)','https://docs.netlify.com/build/functions/configuration/'],
   ['Netlify: 배포 파일 수 제한 (영어)','https://docs.netlify.com/deploy/deploy-overview/'],
   ['Netlify: 크레딧 요금제 FAQ (영어)','https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/'],
   ['Netlify: Deploy Previews 안내 (영어)','https://docs.netlify.com/deploy/deploy-types/deploy-previews/']
  ],
  next:['githubpages','deploy','unity']
 },
 githubpages:{
  lead:'GitHub Pages는 저장소의 정적 웹 게임을 무료 주소로 공개합니다. GitHub Free는 공개 저장소만 쓸 수 있고 응답 헤더를 직접 정하지 못합니다.',
  fit:'공개 가능한 정적 게임의 빌드와 게시를 저장소 안에서 GitHub Actions로 함께 관리할 때 고릅니다. 기존 웹사이트를 직접 코딩해 따라 만드는 교육용 과제도 데이터 수집 없이 교육용 표시를 붙이면 올릴 수 있습니다.',
  risk:'GitHub Free에서 반 구성원에게만 사이트를 열어야 한다면 학교 GitLab의 Pages 접근 제어를 검토합니다. 정적 파일마다 응답 헤더를 직접 지정해야 하면 _headers를 지원하는 Cloudflare Pages를 씁니다.',
  howto:{
   steps:[
    ['프로젝트 사이트의 하위 경로를 맞춥니다','기본 주소가 소유자 도메인 뒤에 저장소 이름이 붙는 프로젝트 사이트인지 확인합니다. 저장소가 `quiz`라면 Vite의 `base`를 **`/quiz/`**로 맞추고, 개인 루트 사이트에는 이 접두어를 붙이지 않습니다.'],
    ['GitHub Actions 배포 워크플로를 켭니다','Settings의 Pages Source에서 GitHub Actions를 고릅니다. `build` 작업이 `dist`를 아티팩트로 올리면 `deploy` 작업이 `needs: build`로 기다리게 합니다. `deploy`에는 **`pages: write`와 `id-token: write`**, `github-pages` 환경을 지정합니다.'],
    ['게시 폴더 크기와 실제 주소를 시험합니다','게시할 파일 합계가 **1 GB 이하**인지 확인합니다. Actions에서 `build` 뒤 `deploy`가 성공하면 출력된 `page_url`에서 첫 화면과 이미지, 소리 재생이 정상 응답을 받는지 확인합니다.']
   ],
   done:'Actions에서 build 뒤에 deploy가 통과하고, 실제 저장소 하위 경로 주소에서 첫 화면과 이미지, 소리가 404 없이 열리면 끝납니다.',
   traps:[
    ['로컬에서는 나오던 _assets나 _next 폴더의 JS와 CSS가 브랜치 배포 뒤 404로 깨집니다','기본 Jekyll 빌드가 `_`로 시작하는 폴더와 파일을 **자동으로 제외**합니다.'],
    ['프로젝트 사이트에서 HTML은 뜨는데 이미지와 소리가 모두 404로 안 나옵니다','코드가 `/assets/bg.png`처럼 도메인 루트 기준 경로를 써서 **저장소 이름이 빠졌습니다**.'],
    ['GitHub Actions의 actions/deploy-pages 단계가 권한 오류나 아티팩트 누락으로 실패합니다','배포 작업에 권한이 빠졌거나 빌드 작업을 기다리는 **`needs` 지정**이 누락됐습니다.'],
    ['GitHub 웹 화면에서 30 MB 게임 데이터 파일을 올리려 했더니 업로드가 거부됩니다','브라우저로 저장소에 직접 올릴 수 있는 크기는 파일당 **25 MiB**까지입니다.']
   ]
  },
  essay:[
   ['공개 저장소와 방문자 기록을 먼저 따집니다','GitHub Free 개인·조직 계정은 **공개 저장소에서만** Pages를 만들 수 있습니다. 학생 명단과 채점용 정답, 비밀 키는 공개 저장소나 웹 빌드에 넣지 않습니다. GitHub Pages 사이트를 열면 방문자가 로그인하지 않았더라도 보안 목적으로 방문자의 IP 주소가 기록·보관됩니다. 반 구성원에게만 열려면 학교 GitLab의 `Only Project Members`를 검토합니다. 다만 GitLab.com Free의 새 비공개 최상위 그룹은 최대 5명까지만 넣을 수 있어 30명 한 반의 대안으로는 쓰지 않습니다.'],
   ['용량과 대역폭, 속도 제한은 서로 다른 기준입니다','게시한 사이트 크기는 1 GB 이하여야 하며, 소스 저장소 권장 크기 1 GB와는 따로 잽니다. 게시 폴더에 이전 버전과 원본 영상을 함께 복사해 두지 않습니다. 월 100 GB 대역폭은 소프트 한도이고, **HTTP 429 응답**은 월 사용량 초과가 아니라 요청 속도 제한이 발동했을 때 내려옵니다. 시간당 10회 빌드 소프트 한도는 직접 작성한 GitHub Actions 워크플로로 빌드와 게시를 모두 처리하면 적용되지 않습니다.'],
   ['하위 경로와 기본 Jekyll 제외 규칙을 확인합니다','프로젝트 사이트는 소유자 도메인 뒤에 저장소 이름이 붙으므로 `/assets`처럼 도메인 루트로 요청하는 코드가 있으면 파일이 깨집니다. 브랜치에서 바로 게시할 때 도는 기본 사이트 생성기인 Jekyll 빌드는 이름이 `_`, `.`, `#`로 시작하거나 `~`로 끝나는 파일·폴더를 **빌드 결과에서 뺍니다**. `_next`나 `_astro` 경로만 실패한다면 게시 원본 최상위에 빈 `.nojekyll` 파일을 두거나 GitHub Actions 배포로 바꿉니다.'],
   ['금지 용도와 교육용 모사 과제의 조건을 지킵니다','GitHub Pages에서는 상거래 중개나 상용 SaaS 제공을 주목적으로 하는 사이트를 운영할 수 없습니다. 게임 결제 서비스를 운영할 때는 허용 조건이 맞는 다른 호스트를 고릅니다. 수업 연습 과제로 기존 웹사이트를 따라 만들어 올릴 때는 **직접 작성한 코드**만 쓰고, 사용자 데이터를 수집하지 않으며, 원본과 무관한 교육용임을 눈에 띄게 밝혀야 합니다.']
  ],
  prompt:'Vite 2D 웹게임을 GitHub Pages 프로젝트 사이트로 배포할 설정과 Actions 워크플로를 작성해 주십시오. 저장소 이름을 확인해 base와 직접 적은 이미지·소리 경로를 맞추고, Settings의 Pages에서 GitHub Actions를 고르는 순서를 안내합니다. build 작업이 dist를 아티팩트로 올린 뒤 needs: build인 deploy 작업만 pages: write와 id-token: write 권한으로 github-pages 환경에 배포하게 합니다. 게시 폴더가 1 GB 이하인지 확인하고 실제 github.io 하위 주소에서 404가 0건인지 점검해 주십시오.',
  refs:[
   ['GitHub Pages: 사용 한도와 금지 용도 (영어)','https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits'],
   ['GitHub: 큰 파일 업로드와 푸시 제한 (영어)','https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github'],
   ['GitHub Pages: 사이트 주소와 방문자 IP 기록 (영어)','https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages'],
   ['GitHub Pages: 사용자 지정 Actions 워크플로 (영어)','https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages'],
   ['GitHub Pages: 기본 Jekyll 제외 규칙 (영어)','https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll'],
   ['GitHub Pages: 사이트 생성과 .nojekyll (영어)','https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site'],
   ['Vite: 정적 사이트 base 경로 설정 (영어)','https://vite.dev/guide/static-deploy.html'],
   ['GitLab: Pages 접근 제어 (영어)','https://docs.gitlab.com/user/project/pages/pages_access_control/'],
   ['GitLab: 무료 비공개 그룹 인원 제한 (영어)','https://docs.gitlab.com/user/free_user_limit/'],
   ['Cloudflare: Pages _headers 안내 (영어)','https://developers.cloudflare.com/pages/configuration/headers/']
  ],
  next:['deploy','godot','netlify']
 },
 itch:{
  lead:'itch.io는 HTML5 게임을 ZIP으로 올려 브라우저에서 바로 실행하게 합니다. 다만 약관 본문이 13세 미만을 대상으로 하지 않는다고 밝힙니다.',
  fit:'실제 Brotli 압축 .br 파일이 포함된 Unity 웹 빌드를 별도 헤더 설정 없이 실행할 때 고릅니다. 여러 파일로 된 HTML5 게임을 ZIP 하나로 묶어 제한 공개 페이지에서 시험할 때도 맞습니다.',
  risk:'13세 미만 학생이 직접 이용할 수업에는 약관 연령 기준에 맞지 않으므로 학교가 정한 정적 웹 공간에 배포합니다. 공개 저장소에 소스와 정적 게임을 함께 공개할 때는 GitHub Pages를 고릅니다.',
  essay:[
   ['단일 HTML과 ZIP 업로드, .br 처리가 다릅니다','HTML 파일 하나에 게임 전체가 들어 있으면 그대로 올릴 수 있지만, 여러 파일로 만든 HTML5 게임은 **반드시 ZIP으로 묶어야** 합니다. 여러 파일을 따로 올려 서로 연결하지는 않습니다. itch.io는 파일명이 `.br`로 끝나면 Brotli 압축으로 보고 응답 헤더 `Content-Encoding: br`을 붙입니다. 확장자만 보고 판단하므로 압축하지 않은 파일의 이름만 `.br`로 바꾸지 말고 실제 빌드 파일과 브라우저 응답을 대조합니다.'],
   ['화면 설정과 결제·공개 범위를 수업에 맞춥니다','데스크톱에서는 크기를 적는 `Embed in page`와 화면에 맞춰 펼치는 `Click to launch in fullscreen` 중 고릅니다. 반면 모바일에서 열면 데스크톱 설정과 무관하게 **항상 `Click to launch in fullscreen`**으로 실행됩니다. `Mobile Friendly` 표시는 비율을 자동으로 고쳐 주지 않으므로 태블릿의 가로·세로 전환과 터치를 먼저 시험합니다. HTML5 게임 결제는 기부만 가능해 유료 판매는 `Downloadable`로 바꿔야 하며, 수업 작품은 `No payments`로 결제를 모두 끕니다. 판매액의 itch.io 배분 비율은 0%에서 100%까지 정할 수 있지만 결제 대행사 비용은 남습니다. 검색에 보이지 않을 시험 페이지는 승인한 사람만 여는 `Restricted`로 두고 미승인·승인 방문을 구분해 시험합니다.'],
   ['연령 약관과 스레드 옵션의 출처 변화를 확인합니다','약관 2조 본문은 이용자가 13세 초과여야 하며 서비스가 **13세 미만을 대상으로 하지 않는다**고 밝힙니다. 13세 미만 학급에서는 가입 없는 링크 실행도 당연히 허용된다고 전제하지 말고 다른 배포처를 고릅니다. 게시자 등록 때도 약관 본문은 18세 초과 또는 법적 부모·보호자 동의와 약관 체결 능력을 요구하므로, 학생에게 직접 업로드를 맡기기 전에 확인합니다. 스레드용 `SharedArrayBuffer support`를 켜면 게임 출처가 바뀌어 기존 출처의 `localStorage`를 읽지 못하므로 이어하기가 있는 수업 게임은 도중에 바꾸지 않습니다.']
  ],
  prompt:'itch.io에 올릴 HTML5 게임 ZIP을 만들어 주십시오. 최상위 index.html과 모든 빌드 파일을 넣고, 내부 참조는 각 파일 기준 상대 경로로 고칩니다. 실제 ZIP을 풀어 UTF-8 파일명, 대소문자 일치, 누락 파일, 경로 포함 240자, 파일 1,000개, 단일 200 MB, 압축 해제 총 500 MB 상한을 검사합니다. 외부 주소는 HTTPS인지 따로 확인하고, 캔버스가 전체 화면과 가로·세로 전환에 맞게 조절되는지 점검해 주십시오.',
  refs:[
   ['itch.io: HTML5 게임 업로드 규격과 화면 설정 (영어)','https://itch.io/docs/creators/html5'],
   ['itch.io: 결제와 수익 배분 안내 (영어)','https://itch.io/docs/creators/payments'],
   ['itch.io: 가격 설정과 No payments (영어)','https://itch.io/docs/creators/pricing'],
   ['itch.io: 이용 약관 (영어)','https://itch.io/docs/legal/terms'],
   ['itch.io: SharedArrayBuffer 실험 기능 공지 (영어)','https://itch.io/t/2025776/experimental-sharedarraybuffer-support'],
   ['itch.io: 프로젝트 접근 제어 (영어)','https://itch.io/docs/creators/access-control'],
   ['GitHub Pages: 공개 저장소와 사용 한도 (영어)','https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits']
  ],
  next:['godot','phaser','githubpages']
 },
 r2:{
  lead:'Cloudflare R2는 25 MiB 넘는 큰 게임 모델과 영상을 전송료 없이 보관합니다. 시작하려면 구독 절차를 거쳐야 하는 월별 사용량 과금 서비스입니다.',
  fit:'Pages의 25 MiB 단일 파일 상한을 넘는 공개용 게임 데이터나 3D 모델만 따로 분리해 보관할 때 고릅니다. 대용량 에셋을 자체 도메인에 연결해 Cloudflare 캐시와 방화벽(WAF)·접근 제어(Access)를 함께 쓸 때도 맞습니다.',
  risk:'학교에서 R2 구독을 추가할 수 없고 게임 파일이 모두 25 MiB 이하라면 기존 Pages 프로젝트에 함께 올립니다. 같은 키의 동시 쓰기는 초당 1회 제한이 있으므로 학생 여러 명이 점수를 동시에 덮어쓰는 저장소로는 쓰지 않습니다.',
  essay:[
   ['구독 절차와 2027년 저장 단가를 먼저 봅니다','R2를 처음 활성화하려면 대시보드의 `Storage & databases` → `R2` → `Overview`에서 구독 checkout 절차를 마쳐야 합니다. 수업 당일에 학생 계정으로 구독을 시작시키지 말고 담당자가 기존 구독과 학교의 결제 가능 여부를 먼저 확인합니다. 무료 구간은 **Standard에만 적용**되고 Infrequent Access에는 적용되지 않습니다. 과금 대상 사용량은 다음 과금 단위로 올림해 1.1 GB-month를 2 GB-month로 계산합니다. 2027년 1월 1일 전에 시작한 종량제 구독은 GB-month당 0.015달러로, 무료 제외 10 GB-month면 0.15달러입니다. 이 단가는 2027년 3월 15일에 0.0185달러로 바뀝니다. 2027년 1월 1일 이후 새로 가입하거나 재가입하면 처음부터 0.0185달러(10 GB-month면 0.185달러)입니다.'],
   ['운영은 사용자 지정 도메인, CORS는 출처 형식으로 씁니다','`r2.dev` 공개 주소는 요청 속도가 제한되어 개발 시험용으로만 권장됩니다. 여러 반에 배포할 공개 파일은 같은 계정에 존으로 추가한 **사용자 지정 도메인**을 연결하고 `r2.dev`는 비활성 상태로 둡니다. 공개 버킷 루트에 목록이 보이지 않아도 개별 파일은 열릴 수 있으므로 파일명을 숨겨 학생 자료를 보호하지 않습니다. 다른 주소의 웹게임이 파일을 읽게 하려면 CORS 정책을 둡니다. `AllowedOrigins`는 `scheme://host[:port]` 형식만 받으며 경로나 끝 슬래시가 들어가지 않습니다. 게임 주소가 `https://school.example/quiz/`라면 허용 출처는 `https://school.example`입니다. 로컬 포트는 와일드카드 없이 `http://localhost:5173`처럼 따로 적습니다.'],
   ['공개할 대형 파일만 옮기고 동시 덮어쓰기를 피합니다','Pages에 넣기 어려운 25 MiB 초과 모델이나 영상 중 **공개해도 되는 파일만** R2로 분리해 로더 주소를 연결합니다. 비공개 자료는 공개 자산 버킷에 섞지 않습니다. 여러 반의 버킷을 같은 계정에서 운영하면 저장량과 작업 요청이 합산되므로 계정의 월 사용량을 함께 점검합니다. 같은 객체 키에 동시에 쓰는 요청은 초당 1회로 제한되므로 점수는 학생별로 나누거나 동시 갱신을 처리하는 별도 저장소에 둡니다.']
  ],
  prompt:'공개해도 되는 40 MB 모델 전용 Cloudflare R2 버킷의 공개 도메인과 CORS 설정을 구성해 주십시오. 대시보드용 CORS JSON에서 운영은 https://game.example.com, 개발은 별도 정책에 http://localhost:5173만 두고 GET만 허용합니다. AllowedOrigins에서 경로나 끝 슬래시, 포트 와일드카드는 빼고 사용자 지정 도메인을 쓰며 r2.dev는 비활성화합니다. 정책 변경 뒤 호스트 캐시 갱신과 Origin을 넣은 GET 검사 절차도 함께 적어 주십시오.',
  refs:[
   ['Cloudflare R2: 요금과 2027년 단가 변경 (영어)','https://developers.cloudflare.com/r2/pricing/'],
   ['Cloudflare R2: 플랫폼 한도와 단일 업로드 (영어)','https://developers.cloudflare.com/r2/platform/limits/'],
   ['Cloudflare R2: 공개 버킷과 사용자 지정 도메인 (영어)','https://developers.cloudflare.com/r2/buckets/public-buckets/'],
   ['Cloudflare R2: CORS 정책 설정과 검증 (영어)','https://developers.cloudflare.com/r2/buckets/cors/'],
   ['Cloudflare R2: 시작하기와 구독 절차 (영어)','https://developers.cloudflare.com/r2/get-started/'],
   ['Cloudflare: Pages 단일 파일 25 MiB 한도 (영어)','https://developers.cloudflare.com/pages/platform/limits/']
  ],
  next:['deploy']
 },
 vercel:{
  lead:'Vercel은 저장소를 연결하면 Next.js 웹 앱과 서버 함수를 배포합니다. 무료 Hobby는 개인 비상업 전용이며 포함량을 넘기면 팀이 정지될 수 있습니다.',
  fit:'개인 비상업 Next.js 수업 앱에서 공식 검증 어댑터 환경으로 서버 기능을 운영할 때 고릅니다. 한국 리전 데이터베이스와 자주 통신하는 함수를 서울 리전 icn1에 두고 배포 요약으로 확인할 때도 맞습니다.',
  risk:'포함량을 넘겨 수업 당일 팀이 정지되는 위험을 감당할 수 없다면 사용량 과금이 가능한 Pro를 검토하고 별도 실행본을 둡니다. 한 수업 내내 단일 WebSocket 연결을 유지해야 하면 재접속을 구현하거나 연결 수명이 긴 서버를 고릅니다.',
  howto:{
   steps:[
    ['첫 배포 전에 팀의 데이터 공유를 거부합니다','대시보드의 `Team Settings` → `Data Preferences`에서 Opt-In을 **Opt-Out**으로 바꿉니다. 계정 개인 설정과 구분해 팀 설정을 다시 열어 상태가 바뀌었는지 확인합니다.'],
    ['데이터베이스와 가까운 함수 리전을 고릅니다','프로젝트 `Settings` → `Functions` → `Function Regions`에서 데이터베이스가 서울이면 **`icn1`**을 선택하고 새로 배포합니다. 배포 요약에서 대상 함수의 실제 리전과 응답 시간을 확인합니다.'],
    ['Node.js 함수의 비압축 번들 크기를 확인합니다','서버 코드가 직접 읽는 영상과 이미지를 찾습니다. 공개 가능한 파일만 `public`에서 URL로 제공하고 서버의 파일 `import`와 읽기 코드를 빼서 비압축 번들을 **250 MB 이하**로 맞춥니다.']
   ],
   done:'팀의 데이터 공유가 Opt-Out이고 배포 요약의 함수 리전이 icn1이며, 비압축 번들이 250 MB 이하로 배포되면 준비가 끝납니다.',
   traps:[
    ['함수 포함량을 넘겨 Hobby 팀이 정지됐는데 30일이 지나도 503 DEPLOYMENT_PAUSED가 뜹니다','정지된 Hobby 팀은 **대기 기간이 끝나도 자동으로 복구되지 않습니다**.'],
    ['퀴즈 방에 다시 접속한 학생에게 직전 문제나 점수가 보이지 않습니다','재접속 시 다른 함수 인스턴스에 연결돼 **로컬 변수에 둔 기록**이 공유되지 않습니다.'],
    ['사진을 함수 API에 직접 POST했더니 413 FUNCTION_PAYLOAD_TOO_LARGE가 납니다','Vercel Functions의 기본 요청 본문 **4.5 MB 한도**를 넘었습니다.'],
    ['Node.js 함수가 기본 비압축 번들 250 MB를 초과해 배포에 실패합니다','서버 코드가 직접 읽는 큰 영상이나 이미지가 **함수 번들에 함께 묶였습니다**.']
   ]
  },
  essay:[
   ['Next.js 검증 어댑터와 이전할 때 확인할 점입니다','Next.js 공식 배포 가이드의 Verified Adapters 목록에는 **Vercel과 Bun**이 올라와 있습니다. 개인 비상업 Next.js 수업 앱을 시작할 때 기준이 되지만, 자체 통합 환경으로 옮길 때는 실제 쓰는 서버 렌더링과 재생성 기능이 새 호스트에서 도는지 따로 검증합니다. 반대로 Worker 코드와 Workers Cache를 거치지 않는 공개 정적 파일 요청을 무료로 제공하려면 Cloudflare Workers 정적 자산을 고릅니다.'],
   ['WebSocket 5분 상한과 재접속을 미리 설계합니다','Vercel Functions의 WebSocket 연결은 함수 최대 실행 시간에 닿으면 닫힙니다. Fluid compute를 쓰는 Hobby의 Node.js·Bun·Python 함수 상한은 **300초(5분)**입니다. 학생 한 명이 40분 동안 매번 5분을 채워 연결하면 8개 구간이 생기므로 최초 연결 1회 뒤에 재접속이 7회 일어납니다. 30명이면 재접속만 210회이고 중도 단절이 생기면 더 늘어납니다. 오래 열린 유휴 연결은 정리하고 누락 이벤트 복구까지 함께 설계합니다.'],
   ['Hobby 약관과 팀 정지, AI 학습 설정을 확인합니다','Hobby 약관은 개인적 또는 비상업적 용도로 사용을 제한하므로 학교 명의 계약이나 영리 활동이 자동으로 허용된다고 보지 않습니다. 포함량을 넘긴 Hobby 팀은 정지될 수 있고 대기 기간이 지나도 자동으로 풀리지 않습니다. Hobby와 Pro 체험판에서는 **AI 모델 학습 데이터 공유가 기본으로 켜져** 있으므로 첫 배포 전에 팀 설정에서 Opt-Out을 선택합니다. 학교 도메인이 검증된 Managed Team에서 만든 프로젝트는 팀 소유자가 관리하고 소유권을 가져갈 수 있어 생성할 팀도 먼저 확인합니다.'],
   ['서울 리전 icn1과 4.5 MB 본문 한도를 맞춥니다','새 프로젝트의 함수 기본 리전은 미국 워싱턴 D.C.(`iad1`)이며 Edge 런타임은 요청에 가까운 위치에서 실행됩니다. 서울 데이터베이스와 자주 통신하는 앱이라면 프로젝트 설정에서 **서울 연산 리전(`icn1`)**을 고르고 배포 요약에서 실제 리전을 확인합니다. Vercel Functions의 기본 요청 본문과 비스트리밍 응답 본문은 각각 4.5 MB까지입니다. 교실 태블릿의 큰 사진은 서버에서 권한을 확인한 뒤 스토리지로 직접 전송하게 합니다.']
  ],
  prompt:'Vercel Hobby에 배포할 Next.js 40분 퀴즈 앱의 서버 함수 구조를 설계해 주십시오. 함수 리전은 서울 icn1으로 맞추고, Fluid compute 5분 상한을 고려해 방 순번과 점수를 외부 저장소에 기록합니다. 재접속 시 지수 백오프와 무작위 지연, 참가 권한 확인으로 마지막 수신 순번 이후를 복구하며 같은 답안 ID는 한 번만 채점합니다. 5 MB 시험 이미지는 서버 인증과 반별 권한 검사 뒤 비공개 Blob으로 직접 전송하고, 두 창으로 5분 이상 진행해 상태 일치와 무단 요청 거부를 확인해 주십시오.',
  refs:[
   ['Vercel: Hobby 요금제와 포함량 (영어)','https://vercel.com/docs/plans/hobby'],
   ['Vercel: 공정 사용 지침과 팀 정지 (영어)','https://vercel.com/docs/limits/fair-use-guidelines'],
   ['Vercel: 이용 약관 (영어)','https://vercel.com/legal/terms'],
   ['Vercel: Functions 한도와 번들 크기 (영어)','https://vercel.com/docs/functions/limitations'],
   ['Vercel: Functions의 WebSocket 안내 (영어)','https://vercel.com/docs/functions/websockets'],
   ['Vercel: 글로벌 네트워크와 서울 리전 icn1 (영어)','https://vercel.com/docs/regions'],
   ['Next.js: 배포와 Verified Adapters (영어)','https://nextjs.org/docs/app/getting-started/deploying'],
   ['Cloudflare Workers: 정적 자산 과금 (영어)','https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/'],
   ['Vercel: 2026년 3월 약관과 AI 학습 Opt-Out (영어)','https://vercel.com/changelog/updates-to-terms-of-service-march-2026'],
   ['Vercel: 함수 리전 설정과 배포 요약 확인 (영어)','https://vercel.com/docs/functions/configuring-functions/region'],
   ['Vercel: Blob 클라이언트 직접 업로드 (영어)','https://vercel.com/docs/vercel-blob/client-upload'],
   ['Vercel: Fluid compute 요금과 팀 복구 절차 (영어)','https://vercel.com/docs/functions/usage-and-pricing']
  ],
  next:['nextjs','render','railway']
 },
 firebasehosting:{
  lead:'Firebase Hosting은 게임 파일을 올려 웹 주소로 공유하는 서비스입니다. 한 프로젝트에 올린 게임은 저장 공간과 전송량을 나눠 씁니다.',
  fit:'학생에게 방마다 다른 주소를 나눠 주는 게임에 잘 맞습니다. 첫 화면 파일 하나가 주소를 읽어 알맞은 방을 보여 줄 수 있습니다.',
  risk:'여러 반이 큰 영상을 거듭 받으면 무료 전송량을 넘길 수 있습니다. 영상과 그림을 따로 제공하려면 정적 파일 요청이 무료인 Cloudflare Workers도 검토합니다.',
  essay:[
   ['두 문서의 전송 기준이 다릅니다','Firebase 요금표는 Hosting 전송량을 하루 단위로, 사용량 안내는 월 단위로 적습니다. 하루 기준만 넘을 때도 사이트가 멈추는지는 두 문서에서 확인할 수 없습니다. 수업 전에 학생 기기로 한 판을 열어 실제로 받은 용량을 잽니다. 전송망에 이미 있던 파일도 학생에게 보내면 사용량에 들어갑니다.'],
   ['수업 안내문에는 정식 주소를 씁니다','검토용 주소는 처음 만든 날부터 기본 7일간 열립니다. 명령줄에서 `--expires`로 배포일부터 최대 30일까지 지정할 수 있습니다. 정식 채널은 만료되지 않습니다. 미리보기도 주소를 알면 열 수 있으므로 시험 자료에서 학생 이름을 뺍니다.']
  ],
  prompt:'Firebase Hosting에서 /room/blue를 직접 열면 파란 방이 보이게 해 주십시오. firebase.json에 있는 기존 규칙을 유지합니다. rewrites 마지막에 모든 경로에 일치하고 destination이 /index.html인 규칙을 추가합니다. 미리보기에서 방 주소를 새로 고쳐도 같은 방과 그림이 보이는지 확인해 주십시오.',
  refs:[
   ['Firebase: Hosting 사용량과 요금 (영어)','https://firebase.google.com/docs/hosting/usage-quotas-pricing'],
   ['Firebase: 제품별 요금표 (영어)','https://firebase.google.com/pricing'],
   ['Firebase: firebase.json 경로 설정 (영어)','https://firebase.google.com/docs/hosting/full-config'],
   ['Cloudflare Workers: 정적 파일 요청 과금 (영어)','https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/'],
   ['Firebase: 미리보기 채널과 보관 기간 (영어)','https://firebase.google.com/docs/hosting/manage-hosting-resources'],
   ['Firebase: 미리보기 주소 공유 (영어)','https://firebase.google.com/docs/hosting/test-preview-deploy']
  ],
  next:['firebase','baas','godot']
 },
 amplify:{
  lead:'AWS Amplify는 웹 앱을 배포하고 로그인과 데이터 저장을 함께 제공합니다. 무료 Basic은 전송량이나 요청 한도에 닿으면 사이트가 멈춥니다.',
  fit:'학생이 로그인해 지난 시간에 틀린 문제를 다시 푸는 앱에 맞습니다. Basic에 인증 기능과 PostgreSQL 데이터베이스가 들어 있습니다.',
  risk:'브라우저에 파일 처리 방법을 알려 주는 정보를 응답 헤더라고 합니다. 새 Amplify에 정적 파일만 올리면 이 값을 직접 정할 수 없으므로 필요한 경우 Next.js 설정을 씁니다.',
  essay:[
   ['무료 계정과 Basic의 기한을 구분합니다','Basic 자체에는 만료일이 없습니다. AWS 신규 고객은 가입할 때 크레딧 100달러를 받고, 활동에 따라 최대 100달러를 더 받을 수 있습니다. AWS 무료 계정은 가입 후 **6개월**이 지나거나 크레딧을 먼저 다 쓰면 무료 이용이 끝납니다.'],
   ['80% 알림이 오면 항목부터 봅니다','Amplify는 포함량의 50%, 80%, 100%에 도달할 때 알립니다. 전송량은 앞으로 학생들이 받을 파일 크기와 비교합니다. 호스팅 연산량이라면 미리보기 배포 횟수도 살핍니다. 미리보기를 만들 때와 서버가 화면을 그릴 때 같은 연산 한도를 쓰기 때문입니다.'],
   ['처음 배포할 때 로그인까지 시험합니다','코드를 저장소에 올려 첫 화면이 열려도 로그인과 점수 저장을 맡을 서버는 아직 없을 수 있습니다. 이 부분을 백엔드라고 합니다. 명령줄에서 `aws amplifygen3 deploy`를 처음 실행하면 백엔드가 생깁니다. 압축 파일로 올릴 때는 압축을 푼 뒤 한 파일이 100 MB, 합계가 1 GB를 넘지 않는지 살핍니다.']
  ],
  prompt:'새 AWS Amplify에 올릴 Next.js 퀴즈의 응답 헤더를 next.config.js에 설정해 주십시오. 조건이 필요한 규칙은 미들웨어로 옮깁니다. 빌드 경고와 실제 응답 헤더를 확인하고 별도 요금이 붙는 AWS 서비스 목록도 적어 주십시오.',
  refs:[
   ['AWS: Amplify 요금과 사용량 알림 (영어)','https://aws.amazon.com/amplify/pricing/'],
   ['AWS: 저장소 연결과 첫 배포 (영어)','https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html'],
   ['AWS: 프레임워크별 응답 헤더 (영어)','https://docs.aws.amazon.com/amplify/latest/userguide/custom-headers.html'],
   ['Amazon: 새 Amplify 발표 (영어)','https://www.aboutamazon.com/news/aws/what-is-aws-amplify'],
   ['AWS: 신규 계정과 무료 크레딧 (영어)','https://aws.amazon.com/free/free-tier-faqs/'],
   ['AWS: 기존 Amplify Hosting의 헤더 (영어)','https://docs.aws.amazon.com/amplify/hosting/userguide/custom-headers.html'],
   ['AWS: 무료 계정 플랜 종료 조건 (영어)','https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier.html'],
   ['AWS: 새 Amplify의 빌드 한도와 지역 (영어)','https://docs.aws.amazon.com/amplify/latest/userguide/quotas-chapter.html']
  ],
  next:['lambda','ec2','vercel']
 },
 azurestatic:{
  lead:'Azure Static Web Apps는 웹 화면과 채점 함수를 함께 제공합니다. 기본 로그인은 학교 밖 Microsoft 계정도 허용합니다.',
  fit:'Microsoft 계정으로 들어와 답안을 제출하는 퀴즈에 알맞습니다. 웹 요청을 받을 때 채점하는 함수는 Free에서도 붙일 수 있습니다.',
  risk:'Free에는 서비스 수준 보장 약정이 없습니다. 운영 보장이 필요하거나 기존 Azure Functions 앱을 연결하려면 Standard를 검토합니다.',
  essay:[
   ['학교 로그인과 교사 권한을 따로 정합니다','Microsoft 로그인 버튼은 `/.auth/login/aad`로 연결합니다. 이때 학생과 교사 모두 로그인한 사용자로 분류됩니다. `staticwebapp.config.json`에서 교사용 경로에 교사 역할을 요구하고, 정답을 보내는 함수에서도 역할을 확인합니다.'],
   ['퀴즈를 풀 학생에게 구독을 신청시키지 않습니다','퀴즈에 로그인하는 일과 Azure에 앱을 올릴 구독을 신청하는 일은 별개입니다. Azure for Students는 18세 이상으로, 인가받은 2년제 또는 4년제 대학에 전일제로 다니는 학생이 대상입니다.'],
   ['크기를 줄일지 미리보기를 정리할지 결정합니다','운영본 하나가 한도를 넘으면 게임 파일부터 줄입니다. 한 버전씩은 들어가는데 합계만 넘는다면 검토가 끝난 사본부터 정리합니다. Standard에서는 한 환경에 500 MB, 앱 전체에 2 GB까지 쓸 수 있습니다.']
  ],
  prompt:'Azure Static Web Apps에서 학교 조직으로 로그인을 제한하고 수업 자료는 승인된 참여자에게만 보여 주십시오. 교사만 정답을 읽거나 바꾸도록 서버에서 역할을 검사합니다. 미등록 계정은 로그인이 막히고, 초대받은 외부인은 승인 없이 자료를 볼 수 없으며, 학생은 정답을 고칠 수 없는지 시험해 주십시오.',
  refs:[
   ['Microsoft: Free와 Standard 비교 (영어)','https://learn.microsoft.com/en-us/azure/static-web-apps/plans'],
   ['Microsoft: 구독 및 앱 한도 (영어)','https://learn.microsoft.com/en-us/azure/static-web-apps/quotas'],
   ['Microsoft: 경로와 역할 설정 (영어)','https://learn.microsoft.com/en-us/azure/static-web-apps/configuration'],
   ['Microsoft: Microsoft 계정 로그인 (영어)','https://learn.microsoft.com/en-us/azure/static-web-apps/authentication-authorization'],
   ['Microsoft: 학교 조직으로 로그인 제한 (영어)','https://learn.microsoft.com/en-us/azure/static-web-apps/authentication-custom'],
   ['Microsoft: 전송 한도 초과 시 처리 (영어)','https://azure.microsoft.com/en-us/pricing/details/app-service/static/'],
   ['Microsoft: Azure for Students 자격 (영어)','https://azure.microsoft.com/en-us/pricing/offers/ms-azr-0170p/'],
   ['Microsoft: 단일 조직의 게스트 계정 (영어)','https://learn.microsoft.com/en-us/entra/identity-platform/single-and-multi-tenant-apps']
  ],
  next:['faas','netlify','githubpages']
 },
 faas:{
  lead:'FaaS는 답안 제출처럼 정해 둔 일이 생길 때만 짧은 코드인 함수를 실행합니다. 다음 채점에도 필요한 점수는 함수 밖에 남깁니다.',
  fit:'게임이 끝날 때 한 번 답안을 검사하고 결과를 돌려주면 되는 앱에 맞습니다. 요청이 없을 때는 연산 비용을 받지 않는 종량제라면 쉬는 시간에 채점 비용이 들지 않습니다.',
  risk:'30명이 40분 내내 같은 방에서 대전할 때는 매 순간 누구 차례인지 알아야 합니다. 순서를 서버 메모리에만 두려면 방을 전담할 서버를 따로 운영합니다.',
  essay:[
   ['다음 학생이 접속할 때 무엇이 남아야 할지 정합니다','교사가 혼자 시험할 때는 함수 안의 점수 목록이 다음 판에도 그대로 보일 수 있습니다. 앞선 요청을 처리한 환경에서 다음 함수도 실행되면 그렇습니다. 하지만 Cloudflare Workers에서는 다음 요청이 **같은 실행 환경에 도착한다는 보장이 없습니다**. 한 문제의 정답 여부만 돌려주면 그 자리에서 계산을 끝냅니다. 반 전체의 누적 순위가 필요하면 채점할 때마다 공용 저장소에 기록하고 순위표도 그곳에서 읽습니다.'],
   ['힌트를 기다리는 시간까지 재 봅니다','AI 힌트를 받는 동안 함수가 직접 계산하는 시간은 짧아도 학생은 오래 기다릴 수 있습니다. Workers는 외부 응답을 기다리는 시간을 연산 장치인 CPU의 사용 시간에서 뺍니다. 반면 AWS Lambda의 일반 이벤트 함수는 기본 설정에서 **시작 후 3초**가 지나면 멈춥니다. 30명이 한 번씩 요청해 외부 응답만 각각 4초를 기다린다면 30건 모두 제한을 넘습니다. 외부 응답을 기다릴 시간을 더 짧게 정해 함수가 멈추기 전에 학생에게 실패를 알립니다.']
  ],
  prompt:'게임이 끝나면 답안을 서버의 함수로 채점해 주십시오. 처음 만든 제출 번호를 재전송할 때도 씁니다. 서버가 확인한 학생과 과제, 제출 번호를 한 묶음으로 삼아 데이터베이스에 한 번만 저장합니다. 같은 묶음에 다른 답안이 오면 거절하고, 같은 답안이면 본인에게만 기존 결과를 보여 줍니다. 동시에 같은 답안을 두 번 보내도 한 건만 남고, 다른 학생이 같은 번호를 써도 앞 학생의 결과가 보이지 않는지 시험해 주십시오.',
  refs:[
   ['Cloudflare: 함수를 실행하는 때와 비용 (영어)','https://www.cloudflare.com/learning/serverless/glossary/function-as-a-service-faas/'],
   ['Cloudflare: 요청을 처리할 실행 환경 (영어)','https://developers.cloudflare.com/workers/reference/how-workers-works/'],
   ['Amazon Web Services: Lambda 실행 환경의 수명 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html'],
   ['Amazon Web Services: 이벤트 재시도와 중복 처리 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html'],
   ['Cloudflare: CPU 시간에 포함되는 작업 (영어)','https://developers.cloudflare.com/workers/platform/limits/'],
   ['Amazon Web Services: 일반 이벤트 함수의 시간 제한 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html'],
   ['Microsoft: 서버 앱을 배포하는 PaaS (영어)','https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-paas']
  ],
  next:['cloudflareworkers','lambda','serverapi']
 },
 cloudflareworkers:{
  lead:'웹 게임에서 답안을 보내면 Cloudflare의 서버에서 채점 코드를 실행합니다. 무료로 쓸 수 있는 계산 시간은 요청 한 건에 10밀리초입니다.',
  fit:'학생 기기에 비밀 키를 보내지 않고 외부 AI에 채점을 맡길 때 고릅니다. 공개할 게임 파일은 그대로 내려보내고 답안을 받을 때만 서버 코드인 Worker를 실행할 수 있습니다.',
  risk:'제출한 그림을 변환하거나 PDF를 만드는 데 매번 10밀리초 넘게 계산해야 한다면 무료 요금제로는 어렵습니다. 계산을 줄인 뒤에도 한도를 넘으면 Paid의 실행 제한과 비용을 비교합니다.',
  essay:[
   ['점수판을 얼마나 자주 읽는지부터 셉니다','학생이 누른 제출 버튼만 세면 실제 요청 수를 놓칠 수 있습니다. 점수판이 바뀌었는지 매초 서버에 묻도록 만들면 학생이 가만히 있어도 요청이 쌓입니다. Free의 하루 요청 수는 **한국 시간 오전 9시**에 0으로 돌아갑니다. 이날 오전 9시부터 다음 날 오전 9시 직전까지 수업하는 반들의 요청을 합칩니다. 같은 계정의 다른 Worker가 받은 요청도 더합니다.'],
   ['그림을 보내는 경로와 답안을 받는 경로를 나눕니다','공개 그림과 게임 화면을 정적 파일로 직접 보내면 요청 수에 제한이 없고 무료입니다. 같은 그림도 Worker를 먼저 실행하도록 설정하면 요청 수에 들어갑니다. **Workers Caching**을 켜면 이전 응답을 저장해 두었다가 그대로 보낼 때도 Worker를 호출할 때와 같은 요청 단가를 적용합니다. 그림은 직접 보내되 학생별 결과를 읽는 경로에는 권한 검사를 남깁니다.'],
   ['학생이 기다린 시간과 서버가 계산한 시간을 나눠 봅니다','연산 장치인 CPU가 답안 형식을 검사하거나 결과를 변환하는 시간은 한도에 들어갑니다. 반면 **외부 AI의 응답을 기다리는 시간**은 빠집니다. 학생이 답을 늦게 받더라도 CPU 사용 시간이 짧다면 외부 응답에 걸린 시간을 따로 재 봅니다. 외부 AI 사용료도 Workers 요금과 별도로 계산합니다.'],
   ['유료로 옮길 때는 두 가지 사용량을 따집니다','Paid의 Standard 요금에는 매달 요청 1,000만 건과 CPU 사용 시간 3,000만 밀리초가 포함됩니다. 초과분은 요청 100만 건당 $0.30, CPU 사용 시간 100만 밀리초당 $0.02입니다. Workers 자체의 데이터 전송에는 추가 요금이 없습니다. 점수나 첨부 파일을 **별도 저장소**에 남기면 그 제품의 비용도 확인합니다.']
  ],
  prompt:'Cloudflare Workers에서 게임 화면과 그림은 정적 파일로 직접 보내고 /api/grade에서만 채점 코드를 실행해 주십시오. 학생의 신원과 반, 남은 요청 횟수를 확인한 뒤에만 채점합니다. 실제 AI 대신 시험 응답을 씁니다. 공개 그림을 읽을 때 Worker가 실행되지 않고, 권한 없는 학생의 채점 요청은 거절되는지 확인해 주십시오. 답안 하나를 처리할 때 CPU 시간과 전체 응답 시간을 따로 재고 배포는 하지 마십시오.',
  refs:[
   ['Cloudflare: 무료·유료 요금과 캐시 요청 (영어)','https://developers.cloudflare.com/workers/platform/pricing/'],
   ['Cloudflare: 요청·연산·메모리 한도와 오류 (영어)','https://developers.cloudflare.com/workers/platform/limits/'],
   ['Cloudflare: KV 사용 한도 (영어)','https://developers.cloudflare.com/kv/platform/limits/'],
   ['Cloudflare: 정적 파일 요청과 초과 시 응답 (영어)','https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/'],
   ['Cloudflare: 명령줄에서 첫 Worker 실행 (영어)','https://developers.cloudflare.com/workers/get-started/guide/'],
   ['Cloudflare: Secrets로 비밀 키 보관 (영어)','https://developers.cloudflare.com/workers/configuration/secrets/'],
   ['Cloudflare: Node.js 기능 지원 범위 (영어)','https://developers.cloudflare.com/workers/runtime-apis/nodejs/'],
   ['Cloudflare: 지출 한도의 적용 범위 (영어)','https://developers.cloudflare.com/workers/platform/spend-management/']
  ],
  howto:{
   steps:[
    ['내 컴퓨터에서 예제를 엽니다','명령창에서 npm create cloudflare@latest -- my-first-worker를 실행합니다. Hello World에서 Worker only를 골라 예제를 만듭니다. my-first-worker 폴더로 이동해 개발 도구인 Wrangler를 npx wrangler dev로 실행합니다.'],
    ['예제에서 채점 결과를 표시합니다','브라우저에서 http://localhost:8787을 열고 예제 문구를 확인합니다. 예제 문구 대신 가상의 채점 결과를 보내도록 코드를 바꾼 뒤 새로고침합니다.'],
    ['비밀 키를 읽을 곳을 지정합니다','서버 코드에서만 Secrets의 AI_API_KEY를 읽도록 정합니다. 일반 설정인 vars에는 키를 넣지 않습니다. 이 단계에서는 실제 키 없이 시험 응답을 씁니다.'],
    ['배포가 승인된 경우에만 학교에서 확인합니다','npx wrangler deploy가 출력한 주소를 학교 기기에서 엽니다. 같은 시험 답안을 보내고 내 컴퓨터에서 본 결과와 비교합니다.']
   ],
   done:'같은 시험 답안에 같은 결과가 나오고 학생이 받은 코드와 응답, 서버 기록에 비밀 키가 보이지 않습니다.',
   traps:[
    ['채점 버튼을 누르면 Error 1102가 뜹니다','계산 시간이나 메모리 한도를 넘으면 같은 오류가 뜰 수 있습니다.'],
    ['게임 첫 화면의 그림까지 429 오류로 열리지 않습니다','공개 그림을 보내기 전에 Worker를 실행하도록 설정하면 일일 한도가 그림에도 적용됩니다.'],
    ['다른 시험 앱을 돌린 뒤 수업용 주소에도 1103이 뜹니다','계정 전체에 적용한 Workers 지출 한도로 차단됐을 수 있습니다.'],
    ['Node.js에서 되던 기능에 [unenv] ... is not implemented yet!가 뜹니다','가져올 수 있는 모듈 중에도 실제로 작동하지 않는 기능이 있습니다.']
   ]
  },
  next:['faas','lambda','paas']
 },
 lambda:{
  lead:'사진을 올리면 AWS가 미리보기를 만드는 함수를 실행합니다. 무료 한도는 함수를 부른 횟수와 메모리 크기에 실행 시간을 곱한 값으로 나뉩니다.',
  fit:'AWS의 파일 저장소인 S3에 학생이 작품을 내면 곧바로 작은 사진도 만들고 싶을 때 고릅니다. 원본을 받는 경로에만 함수를 연결하면 완성한 미리보기를 다시 처리하는 일을 막을 수 있습니다.',
  risk:'한 서버가 수업 내내 대전 방을 열고 참가자 순서를 기억해야 한다면 함수의 메모리에만 맡기기 어렵습니다. 방을 계속 운영할 서버를 쓰거나 진행 상황을 별도 저장소에 둡니다.',
  essay:[
   ['월 무료량이 남아도 계정이 먼저 만료될 수 있습니다','Lambda의 월 무료량과 신규 AWS 계정의 무료 이용 기간은 따로 계산합니다. Free account plan은 가입한 지 6개월이 되거나 크레딧을 다 쓰면 끝납니다. **둘 중 먼저 오는 날**에 계정이 자동으로 닫히면 자료에 접근할 수 없습니다. AWS는 90일간 보관한 뒤 계정과 관련 자원을 영구 삭제합니다. 다음 학기에 다시 볼 작품은 계정이 닫히기 전에 옮깁니다.'],
   ['첫 사진만 늦다면 준비 시간을 봅니다','함수를 새 환경에서 처음 실행할 때는 코드와 필요한 도구를 불러옵니다. 실행 기록을 모아 보여 주는 CloudWatch에서 REPORT 줄을 찾습니다. **Init Duration**이 첫 실행을 준비하는 데 걸린 시간입니다. 사진 처리에 쓰지 않는 도구를 빼고 새 환경에서 여러 번 비교합니다. 미리 실행 환경을 준비하는 Provisioned Concurrency를 켜면 그 함수는 무료 사용량에서 제외됩니다. 켜 둔 시간은 5분 단위로 올려 계산합니다.'],
   ['한꺼번에 들어오는 작품 수를 셉니다','반 전체가 한꺼번에 작품을 낼 때는 한 달 총량과 별개로 **동시 실행 한도**를 봅니다. 새 계정은 동시 실행과 메모리 한도가 낮게 시작하므로 Service Quotas에서 실제 값을 확인합니다. 큰 사진을 처리할 때는 메모리를 늘리면 그에 비례해 계산 능력도 늘어납니다. 같은 사진으로 메모리 설정을 바꿔 보며 처리 시간과 연산량을 함께 비교합니다.']
  ],
  prompt:'S3의 uploads/에 새로 올린 시험 사진만 처리하는 Lambda 함수와 알림 조건을 작성해 주십시오. 제출마다 원본에 다른 이름을 붙입니다. 원본 이름을 기준으로 미리보기 이름을 정하고 비공개 경로인 thumbs/에 저장합니다. 같은 이름의 결과 파일이 없을 때만 새로 씁니다. 같은 알림을 동시에 두 번 보내도 미리보기가 하나만 남고, 다른 사진은 따로 저장되는지 시험해 주십시오. 결과 파일이 함수를 다시 부르지 않는지도 확인하고 실제 배포는 하지 마십시오.',
  refs:[
   ['AWS: S3 업로드 알림과 입력 경로 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/with-s3.html'],
   ['AWS: 이벤트 함수 무료량과 사전 준비 비용 (영어)','https://aws.amazon.com/lambda/pricing/'],
   ['AWS: 무료 계정 만료와 유료 전환 (영어)','https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html'],
   ['AWS: 메모리·호출 크기·동시 실행 한도 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html'],
   ['AWS: 첫 실행과 시간 초과 기록 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html'],
   ['AWS: 이벤트 함수의 실행 시간 설정 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html'],
   ['AWS: 반복 호출 차단과 중복 기록 방지 (영어)','https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html']
  ],
  next:['faas','cloudflareworkers','paas']
 },
 paas:{
  lead:'직접 만든 서버 앱을 올리고 운영체제 관리는 서비스에 맡기는 방식이 PaaS입니다. 학생 기록을 어디에 두고 누구에게 보여 줄지는 학교가 정합니다.',
  fit:'참가자의 순서를 정해 주는 게임 서버가 이미 있다면 PaaS를 검토합니다. 교사는 게임 규칙이 바뀔 때 앱을 고쳐 배포하고, 서비스 제공자는 앱을 실행할 환경을 관리합니다.',
  risk:'학생 기기의 브라우저에서 게임이 전부 돌아가면 따로 실행할 서버 코드가 없습니다. 이때는 파일만 올려 두는 정적 게시 방식을 고릅니다.',
  essay:[
   ['서버 관리를 맡겨도 교사가 확인할 일이 남습니다','예를 들어 Render는 서버의 운영체제에 필요한 업데이트를 적용합니다. 반면 점수판에서 누가 어느 반의 기록을 볼 수 있는지는 앱을 만든 쪽에서 정합니다. **데이터베이스 비밀번호**도 직접 관리합니다. 학생에게 내려보내는 코드와 소스 저장소에 비밀번호가 들어 있지 않은지 배포 전에 확인합니다.'],
   ['한 판이 끝날 때까지 연결을 유지할 수 있는지 봅니다','WebSocket은 학생 기기와 서버가 연결을 유지하면서 양쪽에서 메시지를 보낼 수 있게 합니다. 이를 지원하는 곳이라도 **연결 한 번에 허용하는 시간**은 다릅니다. Cloud Run은 일반 웹 요청과 같은 시간 제한을 두고, Railway는 그 제한에서 WebSocket을 제외합니다. 어느 쪽이든 서버가 다시 시작하면 학생이 원래 방과 차례를 찾을 수 있게 만듭니다.'],
   ['두 번째 반이 들어오는 시각에 맞춰 시험합니다','Render의 무료 웹 서비스는 15분 동안 들어오는 통신이 없으면 잠듭니다. 이미 연결된 학생이 보낸 메시지도 셉니다. 수업이 끝난 뒤에도 메시지가 오갔다면 **서버가 마지막으로 메시지를 받은 시각**부터 계산합니다. 잠든 서버는 새 요청이 오면 깨어나는 데 약 1분이 걸립니다. 실제 쉬는 시간만큼 비워 둔 뒤 다음 반의 첫 학생이 언제 입장할 수 있는지 재 봅니다.']
  ],
  prompt:'우리 게임에서 브라우저만으로 끝나는 일과 서버가 맡는 일을 구분해 주십시오. 서버 앱이 필요하면 30명씩 여섯 반이 40분씩 게임을 할 때 쓸 수 있는 PaaS 후보를 비교합니다. 쉬는 시간에 잠드는 조건, 한 연결이 유지되는 시간, 기록을 남길 곳, 무료 사용분이 끝나면 생기는 일을 공식 문서와 함께 적어 주십시오. 문서에 없는 조건은 미확인으로 남기고, 배포 없이 재접속과 기록 복구 시험 방법을 제시해 주십시오.',
  refs:[
   ['Microsoft Learn: 운영체제와 데이터 관리 책임 (영어)','https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility'],
   ['Microsoft Azure: 앱 배포와 실행 환경 관리 (영어)','https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-paas'],
   ['Render: 운영체제 업데이트와 비밀값 보호 (영어)','https://render.com/docs/shared-responsibility-model'],
   ['Railway: 서버 없이 게시하는 정적 사이트 (영어)','https://docs.railway.com/pricing/free-plan'],
   ['Google Cloud: 실시간 연결의 시간 제한 (영어)','https://docs.cloud.google.com/run/docs/triggering/websockets'],
   ['Railway: WebSocket에 적용하지 않는 제한 (영어)','https://docs.railway.com/networking/public-networking/specs-and-limits'],
   ['Render: 무료 웹 서비스의 휴면과 파일 보관 (영어)','https://render.com/docs/free'],
   ['Google Cloud: 알림 전용 예산의 범위 (영어)','https://docs.cloud.google.com/billing/docs/how-to/budgets']
  ],
  next:['cloudrun','render','flyio']
 },
 saas:{
  lead:'SaaS는 업체가 만들어 운영하는 앱에서 필요한 설정만 바꿔 쓰는 방식입니다. 원하는 채점 규칙을 설정에서 고를 수 있는지부터 봅니다.',
  fit:'설문이나 퀴즈 도구에서 문제를 내고 결과를 받는 것만으로 수업을 마칠 수 있을 때 고릅니다. 학교 기기에서 시험 문제를 풀고 학기 말에 필요한 형식으로 결과를 내려받아 봅니다.',
  risk:'모둠 점수를 합산하는 규칙이 설정에 없으면 원하는 방식으로 채점하기 어렵습니다. 직접 짠 채점 코드를 올리고 서버 관리를 맡기는 PaaS도 검토합니다.',
  essay:[
   ['한 문제로 채점부터 기록 보관까지 시험합니다','가상의 모둠이 낸 답에 몇 점을 줄지 미리 정하고, 퀴즈 도구의 채점 결과와 비교합니다. 점수가 맞으면 결과 파일도 내려받아 열어 봅니다. 업체가 자료를 백업해 두더라도 **교사가 어떤 형식으로 받을 수 있는지**는 쓸 제품과 요금제에서 따로 확인합니다.'],
   ['교사 혼자 쓸 때와 학생이 참여할 때를 구분합니다','교육부 안내에 따르면 교사가 학생 개인정보를 처리하지 않고 수업 준비에만 쓰는 도구는 심의 대상에서 빠집니다. 학생이 참여한다면 **가입 절차가 없어도** 학교 담당자와 심의 대상인지 확인합니다. 학생 개인정보를 처리하는지가 한 가지 기준입니다. 교과 성취기준과 관련된 콘텐츠를 담고 학교 교육과정 운영을 돕기 위해 개발·보급됐는지도 별도 기준입니다. 둘 중 하나라도 해당하는 학습지원 소프트웨어를 학교장이 교육 자료로 선정할 때는 학교운영위원회 심의를 거칩니다.']
  ],
  prompt:'우리 수업의 채점 규칙을 퀴즈 도구의 설정으로 구현할 수 있는 부분과 직접 만들어야 할 부분으로 나눠 주십시오. 가상 답안으로 예상 점수와 결과 파일을 확인할 방법도 적어 주십시오. 교사 준비용과 학생 참여용을 구분하고 공식 약관과 개인정보 처리방침에서 학교가 확인할 대목을 찾아 주십시오. 근거를 찾지 못한 항목은 미확인으로 남기고 학생 가입이나 자료 입력은 진행하지 마십시오.',
  refs:[
   ['NIST: SaaS에서 이용자가 바꿀 수 있는 범위 (영어)','https://csrc.nist.gov/glossary/term/software_as_a_service'],
   ['Microsoft: 앱 유지 관리와 백업 (영어)','https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-saas'],
   ['Microsoft: 직접 만든 앱의 배포 (영어)','https://azure.microsoft.com/en-us/resources/cloud-computing-dictionary/what-is-paas'],
   ['교육부: 학습지원 소프트웨어 선정 기준 (한국어)','https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105007&lev=0&m=020402&opType=N&page=1&s=moe&searchType=null&statusYN=W'],
   ['법제처 국가법령정보센터: 초·중등교육법 제29조의2 (한국어)','https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=286065&lsId=000900&chrClsCd=010202&urlMode=lsInfoR&viewCls=lsInfoR&efYd=20261120&vSct=&ancYnChk=0'],
   ['법제처 국가법령정보센터: 개인정보 보호법의 개인정보 정의 (한국어)','https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=283839&lsId=011357&chrClsCd=010202&urlMode=lsInfoR&viewCls=lsInfoR&efYd=20260911&vSct=&ancYnChk=0']
  ],
  next:['faas','cloudflareworkers','lambda']
 },
 cloudrun:{
  lead:'서버 코드와 실행에 필요한 프로그램을 컨테이너라는 한 묶음으로 올립니다. 실시간 게임에서 연결이 하나라도 열려 있으면 해당 서버에 사용료가 붙습니다.',
  fit:'이미 만든 Python 채점 서버에 수업 시간에만 답안이 몰릴 때 고릅니다. Cloud Run은 요청량에 맞춰 서버 수를 늘리고 한가할 때는 모두 멈출 수 있습니다.',
  risk:'프로젝트에서 Google Cloud 결제를 활성화할 수 없으면 Cloud Run에 배포할 수 없습니다. 브라우저만으로 실행되는 게임은 학교에서 허용한 정적 게시 방식으로 화면과 파일을 올립니다.',
  essay:[
   ['쉬는 시간에 마지막 연결도 닫혔는지 봅니다','실시간 퀴즈는 학생과 서버가 연결을 유지하며 답과 점수를 주고받는 WebSocket을 쓸 수 있습니다. 한 학생만 방을 나가지 않고 연결을 유지해도 **쉬는 시간까지** 요금 계산에 들어갑니다. 반면 채점할 때만 요청을 보내는 앱은 수업 중에도 서버가 쉴 수 있습니다. 한 반의 요청 수가 같아도 두 게임의 사용료가 달라지는 이유입니다.'],
   ['첫 입장이 느릴 때만 대기 서버를 검토합니다','Cloud Run에서 실행 중인 서버 하나를 인스턴스라고 합니다. 수업이 끝난 직후에는 인스턴스가 잠시 남아 있을 수 있습니다. **인스턴스가 0개일 때** 처음 게임을 열어 보고 곧바로 한 번 더 엽니다. 두 번의 응답 시간에 얼마나 차이가 나는지 봅니다. 한 대를 미리 켜 두면 요청을 받지 않는 밤과 주말에도 대기 요금이 붙습니다.'],
   ['서울에 올릴 때는 항목별로 단가를 확인합니다','서울은 Tier 2 요금 지역이고 도쿄와 오사카는 Tier 1입니다. 무료 혜택은 **Tier 1 단가로 계산한 금액**을 빼는 방식입니다. 서울에서 쓸 수 있는 양은 요청과 연산, 메모리 단가를 각각 대조해 판단합니다. 반별로 프로젝트를 나눠도 결제 계정이 같으면 월 무료량을 함께 씁니다.']
  ],
  prompt:'Cloud Run에서 40분간 진행할 실시간 퀴즈 서버를 검토해 주십시오. 0.0.0.0에서 PORT에 지정된 포트로 요청을 받고, 참가자의 반과 점수는 컨테이너 밖에 저장합니다. 시험용 요청 제한을 60초로 두고 연결이 끊기면 다시 접속해 반을 확인합니다. 다른 서버에 연결돼도 같은 문제부터 이어지는지, 답을 다시 보내도 점수가 한 번만 오르는지 시험해 주십시오. 시험을 마치면 원래 시간 제한을 복원합니다.',
  refs:[
   ['Google Cloud: 요청 기반 요금과 무료 할인 (영어)','https://cloud.google.com/run/pricing'],
   ['Google Cloud: 지역별 요금 구분 (영어)','https://docs.cloud.google.com/run/docs/locations'],
   ['Google Cloud: 최소 인스턴스와 대기 요금 (영어)','https://docs.cloud.google.com/run/docs/configuring/min-instances'],
   ['Google Cloud: 요청에 따른 서버 수 조절 (영어)','https://docs.cloud.google.com/run/docs/about-instance-autoscaling'],
   ['Google Cloud: WebSocket의 시간 제한과 과금 (영어)','https://docs.cloud.google.com/run/docs/triggering/websockets'],
   ['Google Cloud: 컨테이너의 수신 포트와 파일 보관 (영어)','https://docs.cloud.google.com/run/docs/container-contract'],
   ['Google Cloud: 지출 상한의 범위와 반영 시차 (영어)','https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps'],
   ['Google Cloud: Python 서비스의 배포 조건 (영어)','https://docs.cloud.google.com/run/docs/quickstarts/build-and-deploy/deploy-python-service']
  ],
  next:['paas','render','flyio']
 },
 render:{
  lead:'Git 저장소를 연결하면 웹 서버와 데이터베이스를 대신 실행해 줍니다. 무료 서버는 15분 동안 요청이 없으면 잠듭니다.',
  fit:'서버 코드가 든 시제품을 여섯 반이 번갈아 시험할 때 고릅니다. 잠든 서버가 다시 켜지는 약 1분을 기다릴 수 있어야 합니다.',
  risk:'무료 데이터베이스는 만든 지 30일이면 만료되고, 서버 안에 저장한 파일은 다시 시작할 때 사라집니다. 학기 내내 쓸 기록은 다른 곳에 보관합니다.',
  essay:[
   ['요금제가 두 겹입니다','Render에는 워크스페이스 요금제와 서비스마다 고르는 Compute Plan이 따로 있습니다. 워크스페이스를 Pro로 올려도 **무료 웹 서버는 그대로 잠듭니다**. 잠들지 않게 하려면 그 서버 하나의 Compute Plan을 바꿉니다. 메모리 512 MB 서버가 월 $7입니다. 설정의 Build Pipeline에서 정하는 비용 한도는 빌드에만 적용되고, 전송 요금은 따로 셉니다.'],
   ['실시간 수업이 끊기는 순간','WebSocket 연결에 고정된 시간 제한은 없습니다. 다만 새로 배포하면 서버가 교체되면서 **연결이 닫힙니다**. 수업 중에는 배포하지 않고, 끊긴 기기는 간격을 늘려 가며 다시 접속하게 만듭니다. 고를 수 있는 지역 가운데 아시아는 Singapore 한 곳이므로 학교에서 응답 시간을 먼저 재 봅니다. 30명에게 같은 메시지를 보내면 전송량도 30배로 셉니다.'],
   ['기록을 둘 곳부터 정합니다','무료 Postgres는 30일이 지나면 접속이 막힙니다. 그 뒤 14일 안에 유료로 바꾸지 않으면 **데이터와 함께 삭제**됩니다. 무료 Key Value는 다시 시작할 때마다 비워집니다. 무료 구성은 한 단원을 시험하는 데 쓰고, 학기 기록은 만료 기한이 없는 저장소에 둡니다.']
  ],
  prompt:'Render에 정적 시작 화면과 무료 웹 API를 따로 배포해 주십시오. API가 응답하기 전에는 \'연결 중\'이라고 보여 주고 제출 버튼을 잠급니다. 점수는 서버 파일이 아니라 외부 데이터베이스에 저장하고, 제출 번호가 같으면 한 번만 기록합니다. WebSocket이 끊기면 간격을 늘려 가며 다시 접속하고, 데이터베이스에서 방 상태를 읽어 이어 갑니다.',
  refs:[
   ['Render: 무료 인스턴스 (영어)','https://render.com/docs/free'],
   ['Render: 전송량과 초과 요금 (영어)','https://render.com/docs/outbound-bandwidth'],
   ['Render: WebSocket (영어)','https://render.com/docs/websocket'],
   ['Render: 지역 (영어)','https://render.com/docs/regions'],
   ['Render: 빌드 시간과 비용 한도 (영어)','https://render.com/docs/build-pipeline'],
   ['Render: 요금표 (영어)','https://render.com/pricing#services']
  ],
  next:['paas','cloudrun','flyio']
 },
 flyio:{
  lead:'서버를 돌릴 가상 컴퓨터를 어느 지역에 몇 대 둘지 정합니다. 카드 없이 체험하면 서버가 연속 5분 동안 실행된 뒤 게임 도중에도 멈춥니다.',
  fit:'쉬는 시간에는 서버를 꺼 두고 다음 반이 접속할 때 다시 켜도 되는 게임에 맞습니다. 가상 컴퓨터인 머신이 멈춰 있는 동안에는 연산과 메모리 요금이 붙지 않습니다.',
  risk:'무료 사용분을 다 쓰는 순간 서버가 멈춰야 한다면 카드가 연결된 Fly.io Free는 피합니다. 한도를 다 쓰면 다음 결제 주기까지 서비스를 멈추는 Railway Free를 비교합니다.',
  essay:[
   ['카드를 추가한 뒤에는 잔액을 살핍니다','카드를 추가해도 요금제 이름은 Free로 남습니다. 월 사용분을 다 쓰기 전에 비용을 살피려면 Billing에서 Spend Alert를 설정합니다. $4로 정하면 무료 사용분을 빼기 전 금액이 $3.60과 $4에 닿을 때 각각 메일을 보냅니다. Spend Alert는 **메일만 보내고 서버는 멈추지 않습니다**. 메일이 오기 전에 사용액이 알림 기준을 넘을 수 있습니다. 2026년 12월 9일 이후에 만든 조직은 청구 기준에 이르면 월중에도 결제될 수 있습니다.'],
   ['첫 화면과 점수판이 뜨는 시간을 따로 잽니다','도쿄 지역 코드인 nrt를 골랐다면 학교 기기에서 첫 접속을 시험합니다. Fly.io 문서의 예를 보면 멈춘 앱을 새로 시작하는 데 약 2초 이상, 일시 중지한 앱을 재개하는 데 수백 밀리초가 걸립니다. 학생은 **자기 방과 점수**가 보일 때까지 기다립니다. 첫 화면이 열린 뒤 점수가 뜨기까지 걸린 시간도 재 봅니다.'],
   ['시험용 앱은 한 대로 시작할 수 있습니다','무료 요금제 안내에 따르면 기본 배포 명령인 fly deploy는 앱 하나에 머신 두 대를 만듭니다. 서버가 멈추면 잠시 시험을 중단해도 되는 새 앱은 **fly deploy --ha=false**로 처음부터 한 대만 만듭니다. 이미 올린 앱은 대시보드에서 실제 머신 수를 확인합니다.']
  ],
  prompt:'Fly.io에서 매달 $5를 다 쓰면 서버가 반드시 멈춰야 합니다. 카드가 연결된 Free의 요금제 전환 조건과 Spend Alert의 동작을 대조해 주십시오. 이 조건을 지킬 수 없으면 배포하지 말고, 한 대만 실행해도 남는 저장 비용과 학생 기기로 보내는 파일의 전송 비용을 따로 계산해 주십시오.',
  refs:[
   ['Fly.io: 카드 등록 전후의 Free 조건 (영어)','https://docs.fly.io/about/free-plan'],
   ['Fly.io: 저장 공간과 인터넷 전송 단가 (영어)','https://docs.fly.io/about/pricing'],
   ['Fly.io: 지출 알림과 청구 시점 (영어)','https://docs.fly.io/about/billing'],
   ['Fly.io: 머신 자동 정지와 재시작 (영어)','https://docs.fly.io/launch/autostop-autostart'],
   ['Fly.io: 볼륨 연결과 복제 (영어)','https://docs.fly.io/volumes/overview'],
   ['Fly.io: 배포 지역 코드 (영어)','https://docs.fly.io/reference/regions'],
   ['Railway: 무료 사용분 소진 시 정지 (영어)','https://docs.railway.com/pricing/free-plan']
  ],
  next:['paas','cloudrun','render']
 },
 railway:{
  lead:'게임 서버와 데이터베이스를 같은 프로젝트에 올려 운영합니다. Free에서는 매달 $5 사용분을 다 쓰면 서버가 멈춥니다.',
  fit:'모둠이 차례를 기다리는 동안에도 게임 방과 연결을 유지하려면 Railway를 검토합니다. 학생 기기와 서버가 연결을 열어 두는 WebSocket에는 일반 웹 요청의 시간 제한이 적용되지 않습니다.',
  risk:'Free에서는 서버가 잠들 수 있고, 저장용 디스크를 붙이지 않은 서버의 위치는 Railway가 정합니다. 계속 켜 두거나 지역을 직접 고르려면 Hobby를 검토합니다.',
  essay:[
   ['체험이 끝나면 다시 배포합니다','새 계정의 무료 체험인 Trial은 처음 받은 $5를 다 쓰거나 30일이 지나면 끝납니다. 서버가 멈추면 Plans에서 Free나 Hobby를 고르고 **다시 배포**합니다. 서버에 붙이는 저장용 디스크를 볼륨이라고 합니다. Railway는 체험 크레딧이 만료되고 30일이 지나면 Trial 계정으로 만든 볼륨을 삭제합니다. 만료 전에 기록을 내보내고 복원해 봅니다. 반면 Free에서 그달 사용분을 다 써서 멈춘 경우에는 볼륨과 파일 보관함의 자료가 남습니다.'],
   ['외부 연결은 따로 시험합니다','제한 체험인 Limited Trial에서도 코드와 데이터베이스, 파일 보관함을 배포할 수 있습니다. 다만 **서버가 외부로 보내는 통신**에 제약이 있고 통신에 쓰는 포트도 일부만 열립니다. 게임 화면이 열려도 외부 AI에 힌트를 요청하는 단계에서 막힐 수 있습니다. railway.com/verify에서 GitHub 계정으로 검증을 신청하고 실제 힌트 요청까지 시험합니다.'],
   ['알림을 받을 금액과 서버를 멈출 금액을 나눕니다','Free에서는 서버가 깨어 있는 시간을 **분 단위**로 계산하고, 밖으로 보낸 데이터는 GB 단위로 셉니다. Hobby에서는 관리자가 Workspace Usage에서 Set Usage Limits를 엽니다. Compute Usage에서 Custom email alert로 메일을 받을 금액을 정합니다. 서버를 멈출 금액은 Hard limit에 따로 넣습니다. 서버가 멈춰도 Railway Agent는 쓸 수 있으므로 Agent Usage 한도는 따로 확인합니다.']
  ],
  prompt:'Railway의 정적 Website에 대기 화면을 두고 게임 서버의 상태를 조회해 주십시오. 502가 뜨면 상태 조회만 2초 간격으로 최대 5회 반복합니다. 계속 실패하면 다시 시도할 버튼을 표시합니다. 서버에서만 DATABASE_URL에 담긴 내부 주소로 데이터베이스인 Postgres에 접속합니다. 서버가 확인한 참가자와 제출 번호가 모두 같으면 점수는 한 번만 기록합니다. 첫 조회만 실패할 때와 계속 실패할 때를 시험하고 재접속 뒤에도 점수가 한 건인지 확인해 주십시오.',
  refs:[
   ['Railway: Free와 Trial의 차이 (영어)','https://docs.railway.com/pricing/free-plan'],
   ['Railway: Hobby 구독료와 사용량 (영어)','https://docs.railway.com/pricing/plans'],
   ['Railway: 비용 한도와 내부 연결 (영어)','https://docs.railway.com/pricing/cost-control'],
   ['Railway: 휴면과 첫 요청 (영어)','https://docs.railway.com/deployments/serverless'],
   ['Railway: WebSocket 연결 시간 (영어)','https://docs.railway.com/networking/public-networking/specs-and-limits'],
   ['Railway: 볼륨을 연결할 경로 (영어)','https://docs.railway.com/volumes']
  ],
  next:['colyseus','render','flyio']
 },
 iaas:{
  lead:'IaaS는 가상 컴퓨터와 네트워크를 빌려 쓰는 방식입니다. 운영체제와 설치한 게임 서버의 보안 업데이트는 직접 맡습니다.',
  fit:'게임 서버가 특정 운영체제나 통신 설정을 요구할 때 검토합니다. 설치한 뒤 방화벽과 장애 복구를 맡을 사람도 정해 둡니다.',
  risk:'답안이 도착할 때만 채점한다면 요청마다 함수를 실행하는 FaaS로 충분할 수 있습니다. 서버 앱을 통째로 올리되 운영체제 관리를 맡기려면 PaaS를 고릅니다.',
  essay:[
   ['학생 기기와 교사 기기에서 번갈아 엽니다','시험용 웹 서버가 80번 포트로 요청을 받는다고 가정합니다. 방화벽에서 교사 기기의 주소만 허용하면 교사에게는 첫 화면이 뜨고 학생은 연결할 수 없습니다. 수업용 기기의 주소까지 허용한 뒤 학생 화면에서도 게임이 열리는지 봅니다. 이때 서버를 관리하는 통신까지 열 필요는 없습니다.'],
   ['백업한 점수를 다른 곳에서 읽어 봅니다','EC2에서는 게임 기록이 든 디스크의 사본을 주기적으로 만듭니다. 사본을 별도 환경에서 복원해 **마지막 점수**를 읽어 봐야 복구 절차를 확인할 수 있습니다. 보안 연결에 쓰는 인증서를 Certbot으로 관리한다면 `certbot renew --dry-run`으로 갱신 설정도 시험합니다.']
  ],
  prompt:'전용 게임 서버에 필요한 운영체제와 통신 규칙부터 적어 주십시오. 운영체제와 앱 업데이트, 방화벽 검토, 백업과 복구 시험, 인증서 갱신을 누가 언제 맡을지 표로 정리합니다. 시험용 사본에서 마지막 점수가 복원되는지도 확인해 주십시오.',
  refs:[
   ['Microsoft: 클라우드 관리 책임 (영어)','https://learn.microsoft.com/en-us/azure/security/fundamentals/shared-responsibility'],
   ['AWS: 보안 업데이트 분담 (영어)','https://aws.amazon.com/compliance/shared-responsibility-model/'],
   ['Microsoft: 가상 머신의 상태와 과금 (영어)','https://learn.microsoft.com/en-us/azure/virtual-machines/states-billing'],
   ['Google Cloud: 가상 머신을 고르는 조건 (영어)','https://cloud.google.com/architecture/framework/security/shared-responsibility-shared-fate'],
   ['AWS: EC2 백업과 복구 (영어)','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-best-practices.html'],
   ['Certbot: 인증서 갱신 시험 (영어)','https://eff-certbot.readthedocs.io/en/stable/using.html'],
   ['Microsoft: Azure 네트워크 보안 그룹의 적용 순서 (영어)','https://learn.microsoft.com/en-us/azure/virtual-network/network-security-group-how-it-works']
  ],
  next:['lightsail','ec2','ncpserver']
 },
 lightsail:{
  lead:'Amazon Lightsail은 가상 서버와 디스크, 전송량을 묶어 제공하는 서비스입니다. 서버를 꺼 둔 시간에도 요금이 붙습니다.',
  fit:'서울 리전에서 작은 게임 서버 한 대에 매달 얼마를 쓸지 미리 정할 때 알맞습니다. 공인 IPv4 주소가 있는 일반 Linux 서버는 월 5달러부터입니다.',
  risk:'수업이 없는 날에 서버를 꺼서 연산 요금을 아끼려면 EC2를 검토합니다. EC2도 서버에 연결한 디스크 비용은 계속 청구합니다.',
  essay:[
   ['월 5달러에 무엇이 들어가는지 봅니다','공인 IPv4가 있는 일반 Linux 기본형은 가상 CPU 2개와 메모리 0.5 GB, SSD 20 GB를 제공합니다. 월 전송량 1 TB에는 학생이 받아 간 파일과 제출한 자료가 모두 들어갑니다. 30명이 20 MB씩 받고 1 MB씩 보내면 한 번에 630 MB입니다. 초과 요금은 한도를 넘긴 뒤 서버에서 내보낸 양에만 붙습니다.'],
   ['서버를 정리한 뒤에도 주소가 남습니다','고정 IP를 연결해 두면 서버를 껐다 켜도 학생이 저장한 주소를 그대로 씁니다. 서버를 삭제하면 그 주소가 분리된 채로 계정에 남습니다. 다음 수업에 쓸 주소인지 확인하고 보관 비용을 따져 봅니다. 백업 사본도 GB당 월 0.05달러로 따로 계산합니다.']
  ],
  prompt:'서울 리전에서 Lightsail 서버 한 대를 쓸 비용을 계산해 주십시오. 학교망에서 IPv4가 필요한지 확인하고 전송량은 수신과 발신을 합칩니다. 방학에 중지했을 때와 백업을 보관하고 서버를 정리했을 때의 비용을 고정 IP까지 포함해 비교해 주십시오.',
  refs:[
   ['AWS: Lightsail 서버 묶음 요금 (영어)','https://aws.amazon.com/lightsail/pricing/'],
   ['AWS: 중지와 고정 주소 비용 (영어)','https://aws.amazon.com/lightsail/faq/'],
   ['AWS: Lightsail 서울 리전 (영어)','https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-regions-and-availability-zones-in-amazon-lightsail.html'],
   ['AWS: EC2를 중지했을 때의 요금 (영어)','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html']
  ],
  next:['iaas','ec2','ncpserver']
 },
 ec2:{
  lead:'Amazon EC2는 서버 사양과 접속 규칙을 직접 정하는 AWS 가상 컴퓨터입니다. 서버를 중지해도 디스크와 고정 주소에는 요금이 붙습니다.',
  fit:'수업 사이에 서버를 꺼서 연산 비용을 아끼려는 경우에 맞습니다. 게임에 그래픽 연산 장치인 GPU가 필요할 때도 선택할 수 있습니다.',
  risk:'서버와 전송량의 기본 비용을 한눈에 보고 싶다면 Lightsail을 검토합니다. EC2에서는 서버를 쓴 시간과 별개로 공인 주소를 보유한 시간까지 계산해야 합니다.',
  essay:[
   ['무료로 쓸 수 있는 기간은 잔액에 달려 있습니다','AWS는 2025년 7월에 신규 고객에게 사용료를 대신 낼 크레딧을 주는 방식을 발표했습니다. 가입할 때 100달러를 받고, 활동에 따라 최대 100달러를 더 받습니다. 무료 플랜은 계정을 만든 지 6개월이 되거나 크레딧을 다 쓰면 끝납니다. 콘솔 홈의 **Cost and Usage**에서 남은 일수와 잔액을 확인합니다.'],
   ['학생 기기에는 게임 접속만 허용합니다','보안 그룹은 서버가 어떤 통신을 허용할지 정하는 가상 방화벽입니다. 학생이 웹 게임을 여는 HTTPS의 기본 포트는 443입니다. 리눅스를 원격으로 관리하는 SSH의 22번 포트는 관리자 주소만 허용합니다. 출발지에 `0.0.0.0/0`을 적으면 모든 IPv4 주소에서 해당 포트로 접근할 수 있습니다.']
  ],
  prompt:'EC2로 수업용 웹 게임을 운영할 비용을 계산해 주십시오. 무료 플랜의 남은 기간과 크레딧, 서버 실행 시간, 디스크, 공인 IPv4를 구분합니다. 보안 그룹에서 학생용 HTTPS와 관리용 SSH의 허용 주소를 따로 정하고 학생 기기에서 관리 접속이 차단되는지 확인해 주십시오.',
  refs:[
   ['AWS: 무료 크레딧 제도 발표 (영어)','https://aws.amazon.com/about-aws/whats-new/2025/07/aws-free-tier-credits-month-free-plan/'],
   ['AWS: 무료 플랜 만료와 비용 확인 (영어)','https://aws.amazon.com/free/free-tier-faqs/'],
   ['AWS: 공인 IPv4 주소 요금 (영어)','https://aws.amazon.com/vpc/pricing/'],
   ['AWS: EC2 상태별 청구 (영어)','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html'],
   ['AWS: EC2 중지와 시작 (영어)','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html'],
   ['AWS: EC2 서버 사양 선택 (영어)','https://aws.amazon.com/compare/ec2-and-lightsail/'],
   ['AWS: 웹과 원격 관리 접속 규칙 (영어)','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-rules-reference.html'],
   ['AWS: EC2 보안 그룹 (영어)','https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-security-groups.html']
  ],
  next:['iaas','lightsail','ncpserver']
 },
 ncpserver:{
  lead:'네이버클라우드 Server는 국내 데이터센터에 만들 수 있는 가상 서버입니다. 서버 위치와 공공기관용 상품은 따로 고릅니다.',
  fit:'한국어 안내를 보며 서버를 설정하고 게임을 시험하려는 교사에게 맞습니다. 한국 거주자는 조건을 충족하면 한 사람당 Micro 서버 한 대를 체험할 수 있습니다.',
  risk:'체험용 Micro는 성능이나 접속 가능 시간을 보장하지 않습니다. 수업 내내 접속해야 한다면 일반 서버의 서비스 조건을 따로 확인합니다.',
  essay:[
   ['학교에서 지정한 상품을 먼저 찾습니다','한국 리전의 KR-1과 KR-2는 물리적으로 나뉜 데이터센터와 네트워크를 가리킵니다. 학교가 공공기관용 서비스를 요구한다면 `gov-ncloud.com`에서 클라우드보안인증(CSAP) 안내와 대상 상품을 대조합니다. 일반용과 공공기관용 요금표도 구분합니다.'],
   ['실습을 마친 날 남은 자원을 확인합니다','시간 요금제와 월 요금제가 있습니다. 월 요금제로 한 달을 다 쓰지 않으면 사용한 일수로 계산합니다. 서버를 정지해도 추가 디스크 요금은 남습니다. 예산 알림은 전날 비용을 기준으로 오므로 실습이 끝나면 남아 있는 자원을 바로 확인합니다.']
  ],
  prompt:'네이버클라우드 한국 리전의 수업용 서버 견적을 작성해 주십시오. 학교에서 지정한 일반용 또는 공공기관용 요금표를 쓰고 시간제와 월 요금제를 비교합니다. Micro 무료 기간은 결제 수단을 처음 등록한 월부터 계산하고 공인 IP와 추가 디스크를 따로 표시해 주십시오.',
  refs:[
   ['네이버클라우드: 일반용 서버 요금과 정지 조건 (한국어)','https://www.ncloud.com/product/compute/server'],
   ['네이버클라우드: 공공기관용 Server 요금 (한국어)','https://www.gov-ncloud.com/product/compute/server'],
   ['네이버클라우드: 공공기관용 인증 안내 (한국어)','https://www.gov-ncloud.com/intro/securityComplianceSupport/public'],
   ['NAVER Cloud: 신규 가입과 교육기관 혜택 (영어)','https://www.ncloud.com/main/creditEvent'],
   ['네이버클라우드: 서버 사양과 지원 언어 (한국어)','https://guide.ncloud-docs.com/docs/server-spec-vpc'],
   ['네이버클라우드: 한국 리전과 존 (한국어)','https://guide.ncloud-docs.com/docs/environment-environment-1-1'],
   ['네이버클라우드: 공인 IP 신청과 반납 (한국어)','https://guide.ncloud-docs.com/docs/server-publicip-vpc'],
   ['네이버클라우드: 예산 생성 (한국어)','https://guide.ncloud-docs.com/docs/costexplorer-budget']
  ],
  next:['iaas','lightsail','ec2']
 },
 digitalocean:{
  lead:'DigitalOcean의 Droplet은 직접 관리하는 리눅스 서버입니다. App Platform을 고르면 서버 관리를 맡길 수 있습니다.',
  fit:'전용 프로그램을 설치한다면 월 4달러부터인 Basic Droplet을 검토합니다. 코드만 올려 웹 서비스를 실행하는 App Platform의 요금은 월 5달러부터입니다.',
  risk:'DigitalOcean의 데이터센터 목록에는 서울이 없습니다. 국내에 서버를 두어야 한다면 서울 리전이 있는 Lightsail을 검토합니다.',
  essay:[
   ['일주일만 쓰면 전송량도 줄어듭니다','월 4달러짜리 Basic Droplet은 28일 동안 보유해야 전송량 500 GiB를 다 받습니다. 한 대를 7일만 유지하면 500 × 7 ÷ 28 = **125 GiB**입니다. 같은 팀의 Droplet끼리 합산해 초과한 양에 GiB당 0.01달러를 냅니다. 구성 요소별로 비용을 매기는 v5 서버에는 28일 상한이 없습니다.'],
   ['설치할 프로그램이 없다면 정적 앱을 살핍니다','브라우저에서 실행할 파일만 올리면 App Platform의 무료 정적 앱으로 시작할 수 있습니다. 앱 하나를 28일 유지하면 전송량 1 GiB가 쌓입니다. 30명이 40 MiB씩 한 번 받으면 1,200 MiB로, 1 GiB보다 176 MiB 많습니다. 팀에 다른 앱도 있다면 앱들의 허용량과 사용량을 합쳐 초과 여부를 판단합니다.']
  ],
  prompt:'게임이 정적 파일만으로 열리는지 먼저 확인해 주십시오. App Platform의 정적 앱과 웹 서비스, Basic Droplet을 비교합니다. 수업 인원과 한 판에 받는 파일 크기를 곱하고, 서버를 보유할 기간에 따라 쌓이는 전송량과 초과 요금을 계산해 주십시오. 실제 서버는 만들지 않습니다.',
  refs:[
   ['DigitalOcean: Droplet 과금 방식 (영어)','https://docs.digitalocean.com/products/droplets/details/pricing/'],
   ['DigitalOcean: Basic 서버 사양과 가격 (영어)','https://www.digitalocean.com/pricing/droplets'],
   ['DigitalOcean: 데이터센터 목록 (영어)','https://docs.digitalocean.com/platform/regional-availability/'],
   ['DigitalOcean: 지출 알림의 적용 범위 (영어)','https://docs.digitalocean.com/platform/billing/spend-alerts/'],
   ['DigitalOcean: App Platform 정적 앱과 웹 서비스 (영어)','https://docs.digitalocean.com/products/app-platform/details/pricing/'],
   ['DigitalOcean: 첫 팀 가입 크레딧 (영어)','https://docs.digitalocean.com/platform/billing/signup-credit/'],
   ['AWS: Lightsail 서울 리전 (영어)','https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-regions-and-availability-zones-in-amazon-lightsail.html'],
   ['DigitalOcean: 보유 시간에 따른 전송량 계산 (영어)','https://docs.digitalocean.com/platform/billing/bandwidth/']
  ],
  next:['iaas','lightsail','ec2']
 }
}

export const extras = {
 deploy:{
  kind:'service',
  depth:'A',
  quick:{free:'정적 요청 무제한, 파일 20,000개',over:'25 MiB 넘으면 거절, 빌드 월 500회 제한',school:'미리보기 기본 공개, 첫 48시간 생성 제한'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'Cloudflare Pages 무료 한도를 30명 수업으로 환산하면',
   rail:'무료 한도',
   intro:'한 반 30명씩 여섯 반이 한 달 20일 수업하는 학교로 계산했습니다. Functions를 부르지 않는 정적 요청은 무료이며 횟수 제한이 없습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['Git 월 빌드','월 500회 · 동시 1개','한 반당 수정본을 하루 2번 빌드하면 240회(48%)입니다. 하루 5번이면 **600회**로 넘칩니다.'],
    ['단일 파일','25 MiB','`.wasm`·`.pck`·`.data` 파일이나 영상 한 개가 25 MiB를 넘으면 학생 수와 무관하게 **배포가 거절**됩니다.'],
    ['끌어 놓기 수','최대 1,000개','한 반 30명 작품이 각각 50개 파일이면 **1,500개**입니다. 이때는 대시보드 대신 Wrangler로 올립니다.'],
    ['프로젝트 수','계정당 기본 100개','여섯 반 180명 작품마다 프로젝트를 하나씩 만들면 180개입니다. 반별로 묶으면 **6개**로 줄어듭니다.'],
    ['미리보기 보관','30일 · 최근 100개 유지','미리보기 뒤에 100개를 새로 배포하고 30일이 지나면 **삭제될 수 있습니다**. 학생에게는 고정 운영 주소를 줍니다.'],
    ['함수 하루 요청','하루 100,000건 (Workers 공유)','학생당 점수 저장 20회면 하루 3,600건입니다. 같은 날 다른 Worker가 97,000건을 쓰면 **100,600건**으로 넘습니다.']
   ]
  },
  clinic:{
   mode:'request',
   title:'Pages 배포와 미리보기 요청 고치기',
   intro:'누락된 파일 응답과 미리보기 접근 권한을 요청 단계에서 함께 적습니다.',
   cases:[
    {
     label:'SPA 누락 파일 검사',
     bad:'이 웹게임을 Cloudflare Pages에 올릴 설정 파일을 만들어 주십시오.',
     bugs:['루트 `404.html` 여부를 살피지 않으면 SPA 경로와 누락 파일 동작이 엇갈립니다.','없는 JS 요청에도 `index.html`이 **200 응답**으로 돌아오면 상태 코드만 보고 성공으로 오판합니다.'],
     good:'Pages에 올릴 Vite SPA의 dist 폴더를 검사해 주십시오. index.html은 루트에 두고 루트 404.html이 있으면 알려 줍니다. JS가 들어가는 assets 폴더에만 404.html을 넣고 기본 캐시를 유지합니다. 정상 SPA 경로와 일부러 없는 JS 파일을 각각 요청하는 검사도 함께 만들어 주십시오.',
     verify:['시험 주소에서 직접 연 SPA 경로를 새로고침해도 게임이 열립니다.','`/assets/missing.js`는 **404**를 돌려주고, 실제 JS 응답에는 HTML이 섞이지 않습니다.'],
     whyTitle:'왜 assets 폴더에만 404.html을 둡니까?',
     whyBody:'Pages는 파일도 적용 가능한 `404.html`도 없을 때 루트 `index.html`을 보냅니다. `assets/404.html`만 두면 **SPA 대체는 살리면서** 빠진 JS 요청만 404로 가려낼 수 있습니다.'
    },
    {
     label:'미리보기 잠그기',
     bad:'Cloudflare Pages에 미리보기 주소를 만들어 학생들에게 나눠 주십시오.',
     bugs:['미리보기는 기본 공개여서 주소를 알면 **누구나 접속**할 수 있습니다.','검색 제외 설정만으로는 검수자 밖의 접속을 막지 못합니다.'],
     good:'Pages에서 내용이 없는 시험 브랜치로 미리보기 보호 절차를 정리해 주십시오. Settings의 General에서 Enable access policy를 켜 교사만 허용하고 시험한 뒤 검수본을 올립니다. 운영 주소와 미리보기 주소의 권한을 따로 확인하고, 학생 안내에는 운영 주소만 쓰도록 합니다.',
     verify:['로그아웃한 창에서 미리보기 주소는 **인증이 필요**하고, 허용된 교사는 검수본을 볼 수 있습니다.','학생용 운영 주소에는 공개 가능한 게임만 열립니다.'],
     whyTitle:'왜 검색 제외만으로 부족합니까?',
     whyBody:'검색 결과에서 빠지는 설정은 링크를 직접 여는 접속을 막지 못합니다. 미완성 화면이나 답안은 **접근 정책으로 잠근 뒤** 올립니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'같은 헤더가 여러 규칙에 겹치면 값이 쉼표로 합쳐져 상충하는 `max-age` 지시어가 함께 나갑니다.',
    fix:'좁은 경로 규칙을 넓은 규칙 아래에 두고 `! Cache-Control`처럼 느낌표 뒤에 **공백 한 칸**을 넣어 기존 헤더를 먼저 떼어 낸 뒤 새 값을 적습니다.',
    verify:'브라우저 개발자 도구 Network 탭이나 `curl -I`로 `Cache-Control` 헤더가 중복 없이 한 번만 내려오는지 봅니다.'
   },
   {
    cause:'같은 배포의 `pages.dev`에서는 새 판이 보이고 프록시를 거친 사용자 지정 도메인에서만 구판이 보이면 별도 캐시 규칙이 응답을 잡고 있을 수 있습니다.',
    fix:'문제가 된 Cache Rule이나 기존 Page Rule의 범위를 **파일명에 해시가 있는 자산**으로 좁힌 뒤, 해당 도메인에서 영향받은 URL의 캐시를 비웁니다.',
    verify:'새 배포 직후 시크릿 창에서 HTML 응답을 열어 최신 에셋 파일명을 가리키는지 확인합니다.'
   },
   {
    cause:'대시보드 끌어 놓기로 올린 배포는 `functions/` 폴더의 API 코드를 컴파일하지 않습니다.',
    fix:'`functions/`가 있는 프로젝트 루트에서 실제 출력 폴더를 지정해 **Wrangler로 시험 배포**합니다. 출력이 `dist`이고 운영 브랜치가 `main`이면 `npx wrangler pages deploy dist --branch=dev`를 씁니다.',
    verify:'Wrangler로 배포한 뒤 API 경로를 호출해 HTML이 아니라 함수의 JSON 응답이 오는지 확인합니다.'
   }
  ]
 },
 workersstatic:{
  kind:'service',
  depth:'B',
  quick:{free:'정적 무제한, 함수 하루 100,000건',over:'함수 우선 경로는 정적 대체 없이 429',school:'하루 한도는 한국 시간 오전 9시 초기화'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'정적 파일과 함수 호출을 30명 수업으로 환산하면',
   rail:'무료 한도',
   intro:'학생 30명씩 여섯 반이 한 달 20일 동안 수업하는 조건입니다. 정적 요청은 Workers Cache를 끄고 Worker 코드를 거치지 않는 기본 설정 기준입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['기본 정적 요청','무료 · 무제한','매회 파일 50건을 받아 월 180,000건이 되어도 직접 제공되는 정적 파일이면 **함수 한도를 쓰지 않습니다**.'],
    ['함수 하루 호출','하루 100,000건 · CPU 10 ms','점수 저장 20회면 하루 3,600건(3.6%)입니다. 매초 1회씩 40분간 조회하면 **432,000건**으로 넘칩니다.'],
    ['버전당 파일 수','Free 20,000개 · Paid 100,000개','여섯 반 180명 작품에 파일이 120개씩이면 **21,600개**입니다. Free에서 한 버전에 모으려면 줄여야 합니다.'],
    ['단일 파일','25 MiB (Free·Paid 공통)','`.wasm`·`.pck`·`.data`나 영상 한 개가 25 MiB를 넘으면 학급 규모와 무관하게 **배포가 실패**합니다.'],
    ['Worker 개수','Free 100개 · Paid 500개','여섯 반 180명마다 하나씩 만들면 **180개**입니다. 반별로 묶으면 6개이며 같은 계정의 기존 Worker도 더합니다.']
   ]
  },
  traps:[
   {
    symptom:'run_worker_first를 true로 두고 수업하다가 게임 이미지까지 429로 막힙니다',
    cause:'`run_worker_first`가 모든 정적 파일까지 먼저 처리해 **하루 100,000건 무료 한도**가 소진됐습니다. 한도를 넘기면 정적 제공으로 돌아가지 않고 `429`를 돌려줍니다.',
    fix:'인증이 필요한 보호 대상은 계속 Worker를 거치게 둡니다. 게임 파일이 모두 공개이고 API만 보호할 때만 `["/api", "/api/*"]`로 좁힙니다. 이미 소진된 한도는 초기화 전까지 복구되지 않습니다.',
    verify:'공개 파일은 정상으로 열리고 인증 없는 보호 경로는 차단되는지 봅니다. 한도 초기화 뒤 점수 저장까지 시험합니다.'
   },
   {
    symptom:'SPA 모드에서 주소창에 /api/score를 쳤더니 JSON 대신 게임의 index.html이 열립니다',
    cause:'SPA 모드에서는 일치하는 정적 파일이 없는 **브라우저 탐색 요청**을 정적 자산이 먼저 `/index.html`로 보냅니다. API 경로가 Worker 우선 목록에서 빠졌기 때문입니다.',
    fix:'주소창에서도 JSON을 돌려줄 GET API라면 `assets.run_worker_first`에 `/api/score`를 넣고 핸들러가 그 요청을 처리하게 합니다.',
    verify:'주소창과 앱 내부 `fetch` 양쪽에서 JSON이 오고, 일반 게임 경로를 새로고침하면 HTML이 오는지 확인합니다.'
   },
   {
    symptom:'새 버전을 올린 뒤 계속 열어 둔 옛 화면에서 다음 단계 JS를 불러오지 못합니다',
    cause:'기존에 열린 HTML이 가리키는 **옛 해시 파일**이 새 Worker 버전에 포함되지 않았습니다.',
    fix:'새 배포에 기존 화면이 참조하는 공개 해시 파일도 함께 포함합니다. 이미 깨진 화면은 진행 상태를 보존한 뒤 최신 판을 다시 엽니다.',
    verify:'이전 판을 열어 둔 탭에서 배포 뒤 처음 다음 단계에 들어가 옛 JS를 받고, 새 탭에서도 새 JS가 열리는지 봅니다.'
   },
   {
    symptom:'_headers에 !Cache-Control처럼 공백 없이 썼더니 HTTP 400(error 100324)으로 배포가 실패합니다',
    cause:'Workers 정적 자산의 헤더 제거 문법은 느낌표 뒤에 **반드시 공백 한 칸**(`! Header-Name`)을 넣어야 합니다.',
    fix:'`!Cache-Control`을 `! Cache-Control`로 고치고, UTF-8 바이트 순서에서 제거 규칙이 덮어쓸 넓은 규칙 뒤에 오는지도 확인합니다.',
    verify:'`npx wrangler deploy`가 오류 없이 끝나고 `curl -I` 응답에 의도한 헤더만 내려오는지 확인합니다.'
   }
  ]
 },
 netlify:{
  kind:'service',
  depth:'B',
  quick:{free:'월 300크레딧, Forms 제출 무제한',over:'잔액 소진 시 팀의 모든 프로젝트 정지',school:'자동 충전 불가, 수업 전 팀 잔액 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'무료 300크레딧을 한 반 30명으로 환산하면',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 매일 한 번 캐시 없이 접속하는 경우로 계산했습니다. 1 GB는 1,000 MB 기준입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['무료 팀 예산','월 300크레딧 · 자동 충전 불가','운영 배포 6회를 마치면 210크레딧이 남습니다. 1회 10 MB·50요청이면 하루 약 37.8크레딧으로 6일에 약 **226.8크레딧**이 됩니다.'],
    ['전송·웹 요청','20크레딧/GB · 2크레딧/10,000건','1회 30 MB·50요청이면 하루 전송 5.4 GB(108크레딧)와 9,000건(약 1.8크레딧)입니다. 3일 합계 약 **329.4크레딧**에 배포 몫이 더해집니다.'],
    ['운영 배포','성공 1회당 15크레딧','교사 1명이 하루 5번씩 4일 동안 운영 배포에 성공하면 **300크레딧**입니다. 학생 방문 비용을 더하면 더 빨리 소진됩니다.'],
    ['함수 파일 전송','버퍼 방식 약 4.5 MB','사진 한 장 5 MB는 문자로 바꾸는 Base64 변환(약 1.3배)을 거치면 **약 6.5 MB**입니다. 6 MB를 넘을 수 있어 올리기 전에 줄입니다.'],
    ['폴더별 파일 수','한 폴더 54,000개 · 총량 무제한','30명씩 여섯 반 작품에 파일이 310개씩이면 **55,800개**입니다. 한 폴더에 합치지 말고 작품별 폴더를 유지합니다.']
   ]
  },
  traps:[
   {
    symptom:'수업 도중 게임 화면 대신 Site not available 페이지가 뜹니다',
    cause:'같은 팀의 프로젝트가 모두 멈췄다면 Free 월 300크레딧 잔액이 소진됐을 가능성이 큽니다. Free는 **자동 충전이 불가**합니다.',
    fix:'잔액 소진이 확인되면 다음 결제 주기까지 별도 준비본으로 수업합니다. 즉시 다시 열어야 하면 상위 플랜 전환 비용을 검토합니다.',
    verify:'결제 주기 초기화나 요금제 전환 뒤 시크릿 창에서 게임 주소가 200 OK로 열리는지 확인합니다.'
   },
   {
    symptom:'_headers에 Content-Encoding br을 넣었는데 압축된 WebGL 빌드가 깨집니다',
    cause:'Netlify 웹 서버가 직접 관리하는 **`Content-Encoding`**은 사용자 지정 규칙을 보통 무시합니다.',
    fix:'사전 압축을 끄고 로더와 파일을 한 세트로 다시 내보냅니다. 수동 `Content-Encoding` 지시를 빼고 시험 배포합니다.',
    verify:'새 로더가 새 파일을 요청하고 브라우저의 압축 해제 오류 없이 첫 화면이 열리는지 확인합니다.'
   },
   {
    symptom:'netlify.toml 컨텍스트에 헤더를 나눠 적었는데 미리보기와 운영에 같은 헤더가 나갑니다',
    cause:'게시 폴더의 `_headers`와 `netlify.toml`의 `[[headers]]` 선언은 **모든 빌드에 전역으로 적용**되어 컨텍스트별로 분리되지 않습니다.',
    fix:'공통 보안 헤더는 두 설정에 모두 보존합니다. 컨텍스트마다 다른 항목만 나눠, 빌드가 끝난 뒤 해당 완성본을 게시 폴더의 `_headers`로 복사합니다.',
    verify:'미리보기 주소와 운영 주소에 각각 `curl -I`를 보내 의도한 서로 다른 헤더가 내려오는지 확인합니다.'
   }
  ]
 },
 githubpages:{
  kind:'service',
  depth:'A',
  quick:{
   free:'게시 1 GB, 월 대역폭 100 GB 소프트',
   over:'배포 10분 초과 실패, Git 100 MiB 차단',
   school:'Free는 공개 저장소만, 방문자 IP 기록'
  },
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'terms',
    text:'상거래 중개나 상용 SaaS 목적 사이트는 금지됩니다. 기존 웹사이트를 따라 만드는 교육 과제는 **사용자 데이터를 수집하지 않고** 원본과 무관한 교육용임을 눈에 띄게 밝혀야 합니다.',
    src:'https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits'
   }
  },
  panel:{
   title:'GitHub Pages 한도를 30명 수업으로 환산하면',
   rail:'무료 한도',
   intro:'30명씩 여섯 반(180명)이 한 달 20일 수업하는 학교로 계산했습니다. 게시 사이트 상한 1 GB는 소스 저장소 권장 크기와 따로 봅니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['저장소 크기','1 GB 이내 권장','여섯 반 180명의 원본이 10 MB씩이면 **1.8 GB**입니다. 한 저장소에 모으기 전에 저장 범위를 정합니다.'],
    ['월 대역폭','월 100 GB 소프트 한도','30 MB 빌드를 캐시 없이 하루 1회 열면 하루 5.4 GB로 약 **18.5일**에 닿습니다. 5 MB Phaser 게임은 하루 0.9 GB, 월 18 GB(18%)입니다.'],
    ['배포 시간','10분 초과 시 시간 초과','교사 한 명이 배포를 한 번만 해도 배포 단계가 **11분** 걸리면 실패합니다. 학생 180명이 여는 시간과 별개입니다.'],
    ['Git 단일 파일','100 MiB 초과 차단','110 MiB 파일 한 개만으로도 일반 Git 푸시가 거절됩니다. 30명이 만든 4 MiB 파일 30개는 걸리지 않습니다.']
   ]
  },
  clinic:{
   mode:'request',
   title:'GitHub Pages 배포와 과제 점검 요청 고치기',
   intro:'하위 경로와 최소 권한, 교육용 과제 조건을 처음 요청에 함께 적습니다.',
   cases:[
    {
     label:'Vite Actions 배포',
     bad:'이 Vite 게임을 GitHub Pages에 올릴 설정을 만들어 주십시오.',
     bugs:['프로젝트 사이트 하위 경로가 빠지면 이미지와 JS 요청이 **404**로 실패합니다.','아티팩트가 없거나 배포 권한과 `needs`가 빠지면 게시 단계도 실패합니다.'],
     good:'Vite 게임의 GitHub Pages 프로젝트 주소에서 저장소 이름을 확인해 base와 수동 에셋 URL을 맞춰 주십시오. Settings의 Pages에서 GitHub Actions를 고르는 방법과 운영 브랜치 푸시용 워크플로를 작성합니다. 공식 configure-pages, upload-pages-artifact, deploy-pages의 최신 호환 릴리스를 확인하고, build가 dist를 올리면 needs: build인 deploy만 pages: write와 id-token: write를 갖고 github-pages 환경에 배포하게 합니다. PR 코드에는 배포 권한을 주지 말아 주십시오.',
     verify:['로컬에서 `npm run build && npm run preview`로 `/<repo>/` 경로가 정상인지 확인합니다.','GitHub 푸시 뒤 Actions 성공과 실제 `github.io/<repo>/`의 Network 탭에서 **404가 0건**인지 봅니다.'],
     whyTitle:'왜 PR 코드에는 배포 권한을 주지 않습니까?',
     whyBody:'검수 전 PR 단계에 `pages: write` 권한을 열어 두면 의도치 않은 게시가 일어날 수 있습니다. **운영 브랜치의 `deploy` 작업에만** 최소 권한을 줍니다.'
    },
    {
     label:'교육용 모사 과제',
     bad:'학생들이 기존 사이트 화면을 따라 만드는 수행평가를 GitHub Pages에 올려도 됩니까?',
     bugs:['교육 목적만으로 사용자 데이터 수집이나 사칭이 **허용되지 않습니다**.','외부 전송뿐 아니라 로컬 저장과 추적 스크립트까지 점검하지 않으면 조건을 어깁니다.'],
     good:'직접 만든 연습 페이지의 상단에 원본과 무관한 교육용이라는 안내를 보여 주십시오. 로그인과 폼 제출, 추적 스크립트, 사용자 정보의 로컬 저장과 외부 전송을 빼고 직접 작성한 코드인지 검토할 목록을 만들어 주십시오.',
     verify:['첫 화면 상단에 원본과 무관한 **교육용 안내**가 눈에 띄게 보입니다.','사용자 입력을 저장하거나 전송하는 코드와 추적 도구가 없습니다.'],
     whyTitle:'왜 세 조건을 함께 확인합니까?',
     whyBody:'GitHub Pages 약관은 직접 작성한 코드, **사용자 데이터 비수집**, 원본과 무관한 교육용 표시 세 가지를 모두 요구합니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'브랜치 배포의 기본 Jekyll 빌드는 `_`, `.`, `#`로 시작하거나 `~`로 끝나는 파일과 폴더를 빼고 게시합니다.',
    fix:'완성된 정적 폴더를 브랜치에서 게시한다면 게시 원본 최상위에 빈 **`.nojekyll` 파일**을 둡니다. `/docs`가 원본이면 `/docs/.nojekyll`에 둡니다.',
    verify:'배포 뒤 브라우저 Network 탭에서 `_assets` 같은 밑줄 경로의 스크립트와 스타일이 200 OK로 내려오는지 봅니다.'
   },
   {
    cause:'프로젝트 사이트 주소는 `https://<계정>.github.io/<저장소>/`인데 `/assets/bg.png`처럼 루트 절대 경로를 쓰면 저장소 이름이 빠집니다.',
    fix:'Vite 프로젝트 사이트라면 **`base`를 저장소 하위 경로**로 맞추고, 직접 쓴 루트 기준 이미지와 소리 URL도 수정한 뒤 다시 빌드합니다.',
    verify:'개발자 도구 Network 탭에서 이미지 요청 주소에 저장소 이름이 들어가고 200 OK로 열리는지 확인합니다.'
   },
   {
    cause:'배포 작업에 `pages: write`와 `id-token: write` 권한이 빠졌거나, 빌드 아티팩트를 기다리는 `needs` 지정이 누락됐습니다.',
    fix:'`build` 작업의 Pages 아티팩트에 `dist/index.html`이 최상위 `index.html`로 담겼는지 봅니다. `deploy` 작업에 **`needs: build`**, `pages: write`, `id-token: write`, `github-pages` 환경을 지정합니다.',
    verify:'저장소 Actions 탭에서 `build`가 끝난 뒤 `deploy`가 성공하고 출력된 `page_url`이 열리는지 확인합니다.'
   },
   {
    cause:'GitHub 웹 화면에서 브라우저로 직접 올릴 수 있는 단일 파일 크기는 25 MiB까지입니다.',
    fix:'30 MB 단일 파일은 **일반 Git으로 푸시**하거나 엔진에서 크기를 줄여 다시 내보냅니다. 큰 파일을 임의로 분할하면 로더가 읽지 못할 수 있습니다.',
    verify:'파일이 저장소에 반영되고 Actions 배포 아티팩트에도 포함돼 게임이 정상으로 열리는지 확인합니다.'
   }
  ]
 },
 itch:{
  kind:'service',
  depth:'B',
  quick:{free:'ZIP 해제 500 MB, 파일 1,000개',over:'단일 200 MB·240자 경로 초과 불가',school:'13세 미만 비대상, No payments 설정'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'약관 2조 본문은 이용자가 **13세 초과**여야 하며 서비스가 13세 미만을 대상으로 하지 않는다고 밝힙니다. 게시자는 18세 초과 또는 법적 부모·보호자 동의가 필요합니다.',
    src:'https://itch.io/docs/legal/terms'
   }
  },
  panel:{
   title:'HTML5 ZIP 한도와 교실 첫 로딩을 계산하면',
   rail:'무료 한도',
   intro:'압축을 푼 크기 기준과 실제 네트워크 전송량은 다릅니다. 첫 로딩이 기기당 20 MB이고 30명씩 하루 여섯 반이 접속하는 경우로 계산했습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['압축 해제 총량','500 MB 이하','100 MB ZIP이 풀린 뒤 **510 MB**면 기준을 넘습니다. 첫 로딩 20 MB면 30대 600 MB, 하루 여섯 반 3.6 GB입니다.'],
    ['파일 한 개','200 MB 이하','**210 MB** 파일 한 개는 총량이 작아도 초과합니다. 엔진에서 나눴다면 로더가 각 조각을 읽는지 봅니다.'],
    ['ZIP 내부 파일','1,000개 이하','이미지 1,000개에 `index.html` 하나를 더하면 **1,001개**입니다. 낱장 이미지는 시트로 묶어 개수를 줄입니다.'],
    ['파일 경로 길이','경로 포함 240자 이하','폴더 이름을 길게 겹치면 **240자**를 넘길 수 있습니다. 압축하기 전에 폴더와 파일 이름을 줄입니다.']
   ]
  },
  traps:[
   {
    symptom:'PC에서는 열리던 이미지나 스크립트가 itch.io에서 net::ERR_ABORTED 403 오류로 깨집니다',
    cause:'itch.io HTML CDN은 대소문자를 엄격히 구분하고 하위 경로에서 실행됩니다. 파일명 대소문자가 어긋나거나 `/` 절대 경로를 썼거나 파일이 빠지면 보안 설정상 **404 대신 403**을 돌려줍니다.',
    fix:'Network의 실패 주소와 ZIP 내부 목록을 대조합니다. 빠진 파일은 다시 포함하고 폴더 주소는 실제 파일명으로 고칩니다. 내부 참조는 각 HTML·CSS 기준 상대 경로로 만들고 대소문자를 맞춥니다.',
    verify:'itch.io 미리보기에서 Chrome 개발자 도구 Network 탭을 열어 `403` 오류가 0건이고 모든 이미지와 소리가 열리는지 확인합니다.'
   },
   {
    symptom:'SharedArrayBuffer support를 켠 뒤 같은 기기에서 이어하기가 보이지 않습니다',
    cause:'개발자 공지에 따르면 이 옵션으로 **게임 출처가 바뀌면** 새 출처에서 기존 출처의 `localStorage`를 읽지 못합니다. 기존 기록이 삭제되는 현상은 아닙니다.',
    fix:'기존 저장소를 지우지 않습니다. 원래 출처와 기존 빌드에서 기록이 보이는지 먼저 확인하고, 내보내기가 가능하면 백업합니다. 수업 중에는 출처를 바꾸지 않습니다.',
    verify:'같은 기기와 브라우저의 원래 출처에서 기존 진도가 열리는지 봅니다. 새 출처에서는 별도 시험 기록으로 재접속까지 확인합니다.'
   },
   {
    symptom:'자동 시작하려고 Click to Play를 껐더니 학생 기기에서 배경음과 효과음이 나지 않습니다',
    cause:'자동 시작을 켜면 일부 브라우저에서 **첫 사용자 입력 전** 오디오 재생이 차단될 수 있습니다.',
    fix:'Embed options에서 `Click to Play`를 기본값(켜짐)으로 유지하거나, 게임 첫 화면에 시작 버튼을 두어 학생이 누른 뒤 소리를 시작합니다.',
    verify:'새 시크릿 창에서 게임 페이지에 들어가 클릭한 뒤 배경음이 정상으로 출력되는지 확인합니다.'
   }
  ]
 },
 r2:{
  kind:'service',
  depth:'B',
  quick:{free:'월 10 GB-month, 직접 전송료 무료',over:'초과분 다음 단위로 올림해 월 과금',school:'구독 checkout 필요, r2.dev 비활성'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'R2는 구독을 추가해 쓰는 월별 사용량 과금 서비스입니다. 무료 구간을 넘긴 Standard 저장량은 GB-month당 **0.015달러**(2027년 1월 1일 이후 신규·재가입은 0.0185달러)로 다음 과금 단위로 올림 청구됩니다.',
    src:'https://developers.cloudflare.com/r2/pricing/'
   }
  },
  panel:{
   title:'R2 무료 구간을 30명 수업으로 환산하면',
   rail:'무료 한도',
   intro:'학생 30명씩 여섯 반이 한 달 20일 수업하고 저장량은 30일 기준으로 계산했습니다. 무료 구간은 Standard 저장소에만 적용됩니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['월 무료 저장','10 GB-month (Standard)','50 MB 파일 20개를 30일 내내 유지하면 **1 GB-month**입니다. 같은 파일을 180명이 읽어도 저장량은 그대로입니다.'],
    ['월 저장 집계','30일 일별 최대치 평균','15일간 매일 최대 4 GB, 다음 15일간 12 GB를 썼다면 평균 **8 GB-month**로 계산합니다.'],
    ['읽기·쓰기 요청','Class B 1,000만 · A 100만','여섯 반이 매회 GetObject 10건씩 20일 읽으면 월 36,000건(0.36%)입니다. PutObject 하루 50건×20일은 1,000건(0.1%)입니다.'],
    ['직접 전송료','R2 Egress 무료','여섯 반이 20일 동안 하루 1회 50 MB를 받아 **180 GB**를 써도 직접 전송료는 0원입니다. 저장료와 작업료는 별도입니다.'],
    ['단일 업로드','5 GiB − 5 MiB (약 4.995 GiB)','500 MB 파일 하나를 R2로 직접 올릴 때는 이 한도 안에 듭니다. 중간 서버나 업로드 도구의 제한도 함께 확인합니다.']
   ]
  },
  traps:[
   {
    symptom:'사용자 지정 도메인 R2 버킷의 CORS 정책을 고쳤는데도 학생 브라우저에서 CORS 오류가 계속 납니다',
    cause:'출처와 메서드가 맞고 새 파일만 정상이라면 **기존 캐시에 예전 헤더**가 남아 있을 수 있습니다.',
    fix:'`AllowedOrigins`와 `GET` 허용 여부를 다시 확인한 뒤, 해당 사용자 지정 도메인 호스트의 오래된 캐시를 비웁니다.',
    verify:'같은 게임 페이지에서 기존 파일을 다시 `GET`으로 요청해 `Access-Control-Allow-Origin`과 응답 본문을 확인합니다.'
   },
   {
    symptom:'브라우저용 CORS 정책을 넣었는데 평소 curl로 응답을 찍으면 CORS 헤더가 보이지 않습니다',
    cause:'요청에 `Origin` 헤더를 빠뜨렸거나, 정책에서 허용한 `GET`과 실제 요청 메서드(`curl -I`는 HEAD)가 다를 수 있습니다.',
    fix:'허용 출처를 `Origin` 헤더에 넣어 작은 시험 파일로 **`GET` 요청**을 보냅니다. `curl -I` 대신 `-sS -D - -o /dev/null`과 `-H "Origin: https://game.example.com"`을 함께 씁니다.',
    verify:'응답의 `Access-Control-Allow-Origin`이 허용 출처와 일치하고, 미허용 출처에는 그 값을 허용하는 헤더가 없는지 봅니다.'
   },
   {
    symptom:'사용자 지정 도메인에는 인증을 걸었는데 예전 r2.dev 파일 주소로는 계속 열립니다',
    cause:'사용자 지정 도메인에만 접근 제어를 적용하고 **별도 공개 개발 URL(`r2.dev`)**은 켜 두었습니다.',
    fix:'버킷 설정에서 Public Development URL을 비활성화합니다. 다른 연결 도메인도 점검하고 보호할 자료는 공개 자산 버킷과 분리합니다.',
    verify:'로그아웃한 새 창에서 `r2.dev`와 연결 주소로 시험 파일이 노출되지 않고, 허용한 계정에서만 보호 주소가 열리는지 봅니다.'
   }
  ]
 },
 vercel:{
  kind:'service',
  depth:'A',
  quick:{free:'전송 100 GB, 함수 100만 호출',over:'Hobby 팀 정지 가능, 자동 재개 없음',school:'만 16세 이상, 팀 설정 Opt-Out 필요'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'terms',
    text:'Hobby 약관은 **개인적 또는 비상업적 용도**로 사용을 제한하며, 가입자는 만 16세 이상이어야 합니다. 모델 학습 공유를 거부하려면 팀 설정에서 Opt-Out을 선택합니다.',
    src:'https://vercel.com/legal/terms'
   }
  },
  panel:{
   title:'Vercel Hobby 포함량을 30명 수업으로 환산하면',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 한 달 20일 수업하는 학교(월 3,600회 접속)로 계산했습니다. 원본 전송량과 메모리는 대시보드 지표에서 따로 봅니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['전송·CDN 요청','전송 100 GB · 원본 10 GB · 100만 건','캐시 없이 1회 20 MB면 72 GB, 30 MB면 **108 GB**입니다. 회당 50건이면 CDN 요청은 180,000건입니다.'],
    ['함수·CPU·메모리','100만 호출 · CPU 4시간 · 360 GB-hrs','학생당 20회면 월 72,000회이고 호출당 CPU 20 ms면 **0.4시간**입니다. 메모리는 인스턴스를 공유해 호출 수만으로 추정하지 않습니다.'],
    ['함수 실행 시간','Fluid compute 최대 300초(5분)','40분간 5분씩 채워 연결하면 8구간(최초 1회 + **재접속 7회**)입니다. 30명이면 재접속 210회이며 중도 단절 시 더 늡니다.'],
    ['비스트리밍 응답','4.5 MB (초과 시 500)','한 명이 0.2 MB 기록 30건을 한꺼번에 요청하면 **6 MB**입니다. 10건씩 나누면 각 2 MB에 포장 데이터가 더해집니다.']
   ]
  },
  clinic:{
   mode:'request',
   title:'Vercel 퀴즈 연결과 사진 업로드 요청 고치기',
   intro:'5분 연결 상한과 4.5 MB 요청 제한, 업로드 권한 검사를 처음 설계에 넣습니다.',
   cases:[
    {
     label:'40분 퀴즈 재접속',
     bad:'Next.js 수업 퀴즈 앱을 Vercel Hobby에 올려 40분 동안 실시간 연결이 유지되게 해 주십시오.',
     bugs:['Hobby 함수는 **5분(300초)**에 연결이 닫혀 40분간 단일 연결을 유지하지 못합니다.','함수 수명 뒤 다른 인스턴스에 붙으면 메모리의 진행 상태가 끊기거나 점수가 중복될 수 있습니다.'],
     good:'Vercel Hobby에서 Fluid compute의 5분 상한을 고려해 40분 퀴즈를 설계해 주십시오. 방별 순번과 점수를 외부 저장소에 기록하고 재접속은 간격을 늘려 가는 지수 백오프와 무작위 지연을 씁니다. 매번 참가 권한을 확인한 뒤 마지막 수신 순번 이후를 복구합니다. 같은 답안 ID가 두 번 와도 한 번만 채점하고 수업 종료 시 연결과 재시도를 닫아 주십시오.',
     verify:['두 창으로 5분 넘게 진행하면서 한 창이 끊긴 사이 문제를 넘겼을 때 재접속 뒤 **두 창의 상태가 같아야** 합니다.','같은 답안을 다시 보내도 점수가 한 번만 오릅니다.'],
     whyTitle:'왜 답안 ID로 중복 채점을 막습니까?',
     whyBody:'연결이 닫히고 다시 붙는 사이 같은 답안이 두 번 도착할 수 있습니다. **외부 저장소 기록과 중복 차단**을 함께 두어야 점수가 어긋나지 않습니다.'
    },
    {
     label:'큰 사진 직접 업로드',
     bad:'Vercel에 올린 Next.js 앱에서 학생들이 사진을 올리면 API로 바로 저장하게 해 주십시오.',
     bugs:['기본 요청 본문 **4.5 MB**를 넘기면 `413` 오류로 업로드가 막힙니다.','직접 업로드 토큰을 아무에게나 발급하면 외부인도 스토리지에 파일을 올립니다.'],
     good:'실제 학생 정보 없이 시험 이미지로 설계해 주십시오. 비공개 Blob을 쓰고 onBeforeGenerateToken에서 로그인과 반별 업로드 권한을 확인한 뒤 해당 경로에만 토큰을 발급합니다. 서버에서 허용 형식과 크기를 제한하고 장기 키는 브라우저에 보내지 말아 주십시오. 파일은 직접 전송하고 읽을 때도 소유 권한을 확인합니다.',
     verify:['허용 크기 안의 **5 MB 시험 파일**이 함수 본문을 거치지 않고 올라갑니다.','로그아웃·다른 반·용량 초과 요청은 거부되고 무단 파일 열람도 실패합니다.'],
     whyTitle:'왜 토큰 발급 전에 서버가 권한을 검사합니까?',
     whyBody:'브라우저에서 스토리지로 바로 올리면 4.5 MB 한도를 피할 수 있지만, 권한 없이 토큰을 주면 **저장소가 외부에 열립니다**. 서버가 먼저 로그인과 반 권한을 확인해야 합니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'Hobby 포함량을 초과해 팀이 정지되면 대기 기간이 끝나도 자동으로 재개되지 않으며, 새로 배포하는 것만으로 풀리지 않습니다.',
    fix:'대시보드 `Usage`에서 초과한 항목을 찾고 **지원팀에 정지 사유와 복구 절차**를 확인합니다. 초과를 일으킨 요청도 함께 수정합니다.',
    verify:'팀 정지가 해제된 뒤 실제 운영 주소와 점수 저장 요청이 정상 처리되는지 확인합니다.'
   },
   {
    cause:'같은 방의 학생도 서로 다른 Vercel Function 인스턴스에 연결될 수 있어 로컬 변수에 둔 게임 진행 기록이 공유되지 않습니다.',
    fix:'방별 이벤트를 **외부 저장소에 순서대로 기록**합니다. 재접속 시 참가 권한을 확인하고 마지막 수신 ID 이후의 이벤트를 다시 읽어 중복 없이 반영합니다.',
    verify:'한 창의 연결을 끊고 다른 창에서 문제를 넘긴 뒤, 다시 접속한 창이 놓친 문제를 받고 점수가 두 번 오르지 않는지 봅니다.'
   },
   {
    cause:'Vercel Functions의 기본 요청 본문 크기가 4.5 MB로 제한되어 초과 시 `413 FUNCTION_PAYLOAD_TOO_LARGE`가 납니다.',
    fix:'서버에서 사용자 인증과 업로드 권한을 확인한 뒤에만 **클라이언트 토큰**을 발급합니다. 사진 본문은 브라우저에서 비공개 Blob 저장소로 직접 보냅니다.',
    verify:'5 MB 시험 파일의 본문이 스토리지로만 가고 무인증 요청은 토큰을 받지 못하는지 확인합니다.'
   },
   {
    cause:'서버 코드가 `import`하거나 파일 시스템으로 직접 읽는 큰 영상·이미지가 함수 번들에 추적돼 250 MB 비압축 한도를 넘었습니다.',
    fix:'`VERCEL_ANALYZE_BUILD_OUTPUT=1`로 시험 빌드해 큰 파일을 찾습니다. 공개 에셋은 서버에서 읽는 코드를 없애고 **브라우저에서 URL로 읽도록** 고칩니다.',
    verify:'재빌드한 함수가 한도 안에 들고 해당 경로를 실제로 실행할 때도 파일 누락 오류가 없는지 확인합니다.'
   }
  ]
 },
 firebasehosting:{
  kind:'service',
  depth:'B',
  quick:{free:'저장 10 GB, 파일 하나 2 GB까지',over:'Spark는 새 배포 차단 또는 접속 중단',school:'미리보기 주소를 아는 사람은 누구나 접속'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'Blaze는 무료 전송량을 넘긴 부분에 **GB당 0.15달러**를 부과합니다. 예산 알림이 지출을 막아 주지는 않습니다.',
    src:'https://firebase.google.com/docs/hosting/usage-quotas-pricing'
   }
  },
  panel:{
   title:'학생이 받는 양과 교사가 올리는 양',
   intro:'학생 30명이 하루 한 번씩 2 MB를 새로 받고, 한 달에 20일 수업한다고 가정합니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['하루 전송','요금표 360 MB','30 × 2 MB = 60 MB입니다.'],
    ['한 달 전송','사용량 안내 10 GB','60 MB × 20일 = 1,200 MB입니다.'],
    ['저장 공간','프로젝트 10 GB','접속 횟수는 무관합니다. 9 GB를 쓰고 있다면 새 파일 2 GB를 더해 11 GB가 되므로 한도를 넘습니다.'],
    ['파일 하나','최대 2 GB','3 GB 영상은 한도보다 1 GB 큽니다. 올리기 전에 파일을 나눕니다.'],
    ['미리보기','기본 7일','주소를 만든 뒤 다시 배포하거나 연장하지 않으면 8일 뒤에는 열리지 않습니다.']
   ]
  },
  traps:[
   {
    symptom:'게임 안에서는 방이 열리는데 새로 고치면 404가 뜹니다',
    cause:'방마다 HTML 파일이 따로 있지 않으면, 새로 고칠 때 서버가 그 주소의 파일을 찾지 못합니다. `cleanUrls`는 주소에서 `.html`을 뺄 뿐 이 문제를 풀지 않습니다.',
    fix:'`firebase.json`의 `hosting` 안에서 `rewrites`의 마지막 규칙이 모든 경로를 받아 `/index.html`을 보내도록 합니다. 게임은 그 주소를 읽어 방을 고릅니다.',
    verify:'방 주소를 새 탭에서 열고 새로 고칩니다. 같은 방이 보이고 기존 그림도 뜨는지 살핍니다.'
   },
   {
    symptom:'지금 게임은 작은데 Spark에서 저장 한도 때문에 새 배포가 막힙니다',
    cause:'현재 버전뿐 아니라 **이전 배포 파일**도 저장 공간을 차지합니다.',
    fix:'문제가 생겼을 때 되돌릴 버전은 남기고, 필요 없는 배포만 정리합니다. Hosting에서 보관할 개수도 정합니다.',
    verify:'프로젝트 저장량이 10 GB 아래로 내려간 뒤 새 버전을 올려 봅니다.'
   },
   {
    symptom:'새 버전을 올리지 않았는데 수업 중 여러 사이트가 함께 열리지 않습니다',
    cause:'사용량 안내에 따르면 Spark에서 **월 10 GB**를 모두 전송하면 짧은 유예 기간 뒤 사이트 제공이 멈춥니다.',
    fix:'프로젝트 전송량을 확인합니다. 한도에 닿았다면 다음 달 초까지 쓸 대체 주소를 안내합니다.',
    verify:'다음 달에 원래 주소에서 게임과 그림이 모두 열리는지 확인합니다.'
   }
  ]
 },
 amplify:{
  kind:'service',
  depth:'B',
  quick:{free:'Basic 월 100 GB, 요청 100만 건',over:'전송 한도 도달 시 다음 달까지 중단',school:'학기 중 무료 계정 종료일 확인'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'Basic은 월 0달러입니다. 연결한 **Amazon S3** 같은 다른 AWS 서비스에는 자체 요금이 적용됩니다.',
    src:'https://aws.amazon.com/amplify/pricing/'
   }
  },
  panel:{
   title:'퀴즈 한 판과 배포가 쓰는 양',
   intro:'학생 30명이 20일 동안 하루 한 판씩 풉니다. 한 판에 50번 요청해 20 MB를 받고 점수 기록 10 KB를 남긴다고 가정합니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['전송량','월 100 GB','30 × 20일 × 20 MB = 12 GB입니다. 여섯 반이면 72 GB입니다.'],
    ['전송망 요청','월 100만 건','30 × 20일 × 50건 = 30,000건입니다.'],
    ['호스팅 연산','월 5 vCPU시간','학생 수와 별개로 가상 CPU 한 개를 3분씩 100번 온전히 쓰면 300분으로 한도를 채웁니다.'],
    ['점수 저장','백엔드별 1 GB·월','30 × 20일 × 10 KB = 6,000 KB입니다. 한 달 동안 쌓인 기록의 크기입니다.']
   ]
  },
  traps:[
   {
    symptom:'주소는 열리는데 customHttp.yml에 적은 응답 헤더가 보이지 않습니다',
    cause:'이 파일은 기존 Amplify Hosting용입니다. 새 Amplify는 프레임워크에 따라 설정 위치가 다릅니다.',
    fix:'Next.js라면 `next.config.js`의 `headers()`에, Nuxt라면 `nuxt.config`의 `routeRules`에 옮깁니다.',
    verify:'다시 배포하고 개발자 도구의 Network에서 해당 파일을 골라 Response Headers를 읽습니다.'
   },
   {
    symptom:'Next.js 빌드에 특정 헤더 규칙을 건너뛴다는 경고가 뜹니다',
    cause:'`headers()`에 `has`나 `missing` 조건이 붙으면 새 Amplify가 그 규칙을 건너뜁니다.',
    fix:'조건이 필요하면 요청을 처리하는 중간 코드인 미들웨어에서 헤더를 설정합니다.',
    verify:'경고가 사라지고 조건에 맞는 요청에만 헤더가 붙는지 확인합니다.'
   },
   {
    symptom:'첫 화면은 보이는데 점수 조회만 실패합니다',
    cause:'첫 화면이 캐시에 남아 있으면 점수 조회를 맡은 서버가 멈춰도 첫 화면은 보일 수 있습니다. 콘솔에서 백엔드 연산량을 확인합니다.',
    fix:'Basic의 연산 한도를 채웠다면 다음 달까지 점수 저장 없이 진행할 활동을 안내합니다.',
    verify:'한도가 갱신된 뒤 시험 점수를 저장하고 다시 조회합니다.'
   }
  ]
 },
 azurestatic:{
  kind:'service',
  depth:'B',
  quick:{free:'환경당 250 MB, 합계 500 MB',over:'Free 월 100 GB 초과 시 제공 중단',school:'학교 조직으로 제한하려면 Standard'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'Standard에서는 구독의 월 100 GB를 넘긴 전송량에 **GB당 0.20달러**가 붙습니다.',
    src:'https://learn.microsoft.com/en-us/azure/static-web-apps/quotas'
   }
  },
  panel:{
   title:'Free에서 한 반이 게임을 검토할 때',
   intro:'학생 30명이 20일 동안 하루에 한 번 10 MB씩 받습니다. 교사는 각각 180 MB인 운영본 하나와 미리보기 둘을 올리려고 합니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['한 환경','250 MB','운영본 한 개를 올리면 250 − 180 = 70 MB가 남습니다.'],
    ['미리보기','앱당 3개','두 개를 만들면 개수로는 한 자리가 남습니다.'],
    ['모든 환경','앱당 500 MB','180 × 3 = 540 MB입니다. 전체 한도를 **40 MB** 넘습니다.'],
    ['월 전송량','구독당 100 GB','30 × 20 × 10 MB = 6,000 MB입니다. 같은 구독의 다른 앱도 함께 셉니다.']
   ]
  },
  traps:[
   {
    symptom:'학교 밖의 개인 Microsoft 계정으로도 로그인이 됩니다',
    cause:'기본 로그인은 Microsoft 계정인지 확인합니다. 어느 학교 소속인지는 가리지 않습니다.',
    fix:'Standard에서 학교의 계정 관리 단위인 **테넌트**를 지정해 인증 공급자를 등록합니다. 초대받은 외부인도 들어올 수 있으므로 수업 자료에는 승인된 역할을 요구합니다.',
    verify:'학교 계정, 학교에 등록하지 않은 개인 계정, 초대받은 외부 계정으로 로그인과 자료 열람을 따로 시험합니다.'
   },
   {
    symptom:'학생이 메뉴를 눌렀더니 교사용 화면이 나타납니다',
    cause:'경로 규칙은 서버에 보낸 요청에 적용됩니다. 브라우저 안에서만 화면을 바꾸면 검사를 거치지 않습니다.',
    fix:'학생 메뉴에서 교사용 항목을 숨기고, 정답을 읽거나 고치는 서버 요청마다 교사 역할을 확인합니다.',
    verify:'학생 계정으로 직접 정답을 요청해도 내용이 오지 않고 수정도 거절되는지 확인합니다.'
   }
  ]
 },
 faas:{
  kind:'concept',
  depth:'B',
  quick:{scene:'게임이 끝날 때 답안 한 번 채점',decide:'함수가 끝나도 남길 기록과 저장할 곳',myth:'다음 요청도 같은 메모리를 쓴다는 생각'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'함수 한 번으로 끝낼 수 있는 일인지 가려 봅니다',
   rail:'선택 기준',
   intro:'학생이 답안을 낸 뒤, 다음 요청을 처리할 때까지 앱이 앱에 필요한 것과 이미 만들어 둔 코드를 살펴봅니다.',
   cols:['장면','앱에 필요한 것','알맞은 방식'],
   rows:[
    ['정답 확인','방금 받은 답안','함수가 답안을 검사해 정답 여부를 돌려주면 끝납니다.'],
    ['점수 누적','앞서 채점한 결과와 제출 번호','함수는 한 건씩 채점하고 **공용 저장소**에서 앞선 기록과 합칩니다.'],
    ['실시간 대전','현재 순서와 방에 남은 참가자','같은 메모리로 차례를 관리한다면 방을 맡을 서버를 둡니다.'],
    ['서버 앱 배포','이미 만든 서버 코드를 실행할 환경','서버 앱을 통째로 올리고 운영체제 관리를 맡기려면 **PaaS**를 검토합니다.']
   ]
  },
  traps:[
   {
    symptom:'채점이 늦어 버튼을 다시 눌렀더니 같은 점수가 두 번 더해졌습니다',
    cause:'다시 보낼 때마다 새 제출 번호를 만들면 서버는 두 건을 서로 다른 답안으로 봅니다. 응답을 기다리지 않고 일을 맡기는 비동기 호출에서는 Lambda가 실패한 작업을 다시 실행할 수도 있습니다.',
    fix:'요청 기록에서 처음과 두 번째 제출 번호를 비교합니다. 다시 보낼 때는 처음 번호를 씁니다. 데이터베이스에서 **학생·과제·제출 번호**가 모두 같은 기록은 한 건만 허용합니다.',
    verify:'같은 번호와 답안을 동시에 두 번 보냅니다. 양쪽에 같은 결과가 뜨고 저장된 기록은 한 줄인지 봅니다.'
   },
   {
    symptom:'혼자 시험할 때는 순위가 쌓였는데 수업을 시작하니 일부 점수만 보입니다',
    cause:'Lambda가 실행 환경을 교체하면 이전 환경의 메모리나 임시 파일에만 쓴 점수를 읽을 수 없습니다.',
    fix:'점수와 제출 번호를 **공용 저장소**에 남기고 순위를 매길 때도 그곳에서 읽게 합니다.',
    verify:'서로 다른 학생의 점수를 저장하고 함수를 다시 배포한 뒤 두 점수가 모두 보이는지 확인합니다.'
   }
  ]
 },
 cloudflareworkers:{
  kind:'service',
  depth:'A',
  quick:{free:'계정당 하루 10만 건, 건당 CPU 10 ms',over:'일일 요청 한도 초과 시 오류 1027',school:'오전 9시 기준으로 수업별 요청 합산'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'Paid에서 지출 한도를 정해도 사용량 집계와 차단에 시간이 걸려 **설정액을 넘을 수 있습니다**. Durable Objects, KV, R2의 요금에는 이 한도가 적용되지 않습니다.',
    src:'https://developers.cloudflare.com/workers/platform/spend-management/'
   }
  },
  panel:{
   title:'학생이 보낸 요청과 서버가 다시 보낸 요청을 구분합니다',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 같은 집계 구간에 한 사람당 50번 요청합니다. 점수판을 매초 읽는 경우와 한 반의 점수를 한꺼번에 모으는 경우는 따로 계산했습니다. ms는 밀리초입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['하루 요청','계정당 100,000건','30명 × 6반 × 50회는 **9,000건**입니다. 40분 동안 매초 조회하면 한 반만 해도 72,000건, 두 반이면 144,000건입니다.'],
    ['계산 시간','웹 요청 한 건에 CPU 10 ms','한 명당 한 번씩 8 ms를 쓰면 합계는 240 ms여도 각 요청은 한도 안입니다. **한 건에 12 ms**를 쓰면 그 요청은 한도를 넘습니다.'],
    ['외부 웹 요청','Worker 한 번 실행에 50회','한 반을 한 번에 집계하면서 학생별로 외부 서버에 두 번씩 물으면 30명 × 2회로 **60회**입니다. 여러 명의 점수를 묶어 조회합니다.'],
    ['KV 읽기·쓰기','한 번 실행에 관련 서비스 연산 1,000회','이름과 값을 짝지어 저장하는 KV에서 30명분을 한 번씩 읽고 쓰면 60회입니다. 이 한도에는 들어가지만 KV의 하루 쓰기 한도는 따로 봅니다.'],
    ['메모리','실행 공간 하나에 128 MB','같은 실행 공간에서 5 MB짜리 파일 30개를 동시에 읽어 두면 **150 MB**입니다. 실제로는 여러 공간에 나뉠 수 있습니다.'],
    ['시작 준비','요청 처리 전 초기화 1초','여섯 반의 문제를 반마다 0.2초씩 차례로 미리 읽으면 **1.2초**입니다. 요청이 들어올 때 해당 반의 문제만 읽게 합니다.']
   ]
  },
  clinic:{
   title:'채점 기능을 부탁할 때 덧붙일 조건',
   mode:'request',
   cases:[
    {
     label:'AI 채점 권한',
     bad:'AI 키를 숨기고 주소만 알면 누구나 채점을 요청할 수 있게 해 주십시오.',
     bugs:['주소를 아는 사람이 수업과 관계없이 요청을 보내도 **외부 AI 사용료**가 생길 수 있습니다.'],
     good:'채점 주소에서 학생의 신원과 반, 남은 호출 횟수를 먼저 확인해 주십시오. 조건을 통과한 답안만 정해진 외부 AI로 보냅니다. 서버의 env.AI_API_KEY를 쓰고 응답과 로그에는 키를 남기지 않습니다.',
     verify:['다른 반 학생과 횟수를 다 쓴 학생으로 시험해 외부 호출이 생기지 않는지 확인합니다.','정상 답안의 응답과 로그에 키가 없는지 봅니다.'],
     whyTitle:'누가 호출할 수 있는지도 정합니다',
     whyBody:'Secrets는 키를 보관합니다. 어느 학생이 채점을 몇 번까지 요청할 수 있는지는 앱에서 검사합니다.'
    },
    {
     label:'유료 사용량',
     bad:'Workers에 지출 한도를 걸어 저장 비용까지 모두 제한해 주십시오.',
     bugs:['같은 계정의 다른 Worker도 차단될 수 있습니다.','저장소 요금은 차단 뒤에도 따로 늘 수 있습니다.'],
     good:'시험 답안을 채점할 때 잰 CPU 시간으로 요청당 계산 한도인 limits.cpu_ms를 제안해 주십시오. 계정의 Workers 지출 한도에 걸릴 때 멈추는 앱과 따로 청구되는 저장소를 구분합니다. 설정은 바꾸지 마십시오.',
     verify:['측정한 계산 시간과 제안한 한도를 비교합니다.','다른 반의 앱도 함께 멈추는지 보고 대신 할 활동을 정합니다.'],
     whyTitle:'한 번의 계산과 한 달 지출을 나눕니다',
     whyBody:'한 건에 쓸 계산 시간을 정해도 요청 횟수는 제한되지 않습니다. 계정의 사용액이 한도에 닿은 뒤 실제로 차단되기까지 시간도 걸립니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'Metrics의 Errors by outcome에서 **Exceeded CPU limit**과 Exceeded memory limit 중 어느 쪽이 늘었는지 봅니다.',
    fix:'계산 시간을 넘겼다면 반복 계산을 줄입니다. 메모리를 넘겼다면 큰 파일을 통째로 읽지 말고 조금씩 받아 처리합니다.',
    verify:'같은 답안을 다시 보내 결과가 맞고 해당 오류가 더 늘지 않는지 확인합니다.'
   },
   {
    cause:'**run_worker_first**에 해당하는 경로에서는 한도를 넘겨도 정적 파일을 대신 보내 주지 않습니다. 그림 경로가 여기에 들어갔는지 봅니다.',
    fix:'아무나 봐도 되는 화면과 그림만 직접 보냅니다. 학생별 기록은 권한 검사를 유지하고 초마다 되풀이하는 조회를 줄입니다.',
    verify:'공개 그림은 Worker를 실행하지 않고 열리며, 로그인하지 않은 상태에서 학생 기록은 열리지 않는지 봅니다.'
   },
   {
    cause:'1103은 다른 이유로도 생깁니다. **Billing → Spend Management**에서 한도에 걸려 차단됐는지 확인합니다.',
    fix:'차단됐다면 사용량을 늘린 요청을 줄입니다. 승인 없이 한도를 올리지 않고 다음 결제 주기까지 대체 활동을 진행합니다.',
    verify:'새 결제 주기에 차단이 풀린 뒤 시험 답안을 보내 채점 결과를 확인합니다.'
   },
   {
    cause:'Wrangler의 호환 기준일인 **compatibility_date**가 2026-08-04 이후라면 Node.js 호환 기능이 기본으로 켜집니다. 그래도 일부 기능은 이름만 가져올 수 있습니다.',
    fix:'Supported Node.js APIs와 Non-functional stub 목록에서 문제가 난 기능을 찾습니다. 지원하지 않는 기능을 쓰는 패키지는 Workers에서 작동하는 것으로 바꿉니다.',
    verify:'npx wrangler dev에서 해당 기능을 끝까지 실행해 기대한 결과가 나오는지 봅니다.'
   }
  ]
 },
 lambda:{
  kind:'service',
  depth:'B',
  quick:{free:'이벤트 함수 월 100만 건, 40만 GB-초',over:'무료량 초과분은 지역별 요금표 확인',school:'새 계정의 실제 동시 실행 한도 확인'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'학교의 여러 계정을 묶는 AWS Organizations에 가입하면 Free account plan이 **자동으로 유료 계정으로 전환**됩니다. 가입 전에 학교의 결제 승인 범위를 확인합니다.',
    src:'https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html'
   }
  },
  panel:{
   title:'호출 횟수와 처리 시간을 따로 계산합니다',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 한 달에 20일씩 차례로 수업합니다. 학생마다 하루에 20번씩 일반 이벤트 함수를 호출합니다. 메모리는 256 MB, 평균 청구 시간은 0.5초로 잡았습니다. 재시도와 다른 함수, 연결한 서비스의 비용은 제외했습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['호출 횟수','월 1,000,000건','30명 × 6반 × 20일 × 20회는 **72,000건**으로 월 무료량의 7.2%입니다.'],
    ['연산량','월 400,000 GB-초','메모리 크기에 청구 시간을 곱합니다. 72,000건 × 0.25 GB × 0.5초는 **9,000 GB-초**로 무료량의 2.25%입니다.'],
    ['무료 계정','최대 6개월, 크레딧 소진 시 종료','3월 1일 가입했다면 길어도 9월 1일 무렵에 끝납니다. 여섯 반이 쓸 잔액이 남아 있는지도 확인합니다.'],
    ['동시 실행','지역별 기본 1,000개, 새 계정은 더 적을 수 있음','30명의 요청이 1초 동안 모두 겹치면 동시에 30건을 처리해야 합니다. 앞 반의 처리가 끝나고 다음 반이 시작한다면 180건이 한꺼번에 겹치지는 않습니다.'],
    ['직접 보낼 크기','일반 동기 호출의 요청과 응답 각각 6 MB','결과를 바로 돌려받는 동기 호출에서 학생마다 2 MB를 보내면 한도 안입니다. 30명분을 한 요청에 묶으면 **60 MB**로 한도를 넘습니다.']
   ]
  },
  traps:[
   {
    symptom:'사진 한 장을 올렸는데 함수 호출 수가 계속 늘어납니다',
    cause:'미리보기를 저장한 경로도 **업로드 알림 조건**에 들어가면 함수가 방금 만든 파일을 또 처리합니다.',
    fix:'기록에서 입력과 출력 경로를 비교합니다. 반복이 확인되면 담당자가 해당 함수의 예약 동시 실행 수를 0으로 두어 새 실행을 막습니다. 원본 경로만 알림 대상으로 고치고 대기 중인 작업을 확인한 뒤 설정을 복구합니다.',
    verify:'시험 사진을 올리고 미리보기 경로가 다음 호출의 입력으로 잡히지 않는지 봅니다.'
   },
   {
    symptom:'큰 사진을 처리할 때 Task timed out after 3.00 seconds가 찍힙니다',
    cause:'일반 이벤트 함수의 기본 실행 제한은 **3초**입니다. 파일 처리나 외부 응답을 기다리다가 이 시간이 지날 수 있습니다.',
    fix:'Configuration → General configuration에서 실제 처리 시간에 맞춰 Timeout을 조정합니다. 외부 응답을 기다리는 시간은 함수의 실행 제한보다 짧게 둡니다.',
    verify:'수업에서 받을 가장 큰 파일을 보내고 CloudWatch의 REPORT 줄에서 Duration이 설정한 시간보다 충분히 짧은지 확인합니다.'
   }
  ]
 },
 paas:{
  kind:'concept',
  depth:'B',
  quick:{scene:'게임 방에서 순서를 정하는 서버 배포',decide:'앱과 운영체제 중 직접 관리할 범위',myth:'서버를 맡기면 학생 기록도 알아서 관리된다는 생각'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'내가 바꿔야 하는 부분에 따라 고릅니다',
   rail:'배포 방식',
   intro:'AI가 만든 결과물에서 수업 전에 직접 손봐야 할 부분을 찾습니다.',
   cols:['바꿀 부분','앱에서 확인할 점','고를 방식'],
   rows:[
    ['화면과 문제','HTML, CSS, JavaScript 파일만 있으면 브라우저에서 한 판을 끝까지 진행할 수 있습니다.','**정적 게시**로 충분합니다. Railway의 정적 Website는 서버 앱을 띄우지 않아 잠들지 않습니다.'],
    ['서버의 규칙','학생들이 낸 답을 모아 다음 차례를 정하는 서버 코드를 바꿉니다.','**PaaS**에 변경한 앱을 올립니다. 앱이 쓰는 실행 환경을 지원하는지 봅니다.'],
    ['운영체제','서버의 운영체제를 직접 설치하고 필요한 업데이트도 골라 적용해야 합니다.','가상 컴퓨터부터 직접 관리하는 **IaaS**를 검토합니다.']
   ]
  },
  traps:[
   {
    symptom:'Google Cloud에서 예산 알림이 온 뒤에도 사용액이 계속 늘어납니다',
    cause:'**알림 전용 예산**은 정해 둔 금액에 도달했을 때 통지를 보냅니다. 서버 사용은 계속될 수 있습니다.',
    fix:'의도하지 않은 반복 요청부터 멈춥니다. 다음 수업 전에 누가 알림을 받고 어떤 작업을 중단할지 정합니다.',
    verify:'알림을 설정한 예산의 대상이 수업용 서버와 맞는지 보고, 조치한 뒤 실제 요청 수가 줄었는지 확인합니다.'
   },
   {
    symptom:'Render에서 게임 규칙을 고쳐 올린 뒤 어제 제출한 그림이 보이지 않습니다',
    cause:'무료 웹 서비스의 임시 폴더에 올린 파일은 재배포, 재시작, 휴면 때 사라집니다.',
    fix:'그림은 외부 파일 저장소로 옮기고 어느 학생의 작품인지는 별도 데이터베이스에 기록합니다.',
    verify:'시험 작품을 제출하고 서버를 다시 배포한 뒤 제출자와 그림이 함께 보이는지 확인합니다.'
   }
  ]
 },
 saas:{
  kind:'concept',
  depth:'C',
  quick:{scene:'기존 퀴즈 도구로 모둠 평가 준비',decide:'설정만으로 바꿀 수 있어야 할 규칙',myth:'가입이 없으면 심의 대상에서 빠진다는 생각'},
  meta:{checked:'2026-12-22'},
  scope:'기존 퀴즈 도구로 수업을 마칠지, 채점 기능을 따로 만들지 정할 때 읽습니다.',
  traps:[
   {
    symptom:'결과 파일에서 이름을 지웠는데도 명렬표를 보니 누구의 답인지 알 수 있습니다',
    cause:'반과 번호처럼 **다른 정보와 쉽게 대조해** 학생을 알아볼 수 있는 자료도 개인정보에 해당합니다.',
    fix:'학생과 연결할 수 없는 가상 기록으로 시연합니다. 실제 기록을 올리기 전에는 학교 담당자와 처리 조건을 확인합니다.',
    verify:'시험 파일과 계정에 실제 반과 번호가 남아 있는지, 별칭을 학생 이름과 짝지은 표가 있는지 살핍니다.'
   }
  ]
 },
 cloudrun:{
  kind:'service',
  depth:'B',
  quick:{free:'요청 기반 월 2,000,000건 상당 할인',over:'무료 할인액을 넘으면 지역별 단가로 청구',school:'배포 프로젝트의 Cloud Billing 확인'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'Cloud Billing의 지출 상한은 한 프로젝트의 대상 서비스 하나에 적용됩니다. 차단까지 시차가 있어 **한도를 넘긴 비용도 청구**됩니다. 연결한 데이터베이스 비용은 따로 확인합니다.',
    src:'https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps'
   }
  },
  panel:{
   title:'채점 요청과 실시간 연결을 따로 계산합니다',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 한 달에 20일 수업하고, 학생마다 하루 20번 채점을 요청합니다. 반마다 서버 한 대를 10분 쓴다고 보고 미국 중부(us-central1)의 요청 기반 요금으로 계산했습니다. 파일 전송과 40분간 실시간으로 연결하는 경우는 따로 계산했습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['채점 요청','월 2,000,000건 상당','30명 × 6반 × 20회 × 20일은 **72,000건**입니다. 표에 적힌 요청 수의 3.6%입니다.'],
    ['연산 시간','월 180,000 vCPU-초 상당','가상 연산 장치인 vCPU 한 개를 쓰면 600초 × 6반 × 20일로 **72,000 vCPU-초**입니다.'],
    ['메모리','월 360,000 GiB-초 상당','메모리 0.5 GiB에 청구 시간 72,000초를 곱하면 **36,000 GiB-초**입니다. 서버가 여러 대면 각각 계산해 더합니다.'],
    ['파일 전송','북미 안에서 월 1 GiB','30명 × 6반이 매일 한 번씩 2 MB를 새로 받으면 3일에 1,080 MB입니다. 한국 학교로 보낼 때는 **북미 안에서만 적용되는 무료량**을 빼지 않습니다.'],
    ['실시간 연결','요금과 별개로 기본 5분, 최대 60분','40분을 5분씩 나누면 8구간입니다. 30명이 처음부터 연결하고 끊길 때마다 바로 입장한다고 봅니다. 수업이 끝나기 전까지 한 명당 7번, 반 전체로는 **약 210번** 다시 접속합니다.']
   ]
  },
  traps:[
   {
    symptom:'학생마다 게임을 시작한 지 5분쯤 지나면 연결이 끊깁니다',
    cause:'Cloud Run은 WebSocket도 **오래 걸리는 웹 요청**으로 처리합니다. 게임 코드에 제한이 없어도 서버의 요청 시간이 끝나면 연결이 닫힙니다.',
    fix:'수업 길이에 맞춰 요청 시간 제한을 조정하고, 재접속할 때 서버가 학생의 입장 권한을 다시 확인하도록 합니다.',
    verify:'시험 서버에서 제한을 60초로 줄여 연결이 닫힌 뒤 문제 번호와 점수가 복구되는지 보고 원래 설정으로 되돌립니다.'
   },
   {
    symptom:'방학 중에 게임을 연 학생이 없는데도 대기 요금이 찍힙니다',
    cause:'요청에 따라 요금을 내는 방식에서도 **최소 인스턴스 수**를 1 이상으로 두면 대기하는 서버에 낮은 단가가 적용됩니다.',
    fix:'대기 서버가 필요 없다면 서비스 전체와 배포한 버전별로 최솟값을 확인해 0으로 맞춥니다.',
    verify:'요청 기반 요금제가 적용됐는지 보고 열린 연결이 없는 시간대의 대기 요금을 확인합니다.'
   },
   {
    symptom:'점수판을 새 버전으로 바꾸자 이전 기록이 사라졌습니다',
    cause:'컨테이너 안에 쓴 파일은 **서버의 메모리**를 차지하며 인스턴스가 멈추면 사라집니다.',
    fix:'점수와 진행 중인 문제 번호를 외부 데이터베이스에 저장하고 어느 서버에서나 불러올 수 있게 합니다.',
    verify:'시험 방에서 한 문제를 푼 뒤 이전 인스턴스가 없는 새 버전에서 같은 점수가 나오는지 봅니다.'
   }
  ]
 },
 render:{
  kind:'service',
  depth:'B',
  quick:{free:'웹 서버 월 750시간, DB 1 GB',over:'카드가 없으면 무료 서비스 모두 정지',school:'수업 직전에 한 번 열어 깨우기'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'결제 수단을 연결하면 포함량을 넘긴 전송량에 **1 GB당 $0.15**가 청구됩니다. 연결하지 않으면 그달의 무료 서비스가 모두 멈춥니다.',
    src:'https://render.com/docs/outbound-bandwidth'
   }
  },
  panel:{
   title:'무료 한도를 한 반 30명으로 환산하면',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 한 달에 20일 쓰는 경우로 계산했습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['서버 실행 시간','워크스페이스 하나에 월 750시간','한 대를 31일 내내 켜도 744시간입니다. 두 대를 매일 13시간씩 30일 켜면 **780시간**으로 넘칩니다.'],
    ['다시 켜지는 시간','약 1분','쉬는 시간에 20분씩 비면 반이 바뀔 때마다 첫 접속이 약 1분 늦습니다.'],
    ['내보내는 전송량','Hobby 월 5 GB','학생이 매일 2 MB를 받으면 한 달에 약 **7.2 GB**입니다. 그림과 소리를 줄이거나 다른 정적 호스팅에 둡니다.'],
    ['데이터베이스','1 GB · 만든 지 30일 뒤 만료','10 KB 답안을 하루 한 번 내면 20일에 36 MB입니다. 용량보다 **만료일**이 먼저 옵니다.'],
    ['빌드 시간','Hobby 월 500분','2분 걸리는 배포를 40번 하면 80분입니다.']
   ]
  },
  traps:[
   {
    symptom:'쉬는 시간 뒤 첫 접속에서 게임 대신 Render 로딩 화면이 나옵니다',
    cause:'무료 웹 서버는 들어오는 요청이 **15분** 동안 없으면 잠들고, 깨어나는 데 약 1분이 걸립니다.',
    fix:'수업 직전에 교사가 주소를 열어 첫 응답을 받아 둡니다. 시작 화면을 정적 사이트로 떼어 내면 서버를 기다리는 동안에도 안내가 보입니다.',
    verify:'20분 동안 접속하지 않다가 열어, 첫 응답과 두 번째 응답의 시간을 비교합니다.'
   },
   {
    symptom:'다시 배포했더니 학생이 올린 그림과 점수가 없어졌습니다',
    cause:'무료 웹 서버의 파일 공간은 임시입니다. 올린 그림과 **SQLite 파일**은 재배포, 재시작, 휴면 때마다 지워집니다.',
    fix:'그림은 파일 저장소에, 점수는 별도 데이터베이스에 저장하도록 바꿉니다.',
    verify:'시험 그림과 점수를 하나씩 넣고 다시 배포한 뒤에도 남아 있는지 봅니다.',
    link:'baas'
   },
   {
    symptom:'Pro로 바꿨는데도 서버가 계속 잠듭니다',
    cause:'워크스페이스 요금제를 올려도 서비스마다 걸린 **무료 인스턴스 제한**은 풀리지 않습니다.',
    fix:'잠들면 안 되는 서버 하나만 골라 그 서비스의 Compute Plan을 유료로 바꿉니다.',
    verify:'워크스페이스 등급과 해당 서비스의 등급을 따로 열어 확인합니다.'
   },
   {
    symptom:'무료 데이터베이스가 만료됐다는 알림이 오고 접속이 막혔습니다',
    cause:'무료 Postgres는 만든 지 **30일**이면 만료됩니다. 14일의 유예 기간이 지나면 데이터까지 삭제됩니다.',
    fix:'유예 기간 안이면 유료로 바꿔 자료를 내려받습니다. 아직 만료 전이면 지금 복사본을 만듭니다.',
    verify:'복사본을 다른 데이터베이스에 넣어 기록 수가 같은지 셉니다.'
   }
  ]
 },
 flyio:{
  kind:'service',
  depth:'B',
  quick:{free:'카드 없이 한 번 $1, 등록하면 월 $5',over:'카드 등록 시 유료 전환과 그달 전액 청구',school:'무료 조직에 동료 교사 초대 불가'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'카드를 등록한 Free에서 월 $5를 다 쓰면 서버가 계속 실행되면서 Developer로 자동 전환됩니다. 그달의 $5 혜택이 사라져 **첫 1센트부터 그달 사용액 전체**가 청구됩니다.',
    src:'https://docs.fly.io/about/free-plan'
   }
  },
  panel:{
   title:'카드 유무에 따라 달라지는 수업 계획',
   rail:'무료 조건',
   intro:'30명씩 여섯 반이 한 조직의 서버를 씁니다. 각 반이 머신 한 대에 40분간 연결해야 하는 상황입니다. 전송량은 한 달에 20일, 학생마다 수업당 한 번씩 파일을 새로 받는 조건입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['체험 기간','카드 없이 일회성 $1, 7일 뒤 만료','가입하고 다음 주 같은 요일에 첫 수업을 열면 이미 만료됐을 수 있습니다. 가입 시각과 수업 시작 시각을 비교합니다.'],
    ['연속 실행','카드 없이 머신당 5분','40분은 5분씩 8구간입니다. **첫 5분**이 끝날 때부터 같은 연결을 유지할 수 없습니다.'],
    ['월 사용분','카드 등록 시 월 $5','다른 크레딧 없이 앞선 반들이 $4.80을 쓰고 마지막 반이 $0.25를 더 쓰면 **$5.05 전액**이 청구 대상입니다.'],
    ['머신 수','최대 3대','앱 두 개를 각각 두 대로 돌리면 총 4대로 한도를 넘습니다. 한 대씩 쓰면 총 2대입니다.'],
    ['인터넷 전송','아시아태평양에서 1 GB당 $0.04','2 MB × 30명 × 6반 × 20일은 7.2 GB로 약 $0.29입니다. 파일이 50 MB라면 180 GB로 **$7.20**입니다.']
   ]
  },
  traps:[
   {
    symptom:'자동 정지를 껐는데도 학생들이 게임을 하는 도중에 서버가 멈춥니다',
    cause:'카드 없이 $1로 체험하는 동안에는 서버가 바빠도 **연속 실행 시간 제한**이 적용됩니다.',
    fix:'체험에서는 방 만들기와 입장을 짧게 시험합니다. 40분간 이어 갈 게임은 5분 제한이 없는 환경으로 옮깁니다.',
    verify:'옮긴 서버에 학교 기기로 접속해 실제 수업 길이만큼 방을 유지해 봅니다.'
   },
   {
    symptom:'머신을 멈췄는데 Billing에서 Volume 금액이 늘어납니다',
    cause:'파일을 보관하는 디스크인 볼륨은 머신에서 떼어 두어도 **할당한 용량**만큼 비용이 듭니다.',
    fix:'어느 앱에 쓰던 볼륨인지 확인하고 보관 비용을 따로 잡습니다. 머신 자체의 기본 디스크도 정지 중에는 30일에 1 GB당 $0.15가 듭니다.',
    verify:'보관할 기록을 열어 본 뒤 청구 내역의 볼륨 용량과 실제 할당량을 맞춰 봅니다.'
   },
   {
    symptom:'같은 게임인데 접속한 머신에 따라 점수가 달라집니다',
    cause:'볼륨 하나는 한 번에 머신 한 대에만 연결됩니다. 같은 앱의 볼륨끼리도 **점수를 자동으로 복사하지 않습니다**.',
    fix:'각 머신이 같은 저장소에서 점수를 읽고 쓰도록 바꿉니다.',
    verify:'한 머신에서 저장한 시험 점수를 다른 머신에서 같은 참가자 번호로 조회합니다.'
   }
  ]
 },
 railway:{
  kind:'service',
  depth:'B',
  quick:{free:'카드 없이 월 $5, 서비스 최대 3개',over:'다음 결제 주기나 요금제 변경까지 정지',school:'Trial에서 외부 AI 연결 시험'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'여섯 반이 서버를 함께 쓸 때 한도와 비용을 따져 봅니다',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 차례로 같은 게임을 합니다. 쉬는 시간 15분 동안은 서버가 데이터를 보내지 않는다고 가정합니다. 학생은 한 달에 20일, 하루 한 번씩 2 MB를 새로 받습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['서비스 수','한 프로젝트에 최대 3개','서버와 데이터베이스를 하나씩 두면 2개입니다. 반마다 서버를 따로 두면 공용 데이터베이스까지 **7개**가 됩니다.'],
    ['휴면','발신이 끊긴 뒤 약 5~10분','쉬는 시간은 하루에 5번, 총 75분입니다. 그중 서버가 잠든 시간은 약 **25~50분**이 될 수 있습니다.'],
    ['외부 전송','서버에서 보낼 때 1 GB당 $0.05','30명 × 6반 × 20일 × 2 MB는 약 7.2 GB로, 월 $5 중 **$0.36**을 씁니다. 정적 Website로 옮긴 그림은 이 계산에서 빠집니다.'],
    ['월 사용분','Free에 매달 $5 포함','Hobby도 월 구독료 $5에 $5 사용분을 포함합니다. 여섯 반이 $7어치를 쓰면 초과분 $2를 더해 총 **$7**을 냅니다.'],
    ['정지 금액','Hobby의 Hard limit은 최소 $10','여섯 반의 사용액이 $5에 이르면 메일을 받도록 설정할 수 있습니다. 서버를 자동으로 멈출 금액은 $5로 정할 수 없습니다.']
   ]
  },
  traps:[
   {
    symptom:'쉬는 시간 뒤 첫 학생의 화면에 502 Bad Gateway가 뜹니다',
    cause:'잠든 서버가 깨어나는 동안 **첫 요청**이 실패할 수 있습니다.',
    fix:'교사가 서버의 상태 조회 주소를 먼저 열어 응답을 받은 뒤 학생에게 화면을 새로 열도록 안내합니다. 오류가 이어지면 서버가 정상인지 확인합니다.',
    verify:'대기 화면에서 첫 조회만 실패할 때는 입장할 수 있는지, 계속 실패할 때는 재시도가 멈추는지 봅니다.'
   },
   {
    symptom:'수업이 끝나고 공개 전송량 그래프가 잠잠한데도 서버가 잠들지 않습니다',
    cause:'데이터베이스에 보내는 **내부 통신**은 공개 그래프에 보이지 않아도 휴면을 막을 수 있습니다.',
    fix:'점수 저장을 마친 뒤에는 빈 방에서 데이터베이스를 주기적으로 조회하지 않게 합니다.',
    verify:'다른 발신이 없는 상태에서 서버가 잠드는지 보고, 다시 입장해 저장한 점수를 읽어 봅니다.'
   },
   {
    symptom:'볼륨을 붙였는데 다시 배포하니 시험 파일이 사라졌습니다',
    cause:'앱이 /app에서 ./data에 쓰면 실제 경로는 **/app/data**입니다. /data에 붙인 볼륨에는 이 파일이 들어가지 않습니다.',
    fix:'남아 있는 파일을 먼저 복사하고 앱이 쓰는 경로에 볼륨을 연결합니다.',
    verify:'새 시험 파일을 저장한 뒤 다시 배포해 같은 파일을 엽니다.'
   }
  ]
 },
 iaas:{
  kind:'concept',
  depth:'C',
  quick:{scene:'교실 기기에서 시험 서버 접속',decide:'어떤 기기에 어느 포트를 열지',myth:'서버를 빌리면 보안 갱신도 맡아 준다는 오해'},
  meta:{checked:'2026-12-22'},
  scope:'수업용 게임에 필요한 운영체제를 직접 설치하고 유지할 수 있을 때 고릅니다.',
  traps:[
   {
    symptom:'시험 서버에서 웹 페이지가 열리는데 교실 기기에서는 연결되지 않습니다',
    cause:'Azure에서는 서버가 속한 작은 네트워크인 서브넷과 서버의 네트워크 카드에 각각 보안 규칙을 둘 수 있습니다. 두 곳 모두 허용해야 요청이 도착합니다.',
    fix:'서버가 실제로 쓰는 포트와 시험 기기의 주소를 확인합니다. 서브넷과 네트워크 카드에서 어느 규칙이 그 요청을 막는지 찾아 고칩니다.',
    verify:'같은 주소를 시험 기기에서 다시 엽니다. 허용하지 않은 기기는 여전히 접속할 수 없어야 합니다.'
   },
   {
    symptom:'서버 안에서 전원을 껐는데 Azure의 연산 요금이 계속 붙습니다',
    cause:'`Stopped (Allocated)`는 장비를 계속 배정받은 상태입니다.',
    fix:'서버를 꺼 둘 동안 연산 비용을 멈추려면 Azure에서 할당을 해제합니다.',
    verify:'`Stopped (Deallocated)` 표시를 보고 디스크 비용은 따로 확인합니다.'
   }
  ]
 },
 lightsail:{
  kind:'service',
  depth:'C',
  quick:{free:'무료 체험 적용 여부는 AWS 계정에서 확인',over:'서울에서 내보낸 초과분은 GB당 0.13달러',school:'학교망에서 IPv4가 필요한지 먼저 확인'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'고정 IPv4는 서버에 연결하면 추가 요금이 없습니다. 연결하지 않은 채 1시간을 넘기면 시간당 0.005달러가 붙습니다.',
    src:'https://aws.amazon.com/lightsail/faq/'
   }
  },
  scope:'필요한 디스크 크기와 한 달 전송량을 미리 가늠할 수 있을 때 고릅니다.',
  traps:[
   {
    symptom:'방학 내내 서버를 중지했는데도 청구서에 서버 요금이 나옵니다',
    cause:'Lightsail은 중지한 서버에도 시간당 요금을 월 상한까지 매깁니다.',
    fix:'서버를 계속 보관할지 정합니다. 더 쓰지 않는다면 백업 사본으로 복구할 수 있는지 시험합니다. 서버 자체의 요금은 삭제해야 멈춥니다.',
    verify:'서버 사용 시간이 더 늘지 않는지 보고, 백업 사본과 연결이 풀린 고정 IP도 확인합니다.'
   },
   {
    symptom:'월 3.50달러 서버에 고정 IPv4를 연결할 수 없습니다',
    cause:'이 Linux 요금제는 IPv6 전용입니다.',
    fix:'학교망에 IPv4가 필요하면 공인 IPv4 포함 묶음을 선택해 고정 IP를 연결합니다.',
    verify:'시험 서버를 껐다 켠 뒤 같은 주소로 학교 기기에서 접속합니다.'
   }
  ]
 },
 ec2:{
  kind:'service',
  depth:'C',
  quick:{free:'신규 고객 크레딧 100달러, 추가 최대 100달러',over:'크레딧을 다 쓰거나 6개월이 지나면 무료 종료',school:'웹 접속과 관리 접속의 허용 주소 구분'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'공인 IPv4는 연결 여부와 관계없이 시간당 0.005달러입니다. 주소 하나를 30일 내내 보유하면 크레딧 적용 전 **3.60달러**입니다.',
    src:'https://aws.amazon.com/vpc/pricing/'
   }
  },
  scope:'게임의 사양에 맞춰 CPU와 메모리를 고르고 접속 규칙까지 관리할 때 적합합니다.',
  traps:[
   {
    symptom:'리눅스에서 halt를 실행했는데 콘솔에 running이 남습니다',
    cause:'`halt`는 CPU 동작만 멈출 수 있습니다. EC2가 실행 중이면 접속자가 없어도 요금이 붙습니다.',
    fix:'저장용 디스크인 EBS에서 부팅하는 서버라면 콘솔에서 해당 서버를 고릅니다. Instance state를 열고 Stop instance를 누릅니다.',
    verify:'콘솔에 **stopped**가 표시되는지 확인하고 남은 디스크와 주소 요금을 따로 봅니다.'
   },
   {
    symptom:'다시 켠 서버가 어제 나눠 준 숫자 주소로 열리지 않습니다',
    cause:'자동으로 받은 공인 IPv4는 중지한 뒤 다시 켤 때 바뀔 수 있습니다.',
    fix:'콘솔의 현재 주소와 안내문을 비교합니다. 주소를 계속 유지해야 한다면 고정 주소인 Elastic IP 비용을 계산합니다.',
    verify:'학생 기기에서 현재 주소로 접속해 첫 화면이 열리는지 봅니다.'
   }
  ]
 },
 ncpserver:{
  kind:'service',
  depth:'C',
  quick:{free:'Micro는 첫 결제 수단 등록 달부터 1년',over:'체험 뒤 반납하지 않으면 자동 과금',school:'학교가 지정한 포털과 인증 범위 확인'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'Micro의 무료 기간은 **결제 수단을 처음 등록한 달**부터 계산합니다. 서버를 나중에 만들어도 마찬가지입니다. 1년 뒤까지 반납하지 않으면 요금이 붙습니다.',
    src:'https://www.ncloud.com/main/creditEvent'
   }
  },
  scope:'국내 가상 서버를 직접 관리하고 학교의 클라우드 이용 기준을 확인할 수 있을 때 고릅니다.',
  traps:[
   {
    symptom:'무료 Micro 서버를 쓰는데 공인 IP 요금이 나옵니다',
    cause:'Micro 무료 체험에는 외부 접속용 공인 IP가 포함되지 않습니다. 서버와 연결을 끊어도 주소를 보유하는 동안 비용이 듭니다.',
    fix:'Public IP에서 연결 대상을 찾습니다. 안내문과 다른 서비스에서 쓰지 않는 주소만 반납합니다.',
    verify:'반납한 주소가 보유 목록에서 빠지고 이후 사용 시간이 더 늘지 않는지 봅니다.'
   },
   {
    symptom:'방학 중 정지해 둔 서버의 반납 안내가 왔습니다',
    cause:'정지 할인 대상은 한 번에 최대 90일, 12개월 동안 누적 180일이라는 제한이 있습니다.',
    fix:'반납 전에 필요한 자료를 다른 곳에 백업합니다. 반납이 끝난 서버는 복구할 수 없습니다.',
    verify:'사본에서 게임과 마지막 저장 기록이 열리는지 확인합니다.'
   }
  ]
 },
 digitalocean:{
  kind:'service',
  depth:'C',
  quick:{free:'App Platform 정적 앱 최대 3개',over:'정적 앱 초과 전송은 GiB당 0.02달러',school:'Droplet은 생성 전에 결제 수단 등록'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'billing',
    text:'CPU 묶음형 Droplet은 초 단위로 과금합니다. 최소 요금은 60초 사용료와 0.01달러 중 큰 금액입니다.',
    src:'https://docs.digitalocean.com/products/droplets/details/pricing/'
   }
  },
  scope:'게임 파일만 있는지, 별도로 설치할 서버 프로그램도 있는지부터 확인합니다.',
  traps:[
   {
    symptom:'Power off로 꺼 둔 Droplet에 계속 요금이 붙습니다',
    cause:'CPU 묶음형은 전원을 꺼도 메모리와 연산 자원을 계속 배정해 둡니다.',
    fix:'저장한 자료의 사본을 만들고 복원할 수 있는지 먼저 확인합니다. 더 쓰지 않을 서버는 삭제해야 서버 요금이 멈춥니다.',
    verify:'해당 서버의 사용 시간이 더 늘지 않는지 보고, 남겨 둔 사본의 저장료도 확인합니다.'
   },
   {
    symptom:'Spend alerts에 정한 금액을 넘겨도 서버가 계속 실행됩니다',
    cause:'Droplet의 지출 알림은 사용을 차단하지 않습니다. 전송량 초과 예상치만으로는 알림도 오지 않습니다.',
    fix:'팀 결제 화면의 Droplet Transfer (Bandwidth) Overview에서 예상치를 보고 큰 파일을 줄입니다.',
    verify:'다음 집계에서 실제 발신량과 예상 비용을 다시 비교합니다.'
   }
  ]
 }
}

// 탭 첫 화면의 증상 고르기: [글, 그 글의 함정 번호]. 문장은 글의 함정에서 읽어 한 곳에만 둡니다.
export const triage = [
  ['deploy', 1],
  ['githubpages', 1],
  ['firebasehosting', 0],
  ['faas', 0],
  ['render', 0],
  ['lightsail', 0]
]
