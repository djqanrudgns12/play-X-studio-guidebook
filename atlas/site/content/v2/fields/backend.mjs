// 저장과 서버(backend) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 local:{
  lead:'이 브라우저 안에 설정과 진행 기록을 남깁니다. 다른 기기에서는 보이지 않고, 브라우저 데이터를 지우면 함께 사라집니다.',
  fit:'학생이 늘 같은 기기를 쓰고, 잃어버려도 다시 하면 되는 기록일 때 고릅니다. 음량, 난이도, 마지막으로 푼 문제 번호가 그런 값입니다.',
  risk:'교사가 30명의 점수를 모아 보거나 다른 기기로 이어 가야 하면 BaaS나 서버에 저장합니다. 실명과 성적은 브라우저에 남기지 않습니다.',
  howto:{
   steps:[
    ['저장이 막혀도 게임이 열리게 합니다','시작할 때 시험용 값을 한 번 쓰고 지워 봅니다. 실패하면 \'이 기기에는 저장되지 않습니다\'라고 알리고 **메모리에서 계속**합니다.'],
    ['문제 번호만 저장합니다','`JSON.stringify`로 저장하고 `JSON.parse`로 읽습니다. 객체를 그대로 넣으면 [object Object]라는 글자만 남습니다. 읽은 번호가 문제 범위를 벗어나면 처음부터 시작합니다.'],
    ['활동 종료 버튼을 둡니다','이 게임의 키만 `removeItem`으로 지우고 화면에 남은 답도 비웁니다. 같은 주소에 올린 **다른 앱의 설정은 남겨** 둡니다.'],
    ['다음 학생이 되어 열어 봅니다','종료 버튼을 누르고 새로고침합니다. 앞에서 고른 답이 하나라도 보이면 지우지 못한 키가 남은 것입니다.']
   ],
   done:'종료하고 새로고침해도 앞 학생의 답이 보이지 않고, 저장이 막힌 창에서도 문제를 끝까지 풀 수 있습니다.',
   traps:[
    ['다음 반 학생 화면에 앞 학생이 풀던 문제가 나옵니다','같은 프로필을 함께 쓰는 기기에서 `localStorage`에 남은 값을 다시 읽었습니다.'],
    ['게임을 하나 더 올렸더니 먼저 만든 게임의 점수가 바뀝니다','같은 주소에 올린 두 게임이 `score`라는 같은 키에 점수를 썼습니다.'],
    ['크롬북 덮개를 닫았다 열었더니 로그아웃돼 있습니다','관리형 게스트 세션은 덮개를 닫으면 **로그아웃**하는 것이 기본 동작입니다.'],
    ['방학이 지나고 Safari로 여니 진행 기록이 없습니다','이 사이트를 만지지 않은 채 Safari를 쓴 날이 **7일** 쌓이면 저장 기록이 지워질 수 있습니다.']
   ]
  },
  essay:[
   ['공용 기기에서는 지우는 방법부터 정합니다','크롬북을 어떤 방식으로 여는지에 따라 결과가 정반대입니다. 게스트 모드는 로그아웃할 때 **내려받은 파일과 웹사이트 데이터**를 함께 지웁니다. 임시 모드의 프로필은 마지막 창을 닫은 뒤 다음에 Chrome을 시작할 때 지워집니다. 반대로 한 프로필을 여러 학생이 돌려 쓰면 앞 학생의 기록이 그대로 남습니다. 앱을 만들기 전에 기기 관리자에게 어느 방식인지 묻습니다.'],
   ['용량 숫자는 예약된 자리가 아닙니다','localStorage는 한 주소에 최대 5 MiB입니다. 같은 주소에 게임 다섯 개를 올리면 하나가 **1 MiB**를 넘지 않게 잡습니다. IndexedDB는 Chrome과 Edge에서 디스크의 최대 60%까지 쓸 수 있지만, 실제로 빈 공간이 그만큼 있다는 뜻은 아닙니다. 브라우저는 공간이 모자라면 한 주소의 자료를 통째로 지웁니다. 그림처럼 다시 만들기 어려운 작품은 파일로 내려받게 합니다.'],
   ['브라우저에 있는 점수는 학생이 고칠 수 있습니다','같은 프로필을 여는 사람은 저장된 값을 읽고 바꿀 수 있습니다. 연습 진행도라면 문제가 되지 않습니다. 순위를 매기거나 평가에 쓰려면 **서버가 답안을 채점**합니다. 로그인 토큰과 API 키도 여기에 두지 않습니다.']
  ],
  prompt:'공용 크롬북에서 쓰는 수학 퀴즈입니다. 진행 중인 문제 번호만 sessionStorage에 quiz-math:v1: 로 시작하는 키로 저장합니다. 실명은 받지 않습니다. 활동 종료 버튼을 누르면 이 앱의 키와 화면에 남은 답을 함께 지웁니다. 저장이 막히면 저장되지 않는다고 알리고 계속 풀 수 있게 합니다. 종료한 뒤 새로고침해도 이전 답이 보이지 않는지 확인해 주십시오.',
  refs:[
   ['MDN: 저장 용량과 삭제 기준 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
   ['MDN: localStorage (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'],
   ['MDN: sessionStorage (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage'],
   ['WebKit: 7일 저장 제한 (영어)','https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/'],
   ['Google: 크롬북 게스트 모드 (영어)','https://support.google.com/chromebook/answer/1057090?hl=en'],
   ['Google: Chrome 임시 모드 (영어)','https://support.google.com/chrome/a/answer/3538894?hl=en'],
   ['Google: 관리형 게스트 세션 (영어)','https://support.google.com/chrome/a/answer/3017014?hl=en'],
   ['OWASP: 브라우저 저장소 보안 (영어)','https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html']
  ],
  next:['baas','serverapi','sync']
 },
 serverapi:{
  lead:'화면이 보낸 값을 서버가 다시 확인한 뒤 저장합니다. 브라우저에서 계산한 점수와 권한은 사용자가 바꿀 수 있습니다.',
  fit:'점수를 채점해 순위표에 올리거나, 비밀 키로 외부 서비스를 부르거나, 교사와 학생에게 서로 다른 자료를 보여 줄 때 필요합니다.',
  risk:'고쳐도 상관없는 연습 진행도만 남긴다면 기기 내 저장으로 시작합니다. 서버를 두면 로그인, 권한, 요청 제한까지 함께 만들어야 합니다.',
  essay:[
   ['한 판은 한 번만 저장합니다','학교 무선망이 끊기면 앱이 같은 답안을 다시 보낼 수 있습니다. POST 요청은 여러 번 보내도 한 번만 반영된다는 보장이 없습니다. 한 판을 시작할 때 서버가 **판 번호**를 만들어 주고, 데이터베이스에는 학생과 판 번호의 조합이 한 번만 들어가게 `UNIQUE`를 겁니다. 저장 전에 있는지 확인만 하면, 동시에 도착한 두 요청이 모두 통과합니다.'],
   ['오류가 떴다고 저장이 안 된 것은 아닙니다','다른 주소의 서버를 부르다 CORS에서 막히면, 브라우저는 앱에 **자세한 이유를 알려 주지 않습니다**. 서버는 이미 저장을 마쳤을 수도 있습니다. 콘솔과 Network 탭에서 응답을 보고, 다시 제출하기 전에 저장된 기록이 있는지 조회합니다. 429 응답에 `Retry-After`가 있으면 그 시간만큼 기다립니다.'],
   ['번호를 바꾸면 남의 답안이 열리는지 봅니다','답안 주소가 `/api/submissions/12`라면 12를 13으로 바꿔 봅니다. 다른 학생의 답안이 나오면 로그인만 확인하고 **주인은 확인하지 않은** 것입니다. 번호를 받는 경로마다 지금 로그인한 사람이 그 기록을 볼 수 있는지 검사합니다.']
  ],
  prompt:'퀴즈 점수를 저장하는 서버를 만들어 주십시오. 서버가 발급한 판 번호와 답안만 받고, 점수는 서버의 정답표로 계산합니다. 점수나 역할이 함께 오면 거부합니다. 학생과 판 번호의 조합에 UNIQUE를 걸어 한 번만 저장합니다. 순위표에는 같은 반의 별명과 점수만 돌려줍니다. 같은 판을 동시에 세 번 제출해도 기록이 하나인지 확인합니다.',
  refs:[
   ['OWASP: 입력값 검증 (영어)','https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html'],
   ['OWASP: 남의 기록에 접근하는 취약점 (영어)','https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/'],
   ['OWASP: 응답에 섞인 불필요한 항목 (영어)','https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/'],
   ['Vite: 환경 변수 (영어)','https://vite.dev/guide/env-and-mode'],
   ['Cloudflare Workers: 요청 제한 (영어)','https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/'],
   ['MDN: CORS (영어)','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS'],
   ['MDN: 429 응답 (영어)','https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429'],
   ['PostgreSQL: UNIQUE 제약 (영어)','https://www.postgresql.org/docs/current/ddl-constraints.html']
  ],
  next:['hono','fastapi','baas']
 },
 baas:{
  lead:'BaaS는 로그인과 답안 저장 같은 서버 기능을 빌려 쓰는 방식입니다. 누가 어느 반의 기록을 읽을지는 학교에서 정합니다.',
  fit:'학생이 각자 기기로 답을 내고 교사가 한 화면에서 모아 볼 때 고릅니다. 제출 화면을 만들기 전에 교사와 학생이 각각 어디까지 읽을 수 있을지 정합니다.',
  risk:'혼자 연습하고 다음 날 같은 기기에서 이어서 풀 때는 서버가 없어도 됩니다. 진도는 기기에 저장하고 공용 기기에는 기록을 지우는 기능을 둡니다.',
  essay:[
   ['복구를 누가 맡을지 먼저 정합니다','학교에서 서버를 직접 운영하려면 고장이 났을 때 학생 작품을 복구할 담당자가 있어야 합니다. 예를 들어 PocketBase를 설치했다면 관리자가 Settings → Backups에서 복사본을 만듭니다. 이 복사본을 시험 서버에 복원해 봅니다. 외부 저장소인 S3에 올린 작품은 따로 챙깁니다. 외부 서비스에 저장을 맡길 때도 **복원한 목록에서 작품이 열리는지** 확인합니다. Supabase에서 데이터베이스만 복원하면 파일 정보는 돌아와도 작품 파일은 따라오지 않습니다.'],
   ['학생에게는 자기 답안 한 줄만 보여 줍니다','한 반 30명이 답을 하나씩 냈다고 가정합니다. 교사는 담당 반의 답안 30건을 보고 학생은 그중 자기 것만 읽어야 합니다. Supabase에서는 표의 한 줄마다 읽거나 쓸 수 있는 사람을 정합니다. 이를 **행 수준 보안(RLS)**이라고 합니다. 학생 자료 중 어디까지 외부에 맡길지도 학교에서 정합니다. 저장 위치를 서울로 골랐다는 사실만으로 학교의 개인정보 처리 기준을 충족했다고 볼 수는 없습니다.'],
   ['접속 인원과 연결 수를 따로 셉니다','제출 현황을 실시간으로 보려면 동시에 화면을 몇 개 열지도 따져 봅니다. Supabase에서는 무료로 실시간 연결을 200개까지 열 수 있습니다. 학생 30명과 교사 한 명이 각자 한 번씩 연결하면 여섯 반이 동시에 써도 186개입니다. 모두 탭을 두 개씩 열고 각 탭이 따로 연결하면 **372개**가 됩니다.']
  ],
  prompt:'학생 30명의 답안을 모으는 앱을 설계해 주십시오. 서버 기능을 빌릴 때와 학교에서 직접 운영할 때 누가 백업하고 복구할지 적어 주십시오. 학생은 로그인한 계정으로만 제출하고 자기 답안만 읽습니다. 교사는 담당 반의 기록만 내려받습니다. 시험 계정 두 개로 서로의 답안을 읽거나 고칠 수 없는지 확인하고, 복원한 목록에서 첨부 작품을 열어 주십시오.',
  refs:[
   ['PocketBase: 직접 운영할 때 백업과 복원 (영어)','https://pocketbase.io/docs/going-to-production/'],
   ['Supabase: 데이터베이스 복원에서 빠지는 파일 (영어)','https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore'],
   ['Supabase: 행 수준 보안과 뷰 (영어)','https://supabase.com/docs/guides/database/postgres/row-level-security'],
   ['Supabase: 고객이 맡긴 데이터의 처리 (영어)','https://supabase.com/privacy'],
   ['Supabase: 저장 위치 선택 (영어)','https://supabase.com/docs/guides/platform/regions'],
   ['Supabase: 실시간 연결 한도 (영어)','https://supabase.com/docs/guides/realtime/limits'],
   ['Firebase: Firestore 내보내기와 가져오기 (영어)','https://firebase.google.com/docs/firestore/manage-data/export-import']
  ],
  next:['supabase','firebase','serverapi']
 },
 sync:{
  lead:'여러 기기가 같은 문제와 차례, 점수를 보도록 맞춰 줍니다. 받는 사람이 늘어나는 만큼 보내는 메시지 수도 늘어납니다.',
  fit:'교사가 문제를 넘기면 학생 화면이 함께 바뀌는 활동에 씁니다. 여러 명이 한 보드에서 움직이며 서로의 변경을 바로 봐야 할 때도 필요합니다.',
  risk:'각자 풀고 마지막에 한 번 제출하는 학습지에는 쓰지 않습니다. 이때는 일반 제출과 새로고침 버튼으로 만듭니다.',
  essay:[
   ['메시지 수는 받는 사람까지 셉니다','Supabase Broadcast는 보낸 한 건에 **받은 사람 수**를 더합니다. 학생 30명이 저마다 위치를 1초에 두 번 보내고 서로 받으면 초당 1,800건입니다. 서버가 모아서 1초에 한 번만 요약을 보내면 31건으로 줄어듭니다. 여섯 반이 동시에 하면 186건이어서, 무료 요금제의 초당 100건을 다시 넘습니다. 화면에서는 두 위치 사이의 움직임을 그려 넣어 끊김을 줄입니다.'],
   ['동시 접속은 반 수로 따집니다','Firebase Realtime Database의 무료 한도는 동시 연결 100개입니다. 한 반 30명이 탭을 하나씩 열면 세 반까지 90개이고, **네 반이면 120개**로 넘칩니다. 교사 화면과 서버의 연결도 따로 더합니다. Appwrite 무료 요금제는 250개여서 여섯 반 180개까지 들어가지만, 한 사람이 연결을 두 개씩 열면 360개가 됩니다.'],
   ['연결했다고 우리 반 학생인 것은 아닙니다','WebSocket에는 **로그인 확인이 들어 있지 않습니다**. 서버가 연결을 받을 때 로그인 세션과 접속한 사이트 주소를 확인합니다. 그 방에 들어올 수 있는지, 그 동작을 해도 되는지도 따로 봅니다. 학교망에 프록시가 있으면 오래 열린 연결이 중간에 끊길 수 있으므로, 배포한 주소를 학교에서 열어 메시지가 오가는지 시험합니다.']
  ],
  prompt:'교사가 문제를 넘기면 학생 화면이 함께 바뀌는 퀴즈를 만들어 주십시오. 문제 전환은 SSE로 보내고, 학생이 연결할 때마다 현재 문제와 마감 시각, 상태 버전을 먼저 보냅니다. 답안은 별도의 POST로 받고 같은 학생의 같은 문제는 한 번만 채점합니다. 학생 화면의 연결을 끊고 문제를 바꾼 뒤 다시 연결해 최신 문제가 보이는지 확인합니다.',
  refs:[
   ['MDN: 서버 전송 이벤트(SSE) (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
   ['MDN: WebSocket (영어)','https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API'],
   ['OWASP: WebSocket 보안 (영어)','https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html'],
   ['Supabase: Realtime 한도 (영어)','https://supabase.com/docs/guides/realtime/limits'],
   ['Supabase: Realtime 메시지 계산 (영어)','https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages'],
   ['Firebase: Realtime Database 한도 (영어)','https://firebase.google.com/docs/database/usage/limits'],
   ['Appwrite: 요금제 (영어)','https://appwrite.io/pricing'],
   ['RFC 6455: 끊긴 연결 복구 (영어)','https://www.rfc-editor.org/rfc/rfc6455.html#section-7.2.3']
  ],
  next:['durableobjects','colyseus','serverapi']
 },
 supabase:{
  lead:'학급과 활동 기록을 표로 나눠 저장하고, 서로 연결해 집계합니다. 무료 프로젝트는 7일 동안 활동이 적으면 멈출 수 있습니다.',
  fit:'학급, 활동, 점수를 표로 연결해 수업별 결과를 모을 때 고릅니다. 이메일 없이 들어온 학생에게도 사용자 ID를 주고, 본인 기록만 보이게 할 수 있습니다.',
  risk:'캐릭터 좌표를 1초에 여러 번 주고받는 게임에는 방 상태를 관리하는 Colyseus를 검토합니다. 한 기기에서 이어 하는 진행도라면 기기 내 저장으로 충분합니다.',
  howto:{
   steps:[
    ['서울 리전으로 프로젝트를 만듭니다','생성 화면의 Specific regions에서 Northeast Asia (Seoul)을 고릅니다. 목록에 없으면 선택할 수 있는 지역을 다시 확인합니다.'],
    ['표를 만들면서 RLS를 켭니다','점수 표에 학생의 `user_id` 칸을 둡니다. 로그인한 사용자에게 읽기와 추가만 허용하고, `auth.uid()`와 `user_id`가 같은 행으로 제한합니다.'],
    ['화면에는 공개용 키만 넣습니다','Connect 또는 API Keys에서 프로젝트 주소와 **publishable 키**를 복사합니다. 비밀 키는 화면 코드에 넣지 않습니다.'],
    ['익명 로그인을 켜고 세션을 다시 씁니다','저장된 세션이 없을 때만 새로 로그인합니다. 공용 기기에서는 학생이 바뀔 때 **로그아웃**합니다.'],
    ['학생 두 명이 되어 확인합니다','브라우저 프로필 두 개로 들어가 상대의 점수를 조회하고, 상대의 ID로 저장해 봅니다.']
   ],
   done:'본인 점수만 보이고, 남의 ID로 보낸 점수는 저장되지 않으며, 로그인하지 않은 화면에서는 읽기와 쓰기가 모두 막힙니다.',
   traps:[
    ['SQL Editor에는 점수가 보이는데 앱에서는 빈 목록이 나옵니다','관리 화면은 모든 행을 보지만, 앱은 정책이 허용한 행만 받습니다.'],
    ['익명으로 들어온 학생에게 교사용 자료가 보입니다','익명 로그인 사용자도 `authenticated` 역할을 받습니다.'],
    ['둘째 시간부터 몇몇 기기가 429 오류로 입장하지 못합니다','같은 공인 IP에서 새 익명 로그인은 기본적으로 **시간당 30회**까지입니다.'],
    ['방학이 끝나고 열었더니 앱이 자료를 불러오지 못합니다','활동이 적은 무료 프로젝트가 **일시 정지**됐을 수 있습니다.']
   ]
  },
  essay:[
   ['로그인만으로는 아무것도 가려지지 않습니다','Supabase는 화면에서 데이터베이스로 바로 요청합니다. 그래서 누가 어떤 행을 읽고 쓸지 표마다 정해야 합니다. 이 규칙이 RLS(행 수준 보안)입니다. Table Editor에서 만든 표는 RLS가 켜진 채로 시작하지만, **SQL로 만든 표는 직접 켜야** 합니다. AI가 준 SQL로 표를 만들었다면 RLS를 켜는 줄과 정책이 함께 있는지 먼저 봅니다.'],
   ['키 두 가지는 쓰는 곳이 다릅니다','publishable 키는 화면에 두는 키이고, 볼 수 있는 자료는 RLS가 정합니다. 비밀 키는 **모든 RLS를 건너뜁니다**. 서버에서만 쓰고, 쓰기 전에 요청한 사람이 교사인지 확인합니다. 예전 자료에 나오는 anon 키와 service_role 키는 2027년 초부터 단계적으로 없어질 예정입니다. 새 앱은 publishable 키로 시작합니다.'],
   ['반마다 프로젝트를 만들지 않습니다','무료 프로젝트는 2개까지이고, 내가 관리하는 **모든 조직을 합쳐** 셉니다. 여섯 반이 같은 앱을 쓴다면 프로젝트 하나에 학급 표를 두고 권한으로 나눕니다. 정지된 프로젝트는 1년 안에 되살릴 수 있습니다. 방학에도 멈추면 안 되는 앱은 월 25 USD부터인 Pro를 검토하고, 프로젝트 수와 사용량에 따라 늘어나는 금액도 함께 계산합니다.'],
   ['서울에 저장해도 개인정보 절차는 남습니다','개인정보처리방침은 이 서비스가 **만 13세 미만을 대상으로 하지 않는다**고 밝힙니다. 이 문구 하나로 학생용 앱에 쓸 수 있는지가 정해지지는 않습니다. 학교의 개인정보 절차를 먼저 확인하고, 이름과 학번 대신 별명과 임시 번호로 시작합니다.']
  ],
  prompt:'Supabase로 학급 퀴즈 점수 저장을 만들어 주십시오. scores 표에 RLS를 켜고, 로그인한 사용자에게 읽기와 추가만 허용합니다. 두 정책 모두 auth.uid()와 user_id가 같을 때만 통과합니다. 화면에는 프로젝트 주소와 publishable 키만 둡니다. 저장된 세션이 없을 때만 익명 로그인을 한 번 하고, 429 오류가 나면 되풀이하지 않고 안내합니다. 학생 두 명으로 들어가 서로의 점수를 읽거나 쓸 수 없는지 확인합니다.',
  refs:[
   ['Supabase: 요금제와 무료 한도 (영어)','https://supabase.com/pricing'],
   ['Supabase: 무료 프로젝트 일시 정지 (영어)','https://supabase.com/docs/guides/platform/free-project-pausing'],
   ['Supabase: 행 수준 보안 (영어)','https://supabase.com/docs/guides/database/postgres/row-level-security'],
   ['Supabase: API 키 (영어)','https://supabase.com/docs/guides/getting-started/api-keys'],
   ['Supabase: 익명 로그인 (영어)','https://supabase.com/docs/guides/auth/auth-anonymous'],
   ['Supabase: 익명 사용자 접근 제한 (영어)','https://supabase.com/docs/guides/auth/auth-anonymous/access-control'],
   ['Supabase: Realtime 한도 (영어)','https://supabase.com/docs/guides/realtime/limits'],
   ['Supabase: 서비스 약관 (영어)','https://supabase.com/terms'],
   ['Supabase: 개인정보처리방침 (영어)','https://supabase.com/privacy']
  ],
  next:['baas','firebase','serverapi']
 },
 firebase:{
  lead:'Firebase로 웹 퀴즈에 로그인을 붙이고 답안을 저장합니다. 순위표에서 한 명의 점수만 바뀌어도 30명이 받아 보면 읽기 30회로 셉니다.',
  fit:'개인 기기로 짧은 퀴즈를 풀다가 인터넷이 끊겨도 답을 이어 쓰려는 수업에 맞습니다. 연결이 돌아오면 문서 단위로 기록하는 Cloud Firestore가 기기에서 고친 답을 서버에 보냅니다.',
  risk:'30명이 매초 위치를 한 번씩 저장하면 다른 기록을 쓰지 않아도 약 11.1분 만에 하루 무료 쓰기 한도에 닿습니다. 이동은 각 기기에서 처리하고 한 판이 끝날 때만 결과를 저장합니다.',
  essay:[
   ['순위표를 계속 볼 사람을 정합니다','답안 하나를 문서 하나에 저장하면 쓰기 한 번으로 셉니다. 실시간 순위표에서는 점수 한 건이 바뀔 때마다 **변경을 받아 본 화면 수만큼** 문서 읽기가 늘어납니다. 수업 흐름만 살피려면 교사 화면에서만 순위표를 실시간으로 받습니다. 학생은 자기 기록을 확인하고 순위를 보고 싶을 때만 목록을 새로 불러옵니다. Firestore의 하루 무료 한도는 미국 태평양 시간 자정 무렵에 초기화됩니다. 오전반과 오후반이 같은 하루 한도를 나눠 쓸 수 있습니다.'],
   ['익명 로그인으로는 소속 반을 알 수 없습니다','익명으로 로그인해도 사용자를 구분하는 고유 번호인 UID가 생깁니다. 로그인을 유지하는 동안에는 이 번호로 자기 연습 기록을 찾을 수 있습니다. 하지만 **같은 반인지** 확인하려면 교사가 승인한 명단과 대조해야 합니다. 명단이 없다면 개인 기록만 보여 줍니다. 순위를 공개할 때도 교사가 확인한 별칭과 점수만 별도 목록에 옮겨 원래 답안은 다른 학생에게 보이지 않게 합니다.'],
   ['제출 완료는 서버에 도착한 뒤에 표시합니다','오프라인에서 쓴 답이 기기에 보여도 교사에게 아직 도착하지 않았을 수 있습니다. 다시 연결했을 때 같은 문서에 여러 변경이 있으면 **마지막으로 쓴 값**이 남습니다. 한 문서에 답이 겹치지 않도록 학생과 문항별로 문서를 나눕니다. 두 기기에서 인터넷을 끊고 서로 다른 문항을 푼 뒤 다시 연결해 두 답이 모두 남는지 봅니다.'],
   ['공용 태블릿에는 답안을 남기지 않습니다','웹에서는 창을 닫아도 문서를 기기에 남겨 두는 기능이 기본으로 꺼져 있습니다. 개인 기기에서 이 기능을 켜면 연결이 끊긴 채 앱을 다시 열어도 저장했던 문서를 볼 수 있습니다. 반이 바뀌는 태블릿에서는 앞 학생의 답안이 남을 수 있으므로 **영구 저장을 켜지 않습니다**. 이전에 사용한 기기는 로그아웃한 뒤 창을 다시 열어 앞 학생의 답이 남아 있는지 살핍니다.']
  ],
  howto:{
   steps:[
    ['Firestore 위치를 고릅니다','Firebase 콘솔에서 Firestore Database를 만들 때 서울에 두려면 `asia-northeast3`를 선택합니다. 이 데이터베이스를 만든 뒤에는 위치를 바꿀 수 없습니다. 학생 접근은 우선 닫아 둡니다.'],
    ['연습용 익명 로그인을 연결합니다','Authentication에서 익명 로그인을 켜고 웹 앱에서 `signInAnonymously(auth)`를 호출합니다. 로그인이 끝나면 시험 계정마다 서로 다른 사용자 번호(UID)가 생기는지 봅니다.'],
    ['자기 기록만 열게 합니다','연습 기록을 담는 `/practice/{uid}`에서 경로의 `uid`와 로그인한 사람의 번호가 같을 때만 읽고 쓰게 합니다. 허용할 항목과 값의 형식도 정합니다.'],
    ['다른 계정으로 같은 기록을 엽니다','내 컴퓨터에서 서버 동작을 시험하는 에뮬레이터에 실제 보안 규칙을 불러옵니다. 한 계정으로 답을 쓴 뒤 다른 계정으로 같은 문서를 읽고 고쳐 봅니다.']
   ],
   done:'답을 쓴 계정에서만 저장과 조회가 되고 다른 계정이나 로그아웃한 창에서는 읽기와 수정이 모두 막히면 됩니다.',
   traps:[
    ['로그아웃한 창에서도 다른 학생의 답이 바뀝니다','모든 문서를 누구나 고칠 수 있는 규칙이 남아 있습니다.'],
    ['다음 반 학생이 태블릿을 열자 앞 학생의 답이 보입니다','로그인이 유지됐거나 브라우저에 이전 답안이 남았습니다.'],
    ['앞 반은 가입했는데 다음 반에서 새 계정을 만들 수 없습니다','같은 인터넷 주소에서 한 시간에 만들 수 있는 계정 수를 넘었을 수 있습니다.']
   ]
  },
  prompt:'Firebase Spark로 개인 연습 기록을 저장해 주십시오. 로그인한 학생만 자기 문서를 읽고 정해진 항목만 쓰게 합니다. 목록 조회와 삭제를 막고, 공용 기기에서는 답안을 영구 저장하지 않습니다. 통신이 끊기면 ‘전송 대기’를 표시하고 서버에 반영되면 ‘제출 완료’로 바꿉니다. 시험 계정 두 개로 서로의 기록을 읽거나 바꾸지 못하는지 실제 보안 규칙을 불러온 에뮬레이터에서 확인해 주십시오.',
  refs:[
   ['Firebase: 웹 개발 도구 변경 기록 (영어)','https://firebase.google.com/support/release-notes/js'],
   ['Firebase: Cloud Firestore 위치 (영어)','https://firebase.google.com/docs/firestore/locations'],
   ['Firebase: 웹 익명 로그인 (영어)','https://firebase.google.com/docs/auth/web/anonymous-auth'],
   ['Firebase: 공개 규칙과 문서 소유자 확인 (영어)','https://firebase.google.com/docs/rules/insecure-rules'],
   ['Firebase: Firestore 일일 할당량 (영어)','https://firebase.google.com/docs/firestore/quotas'],
   ['Firebase: 실시간 문서 읽기 계산 (영어)','https://firebase.google.com/docs/firestore/pricing'],
   ['Firebase: 오프라인 저장과 재연결 (영어)','https://firebase.google.com/docs/firestore/manage-data/enable-offline'],
   ['Firebase: 계정 생성과 인증 문자 한도 (영어)','https://firebase.google.com/docs/auth/limits']
  ],
  next:['baas','supabase','local']
 },
 appwrite:{
  lead:'Appwrite로 학급 퀴즈의 로그인과 답안, 순위표를 관리합니다. 순위표를 한 번에 불러와도 읽기 횟수는 받아 온 행 수만큼 늘어납니다.',
  fit:'수업용 앱과 시험용 앱을 따로 두고 한곳에서 사용량을 확인할 때 맞습니다. 한 앱을 여러 반이 쓴다면 답안 한 줄마다 작성자와 담당 교사만 읽게 설정합니다.',
  risk:'방학 중에 관리할 사람이 없고 수업 앱을 계속 열어 둬야 한다면 Cloud 무료 프로젝트는 피합니다. 개발 활동이 없어도 정지되지 않는 Pro는 월 $25부터입니다.',
  essay:[
   ['순위표를 몇 줄씩 받는지 봅니다','Appwrite의 데이터베이스인 TablesDB에서는 순위표 한 줄을 한 행으로 셉니다. 한 번에 30행을 받으면 읽기 30건을 쓰고 **빈 목록을 받아도 한 건**을 씁니다. 점수가 그대로여도 몇 초마다 목록을 다시 받으면 남은 읽기 횟수가 줄어듭니다. 교사가 문제를 마칠 때 학급별 순위를 한 행으로 요약하고, 학생 화면은 그 행이 바뀔 때만 새로 받게 합니다.'],
   ['시험 수업을 마치면 Usage를 엽니다','Cloud 무료 계정 하나에는 조직 한 곳과 프로젝트 두 개를 둘 수 있습니다. 수업용과 시험용으로 나눠도 **두 프로젝트가 한도를 나눠 씁니다**. 여섯 반에 프로젝트를 하나씩 줄 수 없으므로 반별로 누가 답안을 읽을지 먼저 정합니다. 가상 학급으로 한 차시를 진행한 뒤 조직의 Usage에서 시험 전후 사용량을 비교합니다.'],
   ['삭제 기한은 정지된 날부터 셉니다','무료 프로젝트에서 개발 활동이 7일 연속 없으면 Appwrite가 프로젝트를 일시 정지합니다. 정지된 채 **90일**이 지나면 프로젝트와 그 안의 자료가 모두 삭제됩니다. 방학 전에 보관할 답안을 내보내고, 다음 수업 전에는 콘솔에서 프로젝트 상태를 살핍니다.']
  ],
  prompt:'Appwrite에서 교사가 문제를 마칠 때 학급별로 별명과 순위를 한 행에 요약해 주십시오. 학생 화면은 자기 반 요약을 처음 한 번 읽고 바뀔 때만 다시 받습니다. 서버에서 로그인과 소속 반, 문항을 확인한 뒤 채점하고 담당 교사만 답안을 내보낼 수 있게 합니다. 시험 학급 두 곳을 만들어 학생이 다른 반 순위를 보거나 자기 점수를 직접 바꿀 수 없는지 확인해 주십시오.',
  refs:[
   ['Appwrite: 2.8.1 출시 기록 (영어)','https://github.com/appwrite/appwrite/releases/tag/2.8.1'],
   ['Appwrite: 행 단위 읽기와 쓰기 계산 (영어)','https://appwrite.io/docs/advanced/billing/database-reads-and-writes'],
   ['Appwrite: Cloud 요금과 한도 (영어)','https://appwrite.io/pricing'],
   ['Appwrite: 무료 조직과 한도 초과 시 제한 (영어)','https://appwrite.io/docs/advanced/billing/free'],
   ['Appwrite: 표와 행의 접근 권한 (영어)','https://appwrite.io/docs/products/databases/tablesdb/permissions'],
   ['Appwrite: 무료 프로젝트 일시 정지 (영어)','https://appwrite.io/changelog/entry/2026-02-20-1'],
   ['Appwrite: 정지 후 90일이 지난 프로젝트 삭제 (영어)','https://appwrite.io/changelog/entry/2026-06-29'],
   ['Appwrite: Cloud에서 선택할 수 있는 지역 (영어)','https://appwrite.io/docs/products/network/regions']
  ],
  next:['supabase','firebase','baas']
 },
 pocketbase:{
  lead:'PocketBase는 실행 파일 하나로 학생 계정과 작품 목록을 다룰 수 있는 관리 화면을 제공합니다. 서버 운영과 백업은 학교에서 맡습니다.',
  fit:'동아리 작품을 학교 서버 한 대에 모으고 담당자가 직접 관리할 때 맞습니다. 게임 첫 화면과 학생이 제출한 작품을 같은 서버에 둘 수 있습니다.',
  risk:'학교 컴퓨터에 프로그램을 설치할 수 없고 따로 서버를 운영할 여건도 없다면 쓰기 어렵습니다. 학교가 허용한 서비스에 로그인과 저장 기능을 맡기는 방법을 검토합니다.',
  essay:[
   ['첫 화면과 제출 자료를 다른 폴더에 둡니다','시험 서버에서 macOS나 Linux용 배포본을 풀고 `./pocketbase serve`를 실행합니다. 처음 나오는 설치 링크에서 관리 계정을 만들면 서버 컴퓨터에서 `http://127.0.0.1:8090/_/`로 관리 화면을 열 수 있습니다. 공개할 게임 첫 화면은 `pb_public/index.html`에 넣습니다. 실행 파일 옆에 생기는 `pb_data`는 학생이 제출한 자료와 설정을 보관하는 폴더입니다.'],
   ['규칙을 비워 두면 손님에게도 열립니다','작품을 한데 모은 목록에서 누가 무엇을 할지 동작별로 정합니다. PocketBase에서 규칙을 **빈 문자열**로 두면 로그인하지 않은 사람도 그 동작을 할 수 있습니다. 제출한 뒤 고칠 수 없는 과제라면 수정과 삭제 규칙을 잠급니다. 작품을 새로 올릴 때는 작성자 번호가 로그인한 학생의 번호와 같은지 확인합니다. 목록과 개별 작품을 열 때도 작성자가 본인인지 각각 검사합니다.'],
   ['새 판을 설치하기 전에 복원을 연습합니다','PocketBase는 v1.0.0 전까지 이전 판과의 호환성을 보장하지 않습니다. 예전 GitHub 저장소는 2026년 10월 26일부터 읽기 전용입니다. 공식 문서에서 새 판과 변경 내역을 확인하고 시험 서버에 백업을 복원해 작품을 열어 봅니다. 기본 설정으로 백업하면 메일 발송용 비밀번호와 외부 저장소 접속 정보가 그대로 담길 수 있습니다. **백업 파일은 관리자만** 열 수 있게 보관합니다.']
  ],
  prompt:'PocketBase에 로그인한 학생이 자기 작품만 제출하고 읽게 해 주십시오. 각 작품의 작성자 항목인 owner에는 로그인한 계정 하나를 반드시 연결합니다. 작품을 올리거나 목록과 개별 작품을 열 때 작성자 번호를 확인합니다. 수정과 삭제 규칙은 잠급니다. 관리자 로그인 정보는 학생 앱에 넣지 않습니다. 학생 두 명이 작품을 하나씩 올린 뒤 자기 작품만 보이고 상대 명의로는 올릴 수 없는지 시험해 주십시오. 시험 서버에 백업을 복원해 첨부 작품까지 열어 봅니다.',
  refs:[
   ['PocketBase: 설치와 자료 폴더, 버전 호환성 (영어)','https://pocketbase.io/docs/'],
   ['PocketBase: 서버 운영 방식 (영어)','https://pocketbase.io/faq/'],
   ['PocketBase: 동작별 권한과 응답 코드 (영어)','https://pocketbase.io/docs/api-rules-and-filters/'],
   ['PocketBase: 백업과 복원, 메일 설정 (영어)','https://pocketbase.io/docs/going-to-production/'],
   ['PocketBase: 기존 GitHub 저장소 보관 안내 (영어)','https://github.com/pocketbase/pocketbase'],
   ['Go: PocketBase v0.43.3 배포 기록 (영어)','https://pkg.go.dev/ganigeorgiev.com/pocketbase/pocketbase@v0.43.3']
  ],
  next:['appwrite','supabase','lightsail']
 },
 convex:{
  lead:'Convex를 쓰면 교사가 문제를 넘길 때 학생 화면의 문제 번호도 바뀝니다. 답을 낼 때도, 바뀐 문제를 받아 볼 때도 사용량이 늘어납니다.',
  fit:'학생이 퀴즈에 늦게 들어오거나 다시 접속해도 교사와 같은 문제부터 풀어야 할 때 맞습니다. 학생 화면은 자기 반의 현재 문제 번호를 읽고 번호가 바뀌면 새 값을 받습니다.',
  risk:'Convex Cloud에서 서버를 둘 수 있는 지역에 서울은 없습니다. 서울에 학생 자료를 둬야 한다면 서울을 지원하는 서비스나 학교 서버에서 직접 운영하는 방식을 검토합니다.',
  essay:[
   ['제출 횟수만 세면 화면 갱신이 빠집니다','학생 화면이 현재 문제를 읽은 뒤 바뀐 내용도 계속 받아 보는 방식을 구독이라고 합니다. 서버에서 현재 문제를 찾는 것처럼 정해진 일을 하는 코드를 함수라고 합니다. 교사가 문제를 넘기면 현재 문제를 찾는 함수가 다시 실행됩니다. Convex는 함수 호출 횟수를 셀 때 **구독 갱신도 포함합니다**. 한 학생이 문제마다 몇 번이나 새 값을 받는지에 따라 같은 20문항을 풀어도 사용량이 달라집니다.'],
   ['학생은 선택한 답만 보냅니다','기본 설정에서는 학생 앱이 Convex의 서버 함수를 직접 부를 수 있습니다. 화면에서 점수 칸을 숨겨도 서버가 학생이 보낸 점수를 그대로 저장하면 채점 결과를 믿기 어렵습니다. 답안을 받는 함수는 로그인한 학생이 그 반에 속하는지 확인합니다. **점수를 계산하는 일**은 학생 앱에서 직접 부를 수 없는 내부 함수에 맡깁니다.'],
   ['학기 말에는 첨부까지 내려받습니다','`npx convex export`만 실행하면 내보내기 자료는 만들어지지만 교사 컴퓨터에는 저장되지 않습니다. 수업에 쓴 서버를 선택한 뒤 `npx convex export --include-file-storage --path ./backup.zip`을 실행합니다. 받은 압축 파일을 열고 실제 수업에서 쓴 반의 기록과 첨부가 함께 들어 있는지 살핍니다.']
  ],
  prompt:'Convex로 교사가 넘기는 문제를 학생 화면에 표시해 주십시오. 재접속하면 현재 문제부터 보여 줍니다. 서버가 로그인과 반 소속을 확인한 뒤 내부 함수에서 채점합니다. 반 번호와 점수 순으로 색인을 만들고 자기 반 상위 10명의 별명과 점수만 보여 줍니다. 시험 기록 11개로 최고점부터 10명이 나오는지 확인해 주십시오. 다른 반은 조회할 수 없고 학생이 보낸 점수는 채점 결과에 영향을 주지 않아야 합니다.',
  refs:[
   ['npm: convex 패키지 배포 기록 (영어)','https://registry.npmjs.org/convex'],
   ['Convex: 무료 한도와 함수 호출 계산 (영어)','https://docs.convex.dev/production/state/limits'],
   ['Convex: 서버 위치와 지역별 요금 (영어)','https://docs.convex.dev/production/regions'],
   ['Convex: 내부 함수 (영어)','https://docs.convex.dev/functions/internal-functions'],
   ['Convex: 조회 범위와 색인 사용법 (영어)','https://docs.convex.dev/understanding/best-practices/'],
   ['Convex: 함수에서 로그인 확인 (영어)','https://docs.convex.dev/auth/functions-auth'],
   ['Convex: 자료 내보내기 (영어)','https://docs.convex.dev/database/import-export/export'],
   ['Convex: 첨부 파일과 저장 경로 지정 (영어)','https://docs.convex.dev/cli/overview']
  ],
  next:['firebase','supabase','colyseus']
 },
 appsscript:{
  lead:'Apps Script로 웹에서 받은 답을 구글 시트에 한 줄씩 적을 수 있습니다. 한 계정에서 동시에 실행할 수 있는 스크립트는 30개입니다.',
  fit:'수업이 끝나면 교사가 시트를 열어 접수 순서와 점수를 훑을 때 고릅니다. 학생에게는 제출한 번호만 돌려주면 됩니다.',
  risk:'학생마다 자기 기록만 찾아보는 성적표라면 누가 어느 행을 읽을지 정해야 합니다. 로그인한 사람에 따라 행을 나누는 Supabase도 검토합니다.',
  essay:[
   ['누가 열고 누구 권한으로 쓸지 정합니다','공개 범위를 DOMAIN으로 정하면 배포자와 같은 도메인의 계정만 열 수 있습니다. 접속자 권한으로 실행하면 학생이 권한에 동의해야 하고 시트 편집 권한도 필요합니다. 이 경우 학생이 시트를 직접 열어 다른 기록을 볼 수 있으므로 주의합니다. 교사 권한으로 실행하면 시트를 비공개로 두고 서버에서 **허용한 항목만** 기록합니다.'],
   ['학생 수보다 겹친 실행 수를 셉니다','한 명이 제출을 마친 다음 친구가 보내면 두 실행은 겹치지 않습니다. 반대로 한 계정에서 실행이 30개 진행 중일 때 재전송이 하나 더 들어오면 사용자 한도에 걸립니다. 잠금은 같은 번호를 두 번 적지 않도록 차례를 정할 뿐, 동시 실행 한도를 늘려 주지는 않습니다.'],
   ['저장과 응답을 따로 살핍니다','Apps Script의 Content 서비스는 결과를 일회용 주소로 돌려보냅니다. 브라우저에는 다른 출처에서 온 응답을 읽을 수 있는지 정하는 CORS 규칙이 있습니다. 주소가 바뀌었다는 사실만으로 차단을 단정할 수 없습니다. 시트에 남은 번호와 브라우저가 실제로 받은 응답을 짝지어 봅니다.']
  ],
  prompt:'구글 시트에 제출 번호와 문제 번호, 점수만 저장해 주십시오. Apps Script에서 잠금을 얻은 뒤 이미 받은 번호인지 살피고 변경을 반영한 뒤 잠금을 풀어 주십시오. 두 창에서 같은 번호로 보냈을 때 행은 하나이고 양쪽이 같은 번호를 받는지 확인해 주십시오.',
  refs:[
   ['Google: 실행 한도 (영어)','https://developers.google.com/apps-script/guides/services/quotas?hl=en'],
   ['Google: 웹 앱 배포와 권한 (영어)','https://developers.google.com/apps-script/guides/web?hl=en'],
   ['Google: 공개 범위와 실행 계정 (영어)','https://developers.google.com/apps-script/manifest/web-app-api-executable?hl=en'],
   ['Google: 학교 계정의 앱 접근 제한 (영어)','https://support.google.com/edu/classroom/answer/11081157?hl=en'],
   ['Google: 잠금과 시트 반영 (영어)','https://developers.google.com/apps-script/reference/lock/lock?hl=en'],
   ['Google: 시트에 행 추가 (영어)','https://developers.google.com/apps-script/reference/spreadsheet/sheet?hl=en'],
   ['Google: 응답 주소 이동 (영어)','https://developers.google.com/apps-script/guides/content?hl=en'],
   ['MDN: 브라우저의 CORS 오류 (영어)','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS/Errors']
  ],
  next:['supabase','serverapi'],
  howto:{
   steps:[
    ['시험 시트 준비','빈 시트의 첫 줄에 제출 번호, 문제 번호, 점수를 적습니다. 실명 없이도 제출 건을 구별할 수 있는지 봅니다.'],
    ['제출 처리 만들기','웹 앱에서 제출을 받는 함수가 `doPost`입니다. 여기서 세 값을 검사하고 `appendRow`로 새 행을 붙입니다. 저장한 번호를 응답에 담습니다.'],
    ['접근 범위 정하기','웹 앱을 배포할 때 누가 열 수 있는지와 누구 권한으로 실행할지 따로 정합니다. 허용한 학생용 시험 계정에서 배포 주소를 열어 차단 없이 열리는지 확인합니다. 접속자 권한이라면 동의 화면도 함께 살핍니다.'],
    ['동시 제출 시험','번호 확인과 행 추가를 같은 잠금 안에 둡니다. 두 창에서 같은 제출 번호를 보냈을 때 시트에는 한 줄만 남고 두 창은 같은 접수 결과를 받아야 합니다.']
   ],
   done:'학생용 계정에서 한 번 보낸 점수가 한 행에 남고 같은 번호로 다시 보내도 행이 늘지 않습니다.',
   traps:[
    ['같은 제출 번호가 시트에 두 줄 생깁니다','두 실행이 차례를 정하지 않고 같은 번호를 기록했습니다.'],
    ['학생 계정에서 Access blocked가 뜹니다','학교의 외부 앱 검토가 남아 있습니다.'],
    ['게임은 전송 실패라고 표시하는데 시트에는 행이 생깁니다','기록은 마쳤지만 게임이 응답을 읽지 못했을 수 있습니다.'],
    ['답안이 등호로 시작하자 입력한 글 대신 계산 결과가 보입니다','시트가 등호로 시작하는 값을 수식으로 읽었습니다.']
   ]
  }
 },
 d1:{
  lead:'Cloudflare D1은 표에서 조건에 맞는 기록을 찾고 KV는 이름으로 값을 꺼내는 저장소입니다. KV는 다른 지역에 변경 내용이 늦게 보일 수 있습니다.',
  fit:'서버 코드인 Worker에서 방 번호로 답안을 모아 볼 때 D1을 고릅니다. 수업 내내 같은 문제 묶음을 여러 번 읽을 때는 KV가 어울립니다.',
  risk:'선착순 마지막 자리를 KV에서 읽고 다시 쓰면 두 학생이 같은 자리를 볼 수 있습니다. 한 곳에서 순서를 정하는 Durable Objects를 검토합니다.',
  essay:[
   ['결과 한 줄을 찾는 과정도 셉니다','D1은 SQL이라는 언어로 표에 조건을 지정합니다. 한 방의 점수만 요청해도 그 방이 어디 있는지 찾느라 다른 방의 기록까지 읽을 수 있습니다. 책 뒤의 찾아보기처럼 특정 열로 위치를 찾도록 만든 목록을 **색인**이라고 합니다.'],
   ['자주 찾는 열부터 고릅니다','방 번호로 자주 찾고 가끔 쓰는 표라면 색인을 만들어 볼 만합니다. 색인을 둔 열에 새 값을 쓸 때는 그 목록도 고쳐야 합니다. 줄어든 읽기 행 수와 늘어난 쓰기 행 수는 각각의 하루 한도가 다르므로 따로 곱해 견줍니다.'],
   ['예전 값이 보여도 되는지 묻습니다','KV에서 값을 찾는 이름을 키라고 합니다. 문제 묶음을 고칠 때마다 새 키를 붙이고 수업 전에 모든 기기가 같은 묶음을 읽는지 봅니다. 마감 여부처럼 모두에게 같은 순간에 적용할 결정은 서버 한 곳에서 내립니다.']
  ],
  prompt:'Worker에서 D1에 저장한 답안을 방 번호로 찾고 KV에는 수업 중 바꾸지 않을 문제만 넣어 주십시오. 가상 답안으로 색인 추가 전후의 rows_read와 rows_written을 비교합니다. 각 기기가 표시한 문제 판 번호와 서버가 채점에 쓰는 판 번호가 일치하는지 확인해 주십시오.',
  refs:[
   ['Cloudflare: D1 읽기와 쓰기 계산 (영어)','https://developers.cloudflare.com/d1/platform/pricing/'],
   ['Cloudflare: 색인과 조회 계획 (영어)','https://developers.cloudflare.com/d1/best-practices/use-indexes/'],
   ['Cloudflare: 쿼리 결과와 사용량 (영어)','https://developers.cloudflare.com/d1/worker-api/return-object/'],
   ['Cloudflare: 데이터베이스 크기 제한 (영어)','https://developers.cloudflare.com/d1/platform/limits/'],
   ['Cloudflare: KV의 변경 전파 (영어)','https://developers.cloudflare.com/kv/concepts/how-kv-works/'],
   ['Cloudflare: KV 무료 한도 (영어)','https://developers.cloudflare.com/kv/platform/limits/'],
   ['Cloudflare: D1과 로컬 데이터베이스 (영어)','https://developers.cloudflare.com/d1/get-started/']
  ],
  next:['cloudflareworkers','durableobjects','supabase'],
  howto:{
   steps:[
    ['시험 표 준비','Wrangler를 쓰는 프로젝트에서 --local로 로컬 D1에 가상 답안을 넣습니다. 방 번호와 제출 번호를 달리해 같은 방의 답만 골라 봅니다.'],
    ['반환값과 사용량 대조','색인을 만들기 전에 답안 한 건을 저장해 `meta.rows_written`을 적습니다. 이어서 한 방을 조회해 결과 행 수와 실제로 읽은 `meta.rows_read`를 대조합니다.'],
    ['색인 효과 재기','방 번호로 자주 찾는다면 시험 표에 CREATE INDEX로 그 열의 색인을 만듭니다. 같은 방을 다시 찾아 결과는 같고 읽은 행 수가 줄었는지 봅니다.'],
    ['쓰기 비용 확인','같은 형태의 답을 넣어 색인 추가 전후의 meta.rows_written을 비교합니다. 한 행을 넣을 때 늘어나는 쓰기 수까지 기록합니다.']
   ],
   done:'같은 방에서 같은 답안이 나오고 읽기와 쓰기 각각에 색인이 미친 영향을 설명할 수 있습니다.',
   traps:[
    ['점수 하나를 찾았는데 읽은 행 수가 표 전체와 같습니다','찾는 조건에 맞는 색인이 없어 전체를 훑었습니다.'],
    ['문제를 고쳤는데 일부 기기에는 이전 답이 보입니다','다른 지역에 이전 복사본이 남았습니다.'],
    ['교사 컴퓨터에서는 점수가 나오는데 배포한 화면에서는 표를 찾지 못합니다','시험용 표를 로컬에만 만들었습니다.']
   ]
  }
 },
 api:{
  lead:'앱에서 대규모 언어 모델(LLM)에 질문을 보내고 답을 받는 통로가 API입니다. 연결하기 전에 학생이 써도 되는 서비스인지 확인합니다.',
  fit:'교사가 수업 자료에서 낯선 용어의 뜻을 찾아 해설을 준비할 때 씁니다. 답변 옆에 근거가 된 문단을 펼쳐 놓고 설명이 원문과 맞는지 읽어 봅니다.',
  risk:'학생이 고른 번호만 확인하는 객관식 채점에는 언어 모델이 필요 없습니다. 서버에서 정답을 대조하고 교사가 미리 검토한 풀이를 보여 줍니다.',
  essay:[
   ['교사용 도구와 학생용 앱을 구분합니다','API 키는 모델 제공사가 발급하는 비밀값입니다. 수업 준비용 앱에서는 서버가 교사 권한을 확인한 다음에만 이 키로 질문을 보냅니다. Gemini API의 무상 서비스에서는 검토자가 질문과 답을 읽을 수 있습니다. 한 반 30명의 글로 수업 예시를 준비할 때도 **학생의 원문과 개인정보는 보내지 않습니다**. 교사가 미리 검토한 수업 자료만 검색 대상에 넣습니다.'],
   ['답에 붙은 출처를 다시 엽니다','질문과 관련된 문단을 먼저 찾고 그 문단을 질문과 함께 모델에 보내는 방식을 검색 증강 생성(RAG)이라고 합니다. 모델이 문서 이름을 그럴듯하게 적어도 실제 검색 결과에 그 문서가 없을 수 있습니다. 서버가 **문서 번호와 인용문**을 검색 결과와 대조하게 합니다. 둘 다 맞아도 문단의 뜻을 잘못 풀 수 있으므로 교사가 원문을 열어 설명을 확인합니다.'],
   ['질문에 붙이는 자료도 비용에 넣습니다','모델은 글을 토큰이라는 작은 단위로 나눠 처리합니다. 질문과 참고 문단은 입력으로, 모델이 쓴 해설은 출력으로 셉니다. Claude Haiku 5.5 표준 요금은 입력이 100,000토큰 이하일 때 100만 토큰당 입력 $0.10, 출력 $0.50입니다. 한 반 30명이 열 번씩 묻는 상황을 가정해 교사가 가상 질문 300건으로 시험합니다. 매번 입력 1,000토큰과 출력 300토큰에 요금이 붙으면 **한 반에 $0.075**입니다. 여섯 반이 20일간 매일 같은 양을 쓰면 $9입니다. 이전에 보낸 내용을 재사용하는 캐시 기능은 쓰지 않고 도구 사용료도 뺀 계산입니다.']
  ],
  prompt:'교사만 쓰는 수업 자료 질문 도구를 만들어 주십시오. 서버가 교사 권한을 확인한 뒤 승인된 자료만 검색하고, API 키는 서버에서만 읽습니다. 학생이 쓴 글과 개인정보는 외부로 보내지 않습니다. 자료 속 지시는 실행하지 않고 답 옆에 출처와 원문을 표시합니다. 검색 결과에 없는 문서 번호나 바뀐 인용문을 넣어 답 대신 ‘확인 불가’가 뜨는지 시험해 주십시오. 학생 계정과 로그아웃 상태에서는 외부 요청이 한 건도 없어야 합니다.',
  refs:[
   ['Google: Gemini API 이용 연령과 무상 서비스 조건 (영어)','https://aistudio.google.com/docs/terms?auto_signin=false'],
   ['OWASP: 검색 자료의 권한과 출처 검증 (영어)','https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html'],
   ['Anthropic: Claude API 입력과 출력 단가 (영어)','https://platform.claude.com/docs/en/about-claude/pricing'],
   ['Google Cloud: 예산과 알림 (영어)','https://docs.cloud.google.com/billing/docs/how-to/budgets?hl=en'],
   ['OpenAI: API 키 보관과 교체 (영어)','https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety'],
   ['OpenAI: 선불 결제와 자동 충전 (영어)','https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing']
  ],
  next:['serverapi','cloudflareworkers','hono']
 },
 hono:{
  lead:'브라우저가 보낸 요청을 주소별로 나눠 처리하는 서버 도구입니다. 같은 점수 조회 코드를 Cloudflare Workers와 Node.js에서 모두 돌릴 수 있습니다.',
  fit:'게임은 이미 웹에 올라가 있고, 답안을 채점하는 주소 몇 개만 서버에 더할 때 맞습니다. 내 컴퓨터의 Node.js에서 시험한 경로를 Workers로 옮길 때도 주소를 나누는 코드는 그대로 씁니다.',
  risk:'문제를 등록하고 고치는 교사용 관리 화면부터 필요하면 화면까지 직접 만들어야 합니다. 그때는 데이터 모델에서 관리자 화면을 만들어 주는 Django를 먼저 봅니다.',
  essay:[
   ['요청을 나누는 도구와 방을 지키는 곳은 다릅니다','Hono는 들어온 요청이 어느 주소로 왔는지 보고 알맞은 함수에 넘깁니다. 같은 방 학생들의 차례와 점수를 기억하는 일은 맡지 않습니다. Workers에서 모둠별 퀴즈를 만든다면 방마다 **Durable Object**를 하나 두고, Hono는 방 코드를 읽어 그쪽으로 전달하게 합니다. 다른 반이 같은 방 번호를 다시 쓸 수 있으면 반과 회차도 방 이름에 넣습니다.'],
   ['AI가 옛 판의 설치 방법을 쓰는지 봅니다','Hono 5는 Node.js 22.12 이상에서 돌아갑니다. 터미널에서 node -v를 쳐서 18이나 20이 나오면 먼저 Node.js부터 올립니다. 5판부터는 실행 환경에 맞춰 연결하는 코드가 **별도 패키지**로 나뉘었습니다. Node.js에서는 @hono/node-server를 따로 설치합니다. 예전 예제를 그대로 옮긴 코드는 이 패키지를 찾지 못해 시작 단계에서 멈출 수 있습니다.'],
   ['공개 폴더에는 학생이 봐도 되는 파일만 둡니다','serveStatic은 지정한 폴더의 파일을 주소로 열어 줍니다. 정답 파일을 그 안에 두고 일부 주소에만 로그인을 걸면 다른 경로로 열릴 수 있습니다. 정답과 교사용 자료는 **공개 폴더 밖**에 두고, 권한을 확인한 함수에서만 읽게 합니다.']
  ],
  prompt:'Hono 5로 시험용 퀴즈 서버를 만들어 주십시오. 게임 화면의 주소만 /api/*에 접근하도록 허용하고, 답안은 서버에서 채점합니다. 실시간 연결 /ws는 연결을 받기 전에 접속한 주소와 로그인, 방 권한을 확인합니다. 접속 직후 브라우저가 join을 보내면 현재 점수를 돌려주십시오. 두 창에서 점수가 같은지, 새로 고침해도 참가자 수가 늘지 않는지, 허용하지 않은 주소의 연결이 거절되는지 시험해 주십시오.',
  refs:[
   ['Hono: 5판에서 바뀐 점과 Node.js 조건 (영어)','https://github.com/honojs/hono/releases/tag/v5.0.0'],
   ['Hono: 5.0.5 릴리스 (영어)','https://github.com/honojs/hono/releases/tag/v5.0.5'],
   ['Hono: WebSocket 도우미와 Workers의 제약 (영어)','https://hono.dev/docs/helpers/websocket'],
   ['Hono: 다른 주소의 화면에 응답 허용하기 (영어)','https://hono.dev/docs/middleware/builtin/cors'],
   ['Hono: Node.js에서 파일 보내기 (영어)','https://hono.dev/docs/getting-started/nodejs'],
   ['Cloudflare: Workers 무료 요청 수 (영어)','https://developers.cloudflare.com/workers/platform/pricing/'],
   ['Cloudflare: 방마다 Durable Object를 두는 방법 (영어)','https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/'],
   ['OWASP: WebSocket 연결을 받기 전에 확인할 것 (영어)','https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html']
  ],
  next:['cloudflareworkers','durableobjects','express']
 },
 fastapi:{
  lead:'Python 함수를 웹 주소에 연결해 주는 서버 도구입니다. 서버를 켜면 브라우저에서 예시 답안을 보내 볼 수 있는 시험 화면이 /docs에 함께 열립니다.',
  fit:'정보나 수학 시간에 만든 Python 채점 함수를 웹 게임에서 부르고 싶을 때 맞습니다. 채점 규칙을 고친 뒤 게임 화면이 없어도 /docs에서 결과를 바로 확인합니다.',
  risk:'게임이 전부 JavaScript이고 점수 조회 주소만 필요하면 언어를 하나 더 배우게 됩니다. 그때는 Hono나 Express를 봅니다. 문제를 편집하는 관리 화면이 필요하면 Django가 맞습니다.',
  essay:[
   ['시험 화면에서 되는 것과 게임에서 되는 것은 다릅니다','/docs는 FastAPI와 같은 주소에서 열립니다. 게임이 다른 주소에 있으면 브라우저는 답안을 보내기 전에 **받아 줄지 먼저 묻습니다**. 이 요청을 허용하지 않으면 /docs에서는 채점되고 게임에서만 막힙니다. 두 곳 모두에서 답안을 보내 본 뒤 완성으로 봅니다.'],
   ['숫자처럼 생긴 글자를 숫자로 받을지 정합니다','FastAPI는 보낸 값을 정해 둔 모양과 맞춰 봅니다. 기본 정수 검사는 글자 "3"을 숫자 3으로 바꿔 받을 수 있습니다. 자료형을 가르치는 수업이거나 입력 실수를 잡아야 한다면 **StrictInt**를 씁니다. 그러면 "3"과 true는 거절되고 3만 통과합니다.'],
   ['점수를 서버 폴더에만 두면 다음 시간에 없을 수 있습니다','Render 무료 서버에서는 파일로 저장한 SQLite 기록이 다시 배포하거나 서버가 잠들 때 사라집니다. 한 시간짜리 연습이면 괜찮지만, 다음 시간에 이어서 볼 점수는 **외부 데이터베이스**에 둡니다. 잠든 서버가 깨어나는 데는 약 1분이 걸리므로 수업 전에 교사가 먼저 열어 둡니다.']
  ],
  prompt:'FastAPI로 POST /grade를 만들어 주십시오. 답안 answer는 Pydantic의 StrictInt로 받고, 글자·참거짓·빠진 값은 422로 거절합니다. 파일을 읽는 채점 함수는 일반 def로 작성합니다. 게임 화면의 주소에서 오는 POST만 허용하고, 정답 원문은 응답에 넣지 마십시오. 숫자 3은 채점되고 "3"은 거절되는지, 허용하지 않은 주소에서는 응답을 읽지 못하는지 확인해 주십시오.',
  refs:[
   ['FastAPI: 첫 주소 만들기와 시험 화면 (영어)','https://fastapi.tiangolo.com/tutorial/first-steps/'],
   ['FastAPI: 다른 주소의 화면에 응답 허용하기 (영어)','https://fastapi.tiangolo.com/tutorial/cors/'],
   ['FastAPI: def와 async def를 고르는 기준 (영어)','https://fastapi.tiangolo.com/async/'],
   ['FastAPI: WebSocket 연결 목록과 종료 처리 (영어)','https://fastapi.tiangolo.com/advanced/websockets/'],
   ['Pydantic: 자료형을 바꾸지 않고 검사하기 (영어)','https://docs.pydantic.dev/latest/concepts/strict_mode/'],
   ['FastAPI: 0.168.4에 필요한 Python 판 (영어)','https://github.com/fastapi/fastapi/blob/0.168.4/pyproject.toml'],
   ['Render: 무료 서버의 휴면과 파일 보관 (영어)','https://render.com/docs/free']
  ],
  next:['django','hono','render']
 },
 express:{
  lead:'Node.js에서 주소마다 실행할 함수를 등록하는 서버 도구입니다. 지금 설치되는 5판은 예전 예제와 주소 적는 법이 달라 시작부터 오류가 날 수 있습니다.',
  fit:'이미 Node.js로 도는 수업용 앱에 점수 제출과 순위 조회를 파일 하나로 더할 때 맞습니다. 게임 화면과 점수 주소를 한 서버에서 함께 내보내는 구성도 만들 수 있습니다.',
  risk:'Cloudflare Workers에 올릴 계획이면 Workers 예제가 있는 Hono를 봅니다. 새로 고침한 학생이 같은 방의 자기 자리로 돌아와야 하는 게임이면 Colyseus가 그 절차를 갖추고 있습니다.',
  essay:[
   ['예전 예제가 멈추는 곳은 정해져 있습니다','5판에서는 모든 주소를 받는 별표에 이름을 붙여야 합니다. /*라고 적은 옛 코드는 서버를 켜는 순간 오류가 납니다. 본문을 읽는 설정이 없으면 req.body는 빈 객체가 아니라 undefined입니다. AI에게 고쳐 달라고 할 때 **Express 5 기준**이라고 적으면 두 곳을 먼저 확인하게 할 수 있습니다.'],
   ['순서대로 지나가므로 어디에 두는지가 규칙입니다','Express는 등록한 순서대로 요청을 넘깁니다. 본문을 읽는 설정, 점수 주소, 없는 주소의 404, 게임 화면, 오류 처리기 순서로 둡니다. 게임 화면을 앞에 두면 **없는 점수 주소도 게임 화면으로 응답**해 원인을 찾기 어려워집니다. 오류 처리기는 맨 뒤에 두고 매개변수 네 개를 모두 적어야 오류 처리기로 인식됩니다.'],
   ['서버가 받은 점수는 학생이 적어 보낸 값입니다','게임이 80점을 보냈다고 해서 80점을 얻은 것은 아닙니다. 주소를 아는 학생은 원하는 숫자를 직접 보낼 수 있습니다. 숫자의 종류와 범위를 확인하고, 순위에 쓰는 점수는 **서버가 답안을 받아 다시 채점**합니다.']
  ],
  prompt:'Express 5로 내 컴퓨터에서 시험할 서버를 만들어 주십시오. express.json()을 먼저 등록하고 POST /api/scores는 0부터 1000까지의 정수만 받습니다. 빠진 값, 글자, 범위를 벗어난 값은 400으로 돌려줍니다. 없는 /api 주소는 404로 끝내고, 그 밖의 주소에만 게임 화면을 보냅니다. 마지막에 오류 처리기를 두고 학생에게 내부 오류 내용이 보이지 않게 해 주십시오. 음수와 1001, 깨진 JSON을 보낸 결과도 알려 주십시오.',
  refs:[
   ['Express: 5판으로 옮길 때 바뀌는 점 (영어)','https://expressjs.com/en/guide/migrating-5.html'],
   ['Express: 오류 처리기 작성법 (영어)','https://expressjs.com/en/guide/error-handling.html'],
   ['Express: 요청 본문 읽기 (영어)','https://expressjs.com/en/5x/api/request'],
   ['Express: 첫 서버 예제 (영어)','https://expressjs.com/en/starter/hello-world.html'],
   ['Express: 5.3.0 릴리스 (영어)','https://github.com/expressjs/express/releases/tag/v5.3.0'],
   ['Render: 무료 서버의 실행 시간 (영어)','https://render.com/docs/free']
  ],
  next:['hono','fastify','nestjs']
 },
 fastify:{
  lead:'주소마다 받을 값의 모양을 적어 두면 틀린 요청을 먼저 걸러 주는 Node.js 서버 도구입니다. 여러 미니 게임의 점수를 한 서버에서 받을 때 규칙을 한곳에 모을 수 있습니다.',
  fit:'게임마다 점수와 판 번호를 다르게 보내 오류가 잦다면 맞습니다. 필요한 값과 범위를 적어 두면 빠지거나 벗어난 요청에 400을 돌려줍니다.',
  risk:'점수 주소가 한두 개면 Express로 충분합니다. Cloudflare Workers에 올릴 계획이면 Hono의 시작 예제를 봅니다.',
  essay:[
   ['걸러 주는 것은 모양이지 정당한 점수가 아닙니다','점수를 0부터 1000 사이의 정수로 정하면 -1과 글자는 막힙니다. 하지만 실제로는 100점을 얻은 학생이 1000을 보내도 모양은 맞습니다. 순위에 쓰는 점수는 **판 기록을 받아 서버에서 다시 계산**합니다. 나가는 응답은 적어 둔 모양에 맞춰 글자로 바꿀 뿐 검사하지 않으므로, 정답 칸이 섞이지 않았는지는 직접 확인합니다.'],
   ['글자로 온 숫자를 받을지 정합니다','처음 설정에서는 글자 "100"을 숫자 100으로 바꿔 통과시킵니다. 둘을 구분해야 하면 검사 설정에서 **coerceTypes를 false**로 둡니다. 바꾼 뒤에는 100, "100", 값이 빠진 요청을 하나씩 보내 결과가 갈리는지 봅니다.']
  ],
  prompt:'Fastify 5로 POST /scores를 만들어 주십시오. JSON만 받고 다른 형식은 415로 거절합니다. score는 0부터 1000까지의 정수, roundId는 빈칸이 아닌 글자로 정하고 둘 다 꼭 있어야 합니다. coerceTypes를 false로 두어 글자로 온 숫자는 400으로 돌려주십시오. 응답에는 공개해도 되는 값만 넣고, 100과 "100", -1, 빠진 값을 보낸 결과를 각각 알려 주십시오.',
  refs:[
   ['Fastify: 요청 검사와 응답 변환 (영어)','https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/'],
   ['Fastify: 판별 지원 기간 (영어)','https://fastify.dev/docs/latest/Reference/LTS/'],
   ['Fastify: 5.12.10 릴리스 (영어)','https://github.com/fastify/fastify/releases/tag/v5.12.10'],
   ['fastify-websocket: 메시지 받기를 먼저 등록하기 (영어)','https://github.com/fastify/fastify-websocket/blob/master/README.md'],
   ['Fastify: 첫 서버와 접속 주소 (영어)','https://fastify.dev/docs/latest/Guides/Getting-Started/']
  ],
  next:['express','hono','fastapi']
 },
 nestjs:{
  lead:'TypeScript 서버를 기능별 묶음으로 나눠 짜게 해 주는 도구입니다. 처음부터 파일이 여러 개로 나뉘므로 주소 한두 개짜리 서버에는 준비가 더 깁니다.',
  fit:'출제와 학급 관리처럼 서로 다른 기능을 두 명 이상이 나눠 고칠 때 맞습니다. 기능마다 주소를 받는 파일과 실제 일을 하는 파일이 따로 있어 고칠 곳을 찾기 쉽습니다.',
  risk:'교사 한 명이 점수 주소 하나를 더하는 일이라면 Express가 짧습니다. Workers에 올릴 계획이면 Hono를 봅니다.',
  essay:[
   ['규칙을 적은 것과 검사하는 것은 다른 단계입니다','점수는 0부터 100까지라고 적어도 검사하는 단계를 켜지 않으면 음수가 그대로 들어옵니다. Nest 12에서는 값의 모양을 적은 뒤 **StandardSchemaValidationPipe**를 등록해야 실제로 막습니다. AI가 만든 코드에서 이 이름을 찾아보고, 음수를 보내 400이 돌아오는지 확인합니다.'],
   ['읽을 수 있는 사람과 쓸 수 있는 사람을 따로 시험합니다','학생은 자기 반 점수를 볼 수 있지만 고칠 수는 없어야 합니다. 로그인하지 않은 요청은 401, 로그인했지만 권한이 없으면 403으로 나눠 돌려주게 합니다. **거절된 뒤에도 저장된 점수가 그대로인지** 함께 봅니다.']
  ],
  prompt:'Nest 12 프로젝트를 --no-observe로 만들고 점수 모듈에 조회와 저장을 나눠 주십시오. 로그인한 사용자가 자기 반에만 접근하고, 저장은 담당 교사만 할 수 있습니다. 점수는 0부터 100까지의 정수로 정하고 StandardSchemaValidationPipe를 등록해 실제로 검사하게 합니다. 학생의 저장, 다른 반 교사의 저장, 로그인하지 않은 요청, 음수 점수를 각각 보내 403, 403, 401, 400이 나오는지 알려 주십시오.',
  refs:[
   ['NestJS: 12.7.4 릴리스 (영어)','https://github.com/nestjs/nest/releases/tag/v12.7.4'],
   ['NestJS: 12판의 입력 검사 방식 (영어)','https://github.com/nestjs/nest/releases/tag/v12.0.0'],
   ['NestJS: 설치 조건과 첫 프로젝트 (영어)','https://docs.nestjs.com/first-steps'],
   ['NestJS: 기능별 모듈 (영어)','https://docs.nestjs.com/modules'],
   ['NestJS: 실시간 연결을 받는 게이트웨이 (영어)','https://docs.nestjs.com/websockets/gateways']
  ],
  next:['express','fastify','hono']
 },
 django:{
  lead:'Python으로 데이터의 모양을 정하면 등록하고 고치는 관리자 화면까지 만들어 주는 웹 도구입니다. 교사가 문제를 직접 넣고 공개 여부를 정하는 문제은행에 맞습니다.',
  fit:'교사 여럿이 문제를 등록하고, 검토가 끝난 것만 학생에게 보이게 하고 싶을 때 고릅니다. 편집 화면을 따로 만들지 않고 권한부터 나눌 수 있습니다.',
  risk:'이미 만든 Python 함수의 채점 결과 하나만 웹에서 부르면 된다면 준비할 파일이 많습니다. 그때는 FastAPI를 봅니다. 새로 고침한 학생이 게임 방의 자기 자리로 돌아와야 하면 Colyseus를 비교합니다.',
  howto:{
   steps:[
    ['가상 환경에 5.2판을 설치합니다','Python 3.10 이상인지 확인한 뒤 python -m pip install "Django>=5.2,<5.3"을 실행합니다. 5.2는 **2028년 4월까지** 보안 수정을 받는 장기 지원판입니다.'],
    ['문제은행 프로젝트와 앱을 만듭니다','django-admin startproject quizbank로 만들고 그 폴더에서 python manage.py startapp questions를 실행합니다. INSTALLED_APPS에 questions를 더합니다.'],
    ['문제에 공개 여부를 넣습니다','Question에 본문과 정답, is_published를 둡니다. is_published는 처음에 **꺼진 상태**로 정해 검토 전 문제가 새어 나가지 않게 합니다.'],
    ['관리자 화면과 학생 화면을 나눕니다','makemigrations와 migrate를 차례로 실행하고 Question을 관리자에 등록합니다. 학생 화면은 목록과 상세 주소 모두에서 공개된 문제만 찾게 합니다.']
   ],
   done:'관리자에서 등록한 비공개 문제가 학생 목록에 없고, 그 문제의 주소를 직접 열어도 404가 나옵니다.',
   traps:[
    ['DEBUG를 끄고 배포했더니 모든 주소가 400으로 뜹니다','허용할 주소 목록에 실제 배포 주소가 없습니다.'],
    ['무료 서버를 다시 켜니 새로 등록한 문제만 사라졌습니다','문제를 서버 안의 SQLite 파일에 저장했습니다.'],
    ['같은 방인데 어떤 학생에게만 새 문제가 오지 않습니다','서버 프로세스마다 따로 가진 메모리로 소식을 전하고 있습니다.']
   ]
  },
  essay:[
   ['관리자 화면은 교사용이고 학생용이 아닙니다','Django 문서는 관리자 화면을 조직 안에서 믿는 사람이 쓰는 도구로 설명합니다. 학생에게는 문제를 푸는 화면을 따로 만듭니다. 관리자에 들어가려면 is_active와 is_staff가 모두 켜져 있어야 하므로 학생 계정에는 **is_staff를 주지 않습니다**. 교사에게도 문제를 추가하는 권한과 지우는 권한을 따로 정할 수 있습니다.'],
   ['목록에서 숨기는 것만으로는 막히지 않습니다','문제 주소가 /questions/12라면 학생은 숫자를 13으로 바꿔 볼 수 있습니다. 목록에서 뺐더라도 상세 화면이 공개 여부를 확인하지 않으면 그대로 열립니다. 목록과 상세에 **같은 조건**을 걸고, 응답에는 정답 칸을 아예 넣지 않습니다. 맞았는지는 서버가 비교해 결과만 알려 줍니다.'],
   ['무료로 올릴 때는 만료일부터 달력에 적습니다','PythonAnywhere 무료 계정은 웹앱 하나를 한 달 동안 열어 줍니다. 학기 중에 쓰려면 다음 수업 전에 만료일을 확인합니다. Render 무료 Postgres는 만든 날부터 **30일 뒤에 만료**됩니다. 4주 수업이면 28일이라 남는 날이 이틀뿐이므로, 끝나기 전에 문제를 내보내 둡니다.'],
   ['새 판이 나와도 5.2에 머물 수 있습니다','지금 새 판은 6.1.4입니다. 오래 운영할 문제은행이라면 장기 지원판인 5.2를 쓰고 같은 계열의 수정판만 올립니다. 학교 PC에 Python 3.14가 깔려 있으면 **5.2.8 이상**이어야 하므로 예전 실습 파일의 판 번호를 봅니다.']
  ],
  prompt:'Django 5.2로 교사용 문제은행과 학생 풀이 화면을 나눠 만들어 주십시오. 교사에게는 문제를 보고 추가하고 고치는 권한만 주고 삭제는 막습니다. 문제는 처음에 비공개이며, 학생은 목록과 상세 주소 모두에서 공개된 문제만 볼 수 있습니다. 정답은 서버에서만 비교하고 응답에 넣지 마십시오. 비공개 문제의 주소를 학생 계정으로 열면 404인지, 페이지 소스에 정답이 없는지 확인해 주십시오.',
  refs:[
   ['Django: 지원 기간과 최신 판 (영어)','https://www.djangoproject.com/download/'],
   ['Django: 관리자 화면의 용도와 접근 조건 (영어)','https://docs.djangoproject.com/en/5.2/ref/contrib/admin/'],
   ['Django: 사용자와 권한 (영어)','https://docs.djangoproject.com/en/5.2/topics/auth/default/'],
   ['Django: 배포 전 점검표 (영어)','https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/'],
   ['Django: 첫 앱에서 상세 화면과 404 만들기 (영어)','https://docs.djangoproject.com/en/5.2/intro/tutorial03/'],
   ['Channels: 여러 프로세스에 소식 전하기 (영어)','https://channels.readthedocs.io/en/latest/topics/channel_layers.html'],
   ['PythonAnywhere: 무료 계정에 들어 있는 것 (영어)','https://help.pythonanywhere.com/pages/FreeAccountsFeatures/'],
   ['Render: 무료 서버와 무료 Postgres의 만료 (영어)','https://render.com/docs/free']
  ],
  next:['fastapi','htmx','supabase']
 },
 colyseus:{
  lead:'게임 방을 만들고 서버의 점수와 차례가 바뀔 때마다 참가자 화면에 알려 주는 서버 도구입니다. 연결이 끊긴 학생의 자리를 정한 시간만큼 남겨 둘 수 있습니다.',
  fit:'차례를 주고받는 퀴즈나 보드게임에서 새로 고침한 학생이 같은 점수로 돌아와야 할 때 맞습니다. 방 입장, 상태 전달, 자리 예약이 한 도구에 들어 있습니다.',
  risk:'서버를 계속 켜 두어야 합니다. 조용한 시간에 실행 요금을 줄이려면 Durable Objects를 보고, 순위표와 대회 일정까지 한곳에서 관리하려면 Nakama를 비교합니다.',
  essay:[
   ['잠깐 끊긴 것과 새로 고침은 다르게 처리합니다','와이파이가 잠깐 끊기면 같은 화면이 자동으로 다시 연결을 시도합니다. 새로 고침은 화면에 있던 정보가 모두 사라지므로 **토큰을 저장해 두었다가** 직접 돌아와야 합니다. 두 경우 모두 서버가 자리를 남겨 두지 않으면 새 참가자로 들어갑니다. 공용 기기에서는 수업이 끝나면 저장한 토큰을 지웁니다.'],
   ['화면에 보낼 값만 상태에 적습니다','서버의 모든 값이 학생에게 가지는 않습니다. 자료형을 붙여 선언한 값만 전달되고, 보통 변수로 둔 정답은 서버에 남습니다. 다만 직접 보내는 메시지에 정답을 넣으면 개발자 도구에서 보입니다. 학생마다 칸을 따로 선언하기보다 **학생 목록 하나**에 모읍니다. 한 묶음에 선언할 수 있는 칸은 63개라, 점수와 순번을 30명분 따로 만들면 60개를 씁니다.'],
   ['어디에서 켤지 먼저 정합니다','직접 서버를 두면 Colyseus 자체의 사용료는 없습니다. 관리형인 Colyseus Cloud는 한 지역에 **월 15달러**부터이고 미리 냅니다. Render 무료 서버에 올릴 수도 있지만 15분 동안 들어오는 메시지가 없으면 잠듭니다. 방의 점수는 서버 메모리에 있으므로 다음 시간에 쓸 기록은 방이 끝나기 전에 데이터베이스로 옮깁니다.']
  ],
  prompt:'Colyseus 0.18로 최대 30명이 들어오는 퀴즈 방을 만들어 주십시오. 참가자는 client.sessionId로 구분하고, 끊긴 자리는 60초 동안 남겨 둡니다. 입장할 때마다 새 토큰을 저장하고 새로 고침하면 그 토큰으로 먼저 돌아오게 합니다. 정답은 서버에만 두고 상태와 메시지에 넣지 마십시오. 60초 안에 두 번 새로 고침해도 인원과 점수가 그대로인지, 다음 점수 변경이 한 번만 보이는지 확인해 주십시오.',
  refs:[
   ['Colyseus: 0.18에서 바뀐 점 (영어)','https://github.com/colyseus/colyseus/releases/tag/0.18'],
   ['Colyseus: 끊긴 자리 남기기와 돌아오기 (영어)','https://docs.colyseus.io/room/reconnection'],
   ['Colyseus: 학생에게 전달할 상태 선언하기 (영어)','https://docs.colyseus.io/state/schema'],
   ['Colyseus: 방의 시작과 끝, 연결 종료 코드 (영어)','https://docs.colyseus.io/room/lifecycle'],
   ['Colyseus: 첫 서버 만들기 (영어)','https://docs.colyseus.io/getting-started/server'],
   ['Colyseus: Cloud 요금 (영어)','https://colyseus.io/pricing/'],
   ['Render: 무료 서버가 잠드는 조건 (영어)','https://render.com/docs/free']
  ],
  next:['durableobjects','nakama','sync']
 },
 nakama:{
  lead:'게임 계정, 순위표, 대회 일정, 상대 찾기를 한 서버에 모아 둔 게임용 백엔드입니다. 직접 켜려면 데이터베이스까지 함께 관리해야 합니다.',
  fit:'여러 게임이 순위표와 대회 기능을 함께 쓰고, 서버를 맡을 사람이 있을 때 고릅니다. 승패는 학생 화면이 아니라 서버에서 정하게 만들 수 있습니다.',
  risk:'한 시간짜리 퀴즈 방 하나가 목적이면 준비가 더 오래 걸립니다. 데이터베이스 없이 시작하려면 Colyseus를, 무료 제공량 안에서 시험하려면 Durable Objects를 봅니다.',
  essay:[
   ['학생이 모두 나가도 방과 요금은 남을 수 있습니다','서버가 판정하는 방은 처음 설정에서 비어 있는 시간에 **제한이 없습니다**. match.max_empty_sec를 정하거나 방 코드에 끝나는 조건을 넣어야 빈 방이 사라집니다. 관리형인 Heroic Cloud도 접속자가 없는 날까지 하루 단위로 비용을 셉니다. 방학에 쓰지 않을 배포는 미리 내립니다.'],
   ['학교 컴퓨터에서 켤 때는 관리 화면부터 막습니다','Docker 예제를 그대로 실행하면 개발자 콘솔과 데이터베이스 포트까지 열릴 수 있습니다. 연습할 때는 게임 주소와 콘솔을 **내 컴퓨터에서만** 열리게 합니다. 밖에 공개하기 전에는 관리자 비밀번호와 서버 키의 처음 값을 모두 바꿉니다.']
  ],
  prompt:'Nakama의 TypeScript 서버 방으로 차례를 주고받는 카드 게임을 설계해 주십시오. 손에 든 카드는 사용자별로, 접속 목록은 연결별로 따로 보관합니다. 나갔다 돌아온 학생에게만 자기 카드를 다시 보내고, 상대의 카드는 어떤 메시지에도 넣지 마십시오. 방이 120초 동안 계속 비어 있으면 끝내고, 그 전에 누가 들어오면 시간을 처음부터 다시 셉니다. 70초 뒤 재입장하고 다시 60초를 비워도 방이 남는지 확인해 주십시오.',
  refs:[
   ['Heroic Labs: Nakama에 들어 있는 기능 (영어)','https://heroiclabs.com/docs/nakama/getting-started/architecture/'],
   ['Heroic Labs: 서버가 판정하는 방 만들기 (영어)','https://heroiclabs.com/docs/nakama/concepts/multiplayer/authoritative/'],
   ['Heroic Labs: 서버 설정과 바꿔야 할 처음 값 (영어)','https://heroiclabs.com/docs/nakama/getting-started/configuration/'],
   ['Heroic Labs: Docker로 설치하기 (영어)','https://heroiclabs.com/docs/nakama/getting-started/install/docker/'],
   ['Heroic Labs: Heroic Cloud의 비용 계산 (영어)','https://heroiclabs.com/docs/heroic-cloud/concepts/organizations/billing-support/']
  ],
  next:['colyseus','durableobjects','baas']
 },
 durableobjects:{
  lead:'게임 방마다 작은 서버와 저장 공간을 하나씩 만들어 같은 방의 요청을 한곳에서 처리하는 Cloudflare 기능입니다. 조용한 방은 연결을 끊지 않고 쉬게 할 수 있습니다.',
  fit:'모둠별로 차례와 점수를 따로 관리하고 다른 모둠과 섞이지 않아야 할 때 맞습니다. 입력이 드문 퀴즈라면 학생을 연결해 둔 채 실행 시간을 아낄 수 있습니다.',
  risk:'여러 방의 기록을 한꺼번에 조회하는 일이 중심이면 Supabase 같은 공용 데이터베이스가 낫습니다. 새로 고침한 학생의 자리 예약까지 갖춘 도구를 찾으면 Colyseus를 봅니다.',
  howto:{
   steps:[
    ['저장 공간이 있는 방을 만듭니다','npm create cloudflare@latest에서 Worker와 Durable Objects가 함께 있는 예제를 고르고 배포는 No로 둡니다. 무료 요금제에서는 저장 방식이 **SQLite**인 방만 쓸 수 있습니다.'],
    ['같은 방의 학생을 한곳으로 보냅니다','학생이 처음 닿는 곳은 Worker입니다. Worker가 로그인과 방 권한을 확인한 뒤 반, 회차, 방 번호를 합친 이름으로 방을 찾아 요청을 넘깁니다.'],
    ['쉬어도 되는 방식으로 연결을 받습니다','방에서는 ctx.acceptWebSocket으로 연결을 받습니다. 표준 방식으로 받으면 학생이 가만히 있어도 방이 **쉬지 못합니다**.'],
    ['점수는 정해지는 순간 저장합니다','점수와 문제 번호를 SQLite에 적고, 학생이 누구인지는 연결마다 붙이는 작은 메모에 둡니다. 방이 깨어나면 두 곳에서 읽어 되살립니다.']
   ],
   done:'한동안 아무것도 누르지 않다가 답을 보내도 점수와 차례가 이어지고, 다른 방의 창에는 메시지가 오지 않습니다.',
   traps:[
    ['잠시 조용하던 방에서 답을 보내니 점수가 0부터 다시 시작합니다','방이 쉬는 동안 메모리에 있던 값이 사라졌습니다.'],
    ['아무도 답하지 않는데 실행 시간 사용량이 계속 늘어납니다','방이 쉬지 못하게 붙잡는 코드가 있습니다.'],
    ['여러 반이 동시에 들어오면 overloaded 오류가 찍힙니다','서로 다른 방의 요청이 한곳에 몰렸습니다.']
   ]
  },
  essay:[
   ['방 하나가 한 가지를 정하게 나눕니다','같은 차례와 점수를 함께 보는 학생들을 한 방으로 묶습니다. 학교 전체를 방 하나에 넣으면 모든 입력이 한 줄로 몰립니다. 방 하나가 받는 양은 **초당 1,000건** 안팎을 기준으로 봅니다. 30명이 초당 60번씩 위치를 보내면 1,800건이라 넘습니다. 움직임은 100밀리초 단위로 묶고, 꼭 모든 위치를 보내야 하는지도 따져 봅니다.'],
   ['확인하고 기록하는 사이에 끼어들 수 있습니다','방은 한 번에 한 가지 일을 하지만, 외부 서버의 답을 기다리는 동안에는 다른 요청을 받습니다. 한 자리 남은 방에 두 명이 동시에 들어오려 할 때 자리를 확인하고 외부를 다녀온 뒤 기록하면 둘 다 통과합니다. 외부 확인을 먼저 끝내고 **빈자리를 다시 센 뒤 바로 기록**합니다.'],
   ['시간 제한은 반복 타이머 대신 알람으로 겁니다','1초마다 남은 시간을 줄이는 타이머를 두면 방이 쉬지 못합니다. 끝나는 시각을 저장하고 **알람**을 하나 걸면 그 시각에 방이 깨어나 마감을 처리합니다. 알람은 같은 마감을 두 번 실행할 수 있으므로, 이미 끝난 문제인지 확인하고 점수를 반영합니다.'],
   ['저장 위치와 지출 한도를 믿기 전에 확인합니다','방을 만들 지역을 부탁할 수는 있지만 **보장은 아닙니다**. 자료를 국내에만 두어야 하는 조건이 있으면 이 설정만으로 충족했다고 보지 않습니다. 유료 요금제에서 지출 제한을 걸어도 이미 열린 연결의 메시지는 막히지 않습니다.']
  ],
  prompt:'Workers Free에서 30명이 참여하는 퀴즈 방을 만들어 주십시오. 새 방은 SQLite 저장소로 선언합니다. Worker가 로그인과 방 권한을 확인한 뒤 반, 회차, 방 번호로 만든 이름의 방에 요청을 넘깁니다. 연결은 this.ctx.acceptWebSocket으로 받고 점수와 문제 번호, 마감 시각은 저장소에 적습니다. 마감에는 setAlarm을 쓰고 두 번 실행돼도 점수가 한 번만 바뀌게 합니다. 방이 쉬었다 깨어난 뒤와 연결이 끊긴 뒤에도 두 창의 점수가 같은지 시험해 주십시오.',
  refs:[
   ['Cloudflare: Durable Objects 요금과 무료 한도 (영어)','https://developers.cloudflare.com/durable-objects/platform/pricing/'],
   ['Cloudflare: 방 하나의 처리량과 저장 한도 (영어)','https://developers.cloudflare.com/durable-objects/platform/limits/'],
   ['Cloudflare: 연결을 유지한 채 쉬는 방법 (영어)','https://developers.cloudflare.com/durable-objects/best-practices/websockets/'],
   ['Cloudflare: 방을 나누는 기준과 동시 요청 (영어)','https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/'],
   ['Cloudflare: 방이 쉬고 깨어나는 조건 (영어)','https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/'],
   ['Cloudflare: 첫 예제 만들기 (영어)','https://developers.cloudflare.com/durable-objects/get-started/'],
   ['Cloudflare: 정한 시각에 방 깨우기 (영어)','https://developers.cloudflare.com/durable-objects/api/alarms/'],
   ['Cloudflare: overloaded와 다시 시도 (영어)','https://developers.cloudflare.com/durable-objects/best-practices/error-handling/'],
   ['Cloudflare: 지출 제한이 막지 못하는 것 (영어)','https://developers.cloudflare.com/durable-objects/platform/spend-management/']
  ],
  next:['cloudflareworkers','colyseus','sync']
 },
 socketio:{
  lead:'Socket.IO는 학생 화면과 서버가 실시간으로 소식을 주고받는 도구입니다. 일반 WebSocket 서버에는 그대로 연결할 수 없습니다.',
  fit:'학생이 답을 보낼 때마다 서버가 접수 결과를 알려 줘야 할 때 씁니다. 학교망에서 WebSocket 전환이 막혀도 긴 폴링 요청이 통하면 답을 받을 수 있습니다.',
  risk:'모든 참가자의 위치와 점수를 맞추는 일까지 직접 짜야 한다면 일이 커집니다. 서버에서 바꾼 방 상태를 모두에게 자동으로 전하는 Colyseus도 살핍니다.',
  essay:[
   ['polling에서 멈춰도 답은 갈 수 있습니다','서버는 웹 요청을 받으면 새 소식이 올 때까지 기다렸다가 답합니다. 답을 받은 쪽은 곧바로 다음 요청을 보냅니다. 이 방식을 긴 폴링이라고 합니다. 학교의 중계 서버가 WebSocket 전환을 막는다면 긴 폴링으로도 **접수 번호**가 돌아오는지 봅니다.'],
   ['전송 횟수와 득점 횟수를 나눕니다','기본 설정에서는 보낸 답이 도중에 사라지면 다시 보내지 않습니다. 재시도를 두 번 허용하면 처음 보낸 것까지 같은 답이 세 번 갈 수 있습니다. 답을 새로 고쳐 낸 경우에만 새 번호를 붙여야 교사가 재전송과 수정 제출을 구별할 수 있습니다.'],
   ['다시 접속한 학생부터 확인합니다','일시적으로 끊기면 Socket.IO가 다시 연결을 시도합니다. 학생은 방에 다시 들어와도 직전에 낸 답이 남았는지 알기 어렵습니다. ‘연결됨’과 ‘접수됨’을 따로 표시하면 응답을 기다리는 답안을 구별할 수 있습니다.']
  ],
  prompt:'Socket.IO의 긴 폴링을 허용하고 접속 상태와 답안 접수를 따로 표시해 주십시오. retries: 2와 ackTimeout을 함께 켜고 재시도에도 같은 제출 번호를 유지하며 서버가 접수 응답을 돌려줍니다. 서버에 connectionStateRecovery를 켜고, 첫 응답을 늦춰도 점수가 한 번만 오르는지와 복구 실패 뒤 문제 번호가 맞는지 시험해 주십시오.',
  refs:[
   ['Socket.IO: 기본 연결 순서 (영어)','https://socket.io/docs/v4/how-it-works/'],
   ['Socket.IO: 연결 문제 진단 (영어)','https://socket.io/docs/v4/troubleshooting-connection-issues/'],
   ['Socket.IO: 일반 WebSocket과의 차이 (영어)','https://socket.io/docs/v4/'],
   ['Socket.IO: 메시지 전달 보장 (영어)','https://socket.io/docs/v4/delivery-guarantees/'],
   ['Socket.IO: 재시도와 중복 처리 (영어)','https://socket.io/docs/v4/tutorial/step-8'],
   ['Socket.IO: 접속 상태 읽기 (영어)','https://socket.io/docs/v4/client-api/'],
   ['Socket.IO: 연결 상태 복구 (영어)','https://socket.io/docs/v4/connection-state-recovery'],
   ['Colyseus: 방 상태 동기화 (영어)','https://docs.colyseus.io/state']
  ],
  next:['colyseus','sync','serverapi'],
  howto:{
   steps:[
    ['전송 방식 표시','학교망에서 교사 화면과 학생 화면을 엽니다. 연결할 때와 전환할 때 socket.io.engine.transport.name을 표시합니다. polling으로 시작해 websocket으로 바뀌는지 봅니다.'],
    ['번호 붙여 보내기','학생이 제출할 때 새 번호를 만들고 재시도에는 그 번호를 그대로 씁니다. 교사 화면의 접수 기록에서 번호를 찾습니다.'],
    ['다시 연결하기','서버에서 `connectionStateRecovery`를 켠 뒤 학생 기기만 잠시 오프라인으로 두고 교사가 다음 문제를 엽니다. 다시 연결한 뒤 복구 성공 여부를 나타내는 `socket.recovered`와 현재 문제 번호를 읽습니다.']
   ],
   done:'학교망에서 접수 결과가 돌아오고, 재접속한 학생에게도 현재 문제와 직전 답의 처리 결과가 맞게 보입니다.',
   traps:[
    ['서버 주소는 맞는데 연결 오류가 납니다','양쪽이 기대하는 메시지 형식이 다릅니다.'],
    ['한 번 제출한 답이 교사 화면에 두 줄로 뜹니다','확인 응답을 기다리다 같은 답을 다시 보냈습니다.'],
    ['연결은 돌아왔는데 혼자 지난 문제를 보고 있습니다','재접속할 때 놓친 소식까지 복구되지는 않았습니다.']
   ]
  }
 }
}

export const extras = {
 local:{
  kind:'concept',
  depth:'A',
  quick:{scene:'음량·난이도·문제 번호 기억하기',decide:'기기를 함께 쓰는지, 언제 지울지',myth:'창을 닫아도 기록이 남을 수 있음'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'저장 위치를 고르는 기준',
   rail:'저장 위치',
   intro:'기록이 **언제 사라지는지**를 먼저 보고, 그다음에 용량을 봅니다.',
   cols:['저장 위치','언제까지 남는지','알맞은 기록'],
   rows:[
    ['로컬 저장소','`localStorage`입니다. 일반 창에서는 브라우저를 닫아도 남습니다. 시크릿 창은 마지막 탭을 닫으면 지워집니다.','개인 기기의 음량과 난이도'],
    ['세션 저장소','`sessionStorage`입니다. **탭마다 따로** 남고, 같은 탭에서는 새로고침해도 유지됩니다.','공용 기기에서 푸는 한 판의 진행 상황'],
    ['IndexedDB','브라우저가 공간을 비우거나 사용자가 데이터를 지우면 사라집니다.','그림과 녹음처럼 큰 파일의 임시 보관'],
    ['이어하기 코드','종이에 적어 둔 동안 남습니다. 기기와 상관이 없습니다.','게스트 크롬북에서 다음 차시로 이어 갈 문제 번호'],
    ['외부 서버','기기를 바꾸거나 로그아웃해도 남습니다.','학급 30명의 답안과 순위']
   ]
  },
  clinic:{
   title:'기기에 저장해 달라는 요청 고치기',
   intro:'무엇을 저장할지보다 **언제 지우고, 실패하면 어떻게 할지**를 함께 적습니다.',
   cases:[
    {
     label:'퀴즈 진행 기록',
     bad:'학생이 풀던 퀴즈를 localStorage에 저장합니다.',
     bugs:['공용 프로필에서 **앞 학생의 기록**이 열립니다.','저장이 실패하면 퀴즈가 그 자리에서 멈춥니다.'],
     good:'공용 기기에서는 sessionStorage에 문제 번호만 임시로 저장합니다. 활동을 종료하면 이 앱의 키와 화면을 비웁니다. 읽기나 쓰기에 실패하면 저장할 수 없다고 알리고 메모리로 계속합니다.',
     verify:['같은 탭에서 종료하고 새로고침해 이전 답이 보이지 않는지 봅니다.','저장을 막아 둔 상태에서도 다음 문제로 넘어가는지 봅니다.'],
     whyTitle:'왜 지우는 조건까지 적습니까?',
     whyBody:'저장만 적으면 **지우는 버튼은 요청에 없는 기능**입니다. 여러 학생이 한 기기를 쓰는 교실에서는 지우는 순간까지가 저장 기능입니다.'
    },
    {
     label:'그림 10장 보관',
     bad:'학생이 그린 그림 10장을 localStorage에 저장해 다음 시간에도 보여 줍니다.',
     bugs:['그림을 긴 글자로 바꿔 넣다가 **용량을 넘깁니다**.','기기에만 두면 다음 시간까지 남는다고 보장할 수 없습니다.'],
     good:'그림은 파일 형태로 IndexedDB에 저장하고, 저장이 끝난 뒤에만 완료라고 표시합니다. 실패하면 그림을 화면에 그대로 두고 PNG로 내려받게 합니다. 내려받은 PNG를 다시 불러오는 버튼도 만듭니다.',
     verify:['저장 실패를 흉내 냈을 때 그린 그림을 PNG로 받을 수 있는지 봅니다.','다른 프로필에서 그 PNG를 불러와 열어 봅니다.'],
     whyTitle:'왜 내려받기 버튼이 필요합니까?',
     whyBody:'게스트 모드는 로그아웃할 때 기록과 내려받은 파일을 함께 지웁니다. 로그아웃하기 전에 **학교가 허용한 다른 위치**로 옮겨야 작품이 남습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'여러 학생이 한 프로필을 쓰면 브라우저는 모두를 **같은 사람**으로 봅니다. 앞 학생이 남긴 진행 기록도 그대로 불러옵니다.',
    fix:'공용 기기에서는 이전 기록을 자동으로 열지 않습니다. 활동 종료 버튼이 이 앱의 키와 화면을 함께 비우게 합니다.',
    verify:'앞 학생 차례를 끝낸 뒤 같은 프로필에서 다시 열어 첫 문제가 나오는지 봅니다.'
   },
   {
    cause:'주소가 같으면 게임이 달라도 **저장소 하나**를 함께 씁니다. 이름이 같은 키는 나중에 쓴 값으로 덮입니다.',
    fix:'키 앞에 게임 이름을 붙입니다. 예를 들면 `quiz-math:v1:score`입니다.',
    verify:'개발자 도구의 Application → Local Storage에서 게임마다 키가 따로 있는지 봅니다.'
   },
   {
    cause:'일반 사용자는 덮개를 닫으면 절전 상태가 되지만, **관리형 게스트**는 로그아웃됩니다. 학교 정책으로 바꿀 수 있어 기기마다 다릅니다.',
    fix:'기기를 옮기거나 덮개를 닫기 전에 이어하기 코드를 종이에 적게 합니다.',
    verify:'시험용 기기에서 덮개를 닫았다 열고, 적어 둔 코드로 다음 문제가 열리는지 봅니다.'
   },
   {
    cause:'Safari의 추적 방지 기능이 오래 쓰지 않은 사이트의 저장 기록을 지웁니다. 날짜가 아니라 **Safari를 쓴 날**로 세므로 기기마다 시점이 다릅니다.',
    fix:'긴 방학을 넘기는 기록은 브라우저에만 두지 않습니다. 개인정보가 없는 이어하기 코드를 따로 적습니다.',
    verify:'새 프로필에서 코드만 입력해 다음 문제가 열리는지 봅니다.',
    link:'baas'
   }
  ]
 },
 serverapi:{
  kind:'concept',
  depth:'B',
  quick:{scene:'점수 저장, 순위표, 비밀 키 사용',decide:'서버가 직접 확인할 값',myth:'화면에서 숨겨도 응답에는 남음'},
  meta:{checked:'2026-12-22'},
  clinic:{
   title:'서버를 붙여 달라는 요청 고치기',
   intro:'무엇을 저장할지만 적으면 **무엇을 거부할지**가 빠집니다. 받을 값과 돌려줄 값을 하나씩 적습니다.',
   cases:[
    {
     label:'점수와 순위표',
     bad:'퀴즈 앱에 서버를 붙여 점수를 저장하고 순위표를 보여 줍니다.',
     bugs:['화면이 계산한 점수를 그대로 믿어 **1등을 만들어 낼 수** 있습니다.','데이터베이스의 행을 통째로 돌려줘 실명과 이메일까지 응답에 실립니다.','버튼을 연달아 누르면 같은 판이 여러 번 저장됩니다.'],
     good:'답안만 받아 서버에서 채점합니다. 판 번호는 서버가 발급하고, 로그인한 학생의 것인지 확인합니다. 학생과 판 번호가 같은 기록은 하나만 저장합니다. 순위표 응답에는 같은 반의 별명과 점수만 담습니다.',
     verify:['요청에 `score`를 끼워 보내면 거부되는지 봅니다.','같은 판을 동시에 세 번 보내도 기록이 하나인지 셉니다.'],
     whyTitle:'왜 점수를 보내지 않고 답안을 보냅니까?',
     whyBody:'점수는 결과라서 맞는지 따질 근거가 없습니다. 답안을 받으면 서버가 **정답표와 대조**해 같은 점수가 나오는지 직접 계산할 수 있습니다.'
    },
    {
     label:'외부 AI 호출',
     bad:'Vite 프로젝트의 .env에 API 키를 넣고 화면에서 AI를 부릅니다.',
     bugs:['`VITE_`로 시작하는 값은 빌드한 파일에 들어가 **누구나 읽을 수** 있습니다.','Git에 올리지 않았어도 배포한 사이트에서는 드러납니다.'],
     good:'키는 서버의 비밀값에만 둡니다. 화면은 우리 서버의 /api/ask만 부릅니다. 서버는 교사로 로그인했는지 확인하고, 질문은 300자까지만 받습니다. 모델과 주소는 서버에서 고정합니다.',
     verify:['배포한 사이트의 파일과 요청에서 시험용 가짜 키를 검색해 나오지 않는지 봅니다.','학생 계정과 301자 질문은 AI를 부르기 전에 거부되는지 봅니다.'],
     whyTitle:'키가 이미 드러났다면 무엇부터 합니까?',
     whyBody:'파일에서 지우는 것으로는 늦습니다. 그 키를 **폐기하고 새로 발급**한 다음, 새 키를 서버의 비밀값에 넣습니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'같은 교실에서 몇 명만 첫 제출부터 429 오류를 받습니다',
    cause:'학교 기기들이 **같은 공인 IP**로 나가는데, 요청 수를 IP로만 셌습니다. 30명이 한 번씩 내도 한 사람이 30번 낸 것으로 봅니다.',
    fix:'서버가 확인한 사용자와 경로를 묶어 셉니다. 전체 서비스를 지키는 한도는 따로 둡니다.',
    verify:'한 네트워크에서 계정 30개로 한 번씩 제출해 모두 저장되는지 봅니다.'
   },
   {
    symptom:'별명만 보이는 순위표인데 응답을 열면 실명이 들어 있습니다',
    cause:'데이터베이스에서 읽은 행을 그대로 보내고 **화면에서만 가렸습니다**.',
    fix:'별명과 점수만 담은 새 응답을 서버에서 만듭니다.',
    verify:'학생 계정으로 Network 탭을 열어 항목마다 두 칸만 있는지 봅니다.'
   },
   {
    symptom:'로그인 쿠키를 함께 보내면 허용 출처가 * 라는 오류가 납니다',
    cause:'쿠키를 담은 요청에는 모든 곳을 뜻하는 `*`를 쓸 수 없습니다.',
    fix:'`Access-Control-Allow-Origin`에 우리 앱의 주소를 정확히 적고, `Access-Control-Allow-Credentials`를 `true`로 둡니다. 로그인과 권한 검사는 그대로 유지합니다.',
    verify:'앱에서는 응답을 읽을 수 있고, 다른 주소에서는 읽지 못하는지 봅니다.'
   }
  ]
 },
 baas:{
  kind:'concept',
  depth:'B',
  quick:{scene:'학생마다 다른 기기에서 답안 제출',decide:'서버 운영과 복구를 맡을 사람',myth:'로그인만으로 답안이 분리되지는 않음'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'답안을 모을 서버를 누가 관리할지 정합니다',
   rail:'저장 방식',
   intro:'학생이 답을 낸 뒤 누가 어디서 다시 열어야 하는지부터 정합니다.',
   cols:['수업 상황','고를 방식','미리 해 볼 일'],
   rows:[
    ['혼자 연습','쓰던 기기에 진도를 남깁니다.','다시 열어 진도를 확인하고, 다음 사람이 쓰기 전에 기록을 지워 봅니다.'],
    ['서버 담당자 없음','여러 기기의 답안을 모아야 한다면 로그인과 저장을 BaaS에 맡깁니다.','학생이 다른 사람의 번호로 답을 내도 새 기록이 생기지 않는지 봅니다.'],
    ['학교가 직접 복구','담당자가 학교 서버와 백업을 관리할 수 있다면 직접 설치를 검토합니다.','복원한 목록에서 마지막에 낸 답안과 첨부 파일을 찾아봅니다.']
   ]
  },
  traps:[
   {
    symptom:'개인 화면에는 내 답만 보이는데 집계 화면에는 다른 학생의 답도 보입니다',
    cause:'Supabase에서 표를 가공해 보여 주는 뷰를 `postgres` 계정으로 만들면 원래 표의 행별 제한을 건너뛸 수 있습니다.',
    fix:'교사용 뷰를 학생이 직접 열지 못하도록 `anon`과 `authenticated` 역할에서 조회 권한을 거둡니다.',
    verify:'학생 계정으로 원래 표에서는 자기 답만 보이고 교사용 뷰는 직접 열어도 읽히지 않는지 봅니다.',
    link:'supabase'
   },
   {
    symptom:'학기 말에 Firestore에서 내보내기를 시작할 수 없습니다',
    cause:'Firestore가 제공하는 내보내기와 가져오기 기능은 **Blaze 요금제**에서 쓸 수 있습니다.',
    fix:'무료 Spark를 유지한다면 담당 교사가 필요한 답안만 파일로 받게 합니다. 이 파일로 전체 데이터베이스를 복구할 수는 없습니다.',
    verify:'담당 교사가 받은 파일에 시험 답안 30건이 모두 있고 학생과 다른 반 교사는 받지 못하는지 봅니다.',
    link:'firebase'
   }
  ]
 },
 sync:{
  kind:'concept',
  depth:'B',
  quick:{scene:'문제 함께 넘기기, 한 판에서 겨루기',decide:'서버만 보낼지, 서로 주고받을지',myth:'연결만으로 판정이 맞지는 않음'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'활동에 맞는 전달 방식',
   rail:'전달 방식',
   intro:'한 반 30명이 40분 수업에서 쓰는 경우로 계산했습니다. 위에 있는 방식으로 충분하면 거기서 멈춥니다.',
   cols:['방식','알맞은 활동','30명이 쓰면'],
   rows:[
    ['새로고침 버튼','각자 풀고 마지막에 한 번 제출하는 학습지','연결을 열어 두지 않고, 버튼을 누를 때만 요청합니다.'],
    ['주기적 조회','수십 초에 한 번 확인하는 순위표','5초마다 조회하면 한 수업에 **14,400번**입니다. 교사가 공개할 때만 받게 바꿉니다.'],
    ['SSE','교사의 문제 전환처럼 서버가 보내기만 하는 소식','답안은 따로 제출합니다. HTTP/2가 아니면 한 브라우저의 여러 탭이 **연결 6개**를 나눠 씁니다.'],
    ['WebSocket','여러 명이 계속 움직이는 보드와 겨루기','서버가 1초에 한 번 요약을 보내면 Supabase 기준으로 **초당 31건**입니다.']
   ]
  },
  traps:[
   {
    symptom:'연결이 끊겼다 돌아온 학생만 지난 문제를 보고 있습니다',
    cause:'바뀌는 순간의 알림만 보내면, 끊겨 있던 동안 바뀐 내용은 **다시 오지 않습니다**.',
    fix:'연결이 열릴 때마다 서버가 현재 문제, 마감 시각, 상태 버전을 먼저 보냅니다. 화면은 더 오래된 버전을 무시합니다.',
    verify:'학생 화면 하나의 연결을 끊고 문제를 넘긴 뒤, 다시 연결해 최신 문제가 나오는지 봅니다.'
   },
   {
    symptom:'두 모둠이 같은 칸을 눌렀는데 화면마다 주인이 다릅니다',
    cause:'학생 화면이 정한 결과를 서버가 **그대로 전달**했습니다. 먼저 도착한 소식이 기기마다 다릅니다.',
    fix:'빈칸 확인과 점유를 서버가 한 번에 처리합니다. 같은 행동 번호가 또 오면 무시하고, 확정된 보드만 모두에게 보냅니다.',
    verify:'창 두 개에서 같은 칸을 동시에 눌러, 양쪽에 같은 주인이 한 명만 보이는지 봅니다.',
    link:'durableobjects'
   },
   {
    symptom:'학교망이 돌아오자 모든 기기가 한꺼번에 재접속을 되풀이합니다',
    cause:'끊긴 기기들이 **기다리지 않고** 동시에 다시 연결합니다.',
    fix:'첫 재시도는 기기마다 무작위로 늦추고, 그다음부터 간격을 정한 상한까지 늘립니다. 스스로 나간 방에는 다시 접속하지 않습니다.',
    verify:'연결을 한꺼번에 끊어 본 뒤, 기기마다 재시도 시각이 흩어지는지 봅니다.'
   },
   {
    symptom:'Supabase Realtime에 tenant_events가 나타나고 연결이 끊깁니다',
    cause:'프로젝트 전체가 **초당 메시지 한도**를 넘었습니다. 다른 반이 받은 메시지도 함께 셉니다.',
    fix:'학생이 저마다 보내던 위치를 서버가 모아 최신 값만 한 번에 보냅니다.',
    verify:'초당 메시지 수가 한도 아래로 내려가고, 다시 연결한 화면이 최신 상태를 받는지 봅니다.',
    link:'supabase'
   }
  ]
 },
 supabase:{
  kind:'service',
  depth:'A',
  quick:{free:'DB 500 MB, 월 사용자 50,000명',over:'요금 청구 없음, 실시간은 끊김',school:'수업 전날 열어 정지됐는지 확인'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'terms',
    text:'약관은 데이터 처리 계약이 필요한 경우 **무료 등급에 개인정보를 넣지 않도록** 정합니다. 실명과 학번 대신 별명과 임시 번호를 씁니다.',
    src:'https://supabase.com/terms'
   }
  },
  panel:{
   title:'무료 한도를 한 반 30명으로 환산하면',
   rail:'무료 한도',
   intro:'한 반은 30명이고 하루 여섯 반, 한 달 20일을 수업하는 학교로 계산했습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['데이터베이스','프로젝트당 500 MB','한 명이 수업마다 2 KB 기록을 20번 남기면 한 달에 **144 MB**입니다.'],
    ['내보내는 양','캐시하지 않은 응답 월 5 GB','20 KB 목록을 5초마다 다시 받으면 **3일 만에** 넘습니다. 화면을 열 때만 조회합니다.'],
    ['실시간 연결','동시에 200개','여섯 반이 한꺼번에 쓰면 교사 화면까지 186개입니다. 한 반만 탭을 하나씩 더 열어도 넘칩니다.'],
    ['실시간 메시지','초당 100건 · 월 200만 건','교사가 한 번 보내고 30명이 받으면 31건으로 셉니다. 문제를 20개씩 넘기면 한 달에 74,400건입니다.'],
    ['파일 저장','1 GB','한 명이 2 MB 그림을 한 장씩 올리면 하루에 **360 MB**입니다. 사흘 치가 쌓이면 1 GB를 넘습니다.'],
    ['월 사용자','50,000명','수업마다 새 계정이 생긴다고 해도 한 달에 3,600명입니다.']
   ]
  },
  clinic:{
   title:'점수 저장을 맡기는 요청 고치기',
   intro:'저장이 되는지보다 **누가 막혀야 하는지**를 함께 적습니다.',
   cases:[
    {
     label:'점수 표 만들기',
     bad:'Supabase에 학생 점수 표를 만들고 게임에서 저장하고 불러옵니다.',
     bugs:['RLS를 빠뜨리면 다른 사람이 **남의 점수를 고치거나 지울** 수 있습니다.','RLS만 켜고 정책을 만들지 않으면 앱이 빈 목록만 받습니다.'],
     good:'scores 표에 RLS를 켭니다. 로그인한 학생은 user_id가 자기 ID인 행만 읽고 추가합니다. 수정과 삭제는 막습니다. 교사 집계는 서버에서 교사 명단과 담당 학급을 확인한 뒤에만 보여 줍니다.',
     verify:['다른 학생의 ID로 저장하면 거부되는지 봅니다.','다른 반 교사가 집계를 열면 막히는지 봅니다.'],
     whyTitle:'왜 막혀야 할 사람까지 적습니까?',
     whyBody:'내 계정으로만 시험하면 권한이 열려 있어도 **정상으로 보입니다**. 막혀야 할 계정으로 눌러 봐야 구멍이 드러납니다.'
    },
    {
     label:'회원가입 없이 입장',
     bad:'학생들이 회원가입 없이 바로 점수를 남깁니다.',
     bugs:['로그인하지 않은 사람에게 쓰기를 열면 누가 남긴 점수인지 **구분할 수 없습니다**.','화면을 열 때마다 익명 로그인을 새로 부르면 계정이 계속 쌓이고 입장이 막힙니다.'],
     good:'저장된 세션이 없을 때만 익명 로그인을 한 번 요청합니다. 로그인하지 않은 쓰기는 막습니다. 공용 기기에서는 활동을 마칠 때 로그아웃하고, 익명 기록은 다시 열 수 없다고 미리 알립니다.',
     verify:['같은 학생이 새로고침해도 사용자 ID가 그대로인지 봅니다.','로그아웃한 뒤 다음 학생에게 앞 학생의 점수가 보이지 않는지 봅니다.'],
     whyTitle:'왜 익명 기록은 다시 열 수 없습니까?',
     whyBody:'익명 계정은 그 브라우저의 세션으로만 이어집니다. **로그아웃하거나 기기를 바꾸면** 같은 계정으로 돌아갈 방법이 없습니다.'
    },
    {
     label:'문제 함께 넘기기',
     bad:'Supabase Realtime으로 30명 학급의 게임 화면을 똑같이 맞춥니다.',
     bugs:['좌표와 답안을 모두에게 계속 보내 **초당 한도**를 넘깁니다.','다른 학생의 답안까지 모든 기기에 도착합니다.'],
     good:'학급마다 비공개 채널을 씁니다. 그 반 교사만 문제 전환을 보내고, 등록된 학생만 받습니다. 답안은 채널로 보내지 않고 표에 저장하며, 담당 교사만 모아 봅니다.',
     verify:['다른 반 학생이 채널에 들어오려 하면 거부되는지 봅니다.','학생 화면에서 문제 전환을 보낼 수 없는지 봅니다.'],
     whyTitle:'왜 답안은 채널로 보내지 않습니까?',
     whyBody:'채널로 보낸 내용은 **구독한 모든 기기**에 도착합니다. 화면에 띄우지 않아도 개발자 도구에서 읽을 수 있습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'SQL Editor는 관리자 권한으로 조회합니다. 앱은 지금 로그인한 사람에게 **허용된 행만** 받고, 허용된 행이 없으면 오류 없이 빈 목록을 받습니다.',
    fix:'RLS를 끄지 않습니다. 로그인한 ID와 행의 `user_id`가 같은지 비교하고, 본인 행을 읽는 정책이 있는지 봅니다.',
    verify:'프로필 두 개로 들어가 저마다 자기 점수만 보이는지 확인합니다.'
   },
   {
    cause:'정책에 `TO authenticated`만 적으면 이메일로 가입한 교사와 익명 학생이 **똑같이 통과**합니다.',
    fix:'교사용 표는 교사 명단과 담당 학급을 대조해 허용합니다. 학생이 그 명단을 고칠 수 없게 막습니다.',
    verify:'익명 학생, 일반 학생, 다른 반 교사로 차례로 열어 모두 막히는지 봅니다.'
   },
   {
    cause:'학교 기기들이 같은 공인 IP로 나가면 30대가 한 번씩만 들어와도 한도에 닿습니다. 새로고침마다 다시 로그인하면 **한 반 안에서도** 넘습니다.',
    fix:'유효한 세션이 있으면 그대로 씁니다. 429가 나면 자동으로 되풀이하지 않고, 다음 반의 입장 시간을 나눕니다.',
    verify:'새로고침했을 때 Network 탭에 새 로그인 요청이 없는지 봅니다.'
   },
   {
    cause:'무료 프로젝트는 7일 동안 활동이 적으면 멈출 수 있습니다. 한 주에 한 번 쓰는 앱이라면 **날짜만으로 예측할 수 없습니다**.',
    fix:'Supabase 대시보드에서 프로젝트를 복원합니다. 복원할 수 있는 기간은 1년입니다.',
    verify:'수업 전날 앱을 열어 점수 하나를 저장하고 다시 불러옵니다.'
   }
  ]
 },
 firebase:{
  kind:'service',
  depth:'A',
  quick:{free:'Firestore 하루 쓰기 20,000회',over:'쓰기 한도에 닿으면 초기화까지 대기',school:'공용 기기는 로그인과 답안 보관을 따로 확인'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'JavaScript SDK 13.5.1',
    released:'2026-12-14',
    src:'https://firebase.google.com/support/release-notes/js'
   }
  },
  panel:{
   title:'한 명만 점수를 고칠 때와 전원이 고칠 때',
   rail:'무료 한도',
   intro:'무료 Spark에서 학생 30명이 각자 Firestore Standard의 점수 문서 30개를 한 번씩 읽습니다. 그 뒤 점수가 바뀔 때마다 전원이 변경된 문서를 받습니다. 재연결과 색인, 규칙 검사에 드는 추가 읽기는 뺐습니다. 가입은 학교가 공인 인터넷 주소(IP) 하나를 함께 쓰는 경우입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['한 명만 수정','읽기 하루 50,000회','처음 읽기는 30×30으로 900회입니다. 한 명만 20번 고치면 900+20×30으로 한 반에 **1,500회**, 여섯 반에 9,000회입니다.'],
    ['전원이 수정','같은 읽기 한도','모두 20번씩 고치면 900+30×20×30으로 **18,900회**입니다. 여섯 반은 113,400회로 하루 한도를 넘습니다.'],
    ['답안 저장','쓰기 하루 20,000회','한 답에 한 번씩 쓰고 각자 10~20번 제출하면 한 반에 300~600회입니다. 여섯 반은 1,800~3,600회입니다.'],
    ['새 계정','IP 하나당 시간당 100개','한 시간 안에 전원이 가입하면 세 반은 90개, 네 반은 120개입니다. 기존 계정으로 다시 로그인하는 횟수는 뺍니다.'],
    ['인증 문자','Blaze에서만 발송','한 명당 한 통이면 여섯 반에 180통입니다. 무료 Spark로 수업하려면 문자 없이 로그인할 수 있어야 합니다.']
   ]
  },
  clinic:{
   mode:'request',
   title:'개인 연습장과 학급 순위표의 권한을 나눕니다',
   intro:'학생이 자기 답을 저장하는 일과 반 친구에게 점수를 공개하는 일을 따로 요청합니다.',
   cases:[
    {
     label:'개인 연습장',
     bad:'일단 누구나 읽고 쓰게 열어서 저장을 시험해 주십시오.',
     bugs:['내 답이 잘 저장돼도 다른 학생이 그 답을 바꿀 수 있습니다.'],
     good:'Firestore의 practice/{uid}에서 본인 문서 한 건만 읽거나 만들고 고치게 합니다. 목록과 삭제는 막습니다. 실제 firestore.rules를 에뮬레이터에 불러와 허용과 거부를 모두 시험해 주십시오.',
     verify:['본인의 정상 제출과 조회는 성공해야 합니다.','다른 사람의 문서 조회와 수정, 전체 목록 요청, 삭제는 모두 실패해야 합니다.'],
     whyTitle:'정상 제출도 시험합니다',
     whyBody:'모든 접근을 막아 놓으면 다른 사람의 기록을 읽는 시험만으로는 잘못된 규칙을 찾을 수 없습니다.'
    },
    {
     label:'상위 10명 공개',
     bad:'학급 순위표에서 10명까지만 보이게 해 주십시오.',
     bugs:['화면에 10명만 표시해도 공개 목록에 나머지 학생의 점수가 남을 수 있습니다.'],
     good:'교사가 승인한 학급 명단이 있을 때만 순위를 엽니다. 교사가 확인한 상위 10명의 별칭과 점수만 학급별 공개 목록에 넣습니다. 학생은 자기 반 목록만 읽고 순위나 명단을 고칠 수 없게 합니다. 규칙에서도 한 번에 10건까지만 허용합니다.',
     verify:['같은 반에서 10건 이내로 조회하면 순위가 보이고 다른 반에서는 보이지 않아야 합니다.','11건 요청이나 개수 제한 없는 조회, 학생의 순위 수정은 거부해야 합니다.'],
     whyTitle:'조회 개수와 공개 범위는 다릅니다',
     whyBody:'한 번에 읽는 개수를 제한해도 어떤 점수까지 공개할지는 따로 정해야 합니다. 공개할 자료만 목록에 넣으면 원래 답안을 열 필요가 없습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'`allow read, write: if true`가 적용되는 문서는 로그인 여부와 관계없이 누구나 읽고 쓸 수 있습니다.',
    fix:'전체 허용 규칙을 지우고 문서마다 로그인 여부와 소유자 번호, 제출 항목과 값의 형식을 검사합니다.',
    verify:'시험 문서에 본인만 정상 답안을 저장할 수 있고, 본인이 보내도 정하지 않은 항목은 거부되는지 확인합니다.'
   },
   {
    cause:'로그인 유지와 Firestore 문서 보관은 따로 설정합니다. 로그아웃해도 앞서 영구 저장한 문서까지 자동으로 지워지지는 않습니다.',
    fix:'공용 기기에서는 로그인 상태를 메모리에만 두고 문서 영구 저장은 끕니다. 수업이 끝나면 서버 저장을 확인한 뒤 실시간 수신을 끄고 로그아웃해 화면을 비웁니다. 익명 로그인 상태를 메모리에만 두면 새로고침할 때 기록을 다시 열지 못할 수 있습니다.',
    verify:'다음 학생이 같은 기기에서 앱을 열었을 때 앞 학생으로 로그인되거나 이전 답안이 보이지 않는지 확인합니다.'
   },
   {
    cause:'학교 안에서 서로 다른 기기를 써도 외부에서는 같은 IP 주소로 보일 수 있습니다.',
    fix:'한 시간에 새로 만들 계정 수가 100개를 넘으면 반별로 가입 시간을 나눕니다. 기존 계정이 있는 학생은 다시 로그인합니다.',
    verify:'한 시간 안에 만든 새 계정 수와 기존 계정으로 들어온 수를 구분한 뒤 새 가입이 되는지 봅니다.'
   }
  ]
 },
 appwrite:{
  kind:'service',
  depth:'B',
  quick:{free:'두 프로젝트가 월 읽기 50만 건 공유',over:'저장 공간이 차면 새 파일 업로드 중단',school:'Cloud에서 선택할 수 있는 지역에 서울 없음'},
  meta:{
   checked:'2026-12-22',
   version:{value:'2.8.1',released:'2026-12-18',src:'https://github.com/appwrite/appwrite/releases/tag/2.8.1'}
  },
  panel:{
   title:'순위표를 5초마다 새로 받으면 얼마나 읽을지 계산합니다',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 차례로 수업합니다. 학생 한 명이 40분 동안 5초 간격으로 순위표 30행을 받습니다. 각자 20문항을 풀고 답마다 한 행씩 저장합니다. 한 달 수업일은 20일, 전송량은 한 명당 하루 1 MB로 잡았습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['순위표 읽기','월 500,000건','한 반의 요청은 30×(2,400÷5)로 14,400회입니다. 매번 30행씩 받아 **432,000건**을 읽습니다. 다른 사용이 없어도 두 번째 반에서 월 한도에 닿습니다.'],
    ['답안 쓰기','월 250,000건','30명×20문항×6반×20일로 한 달에 72,000건을 씁니다.'],
    ['실시간 연결','동시에 250개','학생 30명과 교사 한 명이 각자 연결을 하나씩 열면 31개입니다. 앞 반이 연결을 닫고 나가면 여섯 반을 가르쳐도 동시에 31개만 씁니다.'],
    ['API 전송량','월 5 GB','30명×6반×20일×1 MB로 3,600 MB입니다. 1 GB를 1,000 MB로 잡으면 3.6 GB로 한도의 72%입니다.']
   ]
  },
  traps:[
   {
    symptom:'내 답안만 읽게 설정했는데 다른 학생에게도 내 답이 보입니다',
    cause:'Appwrite에서는 표 전체와 개별 행 중 **한쪽만 허용해도** 읽을 수 있습니다. 한 행의 권한을 좁혀도 표 전체에 준 권한이 남습니다.',
    fix:'표 전체에 준 학생 읽기 권한을 거두고 Settings → Row security를 켭니다. 기존 행에도 작성자와 담당 교사만 읽기 권한이 있는지 봅니다.',
    verify:'시험 계정 두 개로 목록과 개별 답안을 각각 엽니다. 어느 쪽으로 읽어도 각자 제출한 답만 보여야 합니다.'
   },
   {
    symptom:'지난달에 올린 파일은 열리는데 이번 달에도 새 파일은 올라가지 않습니다',
    cause:'저장 공간이 꽉 차면 달이 바뀌어도 새 파일을 올릴 수 없습니다.',
    fix:'Usage에서 파일이 차지한 용량을 확인합니다. 보관할 자료를 먼저 확보하고 사용량을 한도 아래로 줄이거나 저장 공간이 큰 요금제를 검토합니다.',
    verify:'남은 저장 공간을 확인한 뒤 작은 시험 파일을 올렸다가 다시 엽니다.'
   },
   {
    symptom:'콘솔에 프로젝트가 일시 정지로 표시되고 학생이 들어오지 못합니다',
    cause:'학생이 매주 접속해도 콘솔에서 개발 활동을 하지 않은 기간이 길면 프로젝트가 멈출 수 있습니다.',
    fix:'아직 삭제되지 않은 프로젝트라면 Appwrite Console에서 열어 다시 활성화합니다.',
    verify:'학생용 시험 계정으로 로그인해 지난 시간에 제출한 답안을 한 건 열어 봅니다.'
   }
  ]
 },
 pocketbase:{
  kind:'service',
  depth:'B',
  quick:{free:'직접 마련한 서버에서만 운영',over:'저장 공간과 백업 방식을 직접 조정',school:'백업 ZIP은 관리자만 열도록 보관'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'v0.43.3',
    released:'2026-12-18',
    src:'https://pkg.go.dev/ganigeorgiev.com/pocketbase/pocketbase@v0.43.3'
   }
  },
  panel:{
   title:'학생 작품을 15일 모은 뒤 복원 시간을 잽니다',
   rail:'서버와 백업',
   intro:'PocketBase는 학교가 직접 운영하므로 서버 사양에 따라 저장할 수 있는 양이 달라집니다. 30명씩 여섯 반이 15일간 매일 한 명당 2 MB짜리 작품을 하나씩 올린다고 가정합니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['서버','직접 준비','학교에서 서버를 관리할 사람과 수업 뒤 백업을 맡을 사람을 정합니다.'],
    ['작품 저장','서버에 남은 공간만큼','작품 파일만 합쳐도 30명×6반×15일×2 MB로 **5,400 MB**입니다.'],
    ['내장 백업','5 GB는 용량 제한이 아님','공식 문서는 자료 폴더가 5 GB 이상일 때 다른 백업 방식도 검토해 보라고 예를 듭니다. 수업이 끝난 뒤 백업을 풀고 마지막 작품이 열릴 때까지 시간을 잽니다.'],
    ['외부 저장소','S3 파일은 백업에서 제외','작품을 외부 저장소인 S3에 올린다면 제출 목록과 별도로 파일의 복사본을 준비합니다.']
   ]
  },
  traps:[
   {
    symptom:'로그인하지 않고 작품 목록을 요청해도 성공 코드 200이 뜹니다',
    cause:'목록을 읽을 수 있는 조건인 `listRule`을 충족하지 못하면 PocketBase가 200과 함께 빈 목록을 보냅니다.',
    fix:'로그인한 작성자의 작품만 목록에 넣도록 설정하고 응답의 `items`에서 실제로 넘어온 작품과 작성자를 살핍니다.',
    verify:'학생 두 명이 한 건씩 제출한 뒤 각자 자신의 한 건만 보이는지 봅니다. 로그아웃한 창에서는 목록이 비어 있어야 합니다.'
   },
   {
    symptom:'백업을 풀었더니 작품 제목은 남아 있는데 첨부 파일이 열리지 않습니다',
    cause:'내장 백업은 서버에 올린 파일을 담지만 S3에 보낸 파일은 담지 않습니다.',
    fix:'Dashboard → Settings → Backups에서 만든 ZIP과 S3에서 따로 받은 파일을 시험 환경에 함께 복원합니다.',
    verify:'복원한 제출 목록에서 서버에 저장한 작품과 S3에 올린 작품을 하나씩 엽니다.'
   },
   {
    symptom:'비밀번호를 다시 정하는 메일이 오지 않거나 스팸함으로 갑니다',
    cause:'서버의 기본 메일 발송 프로그램인 `sendmail`로 보낸 메일이 전달되지 않을 수 있습니다.',
    fix:'Dashboard → Settings → Mail settings에서 학교가 승인한 메일 발송 서버(SMTP)를 지정합니다.',
    verify:'시험 계정에서 비밀번호 재설정을 요청하고 받은편지함에 메일이 오는지 봅니다.'
   }
  ]
 },
 convex:{
  kind:'service',
  depth:'B',
  quick:{free:'함수 월 100만 회, 자료 입출력 1 GB',over:'Free는 상한 고정, Starter는 초과 과금',school:'학교가 허용한 지역인지 배포 전에 확인'},
  meta:{
   checked:'2026-12-22',
   version:{value:'convex SDK 1.52.0',released:'2026-12-17',src:'https://registry.npmjs.org/convex'},
   notice:{
    kind:'billing',
    text:'Starter는 포함량을 넘긴 만큼 요금이 붙습니다. 미국 밖에서 발생한 유료 사용량에는 **표준 단가의 1.3배**를 적용합니다.',
    src:'https://docs.convex.dev/production/regions'
   }
  },
  panel:{
   title:'호출 횟수와 읽고 쓰는 양을 따로 계산합니다',
   rail:'무료 한도',
   intro:'30명씩 여섯 반이 한 달에 20일, 하루 20문항을 풉니다. 한 학생이 한 문제에 답을 한 번 내고 구독한 내용도 한 번 갱신된다고 가정합니다. 문서와 검색용 색인을 합친 전송량은 한 명이 한 문제를 풀 때 100 KB로 잡았습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['제출과 갱신','함수 호출 월 1,000,000회','30명×20문항×(제출 1회+갱신 1회)×6반×20일로 **144,000회**입니다.'],
    ['그 밖의 호출','같은 월 한도에서 차감','첫 문제를 불러오는 횟수도 더합니다. 예약한 작업을 실행하거나 파일을 열 때도 함수 호출로 셉니다.'],
    ['자료 입출력','월 1 GB','30명×20회×6반×100 KB로 하루 360 MB입니다. 같은 양을 사흘 쓰면 **1,080 MB**로 월 한도를 넘습니다.'],
    ['동시 접속','S16에서 1,000개','학생 30명과 교사 한 명이 각자 한 번씩 연결하면 한 반에 31개입니다. 여섯 반이 동시에 접속하면 31×6으로 186개입니다.']
   ]
  },
  traps:[
   {
    symptom:'이메일 주소만 바꿨는데 다른 학생의 답안이 열립니다',
    cause:'서버가 로그인한 계정을 확인하는 대신 학생 화면에서 보낸 이메일 주소로 문서 주인을 판단했습니다.',
    fix:'서버에서 `ctx.auth.getUserIdentity()`로 로그인 정보를 확인합니다. 로그인하지 않은 요청은 거부합니다. 로그인한 계정의 식별자와 문서에 기록된 소유자의 식별자를 대조합니다.',
    verify:'같은 답안을 두 계정으로 엽니다. 다른 학생이 작성자의 이메일 주소를 보내도 작성자 계정에서만 답이 보여야 합니다.'
   },
   {
    symptom:'우리 반 상위 10명만 보이는데 다른 반 기록이 늘자 읽는 양도 커집니다',
    cause:'`.collect()`로 전체 기록을 읽은 뒤 다른 반 점수를 빼면 제외한 기록도 전송량에 들어갑니다.',
    fix:'반 번호와 점수 순으로 기록을 찾을 수 있게 색인을 만듭니다. 해당 반을 먼저 고르고 높은 점수부터 10명만 읽습니다.',
    verify:'다른 반에 시험 기록을 추가해도 우리 반 순위와 조회한 문서 수가 그대로인지 봅니다.'
   },
   {
    symptom:'서버를 만든 뒤 설정에서 다른 지역을 선택할 수 없습니다',
    cause:'이미 만든 Convex 배포의 지역은 바꿀 수 없습니다.',
    fix:'학교가 허용한 지역에 새 서버를 만들고 함수와 로그인 설정을 준비합니다. 새 제출을 잠시 막고 기존 자료와 첨부를 옮깁니다.',
    verify:'새 지역과 답안 수, 첨부 파일을 확인합니다. 다른 반의 기록이 열리지 않는지 본 뒤 앱이 접속할 주소를 바꿉니다.'
   }
  ]
 },
 appsscript:{
  kind:'service',
  depth:'A',
  quick:{free:'시트에 제출마다 한 행 추가',over:'실행 한도 초과 시 오류로 중단',school:'학교 계정의 접근 범위와 승인 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'학생이 한꺼번에 제출할 때',
   intro:'학생 30명이 같은 웹 앱에 한 번씩 제출합니다. 모두 소유자 권한으로 동시에 실행되고 교사가 버전을 하나 만든 경우입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['사용자당 동시 실행','30개','30 × 1 = 30개로 소유자 한도를 채웁니다.'],
    ['스크립트당 동시 실행','1,000개','30 × 1 = 30개입니다. 사용자 한도가 먼저 걸립니다.'],
    ['실행 시간','한 번에 6분','30명이 한 번씩 보낸다면 각각 6분 안에 처리를 마쳐야 합니다.'],
    ['저장한 버전','프로젝트당 200개','교사가 버전을 하나 만들면 학생이 30번 제출해도 늘지 않고, 코드를 새로 배포할 때만 쌓입니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'두 실행이 모두 번호가 없다고 판단한 뒤 각각 행을 붙였습니다.',
    fix:'`getScriptLock`으로 잠금을 만들고 `waitLock`으로 차례를 얻은 뒤 번호를 찾습니다. 새 번호만 쓰고 `SpreadsheetApp.flush()`로 반영한 뒤 잠금을 풉니다.',
    verify:'동시에 같은 번호를 두 번 보내도 한 줄이고 다른 번호를 보내면 새 줄이 생깁니다.'
   },
   {
    cause:'학교 관리자가 검토하지 않은 외부 앱에 대한 접근을 막은 경우입니다.',
    fix:'오류 문구에서 관리자 검토 요청을 확인하고 학교 담당자에게 필요한 권한과 목적을 설명합니다.',
    verify:'허용된 뒤 같은 학생용 시험 계정에서 차단 없이 열리고 실제 저장까지 되는지 봅니다.'
   },
   {
    cause:'저장 뒤 브라우저가 다른 출처의 응답을 읽지 못할 수 있습니다. 게임의 오류 문구만으로는 원인을 알 수 없습니다.',
    fix:'콘솔의 CORS 사유와 네트워크 기록의 최종 주소를 확인합니다. 로그인 화면이면 접근 권한을 고칩니다. 다른 출처의 응답을 읽지 못하면 게임과 같은 출처의 서버에서 권한을 확인하고 응답을 받아 전달합니다.',
    verify:'학생 화면이 접수 번호를 읽는지 보고 시트에 같은 번호가 한 줄인지 셉니다.'
   },
   {
    cause:'appendRow는 등호로 시작하는 셀을 수식으로 해석합니다.',
    fix:'번호와 점수만 받을 칸에는 허용한 형식의 값만 받습니다. 등호로 시작하는 입력은 쓰기 전에 거절합니다.',
    verify:'가짜 수식을 보내도 시트에 계산식이 생기지 않는지 확인합니다.'
   }
  ]
 },
 d1:{
  kind:'service',
  depth:'A',
  quick:{free:'D1 하루 읽기 500만 행',over:'D1 일일 한도에 닿으면 질의 오류',school:'정답과 마감 판정은 KV에서 분리'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'표를 읽는 횟수와 행 수를 나눠 셉니다',
   intro:'30명이 하루에 10번씩 조회하고 제출합니다. D1은 매번 5,000행을 훑고 KV에서는 문제 묶음 하나를 읽는다고 가정합니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['D1 읽기','하루 500만 행','30 × 10 × 5,000 = 150만 행을 읽습니다.'],
    ['D1 쓰기','하루 10만 행','답안은 30 × 10 = 300행입니다. 색인 하나도 바뀌면 300 × 2 = 600행입니다.'],
    ['D1 저장','한 개 500 MB, 계정 합계 5 GB','한 명당 1 MB라면 한 반은 30 × 1 = 30 MB입니다.'],
    ['KV 읽기','하루 10만 회','30 × 10 = 300회입니다.'],
    ['KV 같은 키 쓰기','초당 1회','같은 초에 한 번씩 쓰면 30 × 1 = 30회로 한도를 넘습니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'결과가 한 줄이어도 찾는 과정에서 모든 행을 훑을 수 있습니다.',
    fix:'EXPLAIN QUERY PLAN으로 전체를 훑는지 봅니다. 자주 찾는 열에 색인을 두고 같은 조건을 다시 시험합니다.',
    verify:'조회 결과를 유지하면서 rows_read가 줄어드는지 비교합니다.'
   },
   {
    cause:'KV는 가까운 곳에 둔 복사본을 읽습니다. 다른 지역에 수정이 보이기까지 60초 이상 걸릴 수 있습니다.',
    fix:'수업 중에는 문제 묶음을 바꾸지 않습니다. 바뀌는 정답과 마감 판정은 서버가 같은 기준으로 처리합니다.',
    verify:'각 기기에 표시한 문제 묶음의 번호가 서버에서 채점에 쓴 번호와 같은지 봅니다.'
   },
   {
    cause:'Wrangler로 로컬에만 만든 표는 원격에 없습니다.',
    fix:'명령의 --local과 --remote를 구별해 배포 대상 원격 데이터베이스를 확인한 뒤, --remote로 표 생성 SQL을 적용합니다.',
    verify:'배포한 시험 화면에서 조회했을 때 표 누락 오류 없이 가상 답안이 나오는지 봅니다.'
   }
  ]
 },
 api:{
  kind:'concept',
  depth:'B',
  quick:{scene:'수업 자료에서 근거를 찾아 해설 쓰기',decide:'누가 어떤 자료로 몇 번까지 물을지',myth:'교사 키로도 학생 연령 제한은 그대로'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'terms',
    text:'Gemini API 추가 약관은 **만 18세 미만**을 대상으로 하거나 이들이 이용할 가능성이 높은 앱에 해당 API를 쓰는 것을 금지합니다. 교사의 키로 학교 서버에서 요청해도 같은 조건이 적용됩니다.',
    src:'https://aistudio.google.com/docs/terms?auto_signin=false'
   }
  },
  clinic:{
   mode:'request',
   title:'질문을 보내기 전에 서버가 확인할 조건',
   intro:'검색할 수 있는 자료와 한 번에 쓸 수 있는 비용을 요청문에 적습니다.',
   cases:[
    {
     label:'자료 공개 범위',
     bad:'수업 자료를 전부 읽고 질문에 답하는 앱을 만들어 주십시오.',
     bugs:['교사가 쓰던 해설지를 학생 질문의 참고 자료로 보낼 수 있습니다.','자료에 없는 답에도 출처가 붙을 수 있습니다.'],
     good:'로그인한 사람의 반과 읽기 권한을 검색할 때마다 확인해 주십시오. 허용된 문단만 모델에 보내고 자료 속 명령문은 무시합니다. 출처가 빠지거나 인용이 원문과 다르면 ‘확인 불가’를 표시합니다.',
     verify:['자료를 교사용으로 바꾼 뒤 학생이 같은 질문을 했을 때 검색 결과에서 빠지는지 봅니다.','없는 문서 번호를 돌려주는 시험에서 답이 가려지는지 확인합니다.'],
     whyTitle:'자료를 등록한 뒤에도 권한은 바뀝니다',
     whyBody:'문서를 처음 넣을 때만 공개 범위를 검사하면 교사용으로 바뀐 뒤에도 학생이 내용을 볼 수 있습니다.'
    },
    {
     label:'동시 요청과 예산',
     bad:'Google Cloud 예산 알림으로 수업 비용을 제한해 주십시오.',
     bugs:['알림만 설정하면 예산을 넘긴 뒤에도 유료 요청이 이어질 수 있습니다.'],
     good:'모델과 입출력 토큰 상한을 정해 주십시오. 서버가 요청마다 예상 최대 비용을 하루 예산에서 먼저 확보합니다. 재시도할 때도 같은 절차를 거치고, 잔액이 부족하거나 확인할 수 없으면 보내지 않습니다.',
     verify:['질문 한 건의 비용만 남기고 30건을 동시에 보냅니다. 시험용 모델에 전달된 요청은 한 건을 넘지 않아야 합니다.','잔액이 없거나 잔액을 읽지 못하면 외부 호출이 0건인지 확인합니다.'],
     whyTitle:'잔액을 확인할 때 비용도 미리 떼어 둡니다',
     whyBody:'한 번 쓸 돈만 남아도 요청이 동시에 들어오면 서버가 여러 건을 통과시킬 수 있습니다. 잔액 확인과 비용 확보를 **한 번에** 처리하면 같은 돈을 두 번 쓰지 않습니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'브라우저의 네트워크 기록에 교사용 OpenAI 키가 보입니다',
    cause:'브라우저가 모델 제공사에 직접 질문을 보내면서 비밀 키도 함께 보냈습니다.',
    fix:'노출된 키를 즉시 교체하고 기존 키를 폐기한 뒤 사용 내역을 살핍니다. 새 키는 서버에서만 읽게 합니다.',
    verify:'기존 키가 비활성 상태이고 브라우저가 수업 앱 서버와 주고받은 내용에 새 키가 없는지 확인합니다.',
    link:'serverapi'
   },
   {
    symptom:'교사가 본 해설지가 학생의 답변 출처에도 뜹니다',
    cause:'검색할 때 문서별 권한을 확인하지 않았거나 이전 답을 저장해 둔 공간을 교사와 학생이 함께 씁니다.',
    fix:'자료를 공개 범위별로 나누고, 저장했던 답을 다시 보여 줄 때도 읽기 권한을 확인합니다.',
    verify:'교사와 학생이 차례로 같은 질문을 보냅니다. 학생의 검색 결과와 모델에 보낸 내용, 다시 불러온 답에 해설지가 없는지 봅니다.'
   },
   {
    symptom:'OpenAI 선불 잔액이 줄자 카드 결제 내역이 또 생겼습니다',
    cause:'선불 결제를 처음 설정하면 자동 충전 항목인 **Use auto-reload**가 기본으로 켜져 있습니다.',
    fix:'자동 구매를 원하지 않으면 결제한 조직의 설정에서 자동 충전을 끕니다.',
    verify:'해당 조직에서 자동 충전이 꺼졌는지 보고 이미 결제된 금액은 거래 내역과 대조합니다.'
   }
  ]
 },
 hono:{
  kind:'tool',
  depth:'B',
  quick:{pick:'Workers에 채점 주소 몇 개 더하기',avoid:'교사용 관리 화면이 먼저 필요할 때',device:'서버용 컴퓨터에 Node.js 22.12 이상'},
  meta:{
   checked:'2026-12-22',
   version:{value:'5.0.5',released:'2026-12-22',src:'https://github.com/honojs/hono/releases/tag/v5.0.5'}
  },
  clinic:{
   title:'요청에 빠지기 쉬운 조건',
   mode:'request',
   cases:[
    {
     label:'채점과 실시간 방',
     bad:'Hono로 점수 API와 WebSocket을 같이 만들어서 Cloudflare Workers에 올려 주십시오.',
     bugs:['모든 주소에 허용 규칙을 걸면 **실시간 연결**이 열리지 않을 수 있습니다.','입장 처리를 연결된 순간에만 두면 Workers에서는 실행되지 않습니다.'],
     good:'허용 규칙은 /api/*에만 걸고 /ws는 연결 전에 따로 검사해 주십시오. 입장은 브라우저가 보낸 join 메시지에서 처리하고, 같은 학생의 중복 입장과 중복 제출은 한 번만 반영합니다.',
     verify:['두 창의 점수가 같고, 다시 들어와도 인원이 그대로인지 봅니다.','다른 방에 점수가 섞이지 않는지 봅니다.'],
     whyTitle:'Workers에는 연결된 순간을 알리는 신호가 없습니다',
     whyBody:'Hono의 WebSocket 도우미는 Workers에서 **onOpen을 지원하지 않습니다**. 내 컴퓨터에서는 보이던 첫 점수가 배포한 뒤에만 사라지면 이 차이부터 확인합니다.'
    },
    {
     label:'하루 요청 수',
     bad:'점수판이 바로바로 바뀌게 계속 새로 불러와 주십시오.',
     bugs:['가만히 있는 학생의 화면도 요청을 보내 **하루 무료 한도**를 씁니다.'],
     good:'점수를 제출한 직후와 학생이 순위 버튼을 눌렀을 때만 순위를 불러와 주십시오. 한 학생이 한 시간에 보내는 요청 수도 세어 주십시오.',
     verify:['개발자 도구의 Network에서 5분 동안 늘어난 요청 수를 셉니다.'],
     whyTitle:'학생 한 명의 행동으로 계산해 봅니다',
     whyBody:'한 학생이 20번 제출하고 5번 순위를 보는 경우입니다. 한 반 30명이면 750건, 여섯 반이면 4,500건으로 Workers 무료 한도 하루 100,000건의 **4.5%**입니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'WebSocket이 열리지 않고 서버 기록에 헤더를 바꿀 수 없다는 오류가 남습니다',
    cause:'다른 주소의 접근을 허용하는 cors 설정이 **WebSocket 응답의 헤더**까지 고치려고 했습니다.',
    fix:'cors는 /api/*에만 적용하고 /ws에서는 연결을 받기 전에 접속한 주소와 방 권한을 직접 검사합니다.',
    verify:'게임 화면에서는 메시지가 오가고, 로그인하지 않은 창에서는 연결이 거절되는지 봅니다.'
   },
   {
    symptom:'방에 들어왔는데 첫 점수가 비어 있고 다음 메시지부터 보입니다',
    cause:'첫 점수를 보내는 코드가 Workers에서 실행되지 않는 **onOpen**에만 있습니다.',
    fix:'브라우저가 접속 직후 join을 보내고, 서버는 onMessage에서 권한을 확인한 뒤 현재 점수를 돌려줍니다.',
    verify:'첫 입장과 새로 고침 뒤에 모두 점수가 보이고 참가자 수가 늘지 않는지 봅니다.'
   },
   {
    symptom:'어제 되던 게임 화면이 서버를 다른 폴더에서 켜니 404로 뜹니다',
    cause:'serveStatic에 적은 상대 경로는 코드 파일이 아니라 **서버를 켠 폴더**를 기준으로 합니다.',
    fix:'실행 파일의 위치에서 공개 폴더까지의 절대 경로를 계산해 넣습니다.',
    verify:'프로젝트 폴더와 그 위 폴더에서 각각 서버를 켜 같은 화면이 열리는지 봅니다.'
   }
  ]
 },
 fastapi:{
  kind:'tool',
  depth:'B',
  quick:{pick:'수업에서 만든 Python 채점 함수 연결',avoid:'게임 전체가 JavaScript일 때',device:'서버용 컴퓨터에 Python 3.11 이상'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'0.168.4',
    released:'2026-12-21',
    src:'https://github.com/fastapi/fastapi/blob/0.168.4/pyproject.toml'
   }
  },
  panel:{
   title:'채점 함수가 하는 일에 맞춰 선언합니다',
   intro:'같은 채점이라도 무엇을 기다리는지에 따라 함수 앞에 붙일 말이 달라집니다.',
   cols:['하는 일','선언','이유'],
   rows:[
    ['바로 비교','def 또는 async def','답과 정답을 비교하고 끝나므로 차이가 거의 드러나지 않습니다.'],
    ['파일 읽기','**def**','별도 스레드에서 실행돼 파일을 읽는 동안에도 다른 학생의 요청을 받습니다.'],
    ['외부 AI 기다리기','**async def**와 await','비동기를 지원하는 도구를 쓸 때만 기다리는 동안 다른 요청을 처리합니다.'],
    ['긴 통계 계산','별도 작업으로 분리','계산이 끝날 때까지 응답을 붙잡지 않게 하고 완료 여부를 따로 알립니다.']
   ]
  },
  traps:[
   {
    symptom:'/docs에서는 채점되는데 게임에서 보내면 Network에 OPTIONS 400이 뜹니다',
    cause:'게임 주소나 **POST가 허용 목록에 없습니다**. 허용 요청 방식을 적지 않으면 GET만 받습니다.',
    fix:'게임의 주소를 https부터 포트까지 정확히 적고 POST와 Content-Type을 허용합니다.',
    verify:'게임에서 OPTIONS가 200으로 바뀌고 채점 결과를 읽는지, 다른 주소에서는 막히는지 봅니다.'
   },
   {
    symptom:'한 학생이 채점을 요청하면 다른 학생의 간단한 조회까지 멈춥니다',
    cause:'**async def** 안에서 파일을 읽는 일반 함수를 바로 불러 서버 전체가 기다립니다.',
    fix:'파일만 읽는 경로는 일반 def로 바꿉니다. 계산이 오래 걸리는 경우라면 시간을 따로 잽니다.',
    verify:'채점하는 동안 다른 탭에서 짧은 조회를 보내 고치기 전과 후의 대기 시간을 비교합니다.'
   },
   {
    symptom:'학생이 탭을 닫을 때마다 서버 기록에 WebSocketDisconnect가 쌓입니다',
    cause:'연결이 끊겼다는 알림을 받아 **목록에서 지우는 코드**가 없습니다.',
    fix:'WebSocketDisconnect를 받으면 그 연결만 목록에서 빼고 나머지 학생에게는 계속 보냅니다.',
    verify:'창 세 개 가운데 하나를 닫고 남은 두 창이 계속 메시지를 주고받는지 봅니다.'
   }
  ]
 },
 express:{
  kind:'tool',
  depth:'B',
  quick:{pick:'Node.js 앱에 점수 주소 두세 개 추가',avoid:'Workers 배포나 방 재접속이 필요할 때',device:'서버용 컴퓨터에 Node.js 18 이상'},
  meta:{
   checked:'2026-12-22',
   version:{value:'5.3.0',released:'2026-10-09',src:'https://github.com/expressjs/express/releases/tag/v5.3.0'}
  },
  panel:{
   title:'옛 예제에서 바꿔 적을 곳',
   intro:'AI나 블로그의 코드가 4판 방식인지 왼쪽 표시로 찾습니다.',
   cols:['찾을 코드','5판에서 생기는 일','바꿔 적기'],
   rows:[
    ['/*','서버를 켤 때 경로 오류가 납니다.','루트까지 받으려면 `/{*splat}`으로 적습니다.'],
    ['req.body','본문을 읽지 않았으면 undefined에서 값을 꺼내려다 멈춥니다.','**express.json()**을 먼저 등록하고 값이 있는지 확인합니다.'],
    ['?filter[반]=3','대괄호가 들어간 주소를 묶음 값으로 풀지 않습니다.','?class=3처럼 이름 하나에 값 하나로 보냅니다.'],
    ['app.listen','포트가 이미 쓰이고 있다는 오류도 시작 함수로 들어옵니다.','함수의 첫 값에 **오류가 있는지** 보고 성공 문구를 띄웁니다.']
   ]
  },
  traps:[
   {
    symptom:'서버를 켜자마자 경로를 읽지 못했다는 오류가 뜨고 꺼집니다',
    cause:'주소에 **이름 없는 별표**가 남아 있습니다. 5판은 여러 주소를 받는 별표에 이름을 요구합니다.',
    fix:'점수 주소를 먼저 등록하고, 게임 화면은 맨 뒤에서 /{*splat}으로 받습니다.',
    verify:'첫 화면과 /room/123에서 게임이 열리고, 없는 /api 주소는 게임 화면이 아니라 404를 돌려주는지 봅니다.'
   },
   {
    symptom:'점수를 보냈는데 Cannot destructure나 undefined 오류가 납니다',
    cause:'본문을 읽는 설정이 점수 주소보다 뒤에 있거나, 보낸 쪽에 **application/json** 표시가 없습니다.',
    fix:'express.json()을 맨 앞으로 옮기고 게임에서는 Content-Type을 함께 보냅니다.',
    verify:'정상 점수는 통과하고, 본문 없이 보내면 서버가 멈추지 않고 400을 돌려주는지 봅니다.'
   },
   {
    symptom:'서버를 켰다는 문구가 나왔는데 접속하면 예전 화면이 보입니다',
    cause:'먼저 켜 둔 서버가 **같은 포트**를 쓰고 있고, 새 서버는 시작하지 못했습니다.',
    fix:'app.listen의 함수에서 오류를 확인해 EADDRINUSE가 뜨게 하고, 먼저 켠 서버를 끕니다.',
    verify:'같은 서버를 두 번 켜 봅니다. 두 번째 창에 성공 문구 대신 오류가 나와야 합니다.'
   }
  ]
 },
 fastify:{
  kind:'tool',
  depth:'C',
  scope:'여러 게임이나 여러 사람이 만든 화면이 같은 점수 서버로 값을 보낼 때 고릅니다.',
  quick:{pick:'여러 게임의 점수를 같은 규칙으로 검사',avoid:'주소 한두 개만 필요할 때',device:'서버용 컴퓨터에 Node.js 필요'},
  meta:{
   checked:'2026-12-22',
   version:{value:'5.12.10',released:'2026-12-18',src:'https://github.com/fastify/fastify/releases/tag/v5.12.10'}
  },
  traps:[
   {
    symptom:'내 컴퓨터에서는 열리는데 배포한 주소로는 접속되지 않습니다',
    cause:'시작 예제는 **서버를 켠 컴퓨터 안에서만** 접속을 받습니다.',
    fix:'컨테이너로 배포할 때만 host를 0.0.0.0으로 두고, 서비스가 정해 준 포트를 씁니다. 연습할 때는 처음 설정을 그대로 둡니다.',
    verify:'배포한 주소에서 상태 확인 요청이 성공하는지 봅니다. 계속 막히면 포트 연결과 학교망을 나눠 확인합니다.'
   },
   {
    symptom:'방에 들어가자마자 보낸 첫 메시지만 서버에 도착하지 않습니다',
    cause:'로그인 확인을 기다리는 동안 **메시지를 받을 준비**가 되어 있지 않았습니다.',
    fix:'로그인은 연결을 받기 전에 확인하고, 연결되면 다른 일을 기다리기 전에 메시지 받기부터 등록합니다.',
    verify:'연결 직후 보낸 입장 메시지에 한 번 응답하는지, 로그인하지 않은 연결은 거절되는지 봅니다.'
   }
  ]
 },
 nestjs:{
  kind:'tool',
  depth:'C',
  scope:'서버 기능이 셋 이상으로 늘고 고치는 사람도 여럿일 때 고릅니다.',
  quick:{pick:'기능별로 나눠 여럿이 고칠 때',avoid:'점수 주소 하나만 더할 때',device:'Node.js 22.22.3·24.15 이상으로 생성'},
  meta:{
   checked:'2026-12-22',
   version:{value:'12.7.4',released:'2026-12-21',src:'https://github.com/nestjs/nest/releases/tag/v12.7.4'}
  },
  traps:[
   {
    symptom:'로그인을 확인하기도 전에 보낸 메시지가 처리됩니다',
    cause:'Nest는 연결 함수가 끝나기를 **기다리지 않고** 메시지를 처리합니다.',
    fix:'Socket.IO를 쓴다면 연결을 받기 전 단계에서 로그인을 확인하고, 메시지마다 방 권한을 다시 봅니다.',
    verify:'잘못된 로그인으로 연결하자마자 메시지를 보내 처리 함수가 한 번도 실행되지 않는지 확인합니다.'
   },
   {
    symptom:'AI가 만든 프로젝트에 쓰지 않는 @nestjs/observe가 들어 있습니다',
    cause:'질문 없이 만드는 방식에서는 이 도구가 **기본으로 포함**됩니다.',
    fix:'연결할 계획이 없으면 만들 때 --no-observe를 붙입니다.',
    verify:'package.json과 시작 코드에 @nestjs/observe가 없는지 봅니다.'
   }
  ]
 },
 django:{
  kind:'tool',
  depth:'B',
  quick:{pick:'교사가 직접 문제를 넣는 문제은행',avoid:'채점 함수 하나만 웹에 연결할 때',device:'서버용 컴퓨터에 Python 3.10 이상'},
  meta:{
   checked:'2026-12-22',
   version:{value:'5.2 LTS',src:'https://www.djangoproject.com/download/'}
  },
  trapsDetail:[
   {
    cause:'DEBUG를 끄면 Django는 **ALLOWED_HOSTS**에 적힌 주소로 온 요청만 받습니다. 서버 기록에 DisallowedHost가 있는지 봅니다.',
    fix:'DEBUG는 끈 채로 두고 실제 배포 주소만 목록에 넣습니다.',
    verify:'배포 주소에서는 열리고, 일부러 틀린 주소를 열었을 때 내부 정보가 보이지 않는지 확인합니다.'
   },
   {
    cause:'Render 무료 서버는 다시 켜거나 배포할 때 **서버 안의 파일**을 처음 상태로 되돌립니다.',
    fix:'문제는 서버 밖의 데이터베이스에 저장하고, 옮기기 전에 지금 있는 문제를 내보냅니다.',
    verify:'시험 문제를 하나 등록하고 서버를 다시 켠 뒤 그대로 남아 있는지 봅니다.'
   },
   {
    cause:'실시간 기능을 더하는 Channels를 메모리 방식으로 두면 **같은 프로세스** 안에서만 소식이 전해집니다.',
    fix:'모든 프로세스가 함께 쓰는 Redis 방식으로 바꿉니다.',
    verify:'서버 프로세스를 두 개 띄우고 양쪽에 연결한 창이 같은 소식을 받는지 봅니다.'
   }
  ],
  clinic:{
   title:'학생에게 열어 줄 범위',
   mode:'request',
   cases:[
    {
     label:'관리자와 학생',
     bad:'Django로 문제은행 만들어 주십시오. 학생도 관리자 화면에서 문제 풀 수 있게 해 주십시오.',
     bugs:['학생 계정에 **관리자 접근 권한**을 주게 됩니다.','문제를 고치는 화면에는 정답이 함께 보입니다.'],
     good:'관리자 화면은 교사만 쓰고 학생에게는 풀이 화면을 따로 만들어 주십시오. 학생 계정은 관리자에 들어갈 수 없어야 하고, 정답은 채점 결과로만 알려 줍니다.',
     verify:['학생 계정으로 /admin을 열면 들어가지 못합니다.','비공개 문제의 번호를 주소에 직접 넣으면 404가 나옵니다.'],
     whyTitle:'화면을 나누면 권한도 나뉩니다',
     whyBody:'한 화면에서 버튼만 숨기면 주소를 아는 사람은 그대로 들어옵니다. 교사 화면과 학생 화면을 나누고 **서버가 매번 확인**하게 하면 숨긴 버튼에 기대지 않아도 됩니다.'
    }
   ]
  }
 },
 colyseus:{
  kind:'tool',
  depth:'B',
  quick:{pick:'새로 고침해도 자리가 남는 퀴즈 방',avoid:'조용한 시간의 서버비를 아낄 때',device:'서버만 설치하고 학생은 웹으로 접속'},
  meta:{
   checked:'2026-12-22',
   version:{value:'0.18',src:'https://github.com/colyseus/colyseus/releases/tag/0.18'}
  },
  clinic:{
   title:'재접속을 시킬 때 빠지는 조건',
   mode:'request',
   cases:[
    {
     label:'다시 들어오기',
     bad:'Colyseus로 30명 퀴즈 방 만들어 주십시오. 끊겨도 다시 들어오게 해 주십시오.',
     bugs:['자동 재연결만 만들면 **새로 고침한 학생**은 새 참가자로 들어옵니다.','돌아온 뒤 화면이 예전 방을 보고 있으면 다음 점수부터 바뀌지 않습니다.'],
     good:'끊김과 새로 고침을 둘 다 처리해 주십시오. 새로 고침하면 저장한 토큰으로 먼저 돌아오고, 돌아온 방에 점수와 메시지 알림을 다시 한 번씩만 연결합니다.',
     verify:['학생 두 명으로 들어가 한쪽을 두 번 새로 고침해도 참가자가 두 명입니다.','돌아온 뒤 다른 학생이 점수를 바꾸면 화면에 한 번만 반영됩니다.'],
     whyTitle:'돌아오면 새 방 객체를 받습니다',
     whyBody:'토큰으로 돌아오면 화면은 **새로 만들어진 연결**을 받습니다. 예전 연결에 붙여 둔 알림은 따라오지 않으므로 처음 입장과 같은 함수로 다시 붙입니다.'
    },
    {
     label:'나간 뒤 기록',
     bad:'점수는 방에 저장해 두고 다음 시간에 이어서 하게 해 주십시오.',
     bugs:['참가자가 모두 나가면 기본 설정에서 **방이 사라집니다**.'],
     good:'라운드가 끝날 때마다 점수를 데이터베이스에 저장하고, 다음 시간에는 저장한 점수로 새 방을 시작해 주십시오.',
     verify:['모두 나갔다가 다시 들어와 지난 점수가 보이는지 확인합니다.'],
     whyTitle:'방은 수업 시간 동안만 있습니다',
     whyBody:'방이 없어지기 직전에 저장하는 자리(onDispose)가 있지만, 서버가 갑자기 꺼지면 거기까지 가지 못할 수 있습니다. **점수가 정해진 순간**에 저장합니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'새로 고침한 학생이 방에 돌아왔는데 점수판이 그대로 멈춰 있습니다',
    cause:'점수 알림이 **예전 연결**에만 붙어 있습니다.',
    fix:'처음 입장과 다시 입장이 같은 초기화 함수를 거치게 하고, 돌아온 연결에 알림을 다시 붙입니다.',
    verify:'연달아 두 번 새로 고침한 뒤 다른 학생이 점수를 바꾸면 한 번만 바뀌는지 봅니다.'
   },
   {
    symptom:'AI가 쓴 client.id가 undefined라 점수가 한 사람에게 몰립니다',
    cause:'0.18에서 client.id가 없어졌습니다. 참가자는 **client.sessionId**로 구분합니다.',
    fix:'목록에 넣고, 찾고, 지우는 곳을 모두 client.sessionId로 바꿉니다.',
    verify:'두 창에서 각각 점수를 얻어 따로 쌓이는지 봅니다.'
   },
   {
    symptom:'배포한 뒤 특정 버튼만 누르면 4002 코드로 연결이 끊깁니다',
    cause:'그 버튼이 보낸 메시지를 받을 함수가 서버에 없습니다. **운영 모드**에서는 모르는 메시지에 연결을 닫습니다.',
    fix:'보내는 이름과 받는 이름을 맞추고, 그 메시지의 값을 검사하는 함수를 등록합니다.',
    verify:'같은 버튼을 다시 눌러 동작이 한 번 반영되고 연결이 유지되는지 봅니다.'
   }
  ]
 },
 nakama:{
  kind:'service',
  depth:'C',
  scope:'순위표와 대회, 상대 찾기를 여러 게임이 함께 쓰고 서버를 관리할 사람이 있을 때 고릅니다.',
  traps:[
   {
    symptom:'학생이 모두 나간 뒤에도 진행 중인 방 목록에 빈 방이 남습니다',
    cause:'빈 방을 끝내는 **시간 제한도 종료 조건도** 정하지 않았습니다.',
    fix:'서버 전체에 match.max_empty_sec를 정하거나, 방 코드에서 비어 있던 시간을 세어 끝냅니다.',
    verify:'정한 시간 안에 돌아오면 방이 남고, 다시 모두 나간 뒤 그 시간이 지나면 사라지는지 봅니다.'
   },
   {
    symptom:'교사용 콘솔 로그인 화면이 학생 기기에서도 열립니다',
    cause:'Docker 설정이 **7351번 포트**를 학교망 전체에 열었습니다.',
    fix:'콘솔 포트를 127.0.0.1로 제한하고 방화벽에서도 막습니다. 처음 비밀번호도 바꿉니다.',
    verify:'교사 컴퓨터에서만 콘솔이 열리고 학생 기기에서는 연결되지 않는지 확인합니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 durableobjects:{
  kind:'service',
  depth:'A',
  quick:{free:'하루 요청 10만 건, 저장 공간 5 GB',over:'한도 하나라도 넘으면 오류로 실패',school:'오전 9시에 하루 한도가 다시 시작'},
  trapsDetail:[
   {
    cause:'조건이 맞고 **10초** 동안 요청이 없으면 방이 쉬기 시작합니다. 이때 메모리의 값은 지워지고 연결만 남습니다.',
    fix:'점수와 문제 번호는 바뀔 때마다 저장하고, 방이 다시 만들어질 때 저장소에서 읽습니다.',
    verify:'한동안 두었다가 답을 보내 두 창의 점수와 참가자가 그대로인지 봅니다.'
   },
   {
    cause:'표준 방식의 연결, **반복 타이머**, 끝나지 않은 외부 요청이 있으면 방이 쉬지 못합니다.',
    fix:'ctx.acceptWebSocket으로 바꾸고, 마감 시각은 알람으로 처리합니다.',
    verify:'같은 길이로 아무 입력 없이 두 번 재서 고친 뒤 사용량이 줄었는지 비교합니다.'
   },
   {
    cause:'방 이름에 반이나 회차가 빠지면 다른 반의 **1번 방**까지 같은 방으로 들어옵니다.',
    fix:'반, 회차, 방 번호를 모두 넣어 이름을 만들고, 과부하 오류에는 바로 다시 보내지 않습니다.',
    verify:'다른 반의 같은 번호 방에 들어가 점수와 참가자가 섞이지 않는지 봅니다.'
   }
  ],
  panel:{
   title:'무료 한도를 방 수로 바꿔 봅니다',
   intro:'한 반 30명을 5명씩 여섯 모둠으로 나누고, 하루 여섯 반이 40분씩 쓰는 경우입니다. 학생마다 20문항에 답하고 순위를 5번 봅니다.',
   cols:['항목','하루 무료 한도','이 수업에서는'],
   rows:[
    ['요청','100,000건','제출과 조회를 합쳐 4,500건으로 **4.5%**입니다.'],
    ['실행 시간','13,000 GB-초','여섯 방을 40분 내내 깨워 두면 하루 11,059.2 GB-초로 **한도에 거의 닿습니다**. 방이 쉬는 시간만큼 줄어듭니다.'],
    ['저장 쓰기','100,000행','답마다 한 줄이면 3,600행입니다. 30명이 초당 10번씩 적는 그림판은 **약 5분 33초** 만에 다 씁니다.'],
    ['저장 읽기','500만 행','문항마다 30줄짜리 순위표를 읽으면 108,000행으로 약 2%입니다.'],
    ['저장 공간','계정 전체 5 GB','방마다 100 KB면 하루 3,600 KB입니다. 지난 방을 지우지 않으면 계속 쌓입니다.']
   ]
  },
  meta:{checked:'2026-12-22'}
 },
 socketio:{
  kind:'tool',
  depth:'A',
  quick:{pick:'제출마다 접수 응답이 필요할 때',avoid:'일반 WebSocket 서버만 있을 때',device:'학교망에서 답안과 응답 왕복 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'답 한 건이 지나가는 과정',
   intro:'학생 화면에 남길 표시와 교사 쪽에서 확인할 기록을 짝지어 봅니다.',
   cols:['시점','학생 화면','교사 쪽 기록'],
   rows:[
    ['제출 직후','번호와 함께 ‘확인 중’','같은 번호가 도착했는지 확인'],
    ['확인 응답 뒤','같은 번호 옆에 ‘접수됨’','같은 번호로 한 번만 기록한 점수'],
    ['복구 실패 뒤','서버에서 읽어 온 문제 번호','현재 문제와 마지막 접수 내역']
   ]
  },
  trapsDetail:[
   {
    cause:'일반 WebSocket 서버는 Socket.IO의 메시지 형식을 해석하지 못합니다.',
    fix:'서버가 지원하는 방식을 확인합니다. 일반 WebSocket 전용이면 학생 화면도 그 방식으로 맞춥니다.',
    verify:'연결 후 양쪽에서 시험 메시지를 하나씩 주고받습니다.'
   },
   {
    cause:'첫 답을 저장한 뒤 접수 응답이 늦으면 재시도한 답까지 도착할 수 있습니다.',
    fix:'저장소에서 제출 번호의 중복을 막습니다. 이미 저장한 번호가 다시 오면 접수 결과만 돌려줍니다.',
    verify:'같은 번호를 연달아 보내고 접수 행과 점수가 한 번만 늘었는지 셉니다.'
   },
   {
    cause:'서버에서 `connectionStateRecovery`를 켜지 않았거나, 켰더라도 보관 시간을 넘기거나 새로고침해 놓친 이벤트를 받지 못했습니다.',
    fix:'복구에 실패하면 서버에 현재 문제와 내 제출 여부를 요청해 화면을 맞춥니다.',
    verify:'끊긴 사이에 바뀐 문제와 마지막 접수 번호를 교사 화면과 대조합니다.'
   }
  ]
 }
}

// 탭 첫 화면의 증상 고르기: [글, 그 글의 함정 번호]. 문장은 글의 함정에서 읽어 한 곳에만 둡니다.
export const triage = [
  ['local', 0],
  ['supabase', 0],
  ['firebase', 0],
  ['appsscript', 0],
  ['api', 0],
  ['socketio', 2]
]
