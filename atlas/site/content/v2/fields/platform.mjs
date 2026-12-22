// 앱 제작 도구(platform) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 appbuilder:{
  lead:'웹 앱 제작 도구는 만들 화면과 동작을 글로 설명하면 코드를 짜 줍니다. 학생이 앱을 쓸 때도 AI를 부르는지 먼저 살핍니다.',
  fit:'교사가 낱말 퀴즈를 만들어 문제 파일까지 보관할 때 고릅니다. 압축 파일로 받을지 GitHub 저장소로 옮길지 미리 정합니다.',
  risk:'학생이 쓸 앱에 외부 AI 호출이 남으면 사용 조건과 비용을 따로 따져야 합니다. 고정 문항이라면 교사가 쓴 정답과 해설을 앱에 넣습니다.',
  essay:[
   ['코드를 어디서 꺼낼지 고릅니다','Google AI Studio의 Build와 Bolt는 프로젝트를 ZIP 파일로 내려받을 수 있습니다. Lovable과 v0에서는 GitHub라는 코드 보관소에 수정한 내용을 반영할 수 있습니다. Replit에서는 Git 도구로 코드를 GitHub에 보냅니다. 파일을 옮긴 뒤에는 문제 하나를 고쳐 새 화면에 반영되는지 봅니다.'],
   ['직접 키를 넣지 않아도 AI가 연결될 수 있습니다','AI 서비스에 요청할 때 쓰는 인증 정보를 API 키라고 합니다. v0는 키를 자동으로 설정할 수 있습니다. Bolt에서는 서버 함수가 외부 AI를 부르기도 합니다. Replit의 AI Integrations는 호출량에 따라 크레딧을 씁니다. **힌트 버튼**을 눌렀을 때 서버에서 모델에 새 요청을 보내는지 봅니다.'],
   ['학생이 직접 만들 때는 나이부터 확인합니다','v0를 운영하는 Vercel은 만 16세 이상을 요구합니다. Bolt는 만 18세와 현지 성년 기준 중 높은 쪽을 따릅니다. Replit은 만 13세부터 쓸 수 있고 만 18세 미만은 보호자 허락이 필요합니다. Lovable도 만 18세 미만에게 부모나 법정 보호자의 허락을 요구합니다.']
  ],
  prompt:'제가 준 낱말과 해설만으로 퀴즈를 만들어 주십시오. 실행 중 AI를 부르지 않도록 하고 서버 함수에도 호출이 남았는지 확인합니다. 코드를 꺼내는 메뉴와 문제 파일 위치를 알려 주십시오. 힌트를 반복해서 열어도 새 AI 요청이 생기지 않는지 보여 주십시오.',
  refs:[
   ['Google: Gemini API 추가 약관 (영어)','https://ai.google.dev/gemini-api/terms'],
   ['Google: Starter Tier 게시 조건 (영어)','https://ai.google.dev/gemini-api/docs/aistudio-deploying'],
   ['Lovable: 제작 크레딧 계산 (영어)','https://docs.lovable.dev/introduction/credits-and-usage'],
   ['Lovable: 서비스 이용약관 (영어)','https://lovable.dev/terms'],
   ['Vercel: v0 무료 요금제 (영어)','https://v0.app/pricing'],
   ['StackBlitz: Bolt 이용약관 (영어)','https://stackblitz.com/terms-of-service'],
   ['Replit: Starter 신규 가입 변경 (영어)','https://docs.replit.com/billing/plans/starter-plan'],
   ['Replit: 이용 연령 (영어)','https://replit.com/terms-of-service']
  ],
  next:['prototype','git','safecheck']
 },
 tauri:{
  lead:'Tauri는 웹 화면을 PC나 휴대전화에 설치할 앱으로 만듭니다. Windows에서는 웹 화면을 띄우는 WebView2가 필요합니다.',
  fit:'교사가 만든 웹 퀴즈를 인터넷이 끊긴 교실 PC에 설치할 때 고릅니다. 퀴즈와 함께 WebView2 설치 프로그램까지 건넬 수 있습니다.',
  risk:'학교 정책이 실행 파일을 막으면 학생에게 설치를 맡기기 어렵습니다. 주소로 접속할 수 있다면 브라우저에서 여는 웹앱인 PWA를 검토합니다.',
  essay:[
   ['설치 파일에 WebView2를 넣을지 정합니다','Windows 11에는 WebView2가 미리 설치됩니다. 교실 PC에 그대로 남아 있다면 설치 도구를 따로 보낼 필요가 없습니다. WebView2가 없는 PC에서는 기본 설정대로 두면 설치 도중에 도구를 내려받습니다. 학교망에서 다운로드를 막는다면 **오프라인 설치 프로그램**을 미리 담습니다.'],
   ['교사용 창에만 파일 확인을 맡깁니다','창마다 어떤 기능을 쓸지 정하는 권한 묶음을 `capabilities`라고 합니다. 파일을 다루는 추가 기능인 파일 플러그인에는 검사할 경로까지 지정합니다. 개발자가 앱에 직접 등록한 명령은 기본적으로 모든 창에서 부를 수 있습니다. 파일을 여는 명령을 직접 만들었다면 학생용 창에서도 실행되는지 따로 시험합니다.'],
   ['새 판은 수업이 끝나고 설치합니다','업데이트 플러그인의 `check`로 새 판이 있는지 알아봅니다. Windows에서는 설치를 시작하면 앱이 자동으로 종료되므로, 수업 중에는 안내만 띄우고 끝난 뒤 `downloadAndInstall`을 실행합니다. 플러그인은 `tauri.conf.json`의 **공개 키로 서명을 확인**하며 이 검사는 끌 수 없습니다.']
  ],
  prompt:'웹 퀴즈를 Tauri로 묶어 주십시오. Windows 설치 설정의 webviewInstallMode.type에 offlineInstaller를 지정합니다. 교사용 창 권한 묶음에만 파일 플러그인의 fs:allow-exists와 퀴즈 폴더의 allow 경로를 줍니다. WebView2가 없는 시험 PC에서 인터넷을 끄고 설치합니다. 교사용 창에서 퀴즈 파일을 찾고 학생용 창에서는 같은 요청을 거부하는지 확인해 주십시오.',
  refs:[
   ['Tauri: 본체 판과 출시일 (영어)','https://v2.tauri.app/release/tauri/'],
   ['Tauri: Windows 설치 방식과 추가 용량 (영어)','https://v2.tauri.app/distribute/windows-installer/'],
   ['Tauri: 운영체제별 웹뷰 (영어)','https://v2.tauri.app/reference/webview-versions/'],
   ['Tauri: 창별 권한과 직접 등록한 명령 (영어)','https://v2.tauri.app/security/capabilities/'],
   ['Tauri: 파일 권한과 경로 (영어)','https://v2.tauri.app/plugin/file-system/'],
   ['Tauri: 업데이트 확인과 서명 (영어)','https://v2.tauri.app/plugin/updater/'],
   ['Microsoft: SmartScreen 경고 (영어)','https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation'],
   ['Microsoft: 설치 파일 형식별 서명과 비용 (영어)','https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options']
  ],
  next:['rust','electron','pwa']
 },
 electron:{
  lead:'Electron은 웹 엔진인 Chromium을 앱에 담아 배포하는 도구입니다. 앱을 만든 사람이 웹 엔진도 함께 갱신해야 합니다.',
  fit:'PC마다 설치된 브라우저가 달라도 같은 웹 엔진으로 문제지를 띄우려 할 때 고릅니다. 파일을 읽는 데 쓸 실행 환경인 Node.js도 앱 안에 들어갑니다.',
  risk:'웹 엔진이 든 파일을 교실 PC마다 다시 배포하기 어려울 수 있습니다. PC에 이미 있는 웹 화면 표시 기능을 쓰려면 Tauri를 살펴봅니다.',
  essay:[
   ['방학 전에 지원 종료일을 확인합니다','Electron은 **최근 주 버전 세 개**를 지원합니다. 판 번호에서 맨 앞 숫자가 주 버전입니다. 새 주 버전은 8주 간격으로 나오는 것이 원칙이지만 날짜는 달라질 수 있습니다. 가령 43의 지원 종료 예정일은 2027년 1월 5일입니다. 문제지 내용이 그대로여도 지원이 끝나기 전에 앱을 새로 묶어 배포할 담당자를 정합니다.'],
   ['학생이 받을 파일의 크기를 따로 잽니다','Windows x64용 `electron-v45.8.2-win32-x64.zip`은 158,598,101바이트입니다. 이 값은 Electron 자체를 압축한 크기입니다. 학생에게는 **문제와 그림까지 담은 설치 파일**의 크기를 알려 줍니다. Mac용 앱에 서명하고 공증을 받으려면 Apple 개발자 프로그램의 연회비도 살핍니다. 기준은 연 99달러이며 지역별 가격은 다를 수 있습니다. 요건을 갖춘 공인 교육기관은 회비 면제를 신청할 수 있습니다.'],
   ['화면에는 문제 열기만 맡깁니다','파일은 앱의 동작을 관리하는 메인 프로세스가 읽습니다. 화면을 띄우기 전에 실행되는 코드인 `preload`에서 문제 열기 기능만 화면에 연결합니다. 파일을 못 읽는다고 화면에서 Node.js를 직접 쓰게 하면 **시스템 접근을 제한하는 샌드박스**까지 꺼집니다.']
  ],
  prompt:'Electron으로 문제지 뷰어를 만들어 주십시오. 메인 프로세스가 문제를 읽고 preload에서 contextBridge로 문제 열기 기능만 전달합니다. nodeIntegration false와 contextIsolation·sandbox true 기본값을 유지하고, 화면에 임의 파일 읽기 기능이 없는지 검사합니다. 미리보기 단축키는 앱 메뉴(MenuItem)의 accelerator에 CommandOrControl+P로 등록해 Mac과 Windows에서 각각 확인해 주십시오.',
  refs:[
   ['Electron: 안정판과 포함된 웹 엔진 (영어)','https://releases.electronjs.org/release/v45.8.2'],
   ['Electron: 주 버전 지원 정책 (영어)','https://www.electronjs.org/docs/latest/tutorial/electron-timelines'],
   ['Electron: 지원 종료 예정일 (영어)','https://releases.electronjs.org/schedule'],
   ['Electron: Windows x64 압축 파일과 바이트 수 (영어)','https://api.github.com/repos/electron/electron/releases/assets/899023786'],
   ['Electron: 창의 기본 설정 (영어)','https://www.electronjs.org/docs/latest/api/structures/web-preferences'],
   ['Electron: 화면과 preload 격리 (영어)','https://www.electronjs.org/docs/latest/tutorial/context-isolation'],
   ['Apple: 개발자 프로그램 연회비 (영어)','https://developer.apple.com/programs/enroll/'],
   ['Electron: 운영체제별 단축키 (영어)','https://www.electronjs.org/docs/latest/tutorial/keyboard-shortcuts']
  ],
  next:['pwa','tauri','flutter']
 },
 pwa:{
  lead:'PWA는 웹 주소로 열고 기기에 설치해 쓸 수 있는 웹앱입니다. 홈 화면에 아이콘을 추가해도 인터넷 없이 풀 문제는 따로 저장해야 합니다.',
  fit:'아이폰과 Android 태블릿, 크롬북을 쓰는 학생에게 퀴즈 주소 하나를 보낼 때 고릅니다. 자주 쓰는 기기에서는 아이콘을 눌러 바로 들어갑니다.',
  risk:'기기에만 둔 답안은 저장 공간이 부족해지면 사라질 수 있어 장기 보관에는 서버 저장을 함께 씁니다. 앱 스토어용 기기별 설치 프로젝트가 필요하면 Capacitor를 검토합니다.',
  essay:[
   ['설치 안내가 없어도 메뉴를 봅니다','Chrome이 앱 설치를 권하도록 하려면 웹앱 설명 파일인 `manifest`부터 준비합니다. 앱 이름과 시작 주소, 화면을 표시할 방식을 적습니다. 아이콘은 한 변이 **192픽셀과 512픽셀**인 정사각형으로 각각 만듭니다. 교실에는 HTTPS 주소를 보냅니다. 설치 안내가 뜨지 않아도 학생이 메뉴에서 직접 앱을 추가할 수 있습니다.'],
   ['첫 방문에는 마지막 문제까지 엽니다','첫 화면만 보고 인터넷을 끄면 어느 그림까지 저장했는지 알기 어렵습니다. 퀴즈 제목은 보이는데 마지막 문제에서 지도가 비면 학생은 답을 고를 수 없습니다. 한 단원을 골라 문제 파일과 그림을 기기에 저장해 두고, 모두 받았을 때만 **오프라인 준비 완료**를 표시합니다.'],
   ['현장 사진은 전송 결과까지 확인합니다','지도 문제에 학생이 찍은 사진을 붙인다면 기기에 저장한 사진과 서버가 받은 사진을 구분해 보여 줍니다. Safari에서 사이트 간 추적 방지를 켜면 **Safari를 쓴 날로 7일** 동안 해당 사이트를 조작하지 않았을 때 스크립트로 저장한 자료를 지울 수 있습니다. 홈 화면에 추가한 웹앱의 자체 도메인은 이 규칙에서 제외됩니다. 그래도 기기 공간이 부족하면 사진을 잃을 수 있습니다.'],
   ['단원을 바꿀 때는 열린 탭을 살핍니다','서비스 워커는 브라우저가 문제나 그림을 요청할 때 기기에 저장한 사본을 찾아 줄 수 있는 코드입니다. 새 서비스 워커를 받아도 이전 판이 맡은 창이 열려 있으면 교체를 기다립니다. 이때 새로고침만 해서는 옛 화면이 남을 수 있습니다. **답안 제출을 마친 뒤** 창을 닫도록 안내합니다. 다음 단원은 문제와 그림이 모두 바뀌었는지 확인하고 시작합니다.']
  ],
  prompt:'지도 퀴즈를 PWA로 만들어 주십시오. 한 단원의 문제와 지도를 모두 저장해야 오프라인 준비 완료를 표시합니다. 전송하지 못한 답안은 기기에 남기고 서버 접수 전까지 제출 완료로 표시하지 않습니다. 판마다 캐시 이름을 나누고 새 서비스 워커의 activate에서 이전 캐시를 지우며, 새 판을 받으면 답을 먼저 보내도록 안내합니다. 인터넷을 끊고 마지막 지도를 연 뒤 다시 연결해 제출과 단원 교체를 확인해 주십시오.',
  howto:{
   steps:[
    ['퀴즈 주소를 처음 엽니다','인터넷에 연결한 학생 기기에서 HTTPS 주소를 엽니다. 문제 파일과 지도 그림을 모두 받을 때까지 기다립니다.'],
    ['홈 화면이나 앱 목록에 추가합니다','기기에 맞는 설치 메뉴를 찾습니다. 추가한 아이콘을 눌러 수업할 단원이 열리는지 확인합니다.'],
    ['연결을 끊고 다시 들어갑니다','퀴즈 창을 닫고 인터넷을 끕니다. 아이콘으로 다시 들어가 마지막 지도에서 답을 고릅니다.'],
    ['다음 단원으로 넘어갑니다','인터넷을 다시 연결해 답을 보냅니다. 교사가 새 단원을 올리면 새 판을 받은 뒤 퀴즈 탭과 앱 창을 모두 닫고 다시 엽니다.']
   ],
   done:'인터넷 없이 마지막 지도까지 보이고, 다시 연결해 제출한 뒤 다음 단원의 문제와 그림이 함께 바뀝니다.',
   traps:[
    ['학교 크롬북에서만 웹앱을 설치할 수 없습니다','학교 관리자가 학생 계정의 웹앱 설치를 제한했을 수 있습니다.'],
    ['인터넷을 끄면 문제는 보이는데 지도가 비어 있습니다','문제 파일만 저장하고 지도 그림을 빠뜨렸을 수 있습니다.'],
    ['새로고침을 해도 지난 단원 문제가 나옵니다','이전 서비스 워커가 맡은 창이 남아 있으면 새 판이 바로 적용되지 않습니다.'],
    ['사진을 저장할 때 QuotaExceededError가 뜹니다','해당 사이트가 쓸 수 있는 저장 공간을 넘긴 경우입니다.']
   ]
  },
  refs:[
   ['Apple: 아이폰에서 웹앱 추가 (영어)','https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iphea86e5236/ios'],
   ['Google: Android용 Chrome 설치 메뉴 (영어)','https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid'],
   ['Google: 크롬북에서 웹앱 설치 (영어)','https://support.google.com/chromebook/answer/9658361?hl=en'],
   ['Google: 관리 기기의 웹앱 설치 정책 (영어)','https://support.google.com/chrome/a/answer/9039146?hl=en'],
   ['MDN: 웹앱 설치와 아이콘 조건 (영어)','https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable'],
   ['MDN: 저장 공간과 삭제 기준 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
   ['WebKit: 홈 화면 웹앱의 예외 (영어)','https://webkit.org/tracking-prevention/'],
   ['Google: 서비스 워커 교체 시점 (영어)','https://web.dev/articles/service-worker-lifecycle']
  ],
  next:['tauri','electron','flutter']
 },
 capacitor:{
  lead:'이미 만든 웹 게임을 안드로이드와 아이폰 앱으로 포장하는 도구입니다. 화면은 웹 그대로 쓰고 카메라나 파일 저장처럼 기기 기능이 필요한 곳만 플러그인으로 잇습니다.',
  fit:'웹 게임이 완성돼 있고 카메라, 앱 저장소, 스토어 등록 가운데 하나가 꼭 필요할 때 고릅니다. 웹 주소와 앱을 같은 코드로 함께 운영할 수 있습니다.',
  risk:'링크와 홈 화면 아이콘으로 충분한 수업이라면 설치형 웹앱(PWA)이 간단합니다. 웹사이트를 그대로 감싸기만 한 앱은 App Store 심사에서 거절될 수 있습니다.',
  howto:{
   steps:[
    ['컴퓨터 준비부터 확인합니다','Capacitor 9에는 **Node.js 24** 이상이 필요합니다. 안드로이드는 Android Studio, 아이폰은 Mac과 Xcode가 있어야 빌드합니다.'],
    ['완성본 폴더를 알려 줍니다','@capacitor/core와 @capacitor/cli를 설치하고 npx cap init을 실행합니다. webDir에는 dist처럼 **index.html이 바로 들어 있는** 폴더를 적습니다.'],
    ['기기 프로젝트를 만듭니다','안드로이드라면 @capacitor/android를 설치하고 웹을 빌드한 다음 npx cap add android를 실행합니다.'],
    ['고칠 때마다 다시 옮깁니다','웹 코드를 고친 뒤에는 npm run build와 npx cap sync를 차례로 실행하고, Android Studio나 Xcode에서 다시 설치합니다.']
   ],
   done:'시작 화면의 글자 하나를 고쳐 빌드하고 옮긴 뒤, 실제 기기의 앱에서도 바뀐 글자가 보입니다.',
   traps:[
    ['코드를 고치고 앱을 다시 실행했는데 옛 화면이 그대로입니다','고친 웹 파일이 앱 안으로 옮겨지지 않았습니다.'],
    ['웹에서는 되던 문제 불러오기가 앱에서만 CORS 오류로 막힙니다','앱은 웹과 다른 주소에서 온 요청으로 보입니다.'],
    ['설치한 플러그인을 부르면 Plugin not implemented 오류가 나옵니다','안드로이드 앱에서 웹용 서비스 워커가 끼어들었습니다.']
   ]
  },
  essay:[
   ['스토어에 올리는 일은 따로 준비합니다','Google Play 등록비는 한 번 25달러, Apple은 해마다 99달러입니다. 2023년 11월 13일 뒤에 만든 개인 Google 계정은 **시험 참가자 12명**이 14일 동안 이어서 참여해야 공개를 신청할 수 있습니다. 수업 한 주 전에 시작하면 늦습니다. 학교에서만 쓸 앱이라면 웹 주소로 먼저 운영합니다.'],
   ['앱 안에 저장한 기록도 사라질 수 있습니다','localStorage나 IndexedDB에 둔 기록은 저장 공간이 부족할 때 운영체제가 지울 수 있습니다. Preferences에 저장한 값도 **앱을 지우면** 함께 없어집니다. 소리 크기 같은 설정만 기기에 두고, 학생 제출물은 서버에 저장한 뒤 성공했다는 답을 확인합니다.'],
   ['사진을 찍는 동안 앱이 꺼질 수 있습니다','안드로이드는 카메라가 열린 사이에 원래 앱을 종료하기도 합니다. 관찰 일지에 쓰던 글이 사라지지 않게 **카메라를 열기 전에** 임시 저장합니다. 다시 켜지면 appRestoredResult로 사진을 받아 그 글과 이어 줍니다.']
  ],
  prompt:'완성된 Vite 웹 게임을 Capacitor 9로 안드로이드 앱에 담아 주십시오. webDir은 실제 빌드 폴더와 맞추고, 앱으로 실행할 때는 서비스 워커를 등록하지 마십시오. 웹에서는 지금처럼 등록합니다. API 서버에는 앱 주소를 허용하되 로그인과 반별 권한 검사는 그대로 둡니다. 비밀 키는 앱에 넣지 않습니다. 처음 만들 때 실행할 명령과 고칠 때마다 실행할 명령을 나눠 적고, 바꾼 글자가 실제 기기에 나오는지 확인하는 방법을 알려 주십시오.',
  refs:[
   ['Capacitor: 바뀐 기록 (영어)','https://github.com/ionic-team/capacitor/blob/main/CHANGELOG.md'],
   ['Capacitor: 필요한 프로그램과 판 (영어)','https://capacitorjs.com/docs/getting-started/environment-setup'],
   ['Capacitor: 웹 프로젝트에 설치하기 (영어)','https://capacitorjs.com/docs/getting-started'],
   ['Capacitor: 고친 웹 화면을 앱에 옮기기 (영어)','https://capacitorjs.com/docs/basics/workflow'],
   ['Ionic: 앱에서 나는 CORS 오류 (영어)','https://ionicframework.com/docs/troubleshooting/cors'],
   ['Capacitor: 기기에 저장한 자료가 지워질 때 (영어)','https://capacitorjs.com/docs/guides/storage'],
   ['Capacitor: 안드로이드 문제 해결 (영어)','https://capacitorjs.com/docs/android/troubleshooting'],
   ['Capacitor: 카메라 (영어)','https://capacitorjs.com/docs/apis/camera']
  ],
  next:['pwa','expo','tauri']
 },
 ionic:{
  lead:'Ionic Framework는 웹으로 만든 앱에 목록과 탭, 대화 상자를 붙이는 도구입니다. 이미 화면이 완성됐다면 건너뛰어도 됩니다.',
  fit:'도서 대출 화면에서 책 목록과 내 기록을 하단 탭으로 오갈 때 어울립니다. 책을 누르면 목록 위에 상세 정보 창을 띄울 수 있습니다.',
  risk:'기존 화면 그대로 휴대전화용 앱을 만들려면 Capacitor를 바로 붙입니다. Ionic으로 화면을 만들고 Capacitor로 기기용 프로젝트를 구성해도 됩니다.',
  essay:[
   ['기기마다 탭 모양이 달라질 수 있습니다','아이폰이나 아이패드에서는 기기를 인식해 `ios` 모양을 씁니다. Android와 그 밖의 기기에서는 `md`라는 이름의 Material 디자인을 씁니다. 학생 안내 그림을 하나로 통일하려면 앱 전체의 `mode`를 `ios`나 `md`로 정하고 기기마다 탭을 비교합니다.'],
   ['종료 공지에서는 제품 이름을 확인합니다','Ionic은 Appflow 등 상용 제품을 2027년 12월 31일에 종료할 예정입니다. 회사는 **Ionic Framework와 Capacitor를 계속 지원**한다고 밝혔습니다. 화면 부품을 제공하는 Ionic Framework는 현재 9가 최신 계열입니다. 8의 일반 유지보수는 2027년 2월 19일에 끝날 예정입니다.']
  ],
  prompt:'Ionic으로 책 목록과 내 기록을 오가는 탭을 만들어 주십시오. 책을 누르면 ion-modal로 상세 정보를 보여 줍니다. didDismiss를 받으면 isOpen을 false로 바꿉니다. 창을 닫은 뒤 다른 책을 눌러 제목이 바뀌는지 확인해 주십시오.',
  refs:[
   ['Ionic: 정식판 변경 기록 (영어)','https://github.com/ionic-team/ionic-framework/releases/tag/v9.1.1'],
   ['Ionic: 버전별 지원 일정 (영어)','https://ionicframework.com/docs/reference/support'],
   ['Ionic: 상용 제품 종료 범위 (영어)','https://ionic.io/blog/%F0%9F%9A%80-announcing-a-partnership-with-capawesome'],
   ['Ionic: 목록과 탭 부품 (영어)','https://ionicframework.com/docs/components'],
   ['Ionic: 대화 상자의 열림 상태 (영어)','https://ionicframework.com/docs/api/modal'],
   ['Capacitor: 기존 웹앱과 연결 (영어)','https://capacitorjs.com/docs/getting-started/faqs'],
   ['Ionic: 기기별 모양 설정 (영어)','https://ionicframework.com/docs/theming/platform-styles'],
   ['Ionic: 기본 모드를 정하는 코드 (영어)','https://raw.githubusercontent.com/ionic-team/ionic-framework/v9.1.1/core/src/global/ionic-global.ts']
  ],
  next:['capacitor','webui','flutter']
 },
 flutter:{
  lead:'Flutter는 같은 코드로 휴대전화 앱과 웹 화면을 만드는 도구입니다. 학교 크롬북에서는 Android 앱 설치가 막힐 수 있습니다.',
  fit:'유물 카드를 누르면 설명과 확인 문제가 나오는 도감을 새로 만들 때 어울립니다. 학생이 선택할 때마다 내용이 바뀌는 게임은 Flutter만으로도 만들 수 있습니다.',
  risk:'이미 완성한 웹 도감을 휴대전화 앱으로 옮기려고 모든 화면을 다시 만들 필요는 없습니다. 지금 화면을 유지하려면 Capacitor로 기기용 프로젝트를 만드는 방법부터 살펴봅니다.',
  essay:[
   ['기존 도감에서 퀴즈만 바꿔도 됩니다','도감의 글과 그림은 그대로 두고 문제를 푸는 부분만 Flutter로 만들 수 있습니다. 기존 웹페이지에 퀴즈가 들어갈 자리를 정하고 그 안에 Flutter 화면을 띄웁니다. 처음부터 새로 만드는 도감이라면 목록과 카드를 같은 코드로 작성해 아이폰과 Android, 웹에 내보냅니다.'],
   ['첫 카드가 보일 때까지 받은 양을 잽니다','웹 빌드는 브라우저에서 실행할 파일을 만드는 일입니다. `flutter build web --wasm`으로 만들면 WebAssembly를 실행하지 않는 브라우저를 위한 파일도 생깁니다. 폴더의 파일 크기를 모두 더하면 학생이 실제로 받은 양을 알 수 없습니다. Chrome 개발자 도구의 Network에서 **Disable cache**를 켜고 처음부터 다시 엽니다. 같은 카드가 보이면 아래쪽에서 압축을 푼 크기와 실제 전송량을 구분해 읽습니다.'],
   ['크롬북에서는 배포 경로를 먼저 정합니다','크롬북에서 웹 주소로 열 수 있다면 먼저 학생 계정으로 첫 카드를 띄워 봅니다. Android 앱을 설치하려면 학교에서 Google Play를 허용하는지 확인합니다. 직접 Google Play에 앱을 올릴 때는 앱에 서명해야 하며, 개발자 계정을 등록할 때 **미화 25달러**를 한 번 냅니다.']
  ],
  prompt:'유물 카드를 누르면 설명과 문제가 나오는 도감을 Flutter로 만들어 주십시오. 기본 웹 빌드와 --wasm 빌드에 같은 그림을 씁니다. 크롬북에서 각각 처음 열 때 받은 렌더러 파일 이름과 전송량을 기록합니다. 좁은 창에서 긴 유물 이름도 끝까지 읽히는지 확인해 주십시오.',
  refs:[
   ['Flutter: 안정판 목록 (영어)','https://docs.flutter.dev/install/archive'],
   ['Flutter: 실행 방식별 기본 렌더러 (영어)','https://raw.githubusercontent.com/flutter/flutter/3.50.4/packages/flutter_tools/lib/src/web/compile.dart'],
   ['Flutter: WebAssembly와 브라우저 조건 (영어)','https://docs.flutter.dev/platform-integration/web/wasm'],
   ['Google: Chrome에서 첫 전송량 재기 (영어)','https://developer.chrome.com/docs/devtools/network/reference/'],
   ['Flutter: Android 앱의 ChromeOS 검사 (영어)','https://docs.flutter.dev/platform-integration/android/chromeos'],
   ['Google: 학교 크롬북의 앱 설치 제한 (영어)','https://support.google.com/chromebook/answer/7021273?hl=en'],
   ['Google: Play Console 등록비 (영어)','https://support.google.com/googleplay/android-developer/answer/6112435?hl=en'],
   ['Flutter: 기존 웹페이지에 화면 넣기 (영어)','https://docs.flutter.dev/platform-integration/web/embedding-flutter-web']
  ],
  next:['flame','pwa','tauri']
 },
 flame:{
  lead:'Flame은 Flutter 앱에 실시간 게임을 넣는 도구입니다. 학생이 손을 떼도 단어 풍선이 계속 떨어지는 장면에 어울립니다.',
  fit:'바구니로 정답 풍선을 받는 순간을 판정할 때 씁니다. 풍선과 바구니는 Flame이 움직이고 점수판은 Flutter로 만들어 그 위에 올립니다.',
  risk:'낱말 카드를 누를 때만 답을 보여 준다면 매 순간 위치를 계산할 일이 없습니다. 기존 Flutter 화면에 카드와 버튼을 둡니다.',
  essay:[
   ['게임을 넣기 전에 Flutter 판을 봅니다','Flame 1.38.2를 쓰려면 **Flutter 3.41.0 이상**이 필요합니다. Flutter와 함께 쓰는 프로그래밍 언어인 Dart도 3.11.0 이상, 4.0.0 미만이어야 합니다. 예전에 만든 퀴즈 앱이라면 두 번호를 먼저 확인합니다.'],
   ['멈춤 메뉴를 띄울 때 풍선도 멈춥니다','물체의 위치를 바꾸고 화면을 다시 그리는 과정을 게임 루프라고 합니다. 게임을 담는 화면 부품인 `GameWidget` 위에 일시정지 메뉴를 띄울 때는 `pauseEngine`으로 게임 루프도 멈춥니다. 다른 앱으로 전환할 때 자동으로 멈추는 기능은 문서상 Android와 iOS에서만 작동합니다. 웹에서는 다른 탭에 다녀온 뒤 풍선 위치를 확인합니다.']
  ],
  prompt:'기존 Flutter 퀴즈에 Flame으로 단어 풍선 받기를 넣어 주십시오. 정답 풍선이 처음 닿을 때 바구니 쪽에서만 점수를 올립니다. 닿은 채로 두어도 점수가 한 번만 오르는지 확인합니다. 멈춤 메뉴가 보이는 동안 풍선이 같은 자리에 있어야 합니다.',
  refs:[
   ['pub.dev: Flame 안정판과 개발판 (영어)','https://pub.dev/packages/flame/versions'],
   ['Flame: Flutter와 Dart 요구 조건 (영어)','https://pub.dev/packages/flame/versions/1.38.2/pubspec'],
   ['Flame: 게임 루프와 앱 전환 (영어)','https://docs.flame-engine.org/latest/flame/game.html'],
   ['Flutter: 카드 게임과 실시간 게임 (영어)','https://docs.flutter.dev/resources/games-toolkit'],
   ['Flame: 게임 위에 Flutter 화면 올리기 (영어)','https://pub.dev/documentation/flame/1.38.2/game/GameWidget-class.html'],
   ['Flame: 접촉하는 동안 호출되는 함수 (영어)','https://pub.dev/documentation/flame/1.38.2/collisions/CollisionCallbacks/onCollision.html'],
   ['Flame: 접촉을 시작할 때 호출되는 함수 (영어)','https://pub.dev/documentation/flame/1.38.2/collisions/CollisionCallbacks/onCollisionStart.html'],
   ['Flame: 게임 일시정지 (영어)','https://pub.dev/documentation/flame/1.38.2/game/FlameGame/pauseEngine.html']
  ],
  next:['flutter','pwa','tauri']
 },
 reactnative:{
  lead:'React 문법으로 iOS와 Android의 기본 화면 요소를 조합하는 모바일 앱 도구입니다. 웹의 HTML과 CSS를 그대로 옮길 수는 없습니다.',
  fit:'React로 탐방 사진과 점수를 Android와 iOS의 기본 화면 요소에 표시할 때 고릅니다. 기기 기능과 화면 이동에 쓸 라이브러리를 직접 조합해야 한다면 프레임워크 없이 시작할 수 있습니다.',
  risk:'이미 완성한 웹 게임을 그대로 모바일 앱으로 옮기려면 Capacitor가 바꿀 곳이 적습니다. 새 모바일 앱을 처음 만든다면 공식 문서가 권하는 Expo부터 시작하는 편이 준비할 일이 적습니다.',
  essay:[
   ['새 구조가 유일한 실행 방식입니다','React Native는 0.76에서 새 구조(New Architecture)를 기본으로 쓰기 시작했습니다. **0.82부터는 새 구조로만 실행**합니다. Android의 `newArchEnabled=false`와 iOS의 `RCT_NEW_ARCH_ENABLED=0`은 무시됩니다. 옛 라이브러리도 호환될 수 있으므로 실제로 쓸 기능을 시험한 뒤 교체를 결정합니다.'],
   ['학교 PC의 Node.js 판부터 확인합니다','React Native 0.89.1에서 Node.js 22 계열은 **22.13.0부터**, 24 계열은 24.3.0부터 쓸 수 있습니다. 26 이상도 지원합니다. 0.89부터 Mac에서 Community CLI로 새 프로젝트를 만들면 iOS 라이브러리를 Swift Package Manager로 관리합니다. 기존 CocoaPods 프로젝트는 그대로 쓸 수 있습니다. Android의 대상 API 수준인 `targetSdk`는 37입니다.'],
   ['웹 React와 다른 배치 규칙을 맞춥니다','`View`와 `Text`는 각 운영체제의 기본 화면 요소로 표시됩니다. `flexDirection`의 기본값은 **`column`**입니다. `alignContent`는 `flex-start`, `flexShrink`는 `0`으로 시작합니다. 버튼을 나란히 놓으려면 버튼을 묶은 `View`에 `row`를 지정합니다. 긴 사진 목록에는 항목이 화면에 나타나기 전에 필요한 만큼 그리는 `FlatList`를 씁니다.']
  ],
  prompt:'React Native 0.89.1로 현장 탐방 기록 앱을 만들어 주십시오. 웹과 채점 함수를 공유하고 글자와 점수는 모두 Text 안에 넣습니다. 버튼을 묶은 View는 flexDirection을 row로 설정합니다. 탐방 목록은 FlatList로 만들고 원격 Image에는 width와 height를 지정합니다. 촬영 권한을 거절해도 사진 없이 다음 장소로 넘어가는지 확인하는 방법을 적어 주십시오.',
  refs:[
   ['React Native: 0.89.1 배포 기록 (영어)','https://github.com/react/react-native/releases/tag/v0.89.1'],
   ['React Native: 0.89 주요 변경과 SwiftPM 기본값 (영어)','https://reactnative.dev/blog/2026/12/09/react-native-0.89'],
   ['React Native: 0.82 새 구조 전용 전환 (영어)','https://reactnative.dev/blog/2025/10/08/react-native-0.82'],
   ['React Native: Metro 포트 충돌 해결 (영어)','https://reactnative.dev/docs/0.89/troubleshooting'],
   ['React Native: 0.89.1의 Node.js 지원 범위 (영어)','https://github.com/react/react-native/blob/v0.89.1/packages/react-native/package.json'],
   ['React Native: Text 규칙 (영어)','https://reactnative.dev/docs/text'],
   ['React Native: Flexbox 기본값 (영어)','https://reactnative.dev/docs/flexbox'],
   ['React Native: 원격 이미지와 크기 지정 (영어)','https://reactnative.dev/docs/images']
  ],
  next:['expo','capacitor','flutter']
 },
 expo:{
  lead:'React Native 앱을 만들고 시험하며 설치 파일까지 묶는 프레임워크입니다. 무료 클라우드 빌드는 월 Android 15회와 iOS 15회입니다.',
  fit:'Mac이 없어도 React Native 앱을 클라우드에서 Android와 iOS용으로 빌드할 수 있습니다. 이 방식으로 만든 개발용 앱을 실제 iPhone에 설치하려면 Apple Developer Program 가입이 필요합니다.',
  risk:'완성된 웹 게임을 앱에 담으려면 Capacitor를 먼저 검토합니다. 학생에게 교사 계정을 알려 주는 대신 학생이 Expo에 로그인할 필요가 없는 웹앱으로 나눕니다.',
  essay:[
   ['SDK 58에 맞는 패키지를 고릅니다','iOS 27에 맞춰 나온 **Expo SDK 58**에는 React Native 0.88이 들어 있습니다. 패키지를 추가할 때 `npx expo install`을 쓰면 가능한 경우 프로젝트에 맞는 판을 고릅니다. Expo와 Expo SDK는 무료 오픈소스입니다. 클라우드 서비스인 Expo Services에는 무료 한도와 유료 요금제가 있습니다.'],
   ['Expo Go에 없는 기능은 개발용 앱으로 시험합니다','Expo Go는 기기 기능을 미리 담아 둔 연습용 앱입니다. `expo-camera`는 Expo Go에 포함돼 있어 별도 빌드 없이 카메라를 시험할 수 있습니다. 앱 이름이나 아이콘을 바꾸거나 **새 기기 기능**을 추가하려면 `expo-dev-client`를 넣은 개발용 앱을 만듭니다. 실제 iPhone에서 Expo Go로 개발 서버를 열 때는 컴퓨터와 같은 Expo 계정으로 로그인합니다.'],
   ['문구만 고칠 때와 앱을 다시 만들 때를 구분합니다','EAS Build와 EAS Update의 이름은 Expo Build와 Expo Update로 바뀌었지만 `eas` 명령과 `eas.json`은 그대로입니다. **Expo Update**를 설정한 앱에는 기존 앱과 호환되는 글자나 화면 배치 수정을 무선으로 보낼 수 있습니다. 앱 스토어 정책은 그대로 적용됩니다. 기기 권한이나 네이티브 코드, Expo SDK를 바꾸면 새 앱을 빌드합니다. Google Play 개발자 등록비는 1회 25달러, Apple Developer Program 기본 회비는 연 99달러입니다. Apple 회비는 지역에 따라 다르고 자격을 갖춘 기관은 면제를 신청할 수 있습니다.']
  ],
  prompt:'Expo SDK 58로 카드 퀴즈 앱을 만들어 주십시오. npx expo install로 패키지를 설치하고 Expo Go에서 쓸 수 있는지 확인합니다. 카메라 권한을 거절해도 글자로 답을 고를 수 있게 합니다. 기기 권한 설정이나 네이티브 코드를 바꿨다면 expo-dev-client를 넣어 다시 빌드하고 설치하는 절차를 적습니다. 문제 문구만 고칠 때는 npx expo start로 변경을 확인하는 방법을 적어 주십시오.',
  refs:[
   ['Expo: SDK 58 출시 안내 (영어)','https://expo.dev/changelog/sdk-58'],
   ['Expo: 요금제와 무료 빌드 한도 (영어)','https://expo.dev/pricing'],
   ['Expo: 무료 한도 초과와 결제 FAQ (영어)','https://docs.expo.dev/billing/faq/'],
   ['Expo: 개발용 빌드와 Expo Go 차이 (영어)','https://docs.expo.dev/develop/development-builds/faq/'],
   ['Expo: 실기 iOS Expo Go 로그인 필수 공지 (영어)','https://expo.dev/changelog/expo-go-57-login'],
   ['Expo: 무선 업데이트 사용량과 설치본 계산 (영어)','https://docs.expo.dev/billing/usage-based-pricing/'],
   ['Expo: Expo Update 무선 업데이트 안내 (영어)','https://docs.expo.dev/eas-update/introduction/'],
   ['Expo: 서비스 약관의 연령과 계정 공유 제한 (영어)','https://expo.dev/terms']
  ],
  next:['reactnative','flutter','pwa']
 },
 kmp:{
  lead:'점수 계산 같은 공통 코드를 Kotlin으로 한 번 써서 여러 운영체제에 나누는 기술입니다. 대상마다 안정 단계가 다릅니다.',
  fit:'Android와 iPad 앱의 화면은 각 운영체제 도구로 유지하고, 동점 처리와 채점 규칙만 한곳에서 관리할 때 고릅니다. 원하면 Compose Multiplatform으로 모바일과 데스크톱 화면까지 공유할 수 있습니다.',
  risk:'크롬북에서 웹 화면까지 공유하려면 Compose Multiplatform의 웹 지원이 아직 베타라는 점을 고려합니다. 모바일과 웹에 같은 화면을 내보낼 새 앱이라면 Flutter도 비교합니다.',
  essay:[
   ['웹에서는 공통 코드와 화면의 지원 단계가 다릅니다','Kotlin을 웹에서 실행할 수 있게 해 주는 **Kotlin/Wasm은 2.5.0부터 안정판**입니다. 같은 기술로 웹 화면을 그리는 Compose Multiplatform은 아직 베타입니다. 크롬북에서도 같은 화면을 쓸 계획이라면 학교 기기에서 긴 문제 목록을 넘기고 답을 입력해 봅니다.'],
   ['iOS 시험에 쓸 Mac을 먼저 확보합니다','iOS 앱을 직접 빌드하려면 **Xcode가 설치된 Mac**이 필요합니다. Xcode를 한 번 열어 초기 설정을 마칩니다. Kotlin 2.5.0 호환 표에는 Xcode 27.0이 실려 있습니다. 기존 프로젝트에서 `androidTarget` 경고가 뜨면 Android 공유 모듈의 플러그인과 설정을 함께 바꿉니다.']
  ],
  prompt:'Kotlin 2.5.0으로 Android와 iOS가 공유할 채점 모듈을 만들어 주십시오. 공통 코드 폴더인 commonMain에서 점수가 높을수록, 동점이면 제출이 빠를수록 앞에 둡니다. 두 값이 모두 같으면 같은 순위로 둡니다. 공유 모듈에는 com.android.kotlin.multiplatform.library 플러그인과 android 블록을 씁니다. 두 기기에서 같은 표본으로 동점 순위까지 일치하는지 시험해 주십시오.',
  refs:[
   ['JetBrains: Kotlin 2.5.0 배포 기록 (영어)','https://github.com/JetBrains/kotlin/releases/tag/v2.5.0'],
   ['Kotlin: 플랫폼별 안정 단계 표 (영어)','https://kotlinlang.org/docs/multiplatform/supported-platforms.html'],
   ['Kotlin: 구성 요소별 안정 단계 (영어)','https://kotlinlang.org/docs/components-stability.html'],
   ['Kotlin: 빠른 시작과 Mac·Xcode 요건 (영어)','https://kotlinlang.org/docs/multiplatform/quickstart.html'],
   ['Kotlin: 2.5.0 호환 표와 Android 플러그인 전환 (영어)','https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html'],
   ['Kotlin: expect와 actual 선언 규칙 (영어)','https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html'],
   ['JetBrains: Kotlin 2.5.0의 Wasm 안정판 전환 (영어)','https://kotlinlang.org/docs/whatsnew25.html'],
   ['JetBrains: 웹 화면 공유와 Compose 지원 단계 (영어)','https://kotlinlang.org/docs/multiplatform/faq.html']
  ],
  next:['flutter','swiftui','jetpack']
 },
 maui:{
  lead:'C#과 화면을 정의하는 XAML로 모바일과 데스크톱 앱을 함께 만드는 Microsoft 도구입니다. .NET과 .NET MAUI의 지원 종료일은 따로 확인합니다.',
  fit:'기존 C# 채점 규칙을 재사용해 Android, iOS, macOS, Windows 앱을 한 프로젝트에서 관리할 때 고릅니다. Windows 배포는 MSIX 패키지나 일반 실행 파일 폴더 중 고를 수 있습니다.',
  risk:'지원 기간이 지난 판을 계속 써야 하는 환경이라면 업데이트 일정을 먼저 확인합니다. Windows 교실 PC에만 배포한다면 Windows용 화면 도구인 WinUI 3도 비교합니다.',
  essay:[
   ['앱에 쓰는 .NET MAUI의 지원 종료일을 봅니다','.NET MAUI는 Xcode와 Android 개발 도구의 변화에 맞춰 별도의 지원 일정을 둡니다. 다음 주 버전이 나온 뒤에도 기존 판을 **최소 6개월** 지원합니다. .NET MAUI 10으로 만든 앱을 다음 학년에도 쓴다면 2027년 5월 11일 전에 새 판을 시험합니다. Microsoft 기술 지원을 받으려면 해당 판의 최신 패치도 적용합니다.'],
   ['학교 iPhone에서 쓸 수 있는지 확인합니다','.NET 11용 일반 앱에는 Android 7.0(API 24), iOS 15.0, macOS 14, Windows 10 버전 1809 이상이 필요합니다. Windows 11도 지원합니다. 웹 화면을 담는 Blazor 앱은 **iOS 16.4 이상**과 최신 웹 표시 구성 요소가 필요합니다. Windows의 Visual Studio에서 iOS 앱을 빌드하려면 Xcode가 설치된 Mac을 네트워크로 연결합니다.']
  ],
  prompt:'.NET MAUI 11로 키보드와 터치로 점수를 입력하는 화면을 만들어 주십시오. 잘못 입력한 값은 남겨 두고 옆에 오류를 표시합니다. 채점 규칙은 공유 C# 클래스에 둡니다. Windows와 Android에서 같은 입력에 같은 결과가 나오는지 시험합니다. Windows용 앱은 MSIX 없이 폴더로 내보내고 다른 PC에서 실행하는 데 필요한 파일과 도구를 알려 주십시오.',
  refs:[
   ['Microsoft: .NET MAUI 지원 정책과 종료일 (영어)','https://dotnet.microsoft.com/en-us/platform/support/policy/maui'],
   ['Microsoft: .NET MAUI 개요와 CoreCLR 기본값 (영어)','https://learn.microsoft.com/en-us/dotnet/maui/what-is-maui?view=net-maui-11.0'],
   ['Microsoft: 지원 플랫폼과 최소 운영체제 판 (영어)','https://learn.microsoft.com/en-us/dotnet/maui/supported-platforms?view=net-maui-11.0'],
   ['Microsoft: 알려진 문제와 워크로드 충돌 해결 (영어)','https://learn.microsoft.com/en-us/dotnet/maui/troubleshooting?view=net-maui-11.0'],
   ['Microsoft: Windows에서 iOS 빌드를 위한 Pair to Mac (영어)','https://learn.microsoft.com/en-us/dotnet/maui/ios/pair-to-mac?view=net-maui-11.0'],
   ['Microsoft: Windows용 MSIX 및 unpackaged 배포 (영어)','https://learn.microsoft.com/en-us/dotnet/maui/windows/deployment/overview?view=net-maui-11.0'],
   ['Microsoft: Windows 데스크톱용 WinUI 3 (영어)','https://learn.microsoft.com/en-us/windows/apps/winui/winui3/']
  ],
  next:['swiftui','winui','flutter']
 },
 swiftui:{
  lead:'Swift로 iPad와 Mac 같은 Apple 기기의 화면을 만드는 도구입니다. iPad만 있어도 Swift Playgrounds에서 앱을 만들 수 있습니다.',
  fit:'교실 iPad에서 자료를 넘기고 Mac에서 여러 창으로 같은 자료를 띄우는 Apple 전용 수업 도구에 맞습니다. Xcode에서 바로 화면을 미리 보며 수정할 수 있습니다.',
  risk:'Android 휴대전화나 크롬북에서도 같은 자료를 보려면 별도 화면을 만들어야 합니다. 학생 기기가 여러 종류라면 브라우저에서 열 수 있는 웹앱을 먼저 검토합니다.',
  essay:[
   ['수업용 iPad의 운영체제부터 확인합니다','Swift 6.4가 들어 있는 Xcode 27.3은 macOS Tahoe 26.6 이상이 설치된 Mac에서 실행됩니다. 이 도구로 만든 앱의 배포 대상은 **iPadOS 15부터** 지정할 수 있습니다. 자료 변경을 화면에 반영하는 Observation 기능은 iPadOS 17과 macOS 14부터 지원합니다. 이전 기기도 쓴다면 이 기능에 의존하지 않도록 요청합니다.'],
   ['개인 기기 시험과 학급 배포는 가입 조건이 다릅니다','Xcode에서 Apple Account로 로그인하면 유료 가입 없이 개인 기기에 앱을 설치해 시험할 수 있습니다. TestFlight로 시험판을 나누거나 App Store에 올리려면 Apple Developer Program에 가입합니다. 기본 회비는 **연 99달러**이며 지역에 따라 다릅니다. 공인 교육기관 법인은 판매 관련 요건 등을 갖추면 면제를 신청할 수 있습니다. 교사 개인은 면제 대상에서 제외됩니다.']
  ],
  prompt:'Xcode 27.3과 SwiftUI로 iPad와 Mac에서 쓸 자료 뷰어를 만들어 주십시오. 목록과 본문의 현재 쪽은 두 화면을 감싼 부모의 @State 한 곳에만 보관합니다. 쪽을 바꾸는 자식 화면은 @Binding으로 연결합니다. 목록을 접었다 펼쳐도 읽던 쪽이 유지되고 본문에서 쪽을 넘기면 목록 선택도 바뀌는지 시험합니다. iPadOS 17 미만인 기기를 지원해야 하면 Observation에 의존하지 않도록 합니다.',
  refs:[
   ['Apple: iPad에서 SwiftUI 앱 만들기 (영어)','https://developer.apple.com/documentation/swift-playgrounds'],
   ['Apple: Xcode 27.3의 지원 환경과 배포 대상 (영어)','https://developer.apple.com/xcode/system-requirements'],
   ['Apple: Xcode 27.3 출시일 목록 (영어)','https://developer.apple.com/news/releases/'],
   ['Apple: App Store Connect 최소 SDK·OS 요건 (영어)','https://developer.apple.com/support/upcoming-requirements/'],
   ['Apple: Apple Developer Program 가입과 연회비 (영어)','https://developer.apple.com/programs/enroll/'],
   ['Apple: 공인 교육기관 연회비 면제 자격 (영어)','https://developer.apple.com/help/account/membership/fee-waivers/'],
   ['Apple: TestFlight와 App Store 배포 요건 (영어)','https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases'],
   ['Apple: SwiftUI @State 선언 규칙 (영어)','https://developer.apple.com/documentation/swiftui/state']
  ],
  next:['jetpack','kmp','flutter']
 },
 jetpack:{
  lead:'Android 앱의 화면을 Kotlin으로 만드는 Google 도구입니다. Google Play 신규 개인 계정은 공개 전 비공개 시험을 거칩니다.',
  fit:'Android 휴대전화에서는 한 문제씩 보여 주고, 펼친 태블릿이나 폴더블에서는 목록과 풀이를 나란히 띄우는 전용 앱에 맞습니다. Material 3 구성 요소를 바로 쓸 수 있습니다.',
  risk:'Jetpack Compose는 Android 전용입니다. iPad나 iPhone까지 같은 코드로 화면을 공유해야 한다면 Compose Multiplatform이나 Flutter, Expo를 먼저 비교합니다.',
  essay:[
   ['화면 부품을 추가하고 제출 버튼 위치를 확인합니다','**BOM**은 함께 쓸 수 있는 Compose 라이브러리의 판을 정해 줍니다. `2026.12.00`을 선택하면 Compose UI는 2026년 12월 2일에 나온 1.13.1에 맞춰집니다. 필요한 화면 부품은 따로 추가합니다. Android 15 이상 기기에서 대상 API가 35 이상인 앱은 시스템 표시줄 뒤까지 화면을 그립니다. 화면의 기본 틀인 `Scaffold`가 알려 주는 여백을 본문에 적용합니다. 키보드가 차지하는 공간은 `WindowInsets.ime`으로 확인합니다. 답을 입력한 채로 제출 버튼을 누를 수 있어야 합니다.'],
   ['Google Play 신규 개인 계정은 12명·14일 시험을 미리 잡습니다','Google Play 개발자 계정 등록비는 계정당 25달러로 한 번만 냅니다. 2023년 11월 13일이 지난 뒤 만든 개인 계정에는 비공개 시험 요건이 있습니다. **12명 이상**이 신청 직전까지 14일 이상 연속으로 시험 등록을 유지해야 공개 출시 권한을 신청할 수 있습니다. 심사 중에 추가 시험을 요구할 수도 있습니다. 2026년 8월 31일부터 휴대전화와 태블릿용 신규 앱과 업데이트를 공개하려면 Android 16(API 36) 이상을 대상으로 지정합니다.']
  ],
  prompt:'Jetpack Compose BOM 2026.12.00을 적용하고 필요한 화면 라이브러리를 추가해 Android 퀴즈를 만들어 주십시오. 짧은 답과 문제 번호는 rememberSaveable로 보관합니다. 문제를 추가할 때는 새 목록을 만들어 상태에 넣습니다. Android 16(API 36)을 대상으로 설정하고 키보드가 열린 채로 제출 버튼을 누를 수 있게 합니다. 기기를 돌린 뒤 답이 남고 새 문제가 바로 표시되는지 확인해 주십시오.',
  refs:[
   ['Android Developers: Compose UI 1.13.1 출시 기록 (영어)','https://developer.android.com/jetpack/androidx/releases/compose-ui'],
   ['Android Developers: Compose BOM 2026.12.00 사용법 (영어)','https://developer.android.com/develop/ui/compose/bom'],
   ['Android Developers: BOM과 Compose UI 판 대응표 (영어)','https://developer.android.com/develop/ui/compose/bom/bom-mapping'],
   ['Android Developers: Compose 상태와 rememberSaveable (영어)','https://developer.android.com/develop/ui/compose/state'],
   ['Android Developers: Android 15 edge-to-edge와 WindowInsets (영어)','https://developer.android.com/develop/ui/compose/system/insets'],
   ['Google Play: 개발자 계정 등록비 25달러 (영어)','https://support.google.com/googleplay/android-developer/answer/6112435?hl=en'],
   ['Google Play: 신규 개인 계정 12명·14일 비공개 시험 (영어)','https://support.google.com/googleplay/android-developer/answer/14151465?hl=en'],
   ['Google Play: 휴대전화·태블릿 공개 앱의 대상 API 요건 (영어)','https://support.google.com/googleplay/android-developer/answer/11926878?hl=en']
  ],
  next:['kmp','swiftui','responsive']
 },
 winui:{
  lead:'Windows 10과 11용 네이티브 데스크톱 화면을 만드는 Microsoft 공식 도구입니다. 포장 방식과 런타임 배포를 함께 정해야 합니다.',
  fit:'Windows 교실 PC에서 키보드로 자료 폴더를 열고 파일을 미리 보는 전용 프로그램에 맞습니다. C#이나 C++과 XAML로 시스템 기본 창과 메뉴를 직접 구성합니다.',
  risk:'크롬북 브라우저에서 학급 자료를 열려면 웹앱을 먼저 검토합니다. macOS도 지원할 때는 C# 기반의 .NET MAUI나 웹 기술을 쓰는 Electron을 비교합니다.',
  essay:[
   ['설치 방식과 실행에 필요한 파일을 따로 정합니다','WinUI 3이 들어 있는 Windows App SDK의 안정판은 2.7.2입니다. Windows 10 버전 1809(빌드 17763) 이상과 Windows 11에서 쓸 수 있습니다. 새 앱은 기본으로 **MSIX 설치 패키지**를 만듭니다. 실행에 필요한 파일을 앱에 포함해도 학교의 설치·실행 제한은 그대로 적용됩니다.'],
   ['Microsoft Store 등록은 새 경로에서 무료입니다','Microsoft Store는 `storedeveloper.microsoft.com`에서 시작하는 새 가입 경로를 쓰면 개인과 회사 계정 모두 **등록비가 무료**입니다. Partner Center나 Visual Studio로 바로 들어가면 옛 가입 화면이 뜨므로 시작 주소를 확인합니다. 개인 계정은 정부 발행 신분증과 셀카로 본인을 확인하며, 나중에 회사 계정으로 바꿀 수 없습니다. 스토어 밖에서 서명 없는 실행 파일을 나누어 주면 SmartScreen 경고가 뜰 수 있습니다.']
  ],
  prompt:'Windows App SDK 2.7.2와 WinUI 3으로 학급 자료를 미리 보는 C# 앱을 만들어 주십시오. 키보드로 폴더를 고르고 미리 보기를 닫으면 직전 파일로 초점을 돌려줍니다. 학교에서 폴더 배포를 허용하는 경우에 쓸 수 있도록 WindowsPackageType은 None으로 지정합니다. WindowsAppSDKSelfContained와 SelfContained를 모두 true로 설정합니다. 출력 폴더 전체를 옮겨 별도 런타임이 없는 시험 PC에서 파일을 여는 방법을 적어 주십시오.',
  refs:[
   ['Microsoft: Windows App SDK 안정판 2.7.2 출시 채널 (영어)','https://learn.microsoft.com/en-us/windows/apps/windows-app-sdk/release-channels'],
   ['Microsoft: WinUI 3 개요와 Windows 10 1809 지원 (영어)','https://learn.microsoft.com/en-us/windows/apps/winui/winui3/'],
   ['Microsoft: Store 개발자 계정 무료 가입 경로와 본인 확인 (영어)','https://learn.microsoft.com/en-us/windows/apps/publish/partner-center/open-a-developer-account'],
   ['Microsoft: MSIX 포장과 패키지 ID 요건 (영어)','https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/packaging/'],
   ['Microsoft: Framework-dependent와 Self-contained 배포 (영어)','https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/deploy-overview'],
   ['Microsoft: 패키지 없는 앱과 단일 EXE 설정 (영어)','https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/unpackage-winui-app'],
   ['Microsoft: 서명 없는 실행 파일의 SmartScreen 경고 (영어)','https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation']
  ],
  next:['electron','tauri','maui']
 }
}

export const extras = {
 appbuilder:{
  kind:'service',
  depth:'B',
  quick:{free:'Lovable 월 30개·Bolt 월 100만 등',over:'생성 중단·꺼낸 코드나 Code view 수정',school:'교사 계정과 학생용 앱 조건 구분'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'Google AI Studio와 Gemini API는 만 18세 이상만 이용합니다. 만 18세 미만을 대상으로 하거나 이들이 접속할 가능성이 있는 앱에는 이 서비스를 넣을 수 없습니다.',
    src:'https://ai.google.dev/gemini-api/terms'
   }
  },
  panel:{
   title:'무료 한도는 무엇을 기준으로 셉니까',
   intro:'30명이 풀 퀴즈 한 편을 교사 혼자 만든다고 가정합니다. 아래 한도는 학생의 풀이 횟수와 별개입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['AI Studio','Starter Tier 대상 계정은 앱 10개까지 게시','학교 Google Workspace 계정은 대상에서 제외됩니다. 대상 계정이면 앱 1개가 1자리를 씁니다.'],
    ['Lovable','제작 크레딧 하루 5개, 월 30개','하루에 5개씩 쓰면 5 × 6일 = 30개입니다.'],
    ['v0','하루 메시지 7개, 신규 $5 일회성 크레딧','반 전체 의견을 한 번에 보내면 7개 중 6개가 남습니다. 신규 $5 크레딧은 갱신되지 않습니다.'],
    ['Bolt','하루 30만, 월 100만 토큰','글을 잘게 나눠 세는 단위가 토큰입니다. 30만씩 사흘 쓰면 그달에는 10만이 남습니다.'],
    ['Replit','신규 가입자는 자격이 되면 Core 3일 체험','신규 Starter 가입은 끝났습니다. 교사가 이틀을 쓰면 하루 남습니다.']
   ]
  },
  traps:[
   {
    symptom:'태블릿에서 Bolt 프로젝트를 내려받을 수 없습니다',
    cause:'모바일에서는 프로젝트 다운로드를 지원하지 않습니다.',
    fix:'컴퓨터로 옮겨 프로젝트 제목을 누르고 Download를 고릅니다.',
    verify:'ZIP을 풀어 직접 고친 문제 파일이 들어 있는지 봅니다.'
   },
   {
    symptom:'Lovable에서 제작을 마쳤는데 힌트를 볼 때마다 사용량이 늘어납니다',
    cause:'힌트를 누를 때마다 앱이 새 해설을 만들려고 AI를 호출합니다.',
    fix:'교사가 쓴 해설을 문제와 함께 저장하고 버튼은 그 글만 보여 주게 바꿉니다.',
    verify:'바꾼 내용을 다시 게시한 뒤 같은 문제에서 힌트를 여러 번 눌러 More → AI → Logs에 새 요청이 없는지 봅니다.'
   },
   {
    symptom:'Lovable 무료 작업 공간에 다음 날에도 제작 크레딧이 들어오지 않습니다',
    cause:'이번 달에 일일 제작 크레딧을 합쳐 30개 썼다면 그달에는 더 받지 못합니다.',
    fix:'남은 양과 월 사용량을 확인하고 다음 달로 수정을 미루거나 꺼내 둔 코드에서 고칩니다.',
    verify:'꺼내 둔 코드의 수정이 반영되는지 보거나 다음 달 1일 UTC 00:00 이후 크레딧이 다시 들어오는지 확인합니다.'
   }
  ]
 },
 tauri:{
  kind:'tool',
  depth:'B',
  quick:{pick:'웹 퀴즈를 PC 설치 파일로 전달',avoid:'학생 계정이 설치 프로그램을 차단',device:'WebView2 설치 여부부터 확인'},
  meta:{
   checked:'2026-12-22',
   version:{value:'2.13.1',released:'2026-12-12',src:'https://v2.tauri.app/release/tauri/'}
  },
  panel:{
   title:'교실 PC에 무엇을 함께 보낼지 정합니다',
   cols:['설치 환경','WebView2 준비','배포 전 시험'],
   rows:[
    ['이미 설치됨','기존 WebView2 사용','인터넷을 끄고 퀴즈 첫 화면을 엽니다.'],
    ['미설치 · 온라인','기본 설정으로 설치 도구 받기','학교망에서 내려받기가 끝나는지 봅니다.'],
    ['미설치 · 오프라인','`offlineInstaller` 선택','설치 파일이 **약 127 MB** 커집니다. 실제 배포할 파일의 크기를 잽니다.']
   ],
   intro:'Tauri의 Windows 설치 파일은 MSI 또는 EXE입니다. Microsoft Store에 이 형식으로 제출할 때는 배포자가 직접 서명합니다. 스토어의 무료 서명은 MSIX 형식에 적용됩니다.'
  },
  traps:[
   {
    symptom:'교사용 창에서 not allowed on window가 뜹니다',
    cause:'다른 창이나 다른 URL 묶음에는 명령이 열려 있지만 이 창 이름(`windows`)이나 출처가 맞지 않습니다.',
    fix:'오류에 나온 창 이름과 URL을 활성 권한 묶음의 `windows`·`permissions`와 맞춥니다. `tauri.conf.json`에서 권한 묶음을 직접 적었다면 교사용 묶음도 넣습니다.',
    verify:'교사용 창에서 명령이 실행되고 학생용 창에서는 거부되는지 봅니다.'
   },
   {
    symptom:'파일이 있는지 확인하면 forbidden path가 나옵니다',
    cause:'`fs:allow-exists`로 명령만 허용하고 대상 경로를 비워 두면 파일을 확인할 수 없습니다.',
    fix:'해당 권한의 `allow`에 퀴즈 파일 경로를 넣습니다.',
    verify:'퀴즈 파일은 찾되 지정하지 않은 시험 파일에는 접근을 거부해야 합니다.'
   },
   {
    symptom:'내려받은 설치 파일을 열면 Windows protected your PC가 뜹니다',
    cause:'서명이 없거나 새로 서명해 신뢰 정보가 부족한 파일에는 Windows의 보호 기능인 SmartScreen이 경고를 띄울 수 있습니다.',
    fix:'실행을 멈춥니다. 학교 담당자에게 파일의 출처와 서명을 확인받고 승인된 설치본을 사용합니다.',
    verify:'보호 설정을 그대로 둔 학생 계정에서 승인한 파일이 열리는지 확인합니다.'
   }
  ]
 },
 electron:{
  kind:'tool',
  depth:'B',
  quick:{pick:'PC마다 같은 Chromium 판으로 실행',avoid:'웹 엔진을 정기적으로 갱신하기 어려움',device:'Mac과 Windows의 단축키를 따로 시험'},
  meta:{
   checked:'2026-12-22',
   version:{value:'45.8.2',released:'2026-12-18',src:'https://releases.electronjs.org/release/v45.8.2'}
  },
  panel:{
   title:'문제 열기 버튼을 붙여도 유지할 기본값',
   cols:['창 설정','기본값','문제지에서 맡는 일'],
   rows:[
    ['Node.js 연결','`nodeIntegration` 꺼짐','화면에서 직접 파일을 읽지 않습니다.'],
    ['실행 공간 분리','`contextIsolation` 켜짐','화면과 미리 실행한 코드의 변수가 섞이지 않습니다.'],
    ['샌드박스','`sandbox` 켜짐','화면은 파일을 열어 달라고 메인 프로세스에 요청합니다.']
   ]
  },
  traps:[
   {
    symptom:'preload에 넣은 window.hello가 화면에서는 undefined로 나옵니다',
    cause:'격리가 켜져 있으면 양쪽에서 `window`라는 이름으로 서로 다른 공간을 가리킵니다.',
    fix:'두 공간을 연결하는 `contextBridge`로 화면에 필요한 함수만 공개합니다.',
    verify:'문제 열기 함수는 작동하고 공개하지 않은 변수는 여전히 보이지 않아야 합니다.'
   },
   {
    symptom:'Mac에서 쓰던 미리보기 단축키가 Windows에서는 작동하지 않습니다',
    cause:'Windows에서는 `Command`가 조합 키 역할을 하지 않습니다.',
    fix:'앱이 선택됐을 때만 동작하도록 메뉴 항목(`MenuItem`)의 `accelerator`에 `CommandOrControl`을 씁니다.',
    verify:'Mac에서 Command와 P를, Windows에서 Ctrl과 P를 눌러 같은 미리보기가 열리는지 봅니다.'
   }
  ]
 },
 pwa:{
  kind:'tool',
  depth:'A',
  quick:{pick:'기기가 다른 반에 주소 하나로 퀴즈 배포',avoid:'답안을 기기에만 오래 보관해야 할 때',device:'설치한 뒤 연결을 끊고 그림까지 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'학생이 찾을 설치 메뉴',
   cols:['기기','브라우저에서 찾을 메뉴','마지막 선택'],
   rows:[
    ['아이폰','Safari에서 Share, Add to Home Screen','Open as Web App을 켜고 Add를 누릅니다.'],
    ['Android','Chrome에서 More, Install and create shortcut','Install을 누르고 안내를 따릅니다.'],
    ['크롬북','Chrome에서 More, Cast, save, and share','Install page as app을 선택합니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'관리자가 `Web app installation by users` 정책에서 브라우저 설치를 막아 두면 학생 계정에서는 웹앱을 설치할 수 없습니다.',
    fix:'담당자에게 해당 정책과 관리자 강제 설치 여부를 확인받습니다. 주소 접속이 허용된다면 브라우저 탭에서 수업을 진행합니다.',
    verify:'학생 계정으로 주소를 열어 그림 문제를 풀 수 있는지 봅니다.'
   },
   {
    cause:'첫 화면을 저장해도 그 안에서 따로 불러오는 그림이 빠질 수 있습니다.',
    fix:'Chrome 개발자 도구의 Cache Storage에서 지도 파일을 찾습니다. 빠진 그림을 저장 목록에 넣고 온라인에서 다시 받습니다.',
    verify:'인터넷을 끊고 빈칸이던 지도를 다시 열어 지명이 보이는지 확인합니다.'
   },
   {
    cause:'새 서비스 워커가 `waiting` 상태라면 기존 탭을 새로고침하는 동안에도 구판이 남을 수 있습니다.',
    fix:'제출을 마치고 같은 퀴즈의 탭과 앱 창을 모두 닫습니다. 새 판에서도 옛 그림이 보이면 판마다 캐시 이름을 나누고 `activate`에서 이전 캐시를 지우는지 확인합니다.',
    verify:'다시 들어가 지난 단원의 지도가 새 문제에 섞이지 않는지 봅니다.'
   },
   {
    cause:'사진을 쓸 공간이 부족하면 저장 요청 자체가 실패합니다.',
    fix:'보내지 못한 사진은 보존합니다. 다시 받을 수 있는 문제 그림부터 정리해 공간을 확보한 뒤 저장을 다시 시도합니다.',
    verify:'저장한 시험 사진을 다시 열어 보고 연결한 뒤 서버의 접수 결과를 확인합니다.'
   }
  ]
 },
 capacitor:{
  kind:'tool',
  depth:'B',
  quick:{pick:'완성한 웹 게임에 기기 기능을 더할 때',avoid:'링크로 충분한 수업',device:'아이폰용 빌드에는 Mac이 필요'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'9.2.0',
    released:'2026-12-11',
    src:'https://github.com/ionic-team/capacitor/blob/main/CHANGELOG.md'
   }
  },
  trapsDetail:[
   {
    cause:'앱은 **지난번에 복사한** 웹 파일을 보여 줍니다. 저장만으로는 바뀌지 않습니다.',
    fix:'webDir이 맞는지 보고 npm run build, npx cap sync를 실행한 뒤 앱을 다시 설치합니다.',
    verify:'고친 글자가 기기 화면에 보이는지 확인합니다.'
   },
   {
    cause:'앱의 주소는 iOS에서 **capacitor://localhost**, 안드로이드에서 https://localhost입니다.',
    fix:'내가 관리하는 서버라면 이 주소를 허용 목록에 더합니다. 로그인 검사는 그대로 둡니다.',
    verify:'앱에서 내 반 자료는 읽히고 다른 반 자료는 여전히 거절되는지 봅니다.'
   },
   {
    cause:'PWA로 쓰던 **서비스 워커**가 앱과 플러그인을 잇는 코드를 가로막았습니다.',
    fix:'앱으로 실행할 때는 서비스 워커를 등록하지 않게 하고 다시 빌드해 옮깁니다.',
    verify:'앱을 지웠다 새로 설치한 뒤 같은 플러그인을 불러 봅니다.'
   }
  ],
  panel:{
   title:'준비물과 비용',
   intro:'Capacitor 9으로 만들어 스토어에 올릴 때 기준입니다. 비용은 개발자 계정마다 들고 학생 수와는 관계없습니다.',
   cols:['항목','안드로이드','아이폰과 아이패드'],
   rows:[
    ['만드는 PC','Android Studio 2026.1.4 이상','**Mac**과 Xcode 27 이상'],
    ['학생 기기','Android 8 이상','iOS 16 이상'],
    ['등록 비용','한 번 25달러','해마다 99달러'],
    ['공개 조건','새 개인 계정은 12명이 14일 시험','심사에서 웹 화면만 감싼 앱을 거절할 수 있습니다']
   ]
  }
 },
 ionic:{
  kind:'tool',
  depth:'C',
  meta:{
   checked:'2026-12-22',
   version:{
    value:'9.1.1',
    released:'2026-12-16',
    src:'https://github.com/ionic-team/ionic-framework/releases/tag/v9.1.1'
   }
  },
  scope:'웹 화면에 휴대전화용 목록과 탭을 새로 조립할 때 고릅니다.',
  traps:[
   {
    symptom:'책 정보 창을 닫은 뒤 다른 책을 눌러도 창이 다시 열리지 않습니다',
    cause:'`isOpen`은 단방향으로 연결되어 창을 닫아도 앱의 열림 값이 자동으로 `false`로 바뀌지 않습니다.',
    fix:'창이 닫혔다는 `didDismiss` 알림이 오면 앱에서 열림 값을 `false`로 돌립니다.',
    verify:'창을 닫고 다른 책을 눌렀을 때 상세 창이 다시 열리며 새로 고른 책의 제목이 떠야 합니다.'
   }
  ]
 },
 flutter:{
  kind:'tool',
  depth:'B',
  quick:{pick:'여러 기기에서 쓸 카드 퀴즈를 새로 제작',avoid:'완성한 웹 도감을 휴대전화 앱으로 옮길 때',device:'크롬북의 Google Play 허용 여부 확인'},
  meta:{
   checked:'2026-12-22',
   version:{value:'3.50.4',released:'2026-12-21',src:'https://docs.flutter.dev/install/archive'}
  },
  panel:{
   title:'브라우저가 화면을 그리는 방식',
   intro:'화면을 그리는 프로그램을 렌더러라고 합니다. WebAssembly는 브라우저가 실행할 수 있는 코드 형식이며 빌드 명령에서 `--wasm`으로 고릅니다.',
   cols:['웹 빌드','실행 코드','기본 렌더러'],
   rows:[
    ['기본 설정','JavaScript','CanvasKit으로 그립니다.'],
    ['--wasm','WebAssembly가 선택된 경우','Skwasm으로 그립니다.'],
    ['--wasm','Chrome 137 미만 · Safari와 Firefox 기본값','JavaScript와 CanvasKit으로 실행합니다.']
   ]
  },
  traps:[
   {
    symptom:'학교 크롬북에서 Google Play를 추가할 수 없습니다',
    cause:'학교에서 관리하는 계정이나 기기는 Android 앱을 내려받을 수 없을 때가 있습니다.',
    fix:'담당자에게 설치 정책을 확인합니다. 수업 사이트 접속이 허용되면 도감의 웹 주소를 배포합니다.',
    verify:'학생 계정으로 Chrome을 열고 카드 선택부터 문제 풀이까지 해 봅니다.'
   },
   {
    symptom:'앱 검사에서 unsupported_chrome_os_hardware가 나옵니다',
    cause:'앱에 필요한 장치를 적은 `AndroidManifest.xml`에 ChromeOS가 지원하지 않는 장치가 들어 있습니다.',
    fix:'경고가 가리킨 줄을 봅니다. 해당 장치 없이도 도감을 쓸 수 있을 때만 필수 선언을 빼거나 `required="false"`를 넣습니다.',
    verify:'`chrome-os-manifest-checks`를 켜고 `flutter analyze`를 실행합니다. 경고가 사라지면 장치가 없는 기기에서 해당 화면을 엽니다.'
   },
   {
    symptom:'디버그 실행 화면에서 유물 이름 옆에 검정과 노랑 줄무늬가 보입니다',
    cause:'디버그 모드에서 가로로 나란히 놓은 그림과 글이 창 너비를 넘으면 줄무늬 경고가 뜹니다.',
    fix:'가로줄인 `Row` 안에서 글을 묶은 `Column`을 `Expanded`로 감싸 남은 폭에 맞춥니다.',
    verify:'창을 좁혀도 제목이 다음 줄로 이어지고 줄무늬가 사라지는지 봅니다.'
   }
  ]
 },
 flame:{
  kind:'tool',
  depth:'C',
  meta:{
   checked:'2026-12-22',
   version:{value:'1.38.2',released:'2026-08-27',src:'https://pub.dev/packages/flame/versions'}
  },
  scope:'물체가 계속 움직이고 서로 닿는 순간에 규칙을 적용하는 미니게임에 씁니다.',
  traps:[
   {
    symptom:'풍선 하나가 바구니에 걸려 있는 동안 점수가 계속 오릅니다',
    cause:'`onCollision`에 채점을 넣으면 두 물체가 닿아 있는 동안 위치를 갱신할 때마다 점수를 더합니다.',
    fix:'바구니가 풍선에 처음 닿을 때 실행하는 `onCollisionStart`로 채점을 옮깁니다. 풍선 쪽에서는 점수를 더하지 않습니다.',
    verify:'정답 풍선을 바구니에 붙여 둡니다. 계속 닿아 있어도 점수는 한 번만 올라야 합니다.'
   }
  ]
 },
 reactnative:{
  kind:'tool',
  depth:'B',
  quick:{pick:'React로 네이티브 모바일 앱 제작',avoid:'완성된 HTML 웹 게임을 그대로 옮김',device:'Android Studio 또는 Xcode 준비'},
  meta:{
   checked:'2026-12-22',
   version:{value:'0.89.1',released:'2026-12-15',src:'https://github.com/react/react-native/releases/tag/v0.89.1'}
  },
  clinic:{
   mode:'request',
   title:'React Native 앱 요청문 고치기',
   intro:'웹 퀴즈를 앱으로 옮길 때 **공유할 계산과 다시 만들 화면**을 나눠 요청합니다.',
   cases:[
    {
     label:'웹 React 퀴즈 옮기기',
     bad:'웹 React로 만든 퀴즈 화면을 그대로 React Native 앱으로 옮겨 주십시오.',
     bugs:['웹의 `div`와 `p`를 그대로 쓸 수 없습니다. `View` 바로 아래에 글자를 넣으면 **오류**가 납니다.','원격 사진에 `width`와 `height`를 빼먹어 화면이 비어 보입니다.'],
     good:'웹 퀴즈의 채점 함수를 재사용하고 HTML 요소는 View, Text, FlatList로 바꿔 주십시오. 안내 문구와 점수는 모두 Text 안에 넣습니다. 가로로 놓을 버튼을 묶은 View에는 flexDirection을 row로 지정합니다. 원격 Image마다 width와 height를 정하고 같은 답안으로 웹과 앱의 점수를 비교합니다.',
     verify:['웹과 앱에 같은 답안을 넣었을 때 점수가 똑같은지 봅니다.','서버 사진이 지정한 크기로 보이고 글자 오류가 없는지 확인합니다.'],
     whyTitle:'왜 웹 화면 코드를 바로 가져올 수 없습니까?',
     whyBody:'React Native는 HTML 대신 Android와 iOS의 **기본 화면 요소**를 생성합니다. 계산 코드는 옮기되 화면 부품은 모바일 규칙에 맞게 다시 씁니다.'
    },
    {
     label:'탐방 사진 목록과 옛 패키지',
     bad:'탐방 사진 목록을 ScrollView로 만들고 옛 패키지가 안 되면 Legacy Architecture로 돌려 주십시오.',
     bugs:['React Native 0.82부터 **Legacy Architecture 전환 설정은 무시**됩니다.','`ScrollView`는 사진을 한꺼번에 그리므로 목록이 길면 첫 화면이 늦게 열릴 수 있습니다.'],
     good:'탐방 사진 목록을 FlatList로 만들어 주십시오. 옛 구조로 전환하는 설정을 넣지 않습니다. 기존 사진 패키지로 Android와 iOS에서 빌드하고 사진이 뜨는지 확인합니다. 새 구조와 호환되지 않으면 호환되는 패키지로 교체해 같은 시험을 반복합니다.',
     verify:['시험 사진 50장을 넣고 끝까지 내린 뒤 처음으로 돌아와도 사진이 빠지지 않는지 봅니다.','Android와 iOS 모두 새 구조 그대로 빌드되는지 확인합니다.'],
     whyTitle:'왜 옛 구조 우회 설정이 통하지 않습니까?',
     whyBody:'0.82부터는 `newArchEnabled=false`를 넣어도 새 구조로 실행됩니다. **빌드와 사진 표시**를 모두 시험해야 패키지를 계속 쓸 수 있는지 알 수 있습니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'View에 안내 문구를 바로 넣자 화면에 오류가 뜹니다',
    cause:'React Native는 웹과 달리 문자열을 `View` 바로 아래에 둘 수 없고 반드시 **`Text`**로 감싸야 합니다.',
    fix:'안내 문구와 점수를 `Text`로 감싸고 그 요소를 `View` 안에 넣습니다.',
    verify:'안내 문구가 바뀌는 모든 화면 상태를 열어 예외가 나지 않는지 확인합니다.'
   },
   {
    symptom:'서버 주소로 불러온 사진이 오류도 없이 빈 공간으로 남습니다',
    cause:'원격 주소 이미지나 `data:` URI 이미지는 로컬 정적 이미지와 달리 **너비와 높이**가 자동으로 잡히지 않습니다.',
    fix:'`Image`의 `style`에 `width`와 `height`를 직접 적고, iOS에서는 `https` 주소를 씁니다.',
    verify:'실제 기기에서 서버 사진이 정한 크기로 나오는지 확인합니다.'
   },
   {
    symptom:'개발 서버를 켤 때 8081 포트가 이미 사용 중이라는 오류가 뜹니다',
    cause:'JavaScript 묶음 도구인 Metro 번들러의 기본 포트 **`8081`**을 다른 프로세스가 차지했습니다.',
    fix:'프로젝트 폴더에서 `npm start -- --port=8088`로 Metro를 엽니다. 앱이 JavaScript를 받아 오는 포트도 `8088`로 맞춥니다.',
    verify:'앱을 다시 열고 화면 문구를 고쳐 저장합니다. 새 포트에서 바꾼 문구가 기기에 표시되는지 봅니다.'
   }
  ]
 },
 expo:{
  kind:'tool',
  depth:'B',
  quick:{pick:'Mac 없이 iOS·Android 클라우드 빌드',avoid:'학생이 교사 계정으로 Expo Go 사용',device:'iPhone과 PC의 Expo 계정 일치'},
  meta:{
   checked:'2026-12-22',
   version:{value:'SDK 58',released:'2026-10-15',src:'https://expo.dev/changelog/sdk-58'},
   notice:{
    kind:'age',
    text:'Expo 서비스 이용자는 **만 16세 이상**이어야 합니다. 거주지의 법정 성년 연령이 더 높으면 그 기준을 따릅니다. 교사 계정을 학생과 공유할 수 없습니다.',
    src:'https://expo.dev/terms'
   }
  },
  panel:{
   title:'Expo Services 무료 요금제 한도',
   rail:'무료 한도',
   intro:'교사 한 명이 4주 동안 매주 Android용과 iOS용을 각각 2회 빌드합니다. 30명씩 6개 반이 각자 기기 한 대에 한 번 설치하고 그달에 무선 업데이트를 받습니다.',
   cols:['항목','무료 한도','수업에서는'],
   rows:[
    ['클라우드 빌드','월 Android 15회 · iOS 15회','2회 × 4주 = 운영체제별 8회입니다. 그달에 다른 빌드가 없으면 각각 7회가 남습니다.'],
    ['빌드 대기열','낮은 우선순위 대기열','혼잡 시간대에는 **90분 이상** 기다릴 수 있어 수업 하루 전에 빌드합니다.'],
    ['빌드 제한 시간','빌드당 45분','45분을 넘겨 중단되면 대기 시간과 실제 빌드 시간을 나눠 봅니다.'],
    ['무선 업데이트','월 1,000 MAU(업데이트를 받은 설치본 수)','30명 × 6개 반 = 180개로 한도의 **18%**입니다. 같은 설치본이 여러 번 받아도 한 번만 셉니다.'],
    ['무료 빌드 소진','초과 과금 없음','다음 달 1일에 한도가 돌아옵니다. 그전에는 학교 PC에 개발 도구가 있으면 직접 빌드할 수 있습니다.']
   ]
  },
  traps:[
   {
    symptom:'Expo Go에서 새로 추가한 기기 기능을 누르자 오류가 뜹니다',
    cause:'Expo Go에는 미리 넣은 네이티브 코드만 들어 있어 **없는 네이티브 모듈**은 호출하는 순간 실패합니다.',
    fix:'`npx expo install expo-dev-client`를 실행합니다. 새 모듈을 포함한 개발용 앱을 빌드해 설치하고 Expo Go 대신 그 앱에서 엽니다.',
    verify:'개발용 빌드에서 새 모듈 기능이 오류 없이 동작하고, 글자 수정은 재빌드 없이 반영되는지 봅니다.'
   },
   {
    symptom:'개발용 빌드에 새 네이티브 패키지를 추가했는데 기능이 작동하지 않습니다',
    cause:'JavaScript만 다시 불러와서는 `expo-secure-store` 같은 새 패키지의 **네이티브 코드**가 설치된 앱에 들어가지 않습니다.',
    fix:'설치된 앱에 없는 네이티브 코드를 추가했다면 개발용 앱을 다시 빌드해 기기에 설치합니다.',
    verify:'새로 설치한 앱에서 같은 기능을 다시 실행해 기대한 결과가 나오는지 봅니다.'
   },
   {
    symptom:'학교 무선망에서 QR 코드를 찍어도 개발 서버에 연결되지 않습니다',
    cause:'실제 iPhone에서 Expo Go의 로그인 안내가 뜨면 **계정**부터 확인합니다. 로그인한 뒤에도 연결되지 않으면 학교망이 기기 간 통신을 막는 경우가 있습니다.',
    fix:'교사 본인의 iPhone과 컴퓨터에서 같은 Expo 계정과 같은 무선망을 쓰는지 봅니다. 학교망에서 연결을 허용하지 않으면 컴퓨터의 에뮬레이터로 시험합니다.',
    verify:'시험 기기나 에뮬레이터에서 첫 문제가 열리고 문구를 고쳐 저장하면 바뀐 내용이 보이는지 확인합니다.'
   }
  ]
 },
 kmp:{
  kind:'tool',
  depth:'C',
  scope:'Android와 iOS 앱의 기본 화면을 유지하면서 채점·저장 규칙만 Kotlin으로 공유할 때 살펴봅니다.',
  quick:{pick:'Android와 iOS에서 채점 코드 공유',avoid:'크롬북 웹이 주력인 첫 수업 앱',device:'iOS 앱을 빌드할 Mac과 Xcode 필요'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'Kotlin 2.5.0',
    released:'2026-12-02',
    src:'https://github.com/JetBrains/kotlin/releases/tag/v2.5.0'
   }
  },
  panel:{
   title:'공통 코드와 화면을 나눠 본 지원 단계',
   rail:'안정 범위',
   cols:['대상 플랫폼','공통 코드','화면 공유 (Compose)'],
   rows:[
    ['Android','Stable','Stable'],
    ['iOS','Stable','Stable'],
    ['Desktop','Stable (JVM)','Stable (JVM)'],
    ['Web(Wasm)','**Stable** (Kotlin 2.5.0부터)','**Beta**']
   ]
  },
  traps:[
   {
    symptom:'공통 코드에 expect를 추가한 뒤 iOS 빌드에서 짝이 되는 actual을 찾지 못합니다',
    cause:'`expect`는 기기별 기능을 미리 선언합니다. iOS에서 쓸 구현인 `actual`이 빠졌거나 선언과 패키지 이름이 다르면 빌드가 막힙니다.',
    fix:'iOS 기기와 시뮬레이터가 함께 쓰는 `iosMain`에 같은 패키지와 함수 형태로 `actual`을 작성합니다.',
    verify:'iOS 기기용과 시뮬레이터용으로 각각 빌드한 뒤 두 곳에서 해당 기능을 실행해 봅니다.'
   }
  ]
 },
 maui:{
  kind:'tool',
  depth:'C',
  scope:'기존 C# 채점·계산 코드를 Android, iOS, macOS, Windows 앱에 함께 재사용할 때 살펴봅니다.',
  quick:{pick:'C# 코드를 모바일·Windows에 함께 사용',avoid:'같은 판을 지원 종료 뒤에도 계속 사용',device:'Windows에서 iOS 빌드는 연결 Mac 필수'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'11.0.20',
    released:'2026-12-07',
    src:'https://dotnet.microsoft.com/en-us/platform/support/policy/maui'
   }
  },
  panel:{
   title:'.NET MAUI 주 버전별 지원 일정',
   rail:'지원 기간',
   cols:['판','첫 출시일과 최신 패치','지원 종료일'],
   rows:[
    ['.NET MAUI 11','2026-11-10 (최신 11.0.20)','**2028-05-09**까지 지원'],
    ['.NET MAUI 10','2025-11-11 (최신 10.0.130)','**2027-05-11**까지 지원'],
    ['.NET MAUI 9','2024-11-12 (마지막 9.0.120)','2026-05-12 지원 종료']
   ]
  },
  traps:[
   {
    symptom:'Windows에서 .NET MAUI를 설치했는데 Visual Studio가 다시 설치하라고 합니다',
    cause:'Visual Studio 설치 관리자로 설치한 뒤 터미널에서 `dotnet workload install`까지 실행하면 개발 도구 묶음인 **워크로드**를 찾지 못할 수 있습니다.',
    fix:'두 방식으로 설치했는지 먼저 확인합니다. 둘을 섞었다면 PC 관리자가 다른 프로젝트에 미칠 영향을 살핀 뒤 Microsoft의 복구 절차에 따라 한 방식으로 다시 설치합니다.',
    verify:'Visual Studio에서 새 .NET MAUI 앱과 수업 앱을 차례로 Windows용으로 빌드해 설치 요구가 사라졌는지 봅니다.'
   }
  ]
 },
 swiftui:{
  kind:'tool',
  depth:'C',
  scope:'교실의 iPad와 Mac 전용 수업 도구를 Swift로 직접 개발할 때 살펴봅니다.',
  quick:{pick:'iPad·Mac 전용 수업 도구 제작',avoid:'Android나 Windows PC만 있는 교실',device:'iPad에서 Swift Playgrounds 사용'},
  meta:{
   checked:'2026-12-22',
   version:{value:'Xcode 27.3 (Swift 6.4)',released:'2026-12-14',src:'https://developer.apple.com/news/releases/'}
  },
  panel:{
   title:'iPhone·iPad 앱의 개발 도구와 제출 조건',
   rail:'준비 기준',
   cols:['구분','Xcode 27.3에서 개발할 때','App Store Connect에 올릴 때'],
   rows:[
    ['개발 도구','macOS Tahoe 26.6 이상 Mac','2026년 4월 28일부터 Xcode 26 이상과 해당 기기용 SDK 26 이상을 씁니다.'],
    ['배포 대상','iOS·iPadOS **15부터** 지정','2026년 9월 9일부터 제출 하한은 iOS 13입니다. 개발 도구의 하한도 함께 봅니다.'],
    ['계정','개인 기기 시험은 무료 계정 가능','TestFlight와 App Store 배포에는 Apple Developer Program에 가입합니다.']
   ]
  },
  traps:[
   {
    symptom:'자료 목록에서 다른 쪽을 골라도 본문에 표시된 현재 쪽이 바뀌지 않습니다',
    cause:'목록과 본문이 현재 쪽을 각자 `@State`에 보관하면 한쪽 값을 바꿔도 다른 쪽 값은 그대로입니다.',
    fix:'두 화면을 감싼 부모에만 `@State private`으로 현재 쪽을 둡니다. 값을 바꾸는 자식은 `@Binding`으로 연결하고 읽기만 하는 자식에는 값을 전달합니다.',
    verify:'목록에서 쪽을 고르면 본문이 바뀌고 본문에서 다음 쪽을 누르면 목록의 선택도 함께 이동하는지 확인합니다.'
   }
  ]
 },
 jetpack:{
  kind:'tool',
  depth:'C',
  scope:'Android 휴대전화·태블릿·폴더블 전용 수업 앱을 Kotlin으로 직접 만들 때 살펴봅니다.',
  quick:{pick:'Android 전용 반응형 앱 제작',avoid:'iPad·iPhone까지 같은 코드로 지원',device:'화면을 돌린 뒤 입력한 답이 남는지 확인'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'Compose UI 1.13.1',
    released:'2026-12-02',
    src:'https://developer.android.com/jetpack/androidx/releases/compose-ui'
   }
  },
  panel:{
   title:'Compose 개발과 Google Play 출시 기준',
   rail:'출시 기준',
   cols:['항목','기준 값','수업 앱 준비 시 확인'],
   rows:[
    ['Compose 판','BOM `2026.12.00` (UI 1.13.1)','BOM에 포함되지 않는 Kotlin 컴파일러는 **2.2 이상**을 씁니다.'],
    ['공개 앱 대상','휴대전화·태블릿용 Android 16(API 36) 이상','Android 15 이상 기기에서 키보드를 열고 제출 버튼이 가려지지 않는지 봅니다.'],
    ['계정 등록비','1회 25달러','개발자 계정당 한 번만 내며 학생 수와 무관합니다.'],
    ['신규 개인 계정','**최소 12명 · 14일 연속** 등록','2023년 11월 13일이 지난 뒤 개설한 개인 계정은 비공개 시험 뒤에 공개 출시 권한 심사도 받습니다.']
   ]
  },
  traps:[
   {
    symptom:'휴대전화를 돌리거나 폴더블을 접자 입력하던 답안이 초기화됩니다',
    cause:'회전하거나 기기를 접을 때 화면이 새로 만들어지면 `remember`로만 보관한 답은 사라질 수 있습니다.',
    fix:'짧은 답안과 문제 번호는 `rememberSaveable`로 보관합니다.',
    verify:'답을 입력한 뒤 화면을 돌리고 폴더블 기기는 접었다 펼칩니다. 같은 문제와 답이 남아 있는지 봅니다.'
   },
   {
    symptom:'문제 목록에 항목을 추가했는데 화면에 새 항목이 뜨지 않습니다',
    cause:'일반 `ArrayList` 안의 항목만 바꾸면 Compose가 내용 변경을 알아채지 못해 화면에 이전 목록이 남을 수 있습니다.',
    fix:'목록을 `mutableStateOf`로 관리합니다. 항목을 추가하거나 삭제할 때마다 새 목록을 만들어 상태에 다시 넣습니다.',
    verify:'항목을 추가하고 삭제할 때마다 화면 목록이 바로 갱신되는지 확인합니다.'
   }
  ]
 },
 winui:{
  kind:'tool',
  depth:'C',
  scope:'Windows 10·11 교실 PC 전용으로 키보드 중심 데스크톱 도구를 만들 때 살펴봅니다.',
  quick:{pick:'Windows 전용 키보드·폴더 도구 제작',avoid:'macOS·크롬북까지 함께 실행해야 함',device:'학교 PC의 앱 설치·실행 허용 범위 확인'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'Windows App SDK 2.7.2',
    released:'2026-12-08',
    src:'https://learn.microsoft.com/en-us/windows/apps/windows-app-sdk/release-channels'
   }
  },
  panel:{
   title:'WinUI 3 포장·배포 선택 기준',
   rail:'포장과 배포',
   cols:['구분','기본 방식','학교 PC·스토어 대안'],
   rows:[
    ['포장 모델','**Packaged (MSIX)** 기본','Unpackaged 실행 파일은 패키지 ID 필요 API가 막힙니다.'],
    ['런타임 배포','Framework-dependent','C# 앱을 폴더로 옮기려면 패키지 없이 빌드하고 Windows App SDK와 .NET을 함께 담습니다.'],
    ['스토어 등록비','`storedeveloper.microsoft.com` **무료**','개인은 신분증과 셀카로, 회사는 DUNS 번호나 공식 사업 서류로 확인합니다.']
   ]
  },
  traps:[
   {
    symptom:'패키지 없이 실행한 앱에서 Windows 기능을 호출하면 APPMODEL_ERROR_NO_PACKAGE 오류가 뜹니다',
    cause:'공유한 파일을 받는 앱처럼 일부 Windows 기능에는 **패키지 ID**가 필요합니다. 패키지 없이 복사한 실행 파일에는 이 ID가 없습니다.',
    fix:'해당 기능이 패키지 ID를 요구하는지 확인합니다. 그렇다면 기능 등록을 포함해 MSIX 패키지를 만들고 설치합니다.',
    verify:'설치한 앱에서 같은 기능을 다시 호출합니다. 공유 기능이라면 다른 앱에서 보낸 파일이 열리는지 확인합니다.'
   },
   {
    symptom:'C# 앱을 단일 EXE로 내보내려는데 패키지 설정 오류가 납니다',
    cause:'Windows App SDK 1.5부터 **패키지 없이 런타임을 포함한 앱**에서 단일 EXE를 만들 수 있습니다. 기본 MSIX 설정으로는 만들 수 없습니다.',
    fix:'패키지 ID가 필요하면 MSIX를 유지하고 단일 파일 옵션을 끕니다. EXE 하나로 배포하려면 공식 문서의 `Single-file EXE` 절에 나온 설정을 모두 적용합니다.',
    verify:'EXE만 시험 PC에 옮겨 앱과 자료가 열리는지 봅니다. 첫 실행 때는 임시 폴더에 파일이 풀립니다. MSIX를 유지했다면 패키지를 설치해 시험합니다.'
   }
  ]
 }
}

// 탭 첫 화면의 증상 고르기: [글, 그 글의 함정 번호]. 문장은 글의 함정에서 읽어 한 곳에만 둡니다.
export const triage = [
  ['appbuilder', 1],
  ['tauri', 2],
  ['pwa', 0],
  ['capacitor', 0],
  ['reactnative', 1],
  ['jetpack', 0]
]
