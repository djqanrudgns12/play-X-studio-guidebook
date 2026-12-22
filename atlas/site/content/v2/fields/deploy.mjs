// 배포와 호스팅(deploy) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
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

export const triage = []
