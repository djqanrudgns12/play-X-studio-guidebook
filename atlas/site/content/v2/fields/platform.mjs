// 앱 제작 도구(platform) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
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
 }
}

export const extras = {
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
 }
}

export const triage = []
