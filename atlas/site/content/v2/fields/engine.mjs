// 엔진과 라이브러리(engine) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 unity:{
  lead:'Unity는 게임 속 물체의 원본을 만들어 여러 장면에서 함께 쓰는 게임 엔진입니다. 웹으로 배포할 때는 서버가 압축 방식을 제대로 알려 줘야 합니다.',
  fit:'열차 두 대의 출발 위치는 다르지만 속도는 함께 바꾸고 싶을 때 고릅니다. 프리팹이라는 원본을 만들고 장면에 놓은 열차마다 위치만 지정합니다.',
  risk:'Unity 편집기는 메모리 8 GB 이상을 권장합니다. 학생 PC의 메모리가 이보다 작으면 교사 PC에서 빌드해 브라우저로 실행하거나, 웹에서 여는 GDevelop·Construct 3를 검토합니다.',
  essay:[
   ['학교에서 쓸 때는 기관 예산을 봅니다','Unity Personal의 약관상 재정 한도는 최근 12개월간 미화 20만 달러입니다. 외부 의뢰 없이 만드는 개인은 Unity 사용과 관련해 발생한 금액을 봅니다. 학교가 도입할 때는 **기관 전체 예산**으로 판단합니다. 정부 인가를 받은 교육기관은 Education Grant License를 신청할 수 있습니다. 이 라이선스는 1년간 무료이며 해마다 갱신할 수 있습니다.'],
   ['지원 기간과 실행 환경을 따로 봅니다','2026년 12월에 나온 장기 지원판인 6.7 LTS는 2년간 버그 수정과 주요 플랫폼 업데이트를 받습니다. 휴대폰으로 참여할 학생은 iOS에서는 Safari 15 이상, Android에서는 Chrome 58 이상인지 봅니다. 목록에 있는 브라우저라도 열차가 움직이기까지 걸리는 시간은 기기에서 직접 잽니다.'],
   ['서버 설정에 따라 압축을 푸는 방법이 달라집니다','브라우저가 파일을 받으며 압축을 풀 수 있도록 서버에 압축 방식을 지정합니다. 서버 설정을 바꿀 수 없을 때는 Decompression Fallback을 켜서 게임에 압축 해제 기능을 넣을 수 있습니다. 그만큼 처음 받아야 하는 프로그램이 커집니다.']
  ],
  prompt:'Unity에서 같은 프리팹으로 열차 두 대를 배치해 주십시오. 각 열차의 출발점만 따로 정하고 속도는 원본에서 바꿉니다. 속도를 바꾼 뒤 두 열차의 움직임을 비교하고 웹 빌드의 압축 방식과 서버 응답이 일치하는지도 확인해 주십시오.',
  refs:[
   ['Unity: 6.7 LTS 발표 (영어)','https://unity.com/blog/unity-6.7-lts-is-now-available'],
   ['Unity: Personal 재정 기준 (영어)','https://unity.com/legal/editor-terms-of-service/software'],
   ['Unity: 교육기관 라이선스 (영어)','https://unity.com/products/unity-education-grant-license'],
   ['Unity: 편집기 권장 사양 (영어)','https://docs.unity3d.com/6000.7/Documentation/Manual/system-requirements.html'],
   ['Unity: 웹 압축과 서버 응답 (영어)','https://docs.unity3d.com/6000.7/Documentation/Manual/webgl-deploying.html'],
   ['Unity: 모바일 브라우저 (영어)','https://docs.unity3d.com/6000.7/Documentation/Manual/webgl-browsercompatibility.html'],
   ['Unity: 프리팹의 개별 설정 (영어)','https://docs.unity3d.com/6000.7/Documentation/Manual/PrefabInstanceOverrides.html'],
   ['Unity: 입력 방식 전환 (영어)','https://docs.unity3d.com/Packages/com.unity.inputsystem@1.20/manual/Installation.html']
  ],
  next:['station','godot','unreal']
 },
 godot:{
  lead:'2D와 3D 게임을 한 편집기에서 만드는 무료 게임 엔진입니다. 장면을 부품(노드)으로 쌓고, 완성한 게임을 웹이나 설치 파일로 내보냅니다.',
  fit:'층이 나뉜 타일 지도나 3D 물리가 필요한 게임을 편집기로 보면서 만들 때 맞습니다. 웹으로 낼 계획이면 언어는 GDScript, 렌더러는 Compatibility로 시작합니다.',
  risk:'C#으로 만든 Godot 4 프로젝트는 웹으로 내보낼 수 없습니다. 웹에서만 돌릴 가벼운 2D 게임이라면 받을 파일이 작은 Phaser를 비교합니다.',
  howto:{
   steps:[
    ['새 프로젝트에서 두 가지를 먼저 정합니다','Renderer를 **Compatibility**로 고르고 GDScript로 시작합니다. 다른 렌더러의 조명과 효과는 웹에서 나오지 않습니다.'],
    ['내보내기 준비 파일을 받습니다','Editor의 Manage Export Templates에서 지금 쓰는 편집기와 같은 판을 설치합니다. 그다음 Project의 Export에서 Web을 추가합니다.'],
    ['두 옵션을 끄고 index.html로 내보냅니다','스레드와 확장을 쓰지 않는 게임이면 Thread Support와 Extensions Support를 끕니다. 켜면 **서버 설정**이 따로 필요합니다.'],
    ['파일을 한꺼번에 올립니다','함께 만들어진 .js, .wasm, .pck 파일을 이름을 바꾸지 말고 index.html과 같은 폴더에 둡니다.']
   ],
   done:'학교 기기에서 배포 주소를 열어 첫 장면이 뜨고, 시작 버튼을 누른 뒤 조작과 소리가 모두 됩니다.',
   traps:[
    ['붙여 넣은 코드에 export 키워드가 없어졌다는 오류가 나옵니다','3판 문법으로 쓴 코드입니다.'],
    ['인터넷에 올린 게임이 SharedArrayBuffer 오류와 함께 열리지 않습니다','스레드 지원을 켠 채 내보냈습니다.'],
    ['편집기에서 웹 실행을 눌렀는데 전에 만들던 다른 게임이 뜹니다','브라우저가 지난 게임을 저장해 두었습니다.']
   ]
  },
  essay:[
   ['첫 접속에 받는 양을 수업 시간에 넣어 계산합니다','Godot 개발진이 4.3판에서 공개한 예를 보면 엔진 파일만 압축 전 약 40 MB, Brotli로 압축하면 약 5 MB입니다. 30명이 처음 열면 압축 전에는 1,200 MB, 압축하면 150 MB를 받습니다. 배포한 뒤 개발자 도구의 Network에서 .wasm 파일에 **Content-Encoding**이 붙었는지 봅니다. 게임의 그림과 소리가 든 .pck 파일은 이 숫자에 들어 있지 않습니다.'],
   ['지도는 층마다 노드를 나눕니다','예전 강좌에 나오는 TileMap은 앞으로 없어질 예정인 노드입니다. 새 지도는 땅, 벽, 장식처럼 층마다 **TileMapLayer**를 하나씩 둡니다. 옛 지도를 열었다면 하단 TileMap 패널의 도구 메뉴에서 층별 노드로 뽑아낼 수 있습니다. 바꾸기 전에 장면을 복사해 둡니다.'],
   ['문제를 넘기는 타이머는 한 번만 예약합니다','정답을 맞히고 1초 뒤 다음 문제로 넘어가는 코드는 학생이 버튼을 연달아 누르면 여러 번 예약됩니다. 정답을 받는 즉시 입력을 잠그고 **그때의 문제 번호**를 기억합니다. 1초 뒤에도 같은 문제일 때만 넘깁니다.'],
   ['저장과 연결은 새 탭에서 시험합니다','웹 게임의 user:// 저장은 브라우저 안에 남습니다. 수업 자료 사이트에 끼워 넣은 화면이나 시크릿 창에서는 다음 접속 때 사라질 수 있으므로 게임 주소를 **일반 창에서 직접** 엽니다. 다른 탭을 오래 보다 돌아오면 여러 명이 하는 게임의 연결이 끊길 수 있으니 돌아온 뒤의 화면도 봅니다.']
  ],
  prompt:'Godot 4.8의 GDScript로 2D 캐릭터 이동을 만들어 주십시오. CharacterBody2D가 _physics_process에서 velocity를 바꾸고 move_and_slide()는 인자 없이 부릅니다. 바닥에서만 점프하고, 필요한 입력 이름과 충돌 모양 설정도 적어 주십시오. 지도는 층마다 TileMapLayer를 씁니다. 웹으로 내보낼 계획이니 Compatibility 렌더러를 쓰고 C#과 스레드는 쓰지 마십시오. 공중에서 점프를 다시 눌러도 더 뛰지 않는지 확인하는 방법까지 알려 주십시오.',
  refs:[
   ['Godot: 웹으로 내보내기 (영어)','https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html'],
   ['Godot: 내보내기 준비 파일 설치 (영어)','https://docs.godotengine.org/en/stable/tutorials/export/exporting_projects.html'],
   ['Godot: 4.3판 웹 파일 크기 측정 (영어)','https://godotengine.org/article/progress-report-web-export-in-4-3/'],
   ['Godot: 캐릭터 이동 노드 (영어)','https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html'],
   ['Godot: TileMap에서 층별 노드로 옮기기 (영어)','https://docs.godotengine.org/en/stable/classes/class_tilemap.html'],
   ['Godot: 한 번만 쓰는 타이머 (영어)','https://docs.godotengine.org/en/stable/classes/class_scenetree.html'],
   ['Godot: 판별 내려받기 (영어)','https://godotengine.org/download/archive/'],
   ['Godot: 게임에 라이선스 표시하기 (영어)','https://docs.godotengine.org/en/stable/about/complying_with_licenses.html']
  ],
  next:['phaser','unity','itch']
 },
 unreal:{
  lead:'언리얼 엔진은 빛이 벽에 반사되는 모습까지 살펴볼 수 있는 3D 게임 엔진입니다. 5.9부터 브라우저에서 직접 실행하는 기능을 시험할 수 있습니다.',
  fit:'복도 창을 닫은 뒤에도 벽을 타고 빛이 새는 까닭을 탐구할 때 고릅니다. Windows 11 제작 PC의 권장 사양은 메모리 32 GB와 그래픽 메모리 8 GB 이상입니다.',
  risk:'웹 빌드는 실험 단계이고 Windows에 C++용 Visual Studio와 Emscripten 6.0.10을 함께 설치해야 합니다. 가벼운 웹 배포가 목적이면 단일 스레드로 내보내는 Godot을 검토합니다.',
  essay:[
   ['웹 빌드는 준비할 도구와 파일 크기를 먼저 봅니다','실험 단계인 웹 빌드는 브라우저에서 코드를 실행하는 WebAssembly와 그래픽을 그리는 WebGPU를 씁니다. 블루프린트로만 만들었다면 Tools > New C++ Class에서 클래스 하나를 추가하고 Emscripten SDK 6.0.10을 설치합니다. 외부 서버나 다른 기기에서 시험할 때는 HTTPS가 필요합니다. Third Person 예제에서 **.wasm 파일 하나**는 140 MB이고 Brotli로 압축해 보내면 26 MB입니다. Cloudflare Pages처럼 파일당 25 MiB 한도가 있는 호스트에는 올리지 못할 수 있습니다.'],
   ['수업용 구독과 판매 수익은 따로 계산합니다','학교에서 교육 목적으로만 사용할 때는 사용자별 좌석 구독 의무가 없습니다. 판매한 게임의 누적 총매출이 미화 100만 달러를 넘으면 일반 요율은 초과분의 5%입니다. Epic Games Store 판매 수익은 면제됩니다.']
  ],
  prompt:'언리얼 엔진에서 창문을 닫은 복도를 만들어 주십시오. 조명과 카메라는 고정하고 얇은 벽을 두께 10 cm인 벽으로 교체합니다. 모서리에 남은 빛을 비교하고 차이가 없으면 광선 추적 거리도 점검해 주십시오.',
  refs:[
   ['Epic Games: 5.9 출시 (영어)','https://www.unrealengine.com/news/unreal-engine-5-9-is-now-available'],
   ['Epic Games: 웹 실행 지원 범위 (영어)','https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes'],
   ['Epic Games: 웹 패키징과 서버 설정 (영어)','https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-your-project-for-webassembly'],
   ['Epic Games: 제작 PC 사양 (영어)','https://dev.epicgames.com/documentation/en-us/unreal-engine/hardware-and-software-specifications-for-unreal-engine'],
   ['Epic Games: 게임 로열티 (영어)','https://www.unrealengine.com/license'],
   ['Epic Games: 교육기관 구독 예외 (영어)','https://www.unrealengine.com/eula/unreal'],
   ['Epic Games: Lumen 빛샘 진단 (영어)','https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-technical-details-in-unreal-engine'],
   ['Godot Engine: 단일 스레드 웹 실행 (영어)','https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html']
  ],
  next:['station','unity','godot']
 },
 unitycli:{
  lead:'Unity CLI는 터미널에서 편집기에 빌드와 시험을 요청하는 도구입니다. 작업 중인 프로젝트를 다시 열지 않도록 실행 방식을 먼저 고릅니다.',
  fit:'AI에게 시험을 맡긴 뒤 무엇이 잘못됐는지 바로 알고 싶을 때 씁니다. 명령이 끝날 때 받는 숫자인 종료 코드로 시험 실패와 시간 초과를 구별합니다.',
  risk:'편집기가 열려 있는데 Unity Pipeline 패키지가 없다면 연결 명령을 쓸 수 없습니다. 저장한 뒤 편집기를 닫고 화면 없이 실행하는 배치 모드를 씁니다.',
  essay:[
   ['명령을 보내기 전에 경로와 패키지 판을 읽습니다','Unity Personal은 Unity Hub에 로그인해 활성화합니다. Unity Pipeline으로 편집기를 연결한 뒤 unity status로 프로젝트 경로를 대조합니다. 비동기 시험을 끝까지 기다릴 때는 `unity command test run --async-tests true --wait --timeout 1200`처럼 씁니다. 여기서 1200은 초 단위로 늘린 대기 시간이며, `--wait`는 Unity Pipeline 1.2.0-pre.1 이상에서만 끝까지 기다립니다. 그보다 낮은 판은 경고만 출력하고 바로 반환합니다.'],
   ['시험과 빌드의 결과를 구분합니다','Windows 빌드 예시는 `unity command build run --confirm true --output-path Builds/Win/Game.exe --wait`입니다. 이 명령이 6으로 끝나면 컴파일이나 빌드 과정에서 오류가 났습니다. 12는 작업 도중 편집기가 닫혔다는 뜻입니다.']
  ],
  prompt:'unity status로 연결된 프로젝트 경로와 편집기 판을 보고해 주십시오. Unity Pipeline 1.2.0-pre.1 이상을 확인한 뒤 unity command로 비동기 시험을 실행하고 --wait로 기다립니다. 종료 코드(6·8·12·14)와 원인을 함께 적고, 편집기를 저장 없이 unity close로 닫거나 열린 프로젝트를 배치 모드로 다시 열지 마십시오.',
  refs:[
   ['Unity: CLI 연간 출시 기록 (영어)','https://docs.unity.com/en-us/unity-cli/release-notes/2026'],
   ['Unity: 연결 명령과 종료 코드 (영어)','https://docs.unity.com/en-us/unity-cli/reference/editor-project-commands'],
   ['Unity: 배치 모드 제약 (영어)','https://docs.unity3d.com/6000.7/Documentation/Manual/EditorCommandLineArguments.html'],
   ['Unity: 라이선스 활성화 (영어)','https://docs.unity3d.com/6000.7/Documentation/Manual/ManagingYourUnityLicense.html']
  ],
  next:['unity','godot','unreal']
 },
 entry:{
  lead:'네이버 커넥트재단이 운영하는 교육용 블록 코딩 도구입니다. 교과형은 기본형보다 기능이 적고 일부 블록 이름도 다릅니다.',
  fit:'초등 실과나 중등 정보 시간에 출판사별 실습 자료를 열고 교과형 블록으로 수업할 때 고릅니다. 교사가 학생마다 학급아이디를 발급할 수 있습니다.',
  risk:'온라인 작품을 계정에서 바로 불러와야 한다면 웹 엔트리에 로그인합니다. 인터넷이 끊긴 교실에서는 인공지능 블록을 뺀 작품 파일을 준비합니다.',
  howto:{
   steps:[
    ['교과형과 기본형을 먼저 맞춥니다','교과서 실습하기에서 출판사가 제공한 자료를 엽니다. 교과형은 기본형과 일부 블록 이름이 다르므로 교사와 학생이 같은 형태를 고릅니다.'],
    ['선생님 인증 뒤 학급 계정을 발급합니다','선생님 계정으로 휴대전화 인증을 마치고 학생을 추가합니다. **학급 계정 정보 내려받기**로 받은 파일은 교사만 보관하고 각 학생에게 본인의 정보만 전달합니다.'],
    ['저장할 곳을 정합니다','웹에서 로그인하지 않았다면 내 컴퓨터에 저장하기로 `.ent` 파일을 받습니다. 오프라인 앱에서는 저장하기 또는 복사본으로 저장하기를 씁니다.'],
    ['하드웨어는 기기 OS에 맞춰 연결합니다','Windows와 macOS에서는 하드웨어 연결 프로그램을 쓸 수 있습니다. ChromeOS와 웨일 OS에서는 **웹 브라우저로 연결하기** 목록에서 보드와 연결 방식을 확인합니다.']
   ],
   done:'학생이 발급받은 학급 계정으로 비공개 학급에 들어가 작품을 저장하거나, 오프라인에서 .ent 파일을 다시 열어 실행합니다.',
   traps:[
    ['학급 학생을 추가하고 창을 닫았더니 임시 비밀번호를 다시 볼 수 없습니다','발급된 임시 비밀번호는 생성 화면을 벗어나면 다시 표시되지 않습니다.'],
    ['학급 계정인 학생을 지우려니 작품도 삭제된다는 경고가 뜹니다','학급 계정인 학생을 삭제하면 작품을 포함한 정보가 함께 삭제됩니다.'],
    ['오프라인 앱에서 계정에 저장한 온라인 작품을 불러올 수 없습니다','오프라인 앱은 계정의 온라인 작품을 직접 불러올 수 없습니다.'],
    ['크롬북에서 엔트리 하드웨어 연결 프로그램을 설치할 수 없어 보드가 붙지 않습니다','하드웨어 연결 프로그램은 Windows와 macOS만 지원하며, ChromeOS와 웨일 OS는 웹 브라우저 연결을 써야 합니다.']
   ]
  },
  essay:[
   ['교과형은 쉽지만 블록 이름이 조금 다릅니다','엔트리는 초·중학교 교과서에 채택되어 출판사별 실습 자료를 바로 열 수 있습니다. 만들기 화면은 모든 블록이 나오는 기본형과 복잡한 기능을 뺀 **교과형**으로 나뉩니다. 교과형은 일부 블록 이름이 기본형과 다르므로 교사 시범 화면과 학생 화면의 형태를 꼭 맞춰야 합니다. 블록에 익숙해지면 상단에서 엔트리파이썬 모드로 바꿔 파이썬 문법 입력으로 이어 갈 수 있습니다.'],
   ['학급 계정을 정리하기 전에 작품을 보관합니다','학급에는 최대 **999명**까지 추가할 수 있습니다. 그 학급에 가입하지 않은 회원은 학급 페이지에 들어올 수 없습니다. 교사는 임시 학급 회원에게 발급한 아이디와 임시 비밀번호를 관리합니다. 선생님 계정을 일반 계정으로 바꾸면 기존 학급 정보가 사라지므로 필요한 작품을 먼저 보관합니다.'],
   ['점수를 저장하는 시점을 정합니다','공유 변수는 작품을 정지할 때, 실시간 변수는 실행 중에 서버에 저장됩니다. 수업이 끝난 뒤 남길 기록과 게임 도중에 보여 줄 값을 구분합니다. 화면 밖으로 나간 별은 **이 복제본 삭제하기**로 지워 다른 별의 움직임을 유지합니다.']
  ],
  prompt:'엔트리 기본형 별 피하기 게임을 오브젝트별 블록 순서로 적어 주십시오. 별 복제본을 x -240~240, y 135에서 하나씩 만들고 아래로 움직인 뒤 y가 -135 이하이면 이 복제본 삭제하기를 실행합니다. 한 번에 4씩 내려가서 경곗값을 건너뛰는 경우도 확인해 주십시오.',
  refs:[
   ['엔트리: 교과서 실습하기 (한국어)','https://playentry.org/study/textbook'],
   ['네이버 커넥트재단: 나의 학급과 학생 계정 안내 (한국어)','https://playentry.org/group'],
   ['네이버 커넥트재단: 상단 메뉴와 교과형·엔트리파이썬 (한국어)','https://docs.playentry.org/user/header.html'],
   ['네이버 커넥트재단: 실행 화면과 좌표 범위 (한국어)','https://docs.playentry.org/user/screen.html'],
   ['네이버 커넥트재단: 공유 변수와 실시간 변수 (한국어)','https://docs.playentry.org/user/tab_attribute.html'],
   ['엔트리: 인공지능 블록의 인터넷 연결 조건 (한국어)','https://docs.playentry.org/user/what-is-ai.html'],
   ['네이버 커넥트재단: 하드웨어 연결 방식과 지원 OS (한국어)','https://docs.playentry.org/user/block_hardware.html'],
   ['Entry Labs: 오프라인 v2.1.37 변경 내역 (한국어)','https://github.com/entrylabs/entry-offline/releases/tag/v2.1.37']
  ],
  next:['gdevelop','construct','phaser']
 },
 scratch:{
  lead:'Scratch Foundation의 블록 코딩 도구입니다. 학생 이메일 없이 계정을 만들 수 있지만 학급에서 공유한 작품은 커뮤니티에 공개됩니다.',
  fit:'교사 계정으로 학생 이메일 없이 한 학급에 최대 150명까지 등록하고 공개 작품을 모을 때 맞습니다. 온라인 댓글을 피하고 기기에만 저장하려면 오프라인 Scratch App을 씁니다.',
  risk:'외부에 공개할 수 없는 과제는 Scratch App에서 파일로 저장해 학교의 비공개 경로로 받습니다. 30명에게 클라우드 변수를 하나씩 배정하는 대신 각 기기에서 점수를 계산합니다.',
  howto:{
   steps:[
    ['교사 계정을 미리 신청해 승인을 받습니다','교사 확인 정보와 근무처를 제출해 Teacher Account 승인을 받습니다. 승인 뒤 **My Classes**에서 학급을 개설합니다.'],
    ['이메일 없이 학생 계정을 발급합니다','**Upload a CSV**로 사용자명과 비밀번호를 담은 파일을 올립니다. 목록은 교사만 관리하고 각 학생에게 본인 정보만 전달합니다.'],
    ['댓글과 공개 범위를 수업 전에 정합니다','온라인에서는 비공개 학급이나 사이트 전체 댓글 차단이 안 됩니다. 외부 노출과 댓글을 피해야 하면 **Scratch App** 오프라인 편집기를 씁니다.'],
    ['학기 말 학급 종료 전 공유를 정리합니다','학급을 종료(end)하면 학생 로그인은 막히지만 이미 공유한 작품과 스튜디오는 사이트에 남습니다. 남기지 않을 작품은 미리 공유를 해제합니다.']
   ],
   done:'학생이 개인 이메일 인증 없이 학급 계정에 로그인해 스튜디오에 작품을 올리거나, 오프라인 Scratch App에서 .sb3 파일로 저장합니다.',
   traps:[
    ['새로 만든 학생 계정에서 변수 만들기 창에 클라우드 변수 선택칸이 보이지 않습니다','New Scratcher 계정이거나 Android를 쓰면 클라우드 변수가 비활성화됩니다.'],
    ['클라우드 변수에 이름을 넣어도 다른 기기에 표시되지 않습니다','클라우드 변수에는 숫자만 저장할 수 있습니다.'],
    ['학급을 종료했는데도 학생이 공유한 작품 주소가 계속 열립니다','학급을 종료하면 학생 로그인은 막히지만 공유 작품은 공개된 채 남습니다.'],
    ['HTML로 변환한 게임에서 Scratch의 기존 최고 점수가 이어지지 않습니다','TurboWarp의 클라우드 서버는 Scratch 서버와 분리되어 있습니다.']
   ]
  },
  essay:[
   ['학생 계정을 만들기 전에 학급을 정합니다','학생 이메일 없이도 계정을 만들 수 있지만 생년월일, 성별, 거주국 등은 요청합니다. 보호자 이메일을 요청할 수도 있습니다. **기존 Scratch 계정**을 학급에 넣거나 학생을 다른 학급으로 옮길 수 없으므로 먼저 소속을 확인합니다.'],
   ['클라우드 변수는 교실 점수판으로 쓰기 어렵습니다','클라우드 변수에 저장한 데이터는 작품을 여는 사람이 볼 수 있습니다. 학생 이름을 숫자로 바꿔 올리는 방법도 피합니다. 처음 만드는 퀴즈에서는 **일반 변수**에 각자 점수를 저장하고 다시 시작할 때 0으로 맞춥니다.'],
   ['학교 홈페이지에 올릴 때는 자료별 허락을 확인합니다','**TurboWarp Packager**로 Scratch 작품을 HTML 파일로 바꿀 수 있습니다. 현행 Scratch 약관에서 다른 이용자에게 주는 게시물 이용 허락은 서비스 안에서의 개인 이용에 한정됩니다. 리믹스한 작품을 외부에 게시하려면 원작과 소리, 그림마다 별도 허락이 있는지 확인합니다.']
  ],
  prompt:'30명이 각자 기기에서 풀 Scratch 퀴즈 블록을 설계해 주십시오. 이름과 클라우드 변수는 쓰지 않고 일반 변수로 정답마다 1점씩 더합니다. 다시 시작할 때 점수를 0으로 만들고 오프라인 시험 순서를 적어 주십시오.',
  refs:[
   ['Scratch Foundation: 교사 계정 FAQ (영어)','https://scratch.mit.edu/educators/faq'],
   ['Scratch Foundation: 개인정보 처리방침 (영어)','https://mitscratch.freshdesk.com/en/support/solutions/articles/4000219339-privacy-policy'],
   ['Scratch Foundation: 서비스 약관 (영어)','https://mitscratch.freshdesk.com/en/support/solutions/articles/4000219182-scratch-terms-of-service'],
   ['Scratch Foundation: 학생 계정 추가 (영어)','https://mitscratch.freshdesk.com/en/support/solutions/articles/4000216744-how-do-i-add-my-students-to-scratch-'],
   ['Scratch Foundation: 실행 한도와 무대 크기 (영어)','https://github.com/scratchfoundation/scratch-editor/blob/develop/packages/scratch-vm/src/engine/runtime.js'],
   ['Scratch Foundation: 클라우드 변수 사용 조건 (영어)','https://mitscratch.freshdesk.com/en/support/solutions/articles/4000156901-how-can-i-make-a-cloud-variable-'],
   ['TurboWarp: 클라우드 서버 (영어)','https://docs.turbowarp.org/cloud-variables'],
   ['TurboWarp: HTML 변환 (영어)','https://docs.turbowarp.org/packager']
  ],
  next:['gdevelop','phaser','canvas']
 },
 makecodearcade:{
  lead:'Microsoft가 만든 레트로 2D 게임 제작 도구입니다. 로그인 없이 블록과 코드를 오가지만 온라인 멀티플레이는 한 방에 4명까지입니다.',
  fit:'블록 코딩에서 JavaScript와 Python 텍스트 코딩으로 자연스럽게 넘어가거나, 학생 회원가입 없이 2~4인 모둠 대전을 할 때 고릅니다. 완성한 게임을 Meowbit나 PyBadge 같은 실물 휴대용 게임기에 담아 실행할 때도 맞습니다.',
  risk:'30명 반 전체가 한 방에 모여 겨루는 실시간 게임이라면 Socket.IO나 Colyseus 같은 별도 멀티플레이 서버가 필요합니다. 교사 계정으로 학생 계정을 일괄 발급해 한 학기 학급을 관리하려면 Scratch나 엔트리를 봅니다.',
  howto:{
   steps:[
    ['로그인 없이 편집기를 열고 언어를 오갑니다','새 프로젝트를 만들고 상단 전환 버튼에서 **Blocks**, JavaScript, Python을 차례로 엽니다.'],
    ['멀티플레이 방을 엽니다','두 선수에게 각각 조작 블록을 연결합니다. Share에서 **Host a multiplayer game**을 누릅니다. 모둠원은 `aka.ms/a9`에 6자리 코드를 입력하거나 QR 코드를 스캔합니다.'],
    ['파일과 공유 주소를 구분합니다','하단의 Name and Save로 코드가 들어 있는 `.png` 파일을 저장합니다. 홈 화면의 Import로 다시 엽니다. 같은 공유 주소를 갱신하려면 로그인해 지속 링크를 만듭니다.'],
    ['실물 게임기에서 조작합니다','하단 Download에서 게임기를 고르고 해당 기종의 전송 안내를 따릅니다. 실제 기기에서 방향키와 버튼이 반응하는지 확인합니다.']
   ],
   done:'상단 버튼으로 블록과 코드가 오류 없이 전환되고, 6자리 코드로 2명 이상이 같은 방에서 조작하거나 .png 파일이 다시 열립니다.',
   traps:[
    ['실물 게임기에서 탄알이 쌓이면 오류 코드 021이 뜹니다','021은 오브젝트를 만들 메모리가 부족할 때 발생합니다.'],
    ['Python에서 f-string으로 점수를 표시하는 줄에 오류가 뜹니다','MakeCode Python은 문자열 안에 값을 끼워 넣는 f-string 문법을 지원하지 않습니다.'],
    ['익명으로 다시 공유했더니 칠판에 적어 둔 주소에서는 이전 게임이 열립니다','익명 링크는 공유 당시의 사본을 가리킵니다.'],
    ['학생에게 정답 코드를 가리고 게임만 공유하려 했는데 왼쪽 위 버튼으로 코드가 그대로 보입니다','MakeCode의 모든 공유 프로젝트는 기본적으로 누구나 코드를 보고 복사해 편집할 수 있으며 읽기 전용 공유가 없습니다.'],
    ['게임을 시작하자마자 게임기에 오류 코드 989가 뜹니다','989는 값이 null인 대상을 사용하면 발생합니다. 위치를 지정할 때 캐릭터가 아직 만들어지지 않았는지 봅니다.']
   ]
  },
  essay:[
   ['참여 코드는 모둠 안에서만 나눕니다','호스트를 포함해 한 방에 4명까지 들어갈 수 있습니다. 호스트는 모둠원에게만 6자리 코드나 QR 코드를 보여 줍니다. 게임 안에서는 자유 채팅 없이 **정해진 이모지**만 보낼 수 있고 부적절한 게임이나 참가자를 신고할 수 있습니다.'],
   ['블록과 코드 전환에는 부분 집합 경계가 있습니다','MakeCode의 JavaScript는 Static TypeScript, Python은 Static Python으로 둘 다 **전체 언어의 부분 집합**입니다. Blocks와 Python 모두 컴파일 전에 Static TypeScript로 바뀝니다. MakeCode Python에서는 `f-string`, 복소수, 큰 정수를 쓰지 못합니다. 텍스트 편집기에서 블록으로 표현하기 복잡한 문법을 넣으면 Blocks 탭으로 되돌리기 어려워집니다.'],
   ['게임기에서는 큰 그림을 반복해서 복사하지 않습니다','게임 화면 한 장에 필요한 픽셀 데이터는 160 × 120 × 4비트로, **9,600바이트**입니다. 작은 캐릭터 하나가 차지하는 메모리와는 다릅니다. 색만 바뀌는 캐릭터는 실행 중에 매번 그림을 복제하지 말고 이미지 편집기에서 미리 그려 둡니다.']
  ],
  prompt:'MakeCode Arcade에서 두 선수가 각자 방향키로 움직이는 달리기 게임을 설계해 주십시오. Controller의 멀티플레이 블록을 선수마다 하나씩 연결하고 Python으로 전환해 비교하는 순서를 적습니다. f-string과 외부 모듈은 빼고 Blocks로 돌아가 점검하는 방법도 적어 주십시오.',
  refs:[
   ['Microsoft MakeCode: 온라인 멀티플레이와 4인 상한 (영어)','https://arcade.makecode.com/multiplayer'],
   ['Microsoft MakeCode: 편집기 화면과 PNG 저장·로그인 안내 (영어)','https://arcade.makecode.com/ide-tour'],
   ['Microsoft MakeCode: MakeCode Python과 미지원 문법 (영어)','https://arcade.makecode.com/python'],
   ['Microsoft MakeCode: Blocks·Static TypeScript·Static Python 구조 (영어)','https://github.com/microsoft/pxt/blob/master/docs/language.md'],
   ['Microsoft MakeCode: 호환 휴대용 게임기 목록 (영어)','https://arcade.makecode.com/hardware'],
   ['Microsoft MakeCode: 하드웨어 규격 160×120·15색·96kB RAM (영어)','https://arcade.makecode.com/hardware/adding'],
   ['Microsoft MakeCode: 실물 기기 오류 코드와 성능 수칙 (영어)','https://arcade.makecode.com/hardware/errors'],
   ['Microsoft MakeCode: 익명 링크와 지속 링크 (영어)','https://arcade.makecode.com/share']
  ],
  next:['gdevelop','phaser','pixel']
 },
 gdevelop:{
  lead:'GDevelop은 조건과 행동을 짝지어 게임을 만드는 편집기입니다. 무료 클라우드에는 게임 세 개를 저장할 수 있고 gd.games 게시 횟수는 제한이 없습니다.',
  fit:'동전에 닿으면 어떤 일이 벌어지는지 학생과 한 줄씩 읽고 고쳐 볼 때 씁니다. 여러 동전 중에서 주인공이 건드린 동전만 골라 지울 수 있습니다.',
  risk:'하루에 여러 번 Android 앱을 만들어 비교하려면 무료 자동 내보내기 한도에 걸립니다. 수정하는 동안에는 휴대폰으로 웹 링크를 열고 마지막에 설치 파일을 만듭니다.',
  essay:[
   ['사라질 물체와 남겨 둘 물체를 구분합니다','주운 동전은 지우면 그 자리에서 다시 점수를 받을 수 없습니다. 발판은 밟고 나서도 그대로 남습니다. 발을 뗐다가 다시 밟을 때마다 점수를 줄지, 한 번 밟은 발판은 제외할지 정합니다. 후자라면 발판마다 이미 밟았는지를 기록합니다.'],
   ['학생 작품을 어디에 보관할지 정합니다','교사 한 명의 무료 계정에 모둠별 작품을 모으면 네 번째 작품부터 클라우드 한도를 넘습니다. 교육용은 학생마다 익명 계정에 프로젝트를 100개까지 저장합니다. 견적을 낼 때는 신청자 본인을 빼고 학생과 다른 교사 수를 더합니다.'],
   ['공개 범위와 시험 링크를 나눠 관리합니다','첫 게시로 만든 게임 페이지는 gd.games에 공개되므로 검색과 프로필에서 숨기려면 대시보드 Edit details의 Visibility를 바꿉니다. 수정본을 먼저 시험하려면 Publish new version 아래의 Update game page를 끄고 별도 주소를 받습니다. **링크를 받은 사람은 누구나 실행할 수 있어 학생 개인정보는 넣지 않습니다.**'],
   ['확장 기능은 조건이 겹칠 때 시험합니다','Community 확장은 검토자가 짧게 실행해 보지만 예외 상황까지 살피지는 않습니다. 적이 하나일 때 잘 움직인다면 두 적의 감지 범위가 겹치는 곳에서도 차례로 반응하는지 봅니다.']
  ],
  prompt:'GDevelop에서 동전을 주울 때마다 점수가 1씩 오르는 게임을 만들어 주십시오. 충돌한 동전만 지우고 다른 동전은 남깁니다. 동전 두 개를 떨어뜨려 놓고 한 개를 주운 자리에 서 있어도 점수가 더 오르지 않는지 확인해 주십시오.',
  refs:[
   ['GDevelop: 편집기 출시 기록 (영어)','https://github.com/4ian/GDevelop/releases/tag/v5.7.290'],
   ['GDevelop: 무료 계정 한도 (영어)','https://gdevelop.io/pricing'],
   ['GDevelop: 교육용 계정과 좌석 (영어)','https://gdevelop.io/pricing/education'],
   ['GDevelop: 조건과 행동의 순서 (영어)','https://wiki.gdevelop.io/gdevelop5/events/'],
   ['GDevelop: 한 번만 실행하는 조건 (영어)','https://wiki.gdevelop.io/gdevelop5/all-features/advanced-conditions/trigger-once/'],
   ['GDevelop: 웹 링크와 새 판 게시 (영어)','https://wiki.gdevelop.io/gdevelop5/publishing/web/'],
   ['GDevelop: Android 내보내기 (영어)','https://wiki.gdevelop.io/gdevelop5/publishing/android/'],
   ['GDevelop: 확장 기능 검토 범위 (영어)','https://wiki.gdevelop.io/gdevelop5/extensions/tiers/']
  ],
  next:['construct','unity','godot'],
  howto:{
   steps:[
    ['충돌 조건 만들기','Events 편집기에서 주인공과 동전이 닿는 조건을 넣습니다.'],
    ['점수와 동전 연결하기','같은 이벤트에 점수 변수에 1을 더하는 행동과 동전을 지우는 행동을 차례로 넣습니다.'],
    ['휴대폰에서 열기','공개해도 되는 게임인지 확인하고 로그인합니다. Share에서 gd.games를 선택하고 Publish game을 누릅니다. 화면에 뜬 QR 코드를 휴대폰으로 읽습니다.']
   ],
   done:'휴대폰에서 동전에 닿으면 그 동전만 사라지고 점수가 1만큼 오릅니다.',
   traps:[
    ['동전에 닿기 전부터 점수가 계속 오릅니다','조건이 비어 있는 이벤트는 화면을 그릴 때마다 행동을 실행합니다.'],
    ['동전 위에 서 있는 동안에도 점수가 오릅니다','동전을 남겨 두면 닿아 있는 동안 충돌 조건이 계속 참입니다.'],
    ['첫 번째 적이 쫓아오는 동안 두 번째 적은 놀라는 동작을 하지 않습니다','Trigger once는 적 하나하나의 직전 상태를 따로 기억하지 않습니다.']
   ]
  }
 },
 construct:{
  lead:'Construct 3는 브라우저에서 장면을 꾸미고 이벤트로 규칙을 만드는 편집기입니다. 무료로 쓸 수 있는 이벤트 수는 로그인 방식에 따라 달라집니다.',
  fit:'상자 세 개를 제자리에 옮겨야 문이 열리는 퍼즐을 수업 시간에 만들 때 고릅니다. 회원 가입이 어려운 교실에서는 손님으로 만들 수 있는 분량부터 정합니다.',
  risk:'무료판에는 Android 설치 파일을 만드는 서비스가 없습니다. 앱으로 배포해야 한다면 하루 1회 무료로 Android용 파일을 만드는 GDevelop도 살펴봅니다.',
  essay:[
   ['이벤트 수는 학생 화면에서 셉니다','게임에서 조건과 행동을 묶은 규칙을 이벤트라고 합니다. 이메일 인증을 마친 교사 계정으로 만든 예제를 손님으로 접속한 학생이 그대로 따라 할 수 있을지 살핍니다. 예제의 이벤트가 25개를 넘으면 문을 여는 규칙만 먼저 다루고 다음 장면은 별도 실습으로 나눕니다.'],
   ['교사도 함께 만들면 좌석이 필요합니다','교육용 라이선스는 교사와 학생이 씁니다. 교사는 수업을 준비하거나 진행하는 등 학생 학습을 직접 돕는 일에 사용합니다. 학생 30명과 교사 1명이 동시에 정식 기능을 쓰려면 **31석**이 필요합니다. 학생은 가입하지 않고도 수업 시간에만 유효한 코드로 접속할 수 있습니다.'],
   ['인터넷이 끊기기 전에 편집기를 엽니다','처음에는 인터넷에 연결해 화면 모서리에 오프라인 작업 준비 알림이 뜰 때까지 기다립니다. 무료판은 그 뒤 오프라인으로 쓸 수 있는 기간에 제한이 없습니다. 구독판은 적어도 7일에 한 번 인터넷에 연결한 상태에서 편집기를 열어야 합니다.'],
   ['그림이 빠지면 파일과 서버 설정을 함께 봅니다','웹으로 내보낸 ZIP에는 게임에 필요한 그림과 코드가 함께 들어 있습니다. 서버에서 그림을 찾을 수 없다는 404 응답이 오면 해당 폴더를 빠뜨렸는지 봅니다. 파일이 제자리에 있어도 서버가 확장자를 인식하지 못하면 같은 응답을 보낼 수 있습니다.']
  ],
  prompt:'Construct 3에서 손님으로 만들 수 있도록 상자 세 개와 문 하나를 배치하는 퍼즐을 설계해 주십시오. 이벤트는 25개, 레이어는 2개 이내로 구성합니다. 세 상자가 제자리에 있으면 문이 열리고 하나라도 빼면 다시 닫히는지 확인하는 순서를 적어 주십시오.',
  refs:[
   ['Construct: 무료판 기능 비교 (영어)','https://www.construct.net/en/make-games/buy-construct'],
   ['Construct: 안정판 목록 (영어)','https://www.construct.net/en/make-games/releases/stable'],
   ['Construct: 브라우저와 오프라인 준비 (영어)','https://www.construct.net/en/make-games/manuals/construct-3/getting-started/system-requirements'],
   ['Construct: 접속 코드 발급 (영어)','https://www.construct.net/en/tutorials/using-accounts-access-codes-2303/access-codes-5'],
   ['Construct: 교육용 좌석과 사용 범위 (영어)','https://www.construct.net/en/make-games/faq/education'],
   ['Construct: 웹 파일 게시 (영어)','https://www.construct.net/en/tutorials/publishing-web-10'],
   ['Construct: 계정과 구독 확인 (영어)','https://www.construct.net/en/make-games/manuals/construct-3/getting-started/using-an-account'],
   ['GDevelop: Android 자동 내보내기 한도 (영어)','https://gdevelop.io/pricing']
  ],
  next:['gdevelop','unity','godot'],
  howto:{
   steps:[
    ['교사가 좌석 배정하기','교육용 구독을 관리하는 교사가 Construct 웹사이트의 Account에서 Your subscriptions를 엽니다. 좌석 수와 코드 유효 기간을 정합니다.'],
    ['학생이 손님으로 들어가기','학생은 Construct 3 편집기의 Account에서 Enter access code를 선택해 교사가 알려 준 코드를 입력하고 OK를 누릅니다.'],
    ['교사가 접속 인원 확인하기','코드 상세 화면에서 만료 시각과 사용 중인 좌석 수를 확인합니다.']
   ],
   done:'학생이 모두 들어온 뒤에도 각자 정식 기능을 쓸 수 있으면 준비가 끝납니다.',
   traps:[
    ['다른 학생이 들어오자 작업하던 학생 한 명이 로그아웃됩니다','코드에 배정한 좌석이 모두 찬 상태에서 새 사람이 같은 코드로 접속했습니다.'],
    ['편집기를 닫았다 다시 열었더니 접속 코드를 또 묻습니다','코드로 들어간 학생은 편집기를 다시 열 때 코드를 새로 입력해야 합니다.'],
    ['내보낸 index.html을 두 번 눌러도 게임이 시작되지 않습니다','주소가 file:///로 시작하면 브라우저가 디스크에서 읽는 웹 게임의 동작을 제한합니다.']
   ]
  }
 },
 phaser:{
  lead:'웹 브라우저에서 돌아가는 2D 게임을 JavaScript나 TypeScript로 만드는 도구입니다. 장면, 입력, 물리, 소리가 함께 들어 있어 링크 하나로 나눠 줄 게임에 맞습니다.',
  fit:'발판을 뛰어넘거나 물건을 쌓는 2D 게임을 링크로 나눠 줄 때 고릅니다. 회전하지 않는 네모와 원만 부딪히면 Arcade, 기울고 굴러가는 물체면 Matter를 씁니다.',
  risk:'그림을 끌어다 놓고 크기를 바꾸는 화이트보드가 목적이면 Konva가 가깝습니다. 코드를 쓰지 않는 수업에는 GDevelop을, 3D 모델이 중심이면 Three.js를 봅니다.',
  howto:{
   steps:[
    ['4판을 설치하고 판을 확인합니다','프로젝트 폴더에서 npm install phaser를 실행한 뒤 npm list phaser로 판 번호를 봅니다. 따라 하려는 강좌가 **3판용**이면 효과를 넣는 코드부터 다릅니다.'],
    ['AI에게 4판 사용법을 읽힙니다','설치하면 node_modules/phaser/skills 안에 그 판에 맞춘 안내가 함께 들어옵니다. phaser4-core의 SKILL.md를 먼저 읽으라고 요청에 적습니다.'],
    ['화면 비율을 정합니다','크기가 정해진 상자 안에 게임을 넣고 scale을 **FIT**과 CENTER_BOTH로 둡니다. 남는 자리는 여백이 되고 게임은 잘리지 않습니다.'],
    ['시작 버튼에서 소리를 켭니다','브라우저는 첫 터치 전까지 소리를 막습니다. 시작 버튼을 누를 때 this.sound.locked가 참이면 풀리는 순간에 한 번, 거짓이면 바로 음악을 재생합니다.']
   ],
   done:'창 크기를 바꿔도 게임 전체가 보이고, 화면 다른 곳을 먼저 눌렀다가 시작해도 음악이 한 겹으로만 나옵니다.',
   traps:[
    ['효과를 켜는 순간 preFX를 읽을 수 없다는 오류로 게임이 멈춥니다','3판 예제의 효과 코드를 4판에서 실행했습니다.'],
    ['길게 늘린 발판의 끝에 서면 캐릭터가 떨어집니다','그림만 길어지고 밟는 영역은 그대로입니다.'],
    ['첫 터치를 하자마자 밀려 있던 효과음이 한꺼번에 들립니다','소리가 막힌 동안에도 재생을 계속 요청했습니다.']
   ]
  },
  essay:[
   ['두 물리 엔진은 서로 부딪히지 않습니다','한 장면에 Arcade와 Matter를 함께 켤 수는 있지만, **서로 다른 엔진의 물체끼리는** 그냥 지나칩니다. 캐릭터를 Arcade로, 굴러가는 바위를 Matter로 만들면 바위가 캐릭터를 통과합니다. 부딪혀야 하는 물체는 한쪽 엔진에 모읍니다. Arcade의 충돌 영역은 그림이 기울어도 수평을 유지하므로 기울어진 발판을 밟아야 한다면 Matter를 고릅니다.'],
   ['장애물은 좌표 대신 속도로 움직입니다','AI가 만든 움직이는 벽은 x 값을 매번 고쳐 쓰는 경우가 있습니다. 좌표를 건너뛰면 **지나온 길의 충돌**을 검사하지 못해 캐릭터를 통과하기도 합니다. 속도를 주어 움직이고, 정해진 길을 따라가야 한다면 setDirectControl을 켭니다.'],
   ['태블릿 조작은 손가락 수부터 정합니다','처음 설정은 손가락 **하나**만 받습니다. 이동 버튼을 누른 채 점프하려면 input.activePointers를 2로 둡니다. 최대 10개까지 받을 수 있습니다. 어느 손가락이 어떤 버튼을 눌렀는지 따로 기억해야 점프에서 손을 떼도 이동이 이어집니다.'],
   ['장면을 다시 시작할 때 직접 붙인 것을 뗍니다','게임 오버 뒤 바로 다시 시작하는 게임에서는 창 전체에 직접 등록한 이벤트와 장면 이벤트가 남아 점수가 두 번 오를 수 있습니다. 장면이 끝나는 **SHUTDOWN**에서 이름과 함수를 맞춰 떼어 냅니다. 이름 입력칸이 있다면 입력하는 동안 게임의 키 입력을 잠시 꺼야 공백과 화살표가 글자에 쓰입니다.']
  ],
  prompt:'Phaser 4.3.0으로 2D 점프 게임을 만들어 주십시오. 먼저 node_modules/phaser/skills/phaser4-core/SKILL.md를 읽고 3판의 preFX와 postFX는 쓰지 마십시오. 화면은 Phaser.Scale.FIT과 CENTER_BOTH로 맞추고, 늘린 정적 발판은 setDisplaySize() 다음에 refreshBody()를 부릅니다. input.activePointers는 2로 두고 이동과 점프를 손가락별로 구분합니다. 장면이 끝나면 직접 등록한 이벤트를 떼어 내고, 세 번 다시 시작해도 점수와 음악이 겹치지 않는지 확인해 주십시오.',
  refs:[
   ['Phaser: 4.3.0에서 바뀐 점 (영어)','https://phaser.io/download/release/v4.3.0/changelog'],
   ['Phaser: 3판 코드를 4판으로 옮기기 (영어)','https://github.com/phaserjs/phaser/blob/v4.3.0/changelog/v4/4.0/MIGRATION-GUIDE.md'],
   ['Phaser: Arcade와 Matter 고르기 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics'],
   ['Phaser: 화면 크기와 비율 맞추기 (영어)','https://phaser.io/oss/docs/phaser/concepts/scale-manager'],
   ['Phaser: 소리가 막혔을 때 (영어)','https://phaser.io/oss/docs/phaser/concepts/audio'],
   ['Phaser: 필터 효과 (영어)','https://phaser.io/oss/docs/phaser/concepts/fx'],
   ['Phaser: 정적 발판과 충돌 영역 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics/arcade'],
   ['Phaser: 키보드·마우스·터치 입력 (영어)','https://github.com/phaserjs/phaser/blob/v4.3.0/skills/input-keyboard-mouse-touch/SKILL.md'],
   ['Phaser: 4판 예제 저장소 (영어)','https://github.com/phaserjs/examples/blob/master/README.md'],
   ['Phaser: 설치한 판에 맞춘 AI 안내 (영어)','https://github.com/phaserjs/phaser/blob/v4.3.0/README.md']
  ],
  next:['arcade','matter','vite']
 },
 excalibur:{
  lead:'Excalibur.js는 캐릭터마다 움직임과 충돌을 정하는 2D 게임 엔진입니다. 기본 설정에서는 서로 닿아도 그대로 지나갑니다.',
  fit:'자동차가 충전 구역에 들어왔을 때만 불이 켜지는 게임에 맞습니다. 차 한 대를 Actor라는 단위로 만들어 위치와 속도, 접촉 판정을 한곳에 둡니다.',
  risk:'단순한 발판과 회전하는 물체에 서로 다른 물리 엔진을 쓰려면 엔진을 고를 수 있어야 합니다. 이때는 Arcade와 Matter를 내장한 Phaser를 살펴봅니다.',
  essay:[
   ['접촉 반응은 네 단계로 나누어 고릅니다','충돌을 아예 끄려면 `PreventCollision`, 통과하면서 접촉 알림만 받으려면 `Passive`를 씁니다. 벽처럼 밀리지 않는 장애물은 `Fixed`, 움직이며 부딪히는 차는 `Active`로 정합니다. `Actor`는 충돌 영역으로 클릭도 판정하므로 크기나 충돌체를 꼭 지정합니다.'],
   ['경고음 길이도 판에 따라 달라집니다','1.0.0부터 소리를 재생할 시간을 밀리초로 적습니다. `duration`에 500을 넣으면 0.5초 동안 울립니다. 예전 코드를 가져올 때는 초 단위로 적은 값이 남았는지 확인합니다.']
  ],
  prompt:'Excalibur.js로 충전 구역과 벽을 만들어 주십시오. 구역에 들어가면 표시등을 켜고 빠져나오면 끕니다. 벽에 닿을 때는 차를 멈추고 0.5초 동안 경고음이 들리는지 확인해 주십시오.',
  refs:[
   ['npm: excalibur 배포 기록 (영어)','https://registry.npmjs.org/excalibur'],
   ['Excalibur: 1.0 변경 사항 (영어)','https://github.com/excaliburjs/Excalibur/releases/tag/v1.0.0'],
   ['Excalibur: 배우의 동작 (영어)','https://excaliburjs.com/docs/actors/'],
   ['Excalibur: 충돌 설정 (영어)','https://excaliburjs.com/docs/collisiontypes/'],
   ['Excalibur: 터치 조작 (영어)','https://excaliburjs.com/docs/pointers/'],
   ['Phaser: Arcade와 Matter 물리 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics']
  ],
  next:['phaser','pixi','konva']
 },
 pixi:{
  lead:'PixiJS는 여러 그림을 겹쳐 움직이는 2D 그래픽 도구입니다. 터뜨릴 구슬과 터진 뒤 흩어지는 불꽃은 입력을 받는지에 따라 나눕니다.',
  fit:'정답을 맞힌 자리에 작은 불꽃을 흩뿌릴 때 씁니다. 불꽃은 입자로 묶고, 학생이 눌러야 할 구슬은 따로 둡니다.',
  risk:'공이 발판에 닿아 튕기는 게임이라면 충돌을 계산할 도구도 필요합니다. 이런 장면은 물리 엔진을 내장한 Phaser로 만듭니다.',
  essay:[
   ['시작 버튼보다 먼저 준비할 것','8판에서는 `new Application()`으로 앱을 만든 다음 `init()`으로 그림을 그릴 준비를 합니다. 화면 크기를 읽는 코드가 **초기화가 끝날 때까지 기다리는지** 확인합니다. 첫 구슬을 가운데 놓으려면 그때 읽은 너비와 높이가 필요합니다.'],
   ['점수판을 남기고 퍼즐판만 치웁니다','다음 판에서도 같은 글꼴로 점수를 보여 줍니다. 이때 구슬 그림과 글꼴을 한꺼번에 비우면 점수판에 쓸 글꼴까지 등록이 풀립니다. 지난 판에서만 쓴 그림을 골라 비웁니다. 오래된 태블릿에서 움직임이 끊길 때는 배경 그림의 해상도부터 낮춰 봅니다.']
  ],
  prompt:'PixiJS 8로 구슬 퍼즐을 만들어 주십시오. 화면 준비가 끝난 뒤 구슬을 배치하고 불꽃만 입자로 묶습니다. 구슬을 한 번 누르면 점수가 한 번 오르고 다음 판에서도 점수판 글꼴이 유지되는지 확인해 주십시오.',
  refs:[
   ['PixiJS: 8.24.0 변경점 (영어)','https://github.com/pixijs/pixijs/releases/tag/v8.24.0'],
   ['PixiJS: 8.24.0 배포 기록 (영어)','https://api.github.com/repos/pixijs/pixijs/releases/tags/v8.24.0'],
   ['PixiJS: 초기화 전 screen 오류 (영어)','https://github.com/pixijs/pixijs/issues/10456'],
   ['PixiJS: 입자 일괄 그리기 (영어)','https://pixijs.com/8.x/guides/components/scene-objects/particle-container'],
   ['PixiJS: 그래픽 메모리 (영어)','https://pixijs.com/8.x/guides/concepts/garbage-collection'],
   ['PixiJS: 파일 관리 (영어)','https://pixijs.com/8.x/guides/components/assets'],
   ['PixiJS: 웹 글꼴 해제 (영어)','https://raw.githubusercontent.com/pixijs/pixijs/v8.24.0/src/assets/loader/parsers/loadWebFont.ts'],
   ['PixiJS: 저사양 기기 (영어)','https://pixijs.com/8.x/guides/concepts/performance-tips']
  ],
  next:['phaser','canvas','webgl']
 },
 konva:{
  lead:'Konva는 그림판의 도형을 하나씩 집어 옮기는 도구입니다. 말을 끄는 동안 아래 칸을 밝히려면 그 칸에 말이 올라왔는지 검사하도록 설정합니다.',
  fit:'보드게임에서 손가락으로 말을 옮길 때 고릅니다. 바닥은 그대로 두고 말만 움직이게 만들 수 있습니다.',
  risk:'말을 놓는 순간 다른 말과 부딪혀 튕겨야 한다면 충돌 계산도 필요합니다. 이때는 Arcade 물리를 갖춘 Phaser로 시작합니다.',
  essay:[
   ['한 층에 무엇을 묶을지 정합니다','바닥 타일마다 층을 만들면 타일 수만큼 그림판이 생깁니다. 움직이지 않는 타일은 한 층에 모읍니다. 공식 예제에서 권하는 **3~5개**는 층을 늘릴 때 참고할 상한입니다. 바닥과 말로 충분하면 두 층만 씁니다.'],
   ['집는 순간과 놓는 순간을 구별합니다','말을 어느 칸에 놓았는지만 채점한다면 손을 뗄 때 한 번 확인하면 됩니다. 놓을 수 있는 칸을 미리 알려 주려면 말이 지나가는 곳도 살펴야 합니다. 이때는 표시가 필요한 칸만 따로 떼어 입력을 받게 합니다.'],
   ['게임판을 확대해도 인쇄할 그림은 작을 수 있습니다','판에서 작은 칸을 고를 때는 커서 아래의 칸을 고정한 채 확대합니다. 인쇄할 파일이 작다면 저장할 때의 `pixelRatio`를 확인합니다. 기본값은 1이라서 게임판 너비가 500픽셀이면 저장한 파일도 그 너비로 나옵니다.']
  ],
  prompt:'Konva로 게임판을 만들어 주십시오. 말을 끌면 놓을 수 있는 칸만 밝히고 손을 떼면 선택한 칸을 표시합니다. 모서리를 확대해도 커서 아래 칸을 유지하고, 배경을 포함해 두 배 크기로 저장한 그림을 확인해 주십시오.',
  refs:[
   ['npm: konva 배포 기록 (영어)','https://registry.npmjs.org/konva'],
   ['Konva: 도형 끌어 놓기 (영어)','https://konvajs.org/docs/drag_and_drop/Drag_and_Drop.html'],
   ['Konva: 도형과 레이어 성능 (영어)','https://konvajs.org/docs/performance/All_Performance_Tips.html'],
   ['Konva: 레이어의 수 (영어)','https://konvajs.org/docs/performance/Layer_Management.html'],
   ['Konva: 커서를 기준으로 확대하기 (영어)','https://konvajs.org/docs/sandbox/Zooming_Relative_To_Pointer.html'],
   ['Konva: 고해상도 그림 저장 (영어)','https://konvajs.org/docs/data_and_serialization/High-Quality-Export.html'],
   ['Konva: 외부 그림을 넣은 뒤 저장 오류 (영어)','https://konvajs.org/docs/posts/Tainted_Canvas.html'],
   ['Konva: 놓을 대상 감지 (영어)','https://konvajs.org/docs/drag_and_drop/Drop_Events.html']
  ],
  next:['pixi','phaser','excalibur'],
  howto:{
   steps:[
    ['판과 말 나누기','겹쳐 놓는 그림판을 레이어라고 합니다. 바닥과 말을 다른 레이어에 두고 바닥에만 `listening(false)`를 적용합니다.'],
    ['손가락으로 옮기기','말에 `draggable`을 켜고 손을 떼는 순간인 `dragend`에 놓은 칸을 표시합니다. 마우스와 손가락으로 같은 칸에 놓아 표시를 비교합니다.'],
    ['판을 그림으로 저장하기','게임판을 500×500픽셀로 만들고 저장 배율을 2로 정합니다. 저장한 그림의 가로와 세로가 각각 1000픽셀인지 봅니다.']
   ],
   done:'저장한 그림을 열었을 때도 말이 놓은 칸에 그대로 남아 있습니다.',
   traps:[
    ['말을 끌고 지나가도 빈칸이 밝아지지 않습니다','끌기 중에는 밑에 있는 칸을 검사하지 않습니다.'],
    ['확대하면 가리키던 칸이 커서에서 멀어집니다','확대할 때 기준점까지 움직였습니다.'],
    ['배경 사진을 넣은 뒤 저장할 때 Tainted canvases may not be exported가 뜹니다','외부 사진의 출처 허용 설정을 확인합니다.']
   ]
  }
 },
 kaplay:{
  lead:'Kaboom.js를 이어받은 2D JavaScript·TypeScript 게임 도구입니다. 컴포넌트 배열로 빠르게 만들지만 안정판과 시험판을 구분해 설치합니다.',
  fit:'add() 배열에 sprite, pos, area, body를 나열해 짧은 코드로 2D 수업용 시제품을 만들 때 고릅니다. 설치 없이 90개 이상 예제가 든 KAPLAYGROUND에서 시험하거나 옛 Kaboom.js 프로젝트를 이어 갈 때도 맞습니다.',
  risk:'회전하는 다각형 강체나 기울어진 발판 물리가 필요하면 Arcade와 Matter 두 물리 엔진을 고를 수 있는 Phaser가 낫습니다. 초등학생이 블록을 직접 조립하는 수업에는 엔트리나 Scratch를 봅니다.',
  essay:[
   ['Replit이 중단한 Kaboom.js의 후속 포크입니다','Replit은 Kaboom.js 유지보수를 중단하고 커뮤니티가 개발을 이어 온 **KAPLAY**를 소개합니다. 이전 강좌를 옮길 때는 `kaplay@3001`을 설치하고 `import kaboom from "kaplay"`처럼 패키지 경로를 바꿉니다. 기존 호출 이름을 유지한 채 수업에서 쓸 조작과 충돌을 시험합니다.'],
   ['안정판 3001과 시험판 4000을 섞지 않습니다','npm의 기본 설치 태그 `latest`는 **3001.0.19**(2025-06-15)입니다. `next`는 4000.0.0-alpha.28(2026-12-08)을 가리킵니다. 태그는 바뀔 수 있으므로 수업 예제의 판을 유지하려면 `npm install --save-exact kaplay@3001.0.19`로 설치합니다.'],
   ['전역 오염을 막고 Phaser와 역할을 가릅니다','KAPLAY는 기본으로 `pos`, `sprite` 같은 짧은 이름을 `window` 전역에 올립니다. 배포 게임에서는 브라우저 기본 함수와 이름이 겹칠 수 있으므로 **`global: false`**를 켜고 `k.add()`처럼 컨텍스트 변수로 부릅니다. 물리는 `area`와 `body` 두 컴포넌트 중심이라 짧은 아케이드 게임에 알맞고, 물리 엔진 선택과 넓은 2D 구조가 필요하면 Phaser로 넘어갑니다.']
  ],
  prompt:'KAPLAY 3001.0.19에서 const k = kaplay({ global: false })로 시작하는 점프 게임을 작성해 주십시오. k.setGravity(100)으로 중력을 설정합니다. 사각형 주인공과 그 아래 바닥을 따로 만들고 두 객체 모두에 k.area()를 붙입니다. 주인공은 k.body(), 바닥은 k.body({ isStatic: true })로 설정합니다. k.onKeyPress로 스페이스 키를 받아 주인공이 isGrounded()일 때만 jump()를 호출해 주십시오. 착지와 공중 재입력을 시험하는 방법도 적어 주십시오.',
  refs:[
   ['KAPLAY Team: 공식 저장소와 KAPLAYGROUND 안내 (영어)','https://github.com/kaplayjs/kaplay/blob/master/README.md'],
   ['Replit: Kaboom 유지보수 중단과 KAPLAY 포크 안내 (영어)','https://github.com/replit/kaboom/blob/master/README.md'],
   ['KAPLAY Team: Kaboom.js에서 KAPLAY로 옮기기 (영어)','https://kaplayjs.com/docs/guides/migration-kaplay/'],
   ['KAPLAY Team: 3001.0.19 안정판 릴리스 노트 (영어)','https://github.com/kaplayjs/kaplay/releases/tag/3001.0.19'],
   ['KAPLAY Team: 4000.0.0-alpha.28 시험판 공지 (영어)','https://kaplayjs.com/blog/release-v4000-alpha-28'],
   ['KAPLAY Team: 전역 네임스페이스 회피와 최적화 (영어)','https://kaplayjs.com/docs/guides/optimization/'],
   ['KAPLAY Team: Area와 Body 물리 안내 (영어)','https://kaplayjs.com/docs/guides/physics'],
   ['Phaser Studio: Arcade와 Matter 물리 비교 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics']
  ],
  next:['phaser','arcade','vite']
 },
 three:{
  lead:'Three.js는 웹에서 모형과 카메라, 조명을 배치해 입체 장면을 그립니다. 예전에 만든 재질 효과를 유지하려면 화면을 그리는 방식부터 고릅니다.',
  fit:'과학 시간에 지층 모형을 여러 각도에서 보여 줄 때 고릅니다. 같은 카메라를 두고 모형이나 조명만 바꿔 차이를 보여 줄 수 있습니다.',
  risk:'교사 두 명이 한 장면을 동시에 꾸밀 계획이라면 공동 편집 기능이 필요합니다. 브라우저에서 함께 배치할 수 있는 PlayCanvas 편집기를 살펴봅니다.',
  essay:[
   ['기존 효과가 그리기 방식을 결정합니다','화면을 그리는 도구를 렌더러라고 합니다. 직접 만든 효과가 `ShaderMaterial`에 의존한다면 WebGLRenderer를 유지합니다. WebGPURenderer는 WebGPU를 쓸 수 없는 기기에서 WebGL 2로 전환할 수 있지만 그 재질을 지원하지 않습니다. 전환한 화면은 `forceWebGL`을 켜서 미리 확인합니다.'],
   ['금속 모형이 밝아졌다면 같은 각도로 비교합니다','r187에서 r188로 올리면 표준 재질에 주변광과 반구광의 반사가 더해집니다. 주변 풍경 그림이 없던 금속은 더 이상 검게만 나오지 않습니다. 반대로 풍경 그림과 이 조명을 보조광으로 함께 쓰던 장면이 밝아졌다면 모형을 고치기 전에 **보조광의 세기**부터 낮춥니다.'],
   ['화면 전체가 어두울 때는 색 변환부터 셉니다','화면에 맞게 색을 sRGB로 바꾸는 단계가 빠지면 어두워지고 두 번 거치면 밝아질 수 있습니다. 오래된 예제라면 `outputEncoding`이 `outputColorSpace`로 바뀌었는지 봅니다. r155 이전의 조명 방식을 쓰던 장면이라면 점광원의 세기도 다시 맞춥니다. 이제 점광원은 빛의 세기를 나타내는 칸델라 단위를 씁니다.']
  ],
  prompt:'Three.js로 지층 모형을 열어 주십시오. 파일을 읽지 못하면 오류를 표시하고 카메라와 조명을 따로 시험할 수 있게 합니다. 같은 모형을 바꿔 끼우며 쓰지 않는 도형과 그림이 계속 쌓이지 않는지 확인해 주십시오.',
  refs:[
   ['npm: three 배포 기록 (영어)','https://registry.npmjs.org/three'],
   ['Three.js: 버전을 올릴 때 달라지는 점 (영어)','https://github.com/mrdoob/three.js/wiki/Migration-Guide'],
   ['Three.js: 그리기 방식 선택 (영어)','https://threejs.org/manual/pages/webgpurenderer.html'],
   ['Three.js: r155 조명 변경 (영어)','https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733'],
   ['Three.js: 색 공간과 밝기 (영어)','https://threejs.org/manual/pages/color-management.html'],
   ['Three.js: 모델 읽기 (영어)','https://threejs.org/docs/pages/GLTFLoader.html'],
   ['Three.js: 카메라에 보이는 범위 (영어)','https://threejs.org/manual/pages/cameras.html'],
   ['Three.js: 재질과 그림 해제 (영어)','https://threejs.org/manual/pages/how-to-dispose-of-objects.html']
  ],
  next:['glb','projection','blender'],
  howto:{
   steps:[
    ['파일 열기','모형 파일을 읽는 GLTFLoader가 실패하면 `onError`로 파일 이름을 표시합니다. 성공하면 `scene.add`로 모형을 장면에 넣었는지 봅니다.'],
    ['카메라 맞추기','카메라를 모형으로 향하게 하고 가까운 경계인 near와 먼 경계인 far 사이에 모형을 둡니다. 모서리가 잘리는지 살핍니다.'],
    ['빛의 영향 가려내기','재질을 잠시 `MeshBasicMaterial`로 바꿉니다. 이때만 윤곽이 보이면 원래 재질과 조명을 살펴봅니다.']
   ],
   done:'원래 재질로 되돌려도 카메라 앞에서 모형 전체가 보입니다.',
   traps:[
    ['시작하자마자 WebGL 1 is not supported since r163이 뜹니다','현재 렌더러는 WebGL 2를 요구합니다.'],
    ['모형에 따로 붙인 표지판만 유난히 밝거나 어둡습니다','그림의 색 공간을 확인합니다.'],
    ['모형을 교체할 때마다 메모리 통계에 도형이 계속 쌓입니다','화면에서 빠진 도형이 메모리에 남았습니다.']
   ]
  }
 },
 babylon:{
  lead:'Babylon.js는 웹에서 입체 장면과 물리 실험을 만드는 엔진입니다. 공을 떨어뜨리려면 물리 계산을 맡을 도구를 장면에 연결합니다.',
  fit:'고정된 바닥에 공을 떨어뜨리고 장면 검사기로 물체를 살필 때 고릅니다. 실험값은 Babylon GUI로 화면에 표시할 수 있습니다.',
  risk:'교사들이 동시에 실험실을 꾸미려면 같은 장면을 함께 편집할 공간이 필요합니다. 이때는 PlayCanvas의 웹 편집기를 고릅니다.',
  essay:[
   ['공을 그리는 파일과 움직이는 파일을 구별합니다','Babylon.js에서 물리 계산을 연결하는 부품을 플러그인이라고 합니다. 실제로 계산을 맡는 **Havok은 별도 패키지**라서 엔진과 버전 번호가 다릅니다. 장면 검사기인 Inspector도 처음 열 때 외부 CDN에서 파일을 따로 받으므로, 외부 접속이 막힌 학교망이라면 앱에 직접 포함해 씁니다.'],
   ['측정은 getFps, 품질 조절은 SceneOptimizer입니다','공을 하나씩 늘리며 태블릿의 실제 그리기 속도를 잴 때는 `engine.getFps()`를 읽습니다. `SceneOptimizer`는 목표 속도인 초당 60장에 못 미치면 2000밀리초마다 화질을 단계적으로 낮추는 도구입니다. 실험 중 **화질이 자동으로 낮아지지 않게** 측정과 조절을 분리합니다.']
  ],
  prompt:'Babylon.js로 낙하 실험을 구성해 주십시오. await HavokPhysics()로 Havok을 준비한 뒤 enablePhysics()로 중력을 켜고 바닥 질량은 0, 공은 1로 만듭니다. 공을 하나씩 늘리면서 engine.getFps()로 실제 그리기 속도를 화면에 표시해 주십시오.',
  refs:[
   ['npm: @babylonjs/core 배포 기록 (영어)','https://registry.npmjs.org/@babylonjs/core'],
   ['Babylon.js: 검사기 패키지 (영어)','https://raw.githubusercontent.com/BabylonJS/Babylon.js/9.40.0/packages/dev/inspector/README.md'],
   ['Babylon.js: 화면에 글자 넣기 (영어)','https://doc.babylonjs.com/features/featuresDeepDive/gui/gui'],
   ['Babylon.js: 물리 엔진 연결 (영어)','https://doc.babylonjs.com/features/featuresDeepDive/physics/usingPhysicsEngine'],
   ['Babylon.js: Havok 초기화 (영어)','https://raw.githubusercontent.com/BabylonJS/havok/main/README.md'],
   ['Babylon.js: 질량과 움직임 (영어)','https://raw.githubusercontent.com/BabylonJS/Babylon.js/9.40.0/packages/dev/core/src/Physics/v2/physicsAggregate.ts'],
   ['Babylon.js: SceneOptimizer 동작과 getFps (영어)','https://raw.githubusercontent.com/BabylonJS/Babylon.js/9.40.0/packages/dev/core/src/Misc/sceneOptimizer.ts'],
   ['Babylon.js: 성능 조절 (영어)','https://doc.babylonjs.com/features/featuresDeepDive/scene/sceneOptimizer']
  ],
  next:['three','playcanvas','reactthreefiber']
 },
 playcanvas:{
  lead:'PlayCanvas는 입체 장면을 함께 꾸미는 웹 편집기와 3D 엔진을 제공합니다. 무료 요금제의 프로젝트는 다른 이용자에게도 보입니다.',
  fit:'두 교사가 같은 실험실에서 조명과 모형을 나눠 배치할 때 고릅니다. 공개해도 되는 수업용 모형으로 시작합니다.',
  risk:'반 안에서만 볼 자료는 공개 프로젝트에 올리지 않습니다. 편집기를 거치지 않고 엔진을 직접 쓰거나 비공개 프로젝트를 지원하는 요금제를 검토합니다.',
  essay:[
   ['볼 사람과 고칠 사람을 따로 정합니다','무료 요금제는 공개 프로젝트 수와 그 팀원 수에 제한이 없고 저장 공간은 1 GB입니다. 동료 한 명에게만 편집 권한을 주더라도 **공개 프로젝트는 모든 이용자가 볼 수 있습니다**. 비공개 프로젝트를 지원하는 Personal(월 15달러)과 Organization(좌석당 월 50달러)은 매달 자동 결제됩니다.'],
   ['상대가 고른 물체부터 살핍니다','동료가 조명을 고르면 물체 목록인 Hierarchy에서 그 항목 오른쪽에 작은 사각형이 나타납니다. 한 사람은 조명을 맡고 다른 사람은 모형을 움직입니다. 카메라는 그대로 두면 어느 쪽을 바꿨을 때 그림이 달라졌는지 비교할 수 있습니다.']
  ],
  prompt:'PlayCanvas에서 공개 가능한 모형으로 실험대를 구성해 주십시오. 카메라를 고정하고 모형과 조명을 따로 고를 수 있게 합니다. 동료가 고른 조명을 목록에서 구별할 수 있는지 확인해 주십시오.',
  refs:[
   ['npm: playcanvas 배포 기록 (영어)','https://registry.npmjs.org/playcanvas'],
   ['PlayCanvas: 편집기 요금 (영어)','https://playcanvas.com/plans'],
   ['PlayCanvas: 서비스 조건 (영어)','https://playcanvas.com/terms'],
   ['PlayCanvas: 공개 프로젝트의 범위 (영어)','https://developer.playcanvas.com/user-manual/editor/projects/settings/'],
   ['PlayCanvas: 편집 권한 (영어)','https://developer.playcanvas.com/user-manual/editor/projects/team-management/'],
   ['PlayCanvas: 실시간 협업 (영어)','https://developer.playcanvas.com/user-manual/editor/realtime-collaboration/'],
   ['PlayCanvas: 프로젝트 복제 제한 (영어)','https://developer.playcanvas.com/user-manual/editor/projects/creating/'],
   ['PlayCanvas: 독립 엔진 (영어)','https://developer.playcanvas.com/user-manual/engine/']
  ],
  next:['three','babylon','reactthreefiber']
 },
 reactthreefiber:{
  lead:'React Three Fiber는 Three.js 모형을 React 화면의 한 부품으로 다룹니다. React 18에는 8판, 19에는 9판을 맞춥니다.',
  fit:'행성 목록과 입체 모형에서 같은 행성을 선택하게 만들 때 씁니다. 선택한 이름은 React가 기억하고 공전은 모형 쪽에서 계산합니다.',
  risk:'단순한 모형 뷰어 하나를 넣을 때는 기존 페이지가 React를 쓰는지 봅니다. React가 없는 페이지라면 Three.js로 카메라와 모형을 직접 배치합니다.',
  essay:[
   ['선택은 한 번, 공전은 매 순간입니다','행성을 고르면 이름과 설명이 함께 바뀌어야 하므로 선택 결과를 React 상태에 넣습니다. 반면 공전 각도를 바꿀 때마다 `setState`를 호출하면 React가 부품을 다시 그립니다. 화면을 그릴 때마다 실행되는 `useFrame`에서 행성의 위치만 직접 바꿉니다.'],
   ['멈춘 모형을 다시 그릴 때','행성을 골라 설명을 읽는 동안 모형이 멈춰 있다면 `frameloop`을 `demand`로 설정해 배터리를 아낄 수 있습니다. 이 모드에서 카메라를 직접 움직였다면 `invalidate()`로 다음 그림을 요청합니다. 공전처럼 계속 움직여야 하는 장면과 구분합니다.']
  ],
  prompt:'행성 목록과 React Three Fiber 모형을 연결해 주십시오. 선택한 행성만 React 상태에 넣고 useFrame은 Canvas 안 부품에서 지난 시간에 맞춰 공전을 계산합니다. 행성을 바꿔도 이전 모형의 자원이 쌓이지 않는지 확인해 주십시오.',
  refs:[
   ['npm: @react-three/fiber 배포 기록 (영어)','https://registry.npmjs.org/@react-three/fiber'],
   ['React Three Fiber: React 판 맞추기 (영어)','https://r3f.docs.pmnd.rs/getting-started/introduction'],
   ['React Three Fiber: 9.8.2의 필수 라이브러리 (영어)','https://github.com/pmndrs/react-three-fiber/blob/v9.8.2/packages/fiber/package.json'],
   ['React Three Fiber: 반복 갱신 비용 (영어)','https://r3f.docs.pmnd.rs/advanced/pitfalls'],
   ['React Three Fiber: 필요할 때만 그리기 (영어)','https://r3f.docs.pmnd.rs/advanced/scaling-performance'],
   ['React Three Fiber: React 장면과 프레임 (영어)','https://r3f.docs.pmnd.rs/api/hooks'],
   ['React Three Fiber: 부품을 뺄 때 (영어)','https://r3f.docs.pmnd.rs/api/objects'],
   ['React Three Fiber: 화면 밖에서 호출한 오류 (영어)','https://raw.githubusercontent.com/pmndrs/react-three-fiber/v9.8.2/packages/fiber/src/core/hooks.tsx']
  ],
  next:['three','babylon','playcanvas']
 },
 defold:{
  lead:'Defold는 물체마다 Lua 코드로 움직임과 상태를 정하는 게임 엔진입니다. 웹으로도 내보내려면 Lua 5.1.4에서 쓸 수 있는 문법을 고릅니다.',
  fit:'같은 모습의 적을 여럿 배치하고 방패를 든 적만 따로 표시할 때 고릅니다. 각 적의 상태를 코드에서 어디에 저장하는지 읽을 수 있어야 합니다.',
  risk:'Lua를 새로 배우기 어렵다면 익숙한 언어부터 고릅니다. JavaScript나 TypeScript로 게임 규칙을 써 왔다면 Phaser로 이어 갈 수 있습니다.',
  essay:[
   ['그림과 소리를 넣고 다시 잽니다','Defold가 공개한 웹 다운로드 크기 0.83 MB는 1.13.0에서 기본 설정으로 내보낸 **빈 프로젝트**의 수치입니다. 압축 방식은 표와 각주의 설명이 다릅니다. 수업에 쓸 게임을 처음 여는 기기에서 전송량을 따로 잽니다. 서버가 사이트 격리를 지원하지 않으면 단일 스레드 방식인 wasm-web을 포함해 내보냅니다.'],
   ['학생 작품에도 저작권 고지를 넣습니다','엔진과 편집기는 무료이고 완성한 게임을 팔아도 엔진 로열티가 없습니다. 작품에는 Defold 라이선스와 저작권 고지를 넣습니다. 편집기나 엔진 자체는 고쳐서 판매할 수 없습니다.']
  ],
  prompt:'Defold에서 적 세 명이 같은 Lua 스크립트를 쓰도록 만들어 주십시오. 웹 호환을 위해 Lua 5.1 문법만 쓰고 방패 상태는 전역이나 최상단 local이 아닌 각자의 self에 저장합니다. 한 명만 방패를 든 장면을 웹으로 내보내고 다른 두 명의 상태가 바뀌지 않는지 확인해 주십시오.',
  refs:[
   ['Defold Foundation: 안정판 기록 (영어)','https://github.com/defold/defold/releases/tag/1.14.2'],
   ['Defold Foundation: 편집기 지원 환경과 사용료 (영어)','https://defold.com/faq/faq/'],
   ['Defold Foundation: 빈 프로젝트 크기 (영어)','https://defold.com/product/'],
   ['Defold Foundation: 웹 파일과 서버 응답 (영어)','https://defold.com/manuals/html5/'],
   ['Defold Foundation: Lua 상태 저장 (영어)','https://defold.com/manuals/lua/'],
   ['Defold Foundation: 라이선스와 표시 의무 (영어)','https://defold.com/license/'],
   ['Phaser: 웹 게임 개발 언어 (영어)','https://phaser.io/oss/docs/phaser/getting-started/what-is-phaser'],
   ['Defold Foundation: 운영체제별 다운로드 안내 (영어)','https://defold.com/download/']
  ],
  next:['godot','gdevelop','pygame']
 },
 cocos:{
  lead:'Cocos Creator는 장면을 배치하고 TypeScript로 동작을 붙이는 게임 편집기입니다. 웹으로 내보낼 때 창을 채울지 해상도를 고정할지 고릅니다.',
  fit:'같은 카드 짝 맞추기를 휴대폰과 교실 PC에서 보여 줄 때 씁니다. 창 너비를 바꿔도 카드가 모두 보이는지 두 방식으로 비교합니다.',
  risk:'Creator 3.8의 WeChat 미니게임 안내에는 VideoPlayer와 WebView가 지원되지 않는다고 나옵니다. 영상 힌트가 꼭 필요하면 일반 웹으로 내보내고 브라우저에서 재생을 시험합니다.',
  essay:[
   ['창을 줄이고 맨 끝 카드를 눌러 봅니다','Web Mobile을 고르면 게임 화면이 기본적으로 브라우저 창을 채웁니다. Web Desktop은 내보낼 때 정한 해상도를 창 크기와 무관하게 유지합니다. WeChat 미니게임을 시험할 때는 Preferences > Native Develop에 WeChat DevTools 경로를 지정한 뒤 앱 식별자를 넣고 Build와 Play를 실행합니다.'],
   ['예제의 판과 계정·라이선스를 먼저 읽습니다','공식 다운로드 목록에서 확인한 편집기는 3.8.8이고 3.8.8 런타임 엔진은 MIT 라이선스여서 배포할 때 저작권과 허가 문구를 포함합니다. Cocos Dashboard를 열면 Cocos Developer Account 로그인 화면이 나타납니다. 2.x와 3.x는 API가 완전히 호환되지 않아 예제의 판을 맞춥니다. 공식 포럼 운영진은 앞으로 COCOS 4와 PinK에 개발을 집중한다고 밝혔으며 3.8 지원 종료일은 안내하지 않았습니다.']
  ],
  prompt:'Cocos Creator 3.8.8에서 카드 짝 맞추기를 TypeScript로 만들어 주십시오. Web Mobile(창 채움)과 Web Desktop(해상도 고정)으로 각각 내보내 창 너비를 좁혔을 때 맨 오른쪽 카드가 맞춰지는지 잘리는지 비교해 주십시오.',
  refs:[
   ['Cocos: 공식 다운로드와 출시 기록 (영어)','https://www.cocos.com/en/creator-download'],
   ['Cocos: 3.8 설명서와 판 호환성 (영어)','https://docs.cocos.com/creator/3.8/manual/en/'],
   ['Cocos: 웹 화면 설정 (영어)','https://docs.cocos.com/creator/3.8/manual/en/editor/publish/publish-web.html'],
   ['Cocos: WeChat 미니게임 내보내기 (영어)','https://docs.cocos.com/creator/3.8/manual/en/editor/publish/publish-wechatgame.html'],
   ['Cocos: 설치와 그래픽 오류 (영어)','https://docs.cocos.com/creator/3.8/manual/en/getting-started/install/'],
   ['Cocos: 개발 도구의 향후 방향 (중국어)','https://forum.cocos.org/t/topic/178340/9'],
   ['Cocos: TypeScript 지원 (영어)','https://raw.githubusercontent.com/cocos/cocos-engine/3.8.8/README.md'],
   ['Cocos: 3.8.8 엔진 MIT 라이선스 (영어)','https://raw.githubusercontent.com/cocos/cocos-engine/3.8.8/LICENSE.md']
  ],
  next:['phaser','unity','godot']
 },
 renpy:{
  lead:'Ren’Py는 대사와 선택지를 대본 순서대로 적어 이야기 게임을 만드는 도구입니다. 웹 내보내기는 베타 단계여서 학생이 쓸 브라우저에서 먼저 읽어 봅니다.',
  fit:'두 증인 중 누구의 진술을 먼저 들었는지에 따라 마지막 질문을 바꾸는 추리 수업에 맞습니다. 선택지에 조건을 붙이면 단서를 읽은 학생에게만 새 질문을 보여 줄 수 있습니다.',
  risk:'주인공이 뛰어다니며 벽에 부딪히거나 경사면을 내려오는 장면이 중심이면 이동 규칙부터 설계해야 합니다. 이런 게임은 Godot의 캐릭터 이동 기능을 살펴봅니다.',
  essay:[
   ['대본 한 편을 두 번 읽어 분량을 정합니다','터미널에서 Ren’Py의 dialogue 명령을 실행하면 대사가 dialogue.tab 파일에 모입니다. 선택지 문구까지 함께 보려면 `--strings` 옵션을 붙입니다. 이 목록에서 증인마다 다른 대사와 공통 대사를 나눈 뒤 두 경로를 소리 내어 읽고 시간을 잽니다. **더 오래 걸린 쪽**에 토의 시간을 더해 수업 시간을 넘으면 그 경로의 대사부터 줄입니다.'],
   ['글꼴을 바꾼 뒤 긴 진술을 살핍니다','한글이 보이더라도 긴 대사가 어색한 곳에서 끊길 수 있습니다. 띄어쓰기를 쓰는 한국어 대본이라면 gui.rpy에서 `define gui.language = "korean-with-spaces"`를 시험합니다. 같은 진술을 휴대폰에서 다시 읽으며 줄이 바뀌는 자리를 비교합니다.'],
   ['다시 열 때도 같은 파일을 받을 수 있습니다','실행기의 Web (Beta)에서 Build and Open in Browser를 누르면 제작 PC에 시험용 웹 서버가 열립니다. Ren’Py 웹 안내에 따르면 **파일 하나가 50 MB를 넘으면** 브라우저가 보관하지 않아 게임을 열 때마다 다시 받습니다. 두 번째에도 오래 걸리면 진술을 녹음한 파일부터 확인합니다.']
  ],
  prompt:'Ren’Py에서 두 증인의 진술을 어떤 순서로 들을지 선택하는 대본을 만들어 주십시오. 단서를 읽었을 때만 마지막 질문을 고를 수 있게 하고 다시 조사하는 선택지는 항상 남깁니다. 경로별로 학생이 읽는 대사와 공통 대사를 구분해 주십시오.',
  refs:[
   ['Ren’Py: 정식 배포판 (영어)','https://www.renpy.org/release/8.6.2'],
   ['Ren’Py: 웹 빌드와 파일 다운로드 (영어)','https://www.renpy.org/doc/html/web.html'],
   ['Ren’Py: 대사와 메뉴 글꼴 (영어)','https://www.renpy.org/doc/html/gui.html'],
   ['Ren’Py: 한글 표시와 줄바꿈 (영어)','https://www.renpy.org/doc/html/text.html'],
   ['Ren’Py: 조건이 붙은 선택지 (영어)','https://www.renpy.org/doc/html/menus.html'],
   ['Ren’Py: 대사 추출 명령 (영어)','https://www.renpy.org/doc/html/cli.html'],
   ['Ren’Py: 그래픽 지원 조건 (영어)','https://www.renpy.org/doc/html/changelog.html'],
   ['Godot Engine: 캐릭터 이동과 충돌 (영어)','https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html']
  ],
  next:['godot','state','gdevelop']
 },
 pygame:{
  lead:'Python으로 입력, 그림, 소리를 다루는 2D 라이브러리입니다. 소수 좌표를 쓰는 FRect가 필요한 수업에서는 pygame-ce를 고릅니다.',
  fit:'이미 Python이 깔린 정보 교과 실습실에서 배운 문법 그대로 2D 미로나 퍼즐을 만들 때 고릅니다. 화면 갱신과 키 입력을 코드 한 줄씩 확인하는 수업에 맞습니다.',
  risk:'학생 기기에 Python을 설치하기 어렵고 웹으로만 나눌 게임이라면 Phaser를 검토합니다. 시각 장면 편집기와 내장 2D·3D 물리가 필요하면 Godot을 봅니다.',
  essay:[
   ['원본 pygame과 pygame-ce를 구분합니다','원본 pygame 2.6.1은 2024년 9월 29일에 나온 Python 3.13 수정판입니다. pygame-ce 2.5.8은 Python 3.10부터 3.15까지 지원합니다. 두 배포판 모두 `import pygame`으로 불러오므로 판 번호만으로 구분하기 어렵습니다. 실습용 가상 환경을 새로 만들어 `pygame-ce`만 설치합니다. 정수 좌표를 쓰는 `Rect`에 작은 이동량을 더하면 소수 부분을 잃을 수 있습니다. **`FRect`**에 위치를 저장하면 화면에 그리기 전까지 소수 좌표를 유지할 수 있습니다.'],
   ['웹에서 멈추지 않도록 루프를 바꿉니다','`pygbag`은 미리 준비된 웹용 Python과 pygame-ce로 게임을 실행합니다. 게임 루프가 브라우저에 제어를 돌려주지 않으면 탭이 멈출 수 있습니다. 진입 파일 이름을 `main.py`로 두고 루프를 `async def main()`으로 감싼 뒤, 매 프레임 끝에 **`await asyncio.sleep(0)`**을 넣어야 합니다. `asyncio.run(main())` 아래에는 종료 코드를 적지 않습니다. 그림과 글꼴은 프로젝트 폴더 안에 모으고 소리는 WAV나 MP3 대신 OGG 형식으로 바꿉니다.'],
   ['느린 컴퓨터에서도 같은 거리를 움직입니다','`clock.tick(60)`은 초당 프레임 수에 상한을 둡니다. 한 프레임에 1픽셀씩 움직이면 1초에 30장을 그린 컴퓨터에서는 30픽셀만 이동합니다. **`dt = clock.tick(60) / 1000`**으로 지난 프레임부터 흐른 시간을 초로 구합니다. 초당 30픽셀로 움직이는 캐릭터라면 매번 `30 * dt`만큼 좌표를 바꿉니다.']
  ],
  prompt:'pygame-ce 2.5.8용 미로 게임을 maze/main.py에 만들어 주십시오. import asyncio를 넣고 pygame.init() 뒤 pygame.key.set_repeat()으로 반복 입력을 끕니다. async def main() 안에서 매 프레임 pygame.event.get()으로 이벤트를 읽고 pygame.QUIT를 만나면 종료합니다. 방향키의 pygame.KEYDOWN마다 다음 한 칸이 통로일 때만 이동합니다. 한글 안내문은 maze 폴더에 함께 둔 배포 가능한 한글 .ttf 파일을 pygame.font.Font로 불러와 그립니다. 화면을 그린 뒤 pygame.display.flip(), clock.tick(60), await asyncio.sleep(0)을 차례로 실행합니다. 파일은 asyncio.run(main())으로 끝냅니다. PC에서 실행한 뒤 python -m pygbag maze로 localhost:8000에서도 엽니다. 두 화면에서 한글이 보이고 키를 길게 눌러도 한 칸만 이동하며 벽 앞에서 멈추는지 확인합니다.',
  refs:[
   ['pygame-community: pygame-ce 2.5.8 출시와 충돌 방지 (영어)','https://github.com/pygame-community/pygame-ce/releases/tag/2.5.8'],
   ['pygame-web: 웹에서 종료 코드가 실행되는 순서 (영어)','https://github.com/pygame-web/pygbag/blob/main/README.md'],
   ['pygame-community: Rect와 FRect 설명서 (영어)','https://pyga.me/docs/ref/rect.html'],
   ['pygame-community: 이벤트 큐와 창 멈춤 방지 (영어)','https://pyga.me/docs/ref/event.html'],
   ['pygame-community: 새로 누른 키와 반복 입력 (영어)','https://pyga.me/docs/ref/key.html'],
   ['pygame-community: 시스템 글꼴과 기본 글꼴 (영어)','https://pyga.me/docs/ref/font.html'],
   ['pygame-web: Pygbag 브라우저 패키징 안내 (영어)','https://pygame-web.github.io/wiki/pygbag/'],
   ['pygame-community: 경과 시간으로 이동하는 예제 (영어)','https://pyga.me/docs/']
  ],
  next:['defold','phaser','loop']
 },
 twine:{
  lead:'선택지에 따라 결말이 갈리는 인터랙티브 이야기를 만드는 편집기입니다. 브라우저 버전은 로컬 저장소에만 남아 사본 백업이 필수입니다.',
  fit:'국어·역사·도덕 수업에서 장면 카드를 선으로 이어 선택형 이야기나 텍스트 RPG를 만들고 HTML 파일 하나로 배포할 때 고릅니다. 설치 권한이 없는 크롬북이나 태블릿에서도 브라우저 버전으로 바로 시작할 수 있습니다.',
  risk:'캐릭터 스탠딩 일러스트와 배경음 연출이 중심인 비주얼 노벨이라면 미디어 관리가 내장된 Ren\'Py가 맞습니다. 실시간 충돌이나 점프가 필요한 액션 게임은 Phaser나 GDevelop을 봅니다.',
  howto:{
   steps:[
    ['기기 환경에 맞춰 앱과 브라우저를 고릅니다','설치가 가능한 Windows, macOS, Linux PC에는 **App Twine**을 씁니다. 설치가 막힌 교실 기기나 태블릿은 브라우저 버전인 Browser Twine을 엽니다. iOS에서는 홈 화면에 추가한 뒤 그 아이콘으로 시작합니다.'],
    ['글을 쓰기 전에 이야기 형식을 정합니다','Twine > Story Formats에서 형식을 선택하고 Use as Default Format을 누릅니다. **Used as Default** 표시를 확인합니다. 이미 만든 이야기는 Story > Details에서 바꿉니다.'],
    ['수업이 끝나면 Archive 사본을 내려받습니다','**Library > Archive**는 보관함 전체를 담습니다. 본인만 쓰는 보관함에서 사본을 만들어 비공개로 보관하고 제출할 한 편만 따로 발행합니다.'],
    ['Publish to File로 HTML 파일을 발행합니다','제출하거나 배포할 이야기는 **Build > Publish to File**로 내보냅니다. 그림과 소리가 있으면 발행한 HTML 옆 폴더에 두고 상대 경로로 연결합니다.']
   ],
   done:'발행 파일에서 결말까지 진행하고, 비어 있는 별도 보관함에서 Library > Import로 사본이 복원되는지 확인합니다.',
   traps:[
    ['지난주에 만든 이야기가 브라우저의 보관함에서 보이지 않습니다','다른 브라우저나 프로필을 열었거나 해당 사이트의 저장 데이터가 지워졌을 수 있습니다.'],
    ['발행한 HTML의 공유 주소를 열면 첫 장면 대신 다운로드 창이 뜹니다','일부 파일 공유 서비스는 HTML을 브라우저에서 실행하지 않고 파일로만 전달합니다.'],
    ['발행한 HTML만 다른 기기로 옮겼더니 그림이 보이지 않습니다','상대 경로로 연결한 그림은 HTML에 포함되지 않습니다.'],
    ['Safari에서 Publish to File을 눌렀더니 저장 대신 blob:// 탭이 열립니다','일부 Safari 버전은 바로 내려받지 않고 새 탭으로 발행 결과를 엽니다.']
   ]
  },
  essay:[
   ['브라우저의 저장 공간과 백업을 구분합니다','Browser Twine은 현재 브라우저 프로필에 이야기를 저장합니다. 보관함 용량은 브라우저마다 다르며 보통 **5MB** 정도입니다. 사이트 데이터를 지우거나 프로필을 삭제하면 작업이 사라질 수 있습니다. Safari에서 1주일 동안 Twine을 열지 않은 경우에도 유실될 수 있습니다. App Twine은 실행할 때와 작업 중 20분마다 사본을 남기며 기본 위치는 Backups 폴더입니다.'],
   ['이야기 형식은 시작 전에 하나를 정합니다','Twine은 장면 카드를 엮는 편집기이고, 실제 브라우저에서 글, 조건문, 변수를 실행하는 엔진은 **Story Format**입니다. 내장 형식은 Harlowe, Chapbook, SugarCube, Snowman 네 가지입니다. 문법과 화면 방식이 서로 크게 달라 도중에 형식을 바꾸면 코드를 다시 고치는 데 시간이 많이 듭니다. Story Formats에서 기본 형식을 바꿔도 이미 만든 이야기에는 적용되지 않고 새 이야기부터 바뀝니다.'],
   ['발행 파일은 그 자체로 편집 가능한 원본입니다','Build > Publish to File로 내보낸 HTML을 브라우저에서 열어 이야기를 진행할 수 있습니다. Twine에서 **Library > Import**로 다시 편집할 수 있으므로 숨겨야 할 정답이나 비밀값은 넣지 않습니다. 파일 이름을 바꿔도 브라우저에 뜨는 이야기 제목은 Twine 안의 원래 제목을 따릅니다. 평문으로 편집하려면 `Export as Twee`로 `.twee` 파일을 내보냅니다.']
  ],
  prompt:'Twine에서 Harlowe로 실행할 역사 이야기의 Twee 초안을 써 주십시오. 첫 장면에서 점수를 0으로 놓고 선택지 세 개에 각각 1점, 0점, -1점을 줍니다. 양수일 때와 나머지 경우의 결말을 나누고 다른 형식의 문법을 섞지 마십시오. 가져온 뒤 형식과 결말을 확인하는 절차도 적어 주십시오.',
  refs:[
   ['IFTF: Twine 2.12.1 릴리스 노트 (영어)','https://twinery.org/reference/en/release-notes/2-12.html'],
   ['IFTF: 앱 버전과 브라우저 버전 설치 안내 (영어)','https://twinery.org/reference/en/getting-started/installing.html'],
   ['IFTF: 기본 개념·5MB 저장·네 가지 이야기 형식 (영어)','https://twinery.org/reference/en/getting-started/basic-concepts.html'],
   ['IFTF: Archive 백업과 Twee 내보내기 (영어)','https://twinery.org/reference/en/story-library/exporting.html'],
   ['IFTF: HTML 발행과 Borogove·Itch.io 호스팅 (영어)','https://twinery.org/reference/en/publishing/publishing.html'],
   ['IFTF: 20분 자동 백업과 사본 복구 (영어)','https://twinery.org/reference/en/troubleshooting/backups.html'],
   ['IFTF: 이야기 가져오기와 덮어쓰기 (영어)','https://twinery.org/reference/en/story-library/creating.html'],
   ['IFTF: 이미지·소리 상대 경로와 재발행 주의 (영어)','https://twinery.org/reference/en/limitations/multimedia.html']
  ],
  next:['renpy','itch','githubpages']
 },
 arcade:{
  lead:'Phaser 4.3.0 안에서 축에 고정된 직사각형과 원으로 충돌을 계산하는 물리 엔진입니다. 그림을 돌려도 직사각형 충돌 상자는 회전하지 않습니다.',
  fit:'발판 점프나 슈팅처럼 충돌 범위를 직사각형과 원으로 정할 수 있는 2D 게임에 맞습니다. 타일맵에서는 부딪힐 타일을 표시하고 캐릭터와 타일 레이어 사이에 충돌을 등록합니다.',
  risk:'상자가 기울어 무너지거나 경사로를 굴러 내려가야 하면 Matter Physics로 옮깁니다. 빠른 공이 움직이는 장애물에 닿는지 이동 경로까지 검사하려면 Rapier를 봅니다.',
  howto:{
   steps:[
    ['Arcade 설정과 디버그 외곽선을 켭니다','`physics.default`를 `\'arcade\'`로 정합니다. **`physics.arcade`** 안에 `gravity: { y: 900 }`, `fixedStep: true`, `fps: 60`, `debug: true`를 넣습니다.'],
    ['정적 발판을 늘린 뒤 충돌체를 맞춥니다','`this.physics.add.staticGroup()`으로 만든 그룹에 `create()`로 발판을 추가합니다. 발판에 `setDisplaySize()`를 적용한 직후 **`refreshBody()`**를 부릅니다. `this.physics.add.collider(player, platforms)`로 캐릭터와 발판 그룹을 연결합니다.'],
    ['원본 픽셀 기준으로 여백을 잘라 냅니다','캐릭터 그림 둘레에 투명 여백이 있으면 `body.setSize()`와 `setOffset()`으로 실제 몸통만 감쌉니다. 둥글게 굴러가는 공이나 탄환은 **`setCircle()`**로 원 충돌체를 지정합니다.'],
    ['착지 판정과 단방향 발판을 시험합니다','아래에서 뛰어오를 발판의 `body.checkCollision`에서 `down`, `left`, `right`를 끕니다. 착지는 `player.body.blocked.down`으로 판정합니다. 발판 아래에서 뛰어올라 윗면에 착지하는지 봅니다. 동전은 `this.physics.add.overlap()`으로 연결하고 공중에서 동전과 겹칠 때 점프를 시도합니다.']
   ],
   done:'디버그 외곽선이 발판 양끝과 캐릭터 몸통에 맞고, 공중에서 동전과 겹쳐도 추가 점프가 일어나지 않습니다.',
   traps:[
    ['회전시킨 막대 그림 바깥의 허공에서 캐릭터가 부딪힙니다','직사각형 충돌 상자는 그림을 돌려도 수평을 유지합니다.'],
    ['빠르게 떨어지는 캐릭터가 타일 바닥을 뚫고 빠집니다','한 번에 타일을 지나치거나 타일에 너무 깊이 들어가면 세로로 밀어내지 못할 수 있습니다.'],
    ['길게 늘린 정적 발판의 양끝에 서면 캐릭터가 아래로 떨어집니다','정적 충돌체는 그림 크기 변경을 자동으로 따라오지 않습니다.'],
    ['공중에서 동전과 겹치는 순간 다시 점프할 수 있습니다','바닥을 확인할 때 동전과 겹쳐도 참이 될 수 있는 `touching.down`을 썼습니다.']
   ]
  },
  essay:[
   ['직사각형 충돌 상자는 끝까지 수평입니다','Arcade Physics에서 직사각형 그림을 돌려도 충돌 상자의 변은 화면의 가로·세로축과 나란합니다. 공처럼 어느 방향에서나 윤곽이 둥근 물체에는 **원 충돌체**가 맞습니다. 긴 막대의 기울기와 모서리까지 맞춰야 한다면 같은 Phaser 안의 Matter Physics를 고릅니다. 한 장면에서 두 엔진을 함께 켜더라도 Arcade 물체와 Matter 물체는 서로 충돌하지 않습니다.'],
   ['벽을 완전히 건너뛰는지 먼저 봅니다','두 물체가 한 번의 이동으로 서로 지나치면 검사할 때는 이미 떨어져 있습니다. 이때는 물리 계산을 더 자주 하거나 최고 속도를 낮춥니다. 아직 겹쳐 있다면 **물체끼리 부딪힐 때와 타일에 닿을 때**를 구분합니다. 두 직사각형이 가로로 각각 6픽셀과 2픽셀을 움직였다면 기본 여유분 4픽셀을 더해 12픽셀까지 비교합니다. 타일 윗면으로 떨어질 때는 겹친 깊이를 `tileBias`와 직접 비교합니다.'],
   ['고정 간격과 시간 배율을 맞춥니다','Phaser 4.3.0의 기본 설정은 `fixedStep: true`, `fps: 60`, `timeScale: 1`입니다. 한 물리 단계를 1/60초로 고정하므로 초당 120장을 그리는 화면에서는 일부 프레임에만 움직여 화면이 떨릴 수 있습니다. 이때는 `fps`를 화면에 맞춰 올리거나 `fixedStep: false`로 바꿉니다. 다만 `fixedStep: false`로 두면 **`fps`와 `timeScale`이 모두 무시**됩니다. `timeScale`은 2.0이 절반 속도이고 0.5가 두 배 속도이므로 반대로 넣지 않도록 주의합니다.'],
   ['움직이는 캐릭터와 고정 가시의 크기를 따로 맞춥니다','움직이는 캐릭터는 `body.setSize()`와 `body.setOffset()`에 **원본 그림의 픽셀 수**를 넣습니다. `setSize()`는 기본적으로 줄인 상자를 그림 가운데에 둡니다. 반면 고정 가시는 그림을 확대하고 `refreshBody()`를 부르면 충돌 상자가 그림 전체를 덮습니다. 투명 여백까지 제외하려면 그다음에 화면에 표시된 크기를 기준으로 상자를 줄입니다.']
  ],
  prompt:'Phaser 4.3.0으로 발판 점프 게임을 만들어 주십시오. physics.default는 \'arcade\'로 정합니다. physics.arcade에 gravity: { y: 900 }, fixedStep: true, fps: 60, debug: true를 넣습니다. 정적 발판은 setDisplaySize 직후 refreshBody()를 부릅니다. 왕복 발판은 this.physics.add.image로 만들고 setImmovable(true).setDirectControl()을 적용합니다. 왕복 발판의 body.setAllowGravity(false)를 호출하고 트윈으로 좌우로 옮깁니다. 플레이어와 두 발판에는 collider를, 동전에는 overlap을 등록합니다. 점프 키를 새로 누르고 player.body.blocked.down이 참일 때만 점프합니다. player.body.setMaxVelocityY(600)으로 세로 속도를 제한합니다. D 키로 debugGraphic을 켜고 끄면서 양끝 착지와 왕복 발판 탑승을 확인합니다. 10회 낙하해도 발판을 통과하지 않고 공중에서 동전과 겹쳐도 재점프가 안 되는지 확인합니다.',
  refs:[
   ['Phaser: Arcade Physics 공식 안내서 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics/arcade'],
   ['Phaser: Arcade와 Matter 선택 기준 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics'],
   ['Phaser: 4.3.0 Arcade Physics 스킬 문서 (영어)','https://github.com/phaserjs/phaser/blob/v4.3.0/skills/physics-arcade/SKILL.md'],
   ['Phaser: 4.3.0 Arcade World 기본값 소스 (영어)','https://github.com/phaserjs/phaser/blob/v4.3.0/src/physics/arcade/World.js'],
   ['Phaser: 4.3.0 GetOverlapX 터널링 방지 주석 (영어)','https://github.com/phaserjs/phaser/blob/v4.3.0/src/physics/arcade/GetOverlapX.js'],
   ['Phaser: 4.3.0 변경 기록 (영어)','https://phaser.io/download/release/v4.3.0/changelog'],
   ['Phaser: 타일 바닥에서 세로 겹침을 처리하는 코드 (영어)','https://raw.githubusercontent.com/phaserjs/phaser/v4.3.0/src/physics/arcade/tilemap/TileCheckY.js'],
   ['Phaser: 회전하는 몸체와 Matter 디버그 표시 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics/matter']
  ],
  next:['phaser','matter','jump']
 },
 matter:{
  lead:'JavaScript로 무게와 회전, 관절이 있는 2D 강체를 계산합니다. 연속 충돌 검출이 없어 빠른 공이 얇은 벽을 뚫는지 먼저 확인합니다.',
  fit:'상자를 쌓아 무너뜨리거나 경사로와 투석기, 다리 균형 실험을 브라우저에서 실행할 때 고릅니다. JavaScript로 작성돼 별도 WebAssembly 초기화가 필요 없습니다.',
  risk:'회전하지 않는 발판 점프나 타일맵 충돌만 필요하다면 Phaser Arcade Physics가 더 가볍습니다. 고속 투사체의 연속 충돌 검출이나 3D 물리가 필요하면 Rapier로 옮깁니다.',
  essay:[
   ['수업 예제에서 어떤 판을 쓰는지 확인합니다','독립 라이브러리의 정식 판은 2024년 6월 23일에 나온 **0.20.0**입니다. Phaser에도 Matter 0.20.0이 들어 있지만 장면에서는 `this.matter`로 불러옵니다. 여러 부품을 합친 상자가 불안정하다면 예제가 쓰는 판을 확인합니다. 이 문제를 다룬 수정은 2026년 9월 24일 개발 브랜치에 들어갔으므로 앞서 나온 0.20.0에는 포함되지 않았습니다.'],
   ['초당 이동 거리를 60으로 나눕니다','`Body.setVelocity`에 넣는 속도는 **1/60초당 픽셀 수**입니다. 초당 200픽셀로 출발시킨다면 가로 속도에 `200 / 60`을 넣습니다. 200을 그대로 넣으면 초기 속도가 목표의 60배가 됩니다. 물리 계산을 더 자주 해도 이 기준은 같습니다.'],
   ['화면과 물리 계산 횟수를 구분합니다','빠른 공이 프레임 사이에 벽을 지나쳐 버리면 충돌을 놓칠 수 있습니다. `Runner`의 `delta`를 `1000 / 120`밀리초로 설정하면 **1/120초씩** 나눠 계산합니다. 화면을 초당 60장 그릴 때는 평균 두 번, 120장 그릴 때는 평균 한 번씩 계산하는 셈입니다. 실행기가 갱신하는 동안 그림을 그리는 코드에서 `Engine.update`를 또 부르면 게임이 빨라집니다.']
  ],
  prompt:'Matter.js 0.20.0으로 상자 3개를 공으로 쓰러뜨리는 게임을 만들어 주십시오. Runner.create({ delta: 1000 / 120 })로 실행기를 하나 만듭니다. Runner.run(runner, engine)은 처음에 한 번만 부르고 Engine.update를 따로 부르지 않습니다. 실험값으로 외벽 두께는 40픽셀, 공의 초기 가로 속도는 1/60초당 15픽셀로 정합니다. 다시 시작할 때는 중력을 복원하고 기존 상자와 공을 빼고 처음 위치에 정지 상태로 새로 만듭니다. 시험 모드에서는 상자를 치우고 중력을 끈 뒤 가까운 벽을 향해 수평으로 쏩니다. 공과 벽의 collisionStart를 기록합니다. 출발점을 바꿔 10번 쏘고 매번 벽에 닿되 통과하지 않는지 확인합니다. 다시 시작한 뒤 발사 전에 탭을 5초 떠났다가 돌아와도 탑이 서 있는지 봅니다.',
  refs:[
   ['Matter.js: 0.20.0 변경 기록 (영어)','https://github.com/liabru/matter-js/blob/0.20.0/CHANGELOG.md'],
   ['Matter.js: PR #1357 오목·복합 물체 안정성 수정 (영어)','https://github.com/liabru/matter-js/pull/1357'],
   ['Matter.js: 이슈 #5 터널링과 서브스텝 안내 (영어)','https://github.com/liabru/matter-js/issues/5'],
   ['Matter.js: 0.20.0 Engine 기본값 소스 (영어)','https://github.com/liabru/matter-js/blob/0.20.0/src/core/Engine.js'],
   ['Matter.js: 0.20.0 Sleeping 동작 소스 (영어)','https://github.com/liabru/matter-js/blob/0.20.0/src/core/Sleeping.js'],
   ['Matter.js: 0.20.0 Bodies.fromVertices 소스 (영어)','https://github.com/liabru/matter-js/blob/0.20.0/src/factory/Bodies.js'],
   ['Phaser: Arcade와 Matter 단위·특성 비교 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics'],
   ['Matter.js: 화면 주사율과 물리 계산 간격 (영어)','https://raw.githubusercontent.com/liabru/matter-js/0.20.0/src/core/Runner.js']
  ],
  next:['rapier','arcade','box2d']
 },
 box2d:{
  lead:'Box2D는 평면에서 물체의 충돌과 관절 움직임을 계산합니다. 3.x 원본은 C17로 작성돼 브라우저 수업에는 웹용 구현을 따로 고릅니다.',
  fit:'C17 라이브러리를 직접 연결해 2D 게임을 만들 때 고릅니다. 진자의 회전축이나 관절의 움직임을 계산하고 화면은 직접 그리는 실험에 맞습니다.',
  risk:'웹에서 공식 JavaScript 패키지로 2D나 3D 물리를 붙이려면 Rapier를 검토합니다. Box2D 자체는 화면을 그리지 않으므로 계산한 위치를 그림에 직접 반영합니다.',
  essay:[
   ['예제의 판과 언어를 먼저 확인합니다','Box2D 3.0은 C++에서 **C17**로 바뀌었습니다. 2.4 예제처럼 생성자를 부르지 않고 `b2CreateWorld`에서 받은 식별자로 월드를 다룹니다. 2026년 10월 19일에 나온 3.2.0은 관절 정의가 바뀌고 마우스 관절도 빠졌습니다. 진자 예제를 요청할 때는 3.x라고만 적지 말고 설치한 판까지 지정합니다.'],
   ['웹용 패키지의 판은 원본과 구분합니다','브라우저에서 원본을 웹용으로 옮긴 `box2d3-wasm`을 쓴다면 패키지 판을 따로 확인합니다. 예를 들어 7.0.1은 Box2D 3.3을 개발하던 중의 코드를 바탕으로 만들었습니다. 교차 출처 격리 헤더가 없는 학교 사이트에서는 기본 설정으로도 **`compat`**가 선택됩니다. WebAssembly 없이 실험하려면 JavaScript로 다시 작성한 Planck.js를 고릅니다.']
  ],
  prompt:'브라우저에서 Planck.js로 경사면 실험을 만들어 주십시오. 100픽셀을 1미터로 정하고 한 변이 1미터인 상자를 new Box(0.5, 0.5)로 만듭니다. 상자와 경사면의 마찰은 0으로 두고 질량과 중력은 고정합니다. 경사 각도를 바꿀 때마다 상자 밑면을 경사면과 나란히 놓고 같은 지점에서 정지 상태로 출발시킵니다. world.step(1 / 60)을 60번 호출한 뒤 경사면을 따라 내려간 거리를 표시합니다. 15도와 30도 중 30도에서 더 멀리 가는지 확인합니다.',
  refs:[
   ['Box2D: v3.2.0 출시 기록 (영어)','https://github.com/erincatto/box2d/releases/tag/v3.2.0'],
   ['Box2D: v3.2.0 공식 README (영어)','https://github.com/erincatto/box2d/blob/v3.2.0/README.md'],
   ['Box2D: 2.4에서 3.0 이전 안내 (영어)','https://box2d.org/documentation/md_migration.html'],
   ['Box2D: 공식 FAQ, C17과 MKS 단위 (영어)','https://box2d.org/documentation/md_faq.html'],
   ['Box2D: 시뮬레이션 단계와 서브스텝 (영어)','https://box2d.org/documentation/md_simulation.html'],
   ['Birch-san: box2d3-wasm 7.0.1의 자동 선택과 기반 코드 (영어)','https://unpkg.com/box2d3-wasm@7.0.1/README.md'],
   ['Planck.js: JavaScript Box2D 포트 안내 (영어)','https://github.com/piqnt/planck.js/blob/master/README.md'],
   ['Planck.js: 경사면과 마찰 실험 예제 (영어)','https://raw.githubusercontent.com/piqnt/planck.js/master/example/VaryingFriction.ts']
  ],
  next:['arcade','matter','joint']
 },
 rapier:{
  lead:'Rust 기반 2D·3D 물리 엔진을 WebAssembly로 브라우저에서 실행합니다. 차원별 패키지를 고르고 비동기 초기화를 마쳐야 씁니다.',
  fit:'Three.js 같은 웹 3D 장면에서 물체의 충돌과 센서 진입을 구분해 기록할 때 고릅니다. 2D에서도 빠른 공의 이동 경로까지 검사할 때 맞습니다.',
  risk:'WASM 초기화나 미터 단위 환산 없이 순수 JavaScript로 2D 상자 쌓기만 할 때는 Matter.js가 단순합니다. Phaser 2D 발판 점프는 Arcade Physics가 가볍습니다.',
  essay:[
   ['차원별 패키지와 WASM 초기화 방식을 먼저 정합니다','npm에 2026년 9월 25일 올라온 JavaScript 패키지는 **0.21.0**입니다. 2D용은 `@dimforge/rapier2d`, 3D용은 `@dimforge/rapier3d`입니다. WebAssembly(WASM)를 불러올 수 있는 환경이라면 공식 예제처럼 동적 `import()`가 끝난 뒤 시작합니다. WASM을 별도로 불러오기 어렵다면 모듈을 내장한 `-compat` 패키지를 고릅니다. 이때는 `await RAPIER.init()`을 끝낸 뒤 물리 계산 공간인 `World`를 만듭니다. 그림은 Three.js나 캔버스에 직접 그립니다.'],
   ['결정론은 초기값과 생성 순서까지 맞춰야 합니다','기기마다 똑같은 결과를 얻으려면 같은 Rapier 판과 같은 초기 매개변수를 써야 합니다. 강체와 충돌체, 관절도 **정확히 같은 순서로 넣고 빼야** 합니다. 초기 좌표나 각도를 `Math.sin`이나 `Math.cos`로 계산하면 브라우저·CPU마다 미세하게 갈려 결정론이 깨질 수 있습니다. 같은 단계 수 뒤 `world.takeSnapshot()`의 바이트 배열을 비교합니다. 공식 빌드 스크립트는 `enhanced-determinism` 옵션을 켠 `-deterministic` 패키지를 따로 만듭니다. 기기 간 비트 단위 일치가 필요하면 이 패키지도 함께 시험합니다.'],
   ['빠른 공은 부딪힐 상대에 따라 설정합니다','한 번의 계산 사이에 빠른 공이 벽을 지나치는 일을 줄이려면 이동 경로까지 검사합니다. 이를 **연속 충돌 검출(CCD)**이라고 합니다. 기본 설정에서 빠른 동적 공과 고정 벽 사이에는 이 검사가 자동으로 적용됩니다. 움직이는 방패까지 검사하려면 공을 만들 때 `RigidBodyDesc`에 `setCcdEnabled(true)`를 지정합니다. 이미 만든 공에는 `enableCcd(true)`를 씁니다. 둘 다 빠르면 서로 지나칠 수 있으므로 실제 최고 속도로 마주 오게 해 봅니다.']
  ],
  prompt:'@dimforge/rapier3d-compat 0.21.0과 Three.js로 주사위 30개의 도착을 세는 실험을 만들어 주십시오. 로딩 안내를 띄우고 await RAPIER.init()이 끝난 뒤 World를 만듭니다. 주사위마다 한 변이 1인 BoxGeometry와 ColliderDesc.cuboid(0.5, 0.5, 0.5)를 하나씩 연결합니다. 단단한 바닥 위에 모든 주사위가 통과할 별도 감지 영역을 두고 setSensor(true)를 적용합니다. 센서에 setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)를 적용합니다. 주사위를 서로 겹치지 않게 벌려 감지 영역 위에서 떨어뜨립니다. new RAPIER.EventQueue(true)로 큐를 하나 만듭니다. 매번 world.step(eventQueue) 직후 eventQueue.drainCollisionEvents로 읽습니다. started가 참이고 두 식별자 중 하나가 센서일 때만 다른 쪽 주사위 식별자를 Set에 넣습니다. world.debugRender()로 충돌선을 표시합니다. 30개가 모두 도착한 뒤 같은 주사위를 다시 떨어뜨려도 합계가 30인지 확인합니다.',
  refs:[
   ['npm: Rapier 3D 호환 패키지 배포 기록 (영어)','https://registry.npmjs.org/@dimforge/rapier3d-compat'],
   ['Rapier: JavaScript 0.21 시작과 compat 초기화 (영어)','https://rapier.rs/docs/user_guides/javascript/getting_started_js/'],
   ['Rapier: 교차 플랫폼 결정론 조건 (영어)','https://rapier.rs/docs/user_guides/javascript/determinism'],
   ['Rapier: TypeScript 빌드 패키지 구분 소스 (영어)','https://github.com/dimforge/rapier/blob/master/bindings/typescript/builds/prepare_builds/src/main.rs'],
   ['Rapier: 강체와 연속 충돌 검출(CCD) (영어)','https://rapier.rs/docs/user_guides/javascript/rigid_bodies'],
   ['Rapier: 충돌체와 ActiveCollisionTypes (영어)','https://rapier.rs/docs/user_guides/javascript/colliders'],
   ['Rapier: EventQueue와 충돌 이벤트 (영어)','https://rapier.rs/docs/user_guides/javascript/advanced_collision_detection_js'],
   ['Rapier: 픽셀 단위와 자주 하는 실수 (영어)','https://rapier.rs/docs/user_guides/javascript/common_mistakes']
  ],
  next:['babylon','body','collision']
 }
}

export const extras = {
 unity:{
  kind:'tool',
  depth:'B',
  quick:{pick:'물체의 공통 속성을 한 번에 수정',avoid:'제작 PC의 메모리가 8 GB 미만',device:'iOS Safari 15 이상에서 시험'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'Unity 6.7 LTS',
    released:'2026-12-09',
    src:'https://unity.com/blog/unity-6.7-lts-is-now-available'
   }
  },
  panel:{
   title:'웹 파일을 받으며 살펴볼 서버 응답',
   cols:['확장자','응답 헤더','판단 기준'],
   rows:[
    ['.gz','Content-Encoding','gzip으로 표시해야 브라우저가 압축을 풉니다.'],
    ['.br','Content-Encoding','br로 지정합니다. Chrome과 Firefox에서 직접 풀려면 HTTPS로 접속합니다.'],
    ['.wasm 계열','Content-Type','.wasm·.wasm.gz·.wasm.br 모두 application/wasm으로 지정해야 받는 즉시 변환합니다.']
   ]
  },
  traps:[
   {
    symptom:'원본의 속도를 바꿨는데 열차 한 대만 예전 속도로 달립니다',
    cause:'그 열차에서 속도를 따로 지정하면 원본보다 그 값이 우선합니다.',
    fix:'Inspector에서 속도 항목을 마우스 오른쪽 버튼으로 눌러 Revert로 되돌립니다. 각 열차의 출발 위치는 그대로 둡니다.',
    verify:'원본 속도를 다시 바꿔 두 열차가 함께 빨라지고 출발점은 서로 다른지 봅니다.'
   },
   {
    symptom:'콘솔에 UnityEngine.Input을 읽으려 했다는 InvalidOperationException이 뜹니다',
    cause:'새 Input System만 켠 프로젝트에서 옛 예제가 UnityEngine.Input을 호출합니다.',
    fix:'Edit > Project Settings > Player > Other Settings를 엽니다. 두 방식을 함께 시험하려면 Active Input Handling을 Both로 바꿉니다. 설정을 바꾸면 편집기가 다시 시작됩니다.',
    verify:'같은 장면에서 방향키로 열차를 움직여 해당 예외가 다시 뜨지 않는지 봅니다.'
   }
  ]
 },
 godot:{
  kind:'tool',
  depth:'A',
  quick:{pick:'편집기로 지도와 3D 장면을 만들 때',avoid:'C#으로 웹 게임을 내야 할 때',device:'학생은 WebGL 2.0 브라우저로 실행'},
  meta:{
   checked:'2026-12-22',
   version:{value:'4.8',released:'2026-12-10',src:'https://godotengine.org/download/archive/'}
  },
  trapsDetail:[
   {
    cause:'편집기에서 값을 바꿀 수 있게 하는 표시가 4판에서 **@export**로 바뀌었습니다.',
    fix:'export var speed를 @export var speed: float = 200.0처럼 고칩니다.',
    verify:'오류가 사라지고 Inspector에서 speed 값을 바꿀 수 있는지 봅니다.'
   },
   {
    cause:'스레드를 쓰는 게임은 페이지를 다른 출처와 떼어 놓는 **응답 헤더 두 개**가 있어야 열립니다.',
    fix:'스레드와 확장이 필요 없으면 두 옵션을 끄고 다시 내보냅니다. 필요하면 게임 전용 주소에 COOP와 COEP 헤더를 설정합니다.',
    verify:'단일 스레드로 다시 올린 주소에서 첫 장면과 조작이 되는지 봅니다.'
   },
   {
    cause:'편집기의 웹 실행이 쓰는 **서비스 워커**가 전 프로젝트의 파일을 계속 내줍니다.',
    fix:'개발자 도구의 Application, Service Workers에서 Update on reload를 켜고 새로 고칩니다. 그래도 남으면 그 등록만 지웁니다.',
    verify:'지금 프로젝트에서 글자 하나를 고치고 다시 실행해 바뀐 글자가 보이는지 확인합니다.'
   }
  ],
  panel:{
   title:'웹으로 낼 때 처음에 정하는 것',
   intro:'나중에 바꾸면 장면이나 코드를 다시 만들어야 하는 선택입니다.',
   cols:['정할 것','웹에서 되는 쪽','다르게 골랐을 때'],
   rows:[
    ['언어','GDScript','C# 프로젝트는 **웹으로 내보내기**가 되지 않습니다.'],
    ['렌더러','Compatibility','Forward+와 Mobile은 웹에서 실행되지 않습니다.'],
    ['스레드','끔 (기본값)','켜면 HTTPS와 격리 헤더가 필요합니다.'],
    ['확장','끔','켜도 격리 헤더가 필요하고, 웹용으로 만든 확장인지 확인해야 합니다.'],
    ['소리 재생','Sample','울림 같은 효과는 나오지 않습니다. 필요한 소리만 **Stream**으로 바꾸고 늦게 들리는지 비교합니다.']
   ]
  }
 },
 unreal:{
  kind:'tool',
  depth:'C',
  quick:{pick:'실내 조명과 벽의 두께를 비교',avoid:'가벼운 웹 빌드 설치·호스팅 원할 때',device:'그래픽 메모리 8 GB 이상 권장'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'Unreal Engine 5.9',
    released:'2026-12-10',
    src:'https://www.unrealengine.com/news/unreal-engine-5-9-is-now-available'
   }
  },
  scope:'실내 조명을 실험할 고사양 Windows PC가 있고 C++ 웹 빌드 도구를 설치할 수 있는 수업에 맞습니다.',
  traps:[
   {
    symptom:'웹 게임이 not cross-origin isolated 문구에서 멈춥니다',
    cause:'외부 서버가 HTTPS가 아니거나 브라우저 출처 격리에 필요한 응답 헤더가 빠지면 실행이 멈춥니다.',
    fix:'외부 서버는 HTTPS로 열고 index.html과 sw.js의 Cross-Origin-Opener-Policy를 same-origin으로 지정합니다. 두 파일의 Cross-Origin-Embedder-Policy는 require-corp로 설정합니다. 모든 파일에 Cross-Origin-Resource-Policy를 same-origin으로 보냅니다. 헤더를 못 바꾸는 호스트는 Inject Isolation Headers를 켭니다.',
    verify:'브라우저 Network 탭에서 응답 헤더를 확인하고 콘솔에 crossOriginIsolated가 true인지와 UE_RUN READY가 뜨는지 봅니다.'
   },
   {
    symptom:'창을 닫았는데도 실내 모서리로 햇빛이 샙니다',
    cause:'간접광을 계산하는 Lumen이 너무 얇은 벽을 놓칠 수 있습니다.',
    fix:'벽 두께를 10 cm 이상으로 바꾸고 조명과 카메라 위치는 고정합니다.',
    verify:'같은 모서리를 비교합니다. 넓은 밀폐 공간에서 여전히 새면 Post Process의 Lumen Scene Detail과 Max Trace Distance를 높여 점검합니다.'
   }
  ]
 },
 unitycli:{
  kind:'tool',
  depth:'C',
  quick:{pick:'편집기에 시험을 반복해서 맡길 때',avoid:'열린 프로젝트를 배치로 다시 열 때',device:'Personal은 Unity Hub에서 활성화'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'Unity CLI 1.3.0',
    released:'2026-12-03',
    src:'https://docs.unity.com/en-us/unity-cli/release-notes/2026'
   }
  },
  scope:'편집기에서 반복하는 작업을 AI에게 맡기고 완료 여부까지 확인할 때 씁니다.',
  traps:[
   {
    symptom:'AI가 unity run으로 배치 작업을 시작했지만 프로젝트가 열리지 않습니다',
    cause:'같은 프로젝트를 편집기에서 열어 두면 배치 모드로 다시 열 수 없습니다.',
    fix:'작업을 저장하고 해당 편집기를 닫은 뒤 배치 작업을 시작합니다. 계속 편집하려면 Unity Pipeline으로 연결된 편집기에 unity command를 보냅니다.',
    verify:'--log-file로 남긴 배치 실행 기록에서 프로젝트가 열렸는지 확인합니다. 연결 방식을 택했다면 unity status에서 경로를 대조합니다.'
   },
   {
    symptom:'시험을 기다리던 명령이 종료 코드 14를 남깁니다',
    cause:'기본 대기 시간인 600초 또는 따로 지정한 시간이 지났습니다.',
    fix:'편집기에서 시험이 계속 진행되는지 봅니다. 시험이 끝난 뒤 다음 실행에 필요한 시간을 --timeout으로 정합니다.',
    verify:'다음 시험이 끝나면 종료 코드를 읽습니다. 8이면 시험이 실패했고 14이면 대기 시간이 다시 지났습니다.'
   }
  ]
 },
 entry:{
  kind:'tool',
  depth:'A',
  quick:{pick:'교과서 실습과 비공개 학급 수업',avoid:'인터넷이 없는 교실의 인공지능 실습',device:'오프라인 2.1.37은 Windows 64비트 지원'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'오프라인 2.1.37',
    released:'2026-11-26',
    src:'https://github.com/entrylabs/entry-offline/releases/tag/v2.1.37'
   },
   notice:{
    kind:'age',
    text:'만 14세 미만은 일반 회원가입 시 보호자 동의가 필요하며 선생님 회원으로 가입할 수 없습니다. 학급아이디를 발급할 때도 학교의 동의 절차를 확인합니다.',
    src:'https://playentry.org/group'
   }
  },
  panel:{
   title:'웹 수업과 오프라인 수업 준비',
   rail:'환경 비교',
   intro:'학생이 사용할 기기에서 저장 메뉴와 인터넷 연결 여부를 먼저 확인합니다.',
   cols:['기준','수업에서 쓸 기능','기기에서 확인할 점'],
   rows:[
    ['학급과 계정','최대 **999명** 비공개 학급과 임시 계정을 운영합니다.','오프라인 작품 불러오기로 `.ent` 파일을 엽니다.'],
    ['인공지능 블록','인터넷 연결 상태에서 AI 블록을 실행합니다.','인터넷이 끊기면 `.ent` 파일을 열어도 인공지능 블록은 동작하지 않습니다.'],
    ['하드웨어','ChromeOS에서는 웹 연결 목록에서 보드와 연결 방식을 찾습니다.','Windows용 오프라인 2.1.37은 **64비트** 설치 파일만 제공합니다.'],
    ['실행 화면','x는 -240~240, y는 -135~135입니다.','별이 아래쪽 경계를 넘으면 해당 복제본만 지웁니다.']
   ]
  },
  clinic:{
   title:'엔트리 수업 요청 고치기',
   mode:'request',
   cases:[
    {
     label:'피하기 게임',
     bad:'초등학생이 엔트리로 할 수 있는 피하기 게임 블록 코드를 짜 주십시오.',
     bugs:['기본형과 교과형의 블록 이름이 다를 수 있습니다.','y가 -135와 같을 때만 지우면 경계를 넘은 별이 남습니다.'],
     good:'엔트리 기본형 별 피하기 게임을 오브젝트별 블록 순서로 적어 주십시오. 별 복제본을 x -240~240, y 135에서 하나씩 만들고 아래로 움직인 뒤 y가 -135 이하이면 이 복제본 삭제하기를 실행합니다. 한 번에 4씩 내려가서 경곗값을 건너뛰는 경우도 확인해 주십시오.',
     verify:['첫 별이 y -133에서 -137로 내려가도 삭제되는지 확인합니다.','뒤따라오는 별은 계속 떨어지는지 봅니다.'],
     whyTitle:'경계를 지나친 별도 지웁니다',
     whyBody:'실행 화면의 아래쪽 경계는 **y -135**입니다. 모든 복제본 삭제하기를 쓰면 아직 내려오는 별까지 지워집니다.'
    },
    {
     label:'엔트리파이썬',
     bad:'엔트리 작품을 파이썬 코드로 바꿔서 수업에 쓰고 싶습니다.',
     bugs:['일반 파이썬 예제만 받으면 엔트리의 어떤 블록에 대응하는지 알 수 없습니다.'],
     good:'엔트리파이썬에서 점수가 10 이상이면 다음 장면으로 한 번만 넘어가게 해 주십시오. 외부 패키지를 빼고, 입력소로 끌어 놓을 블록과 대응 코드를 순서대로 적어 주십시오.',
     verify:['입력소에 블록을 끌어 놓았을 때 나오는 코드와 비교합니다.','점수가 10보다 작을 때 장면이 그대로이고 10에 이르면 한 번만 바뀌는지 봅니다.'],
     whyTitle:'입력소에서 대응 코드를 확인합니다',
     whyBody:'엔트리파이썬에서는 꾸러미의 블록을 텍스트 입력소로 끌어 놓을 수 있습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'발급된 임시 비밀번호는 생성 화면을 벗어나면 다시 표시되지 않습니다.',
    fix:'해당 학생에게 임시 비밀번호 발급으로 새 비밀번호를 발급해 개별 전달합니다. 첫 로그인 뒤 학생이 직접 비밀번호를 바꾸도록 안내합니다.',
    verify:'학생이 새로 정한 비밀번호로 다시 로그인해 본인 학급을 여는지 확인합니다.'
   },
   {
    cause:'학급 계정인 학생을 삭제하면 작품을 포함한 정보가 함께 삭제됩니다.',
    fix:'삭제를 취소하고 학생이 웹에서 내 컴퓨터에 저장하기로 필요한 작품을 .ent 파일로 보관하게 합니다.',
    verify:'저장한 .ent 파일을 오프라인 작품 불러오기로 열었을 때 장면과 블록이 그대로 뜨는지 봅니다.'
   },
   {
    cause:'오프라인 앱은 계정의 온라인 작품을 직접 불러올 수 없습니다.',
    fix:'웹에서 로그인해 작품을 열고 내 컴퓨터에 저장하기로 .ent 파일을 받습니다.',
    verify:'앱에서 오프라인 작품 불러오기로 그 파일을 열고 웹에서 마지막으로 고친 블록이 있는지 봅니다.'
   },
   {
    cause:'하드웨어 연결 프로그램은 Windows와 macOS만 지원하며, ChromeOS와 웨일 OS는 웹 브라우저 연결을 써야 합니다.',
    fix:'웹 브라우저로 연결하기 목록에서 보드와 연결 방식을 확인합니다. 목록에 없으면 Windows나 macOS에서 연결 프로그램을 씁니다.',
    verify:'연결한 기기의 하드웨어 블록 꾸러미에서 해당 보드의 블록이 보이는지 확인합니다.'
   }
  ]
 },
 scratch:{
  kind:'tool',
  depth:'A',
  quick:{pick:'학생 이메일 없이 계정 생성과 작품 모으기',avoid:'비공개 학급이나 학생별 클라우드 변수 30개',device:'웹·오프라인 앱(Linux 미지원)'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'만 18세 미만은 부모나 법정대리인이 먼저 학생을 대신해 약관에 동의해야 합니다. 교사가 계정을 일괄 생성할 때도 이 조건을 확인합니다.',
    src:'https://mitscratch.freshdesk.com/en/support/solutions/articles/4000219182-scratch-terms-of-service'
   }
  },
  panel:{
   title:'학급·클라우드·무대 제한 수치',
   rail:'핵심 제한',
   intro:'수업 설계 전에 걸리기 쉬운 학급 계정과 실행 한도를 모았습니다.',
   cols:['항목','상한과 조건','수업에서의 뜻'],
   rows:[
    ['학급 학생 수','학급당 최대 **150명**','30명 5개 반까지 한 학급에 들어가며 6개 반(180명)부터 학급을 나눕니다.'],
    ['클라우드 변수','프로젝트당 **10개** · 숫자 전용','30명에게 하나씩 배정하면 20개가 부족합니다.'],
    ['클라우드 전송','편집기에서 100ms 간격으로 전송을 제한합니다.','초당 10회에 해당하며 중간 위치가 모두 전달된다고 볼 수 없습니다.'],
    ['무대와 복제본','480×360 픽셀 · 복제본 **300개**','복제본을 30개씩 10번 만들면 300개입니다. 다음 무리를 만들기 전에 기존 복제본을 지웁니다.']
   ]
  },
  clinic:{
   title:'Scratch 수업 요청 고치기',
   mode:'request',
   cases:[
    {
     label:'학급 퀴즈',
     bad:'스크래치로 우리 반 30명이 실시간으로 점수를 겨루는 퀴즈 게임 블록을 짜 주십시오.',
     bugs:['프로젝트당 클라우드 변수는 10개라 30명에게 하나씩 줄 수 없습니다.','클라우드 데이터는 작품을 여는 사람이 볼 수 있습니다.'],
     good:'30명이 각자 기기에서 풀 Scratch 퀴즈 블록을 설계해 주십시오. 이름과 클라우드 변수는 쓰지 않고 일반 변수로 정답마다 1점씩 더합니다. 다시 시작할 때 점수를 0으로 만들고 오프라인 시험 순서를 적어 주십시오.',
     verify:['인터넷 없이 정답 두 개와 오답 한 개를 차례로 넣어 2점인지 봅니다.','다시 시작하면 0점인지 확인합니다.'],
     whyTitle:'개인 점수는 기기에만 둡니다',
     whyBody:'여럿이 동시에 풀 때도 기기마다 일반 변수를 쓰면 학생별 기록을 외부에 보내지 않고 채점할 수 있습니다.'
    },
    {
     label:'웹 배포 변환',
     bad:'스크래치로 만든 게임을 HTML로 바꿔 학교 홈페이지에 바로 올려 주십시오.',
     bugs:['Scratch에서 리믹스할 수 있어도 외부 배포까지 허용된다는 뜻은 아닙니다.','Scratch 계정에 의존한 점수판은 HTML 파일만으로 재현할 수 없습니다.'],
     good:'Scratch 퀴즈를 TurboWarp Packager로 HTML로 바꾸기 전 점검표를 만들어 주십시오. 클라우드 점수와 사용자명 의존을 없애고, 그림과 소리마다 출처와 외부 배포 허락을 기록합니다. 권리가 불명확한 자료는 빼거나 직접 만든 자료로 교체하고 게시하지 마십시오.',
     verify:['외부 배포 허락이 없는 그림이나 소리가 남지 않았는지 기록과 대조합니다.','인터넷 연결을 끊고 HTML을 열어 시작, 득점, 다시 시작이 되는지 봅니다.'],
     whyTitle:'파일 변환과 이용 허락을 구분합니다',
     whyBody:'변환 도구로는 원작자가 부여한 이용 권한을 바꿀 수 없습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'New Scratcher 계정이거나 Android를 쓰면 클라우드 변수가 비활성화됩니다.',
    fix:'계정 등급과 기기를 확인하고, 수업용 퀴즈에서는 일반 변수로 점수를 계산합니다.',
    verify:'학생 기기에서 정답을 맞히면 점수가 오르고 게임을 다시 시작하면 0으로 돌아가는지 봅니다.'
   },
   {
    cause:'클라우드 변수에는 숫자만 저장할 수 있습니다.',
    fix:'학생 이름은 빼고 공개해도 되는 시험용 숫자만 사용합니다. 개인 점수는 일반 변수에 둡니다.',
    verify:'클라우드 변수를 쓸 수 있는 두 기기에서 같은 공유 작품을 열고 한쪽에서 바꾼 숫자가 다른 쪽에 나타나는지 봅니다.'
   },
   {
    cause:'학급을 종료하면 학생 로그인은 막히지만 공유 작품은 공개된 채 남습니다.',
    fix:'교사가 학급을 다시 열고 학생이 해당 작품의 공유를 해제하게 합니다. 외부 공개가 곤란한 작품은 처음부터 오프라인 앱에 보관합니다.',
    verify:'로그아웃한 창에서 학급 페이지와 별도로 해당 작품의 직접 주소를 열어 내용이 보이지 않는지 확인합니다.'
   },
   {
    cause:'TurboWarp의 클라우드 서버는 Scratch 서버와 분리되어 있습니다.',
    fix:'점수 계산을 일반 변수로 바꿔 다시 변환하고 시작 시 0으로 초기화합니다.',
    verify:'오프라인에서 HTML을 열어 득점한 뒤 파일을 다시 열면 0점인지 봅니다.'
   }
  ]
 },
 makecodearcade:{
  kind:'tool',
  depth:'A',
  quick:{pick:'블록·코드 전환과 4인 모둠 대전',avoid:'30명 동시 접속이나 고해상도 화면',device:'웹·Win/Mac 오프라인·전용 게임기'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'멀티플레이와 휴대용 게임기 기준',
   rail:'규격 기준',
   intro:'30명 교실에서 모둠 대전과 실물 기기 실습을 준비할 때 먼저 확인할 수치입니다.',
   cols:['구분','규격과 한도','교실에서의 적용'],
   rows:[
    ['동시 인원','호스트 포함 **최대 4명**','4명씩 7방과 2명 1방으로 나누면 30명 모두 참여합니다.'],
    ['화면과 색상','**160×120** 픽셀 · 15색 + 투명','투명한 배경을 제외한 15색 안에서 캐릭터를 그립니다.'],
    ['게임기 메모리','RAM 최소 96kB · 플래시 512kB 권장','실행 중 이미지 복제를 피하고 이미지 편집기에 미리 그려 둡니다.'],
    ['저장과 공유','로그인 없이 PNG로 저장합니다.','같은 주소로 수정본을 공유하려면 로그인해 지속 링크를 씁니다.']
   ]
  },
  clinic:{
   title:'MakeCode Arcade 요청 고치기',
   mode:'request',
   cases:[
    {
     label:'Python 전환',
     bad:'MakeCode Arcade 파이썬으로 2인용 달리기 게임을 짜 주십시오.',
     bugs:['f-string은 MakeCode Python에서 지원하지 않습니다.','블록으로 표현하기 어려운 코드를 직접 넣으면 블록으로 돌아갈 때 문제가 생길 수 있습니다.'],
     good:'MakeCode Arcade에서 두 선수가 각자 방향키로 움직이는 달리기 게임을 설계해 주십시오. Controller의 멀티플레이 블록을 선수마다 하나씩 연결하고 Python으로 전환해 비교하는 순서를 적습니다. f-string과 외부 모듈은 빼고 Blocks로 돌아가 점검하는 방법도 적어 주십시오.',
     verify:['Blocks로 돌아왔을 때 두 선수의 조작 블록이 남아 있는지 봅니다.','Share에서 Host a multiplayer game을 선택해 두 사람이 서로 다른 선수를 움직이는지 봅니다.'],
     whyTitle:'표준 Python과 범위를 가릅니다',
     whyBody:'MakeCode Python은 **Static Python** 부분 집합입니다. 블록 대응 API로 범위를 좁혀야 블록과 텍스트를 오가며 수업할 수 있습니다.'
    },
    {
     label:'게임기 실행',
     bad:'Meowbit 게임기에 넣을 탄막 게임을 만들어 주십시오.',
     bugs:['탄알이 계속 쌓이면 오브젝트를 만들 메모리가 부족해질 수 있습니다.'],
     good:'MakeCode Arcade에서 160×120 화면의 탄막 게임을 설계해 주십시오. 실행 중 이미지를 복제하지 말고 미리 그린 그림을 재사용합니다. 화면을 벗어난 탄알은 자동으로 지우고 발사 간격과 동시에 남는 탄알 수를 제한해 주십시오.',
     verify:['발사를 멈추면 마지막 탄알까지 사라지는지 확인합니다.','같은 게임기에서 발사를 반복해 021이 발생하지 않는지 봅니다.'],
     whyTitle:'게임기에서 같은 장면을 다시 시험합니다',
     whyBody:'브라우저에서 실행한 결과만으로 게임기의 남은 메모리를 판단할 수 없습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'021은 오브젝트를 만들 메모리가 부족할 때 발생합니다.',
    fix:'화면 밖으로 나간 탄알을 지우고 실행 중에 큰 그림을 복사하는 대신 미리 그린 그림을 씁니다.',
    verify:'같은 기기에서 오류가 나던 장면까지 다시 발사해 탄알이 사라지고 021이 재발하지 않는지 봅니다.'
   },
   {
    cause:'MakeCode Python은 문자열 안에 값을 끼워 넣는 f-string 문법을 지원하지 않습니다.',
    fix:'그 줄을 빼고 Blocks에서 점수 표시 동작을 만든 뒤 Python으로 바꿔 생성된 코드를 사용합니다.',
    verify:'Python 탭에서 오류가 사라지고 득점한 만큼 점수가 화면에 표시되는지 확인합니다.'
   },
   {
    cause:'익명 링크는 공유 당시의 사본을 가리킵니다.',
    fix:'새 익명 주소를 전달합니다. 이후 주소를 유지하려면 로그인해 지속 링크를 만듭니다. 다시 공유할 때 Update existing share link for this project를 선택합니다.',
    verify:'처음 만든 지속 링크를 다른 창에서 열어 수정한 제목이나 첫 장면이 보이는지 확인합니다.'
   },
   {
    cause:'MakeCode의 모든 공유 프로젝트는 기본적으로 누구나 코드를 보고 복사해 편집할 수 있으며 읽기 전용 공유가 없습니다.',
    fix:'공유할 사본에서 비공개 정답과 해설을 빼고 평가용 답안은 별도로 관리합니다.',
    verify:'공유 전 사본의 블록과 텍스트 코드, 그림에 정답이 남아 있지 않은지 확인합니다.'
   },
   {
    cause:'989는 값이 null인 대상을 사용하면 발생합니다. 위치를 지정할 때 캐릭터가 아직 만들어지지 않았는지 봅니다.',
    fix:'해당 스프라이트를 먼저 만들고 생성이 끝난 뒤에만 위치를 지정합니다.',
    verify:'게임을 다시 시작해 989 없이 캐릭터가 지정한 위치에 나타나는지 확인합니다.'
   }
  ]
 },
 gdevelop:{
  kind:'tool',
  depth:'A',
  quick:{pick:'충돌 조건과 행동을 나란히 읽을 때',avoid:'하루에 Android 앱을 여러 번 만들 때',device:'휴대폰에서 QR 코드로 웹 게임 열기'},
  meta:{
   checked:'2026-12-22',
   version:{value:'5.7.290',released:'2026-12-21',src:'https://github.com/4ian/GDevelop/releases/tag/v5.7.290'}
  },
  panel:{
   title:'누가 어떤 파일을 열지 정합니다',
   cols:['전달 대상','고를 형식','무료 계정에서 살필 점'],
   rows:[
    ['휴대폰 브라우저','gd.games 주소','게시 횟수 제한 없이 QR 코드로 엽니다.'],
    ['Android 기기','APK','기기에 직접 설치할 때 씁니다. Android 자동 내보내기는 하루 1회입니다.'],
    ['Google Play','AAB','스토어 제출용입니다. 기기에 직접 설치할 APK와 구분합니다.'],
    ['학교 PC','Windows 등 데스크톱용','데스크톱 자동 내보내기는 하루 1회입니다.']
   ]
  },
  clinic:{
   mode:'request',
   title:'무엇을 한 번만 셀지 정합니다',
   cases:[
    {
     label:'주운 동전',
     bad:'동전을 주우면 점수를 올려 주십시오.',
     bugs:['동전을 남겨 두면 한 자리에서 점수가 거듭 오를 수 있습니다.'],
     good:'주인공과 동전이 닿으면 점수에 1을 더하고 닿은 동전만 지워 주십시오.',
     verify:['떨어져 있는 동전 두 개 중 하나만 밟고 기다려 남은 동전과 점수를 확인합니다.'],
     whyTitle:'충돌로 대상을 좁힙니다',
     whyBody:'이벤트의 조건은 행동을 실행할 때와 행동을 적용할 물체를 함께 정합니다.'
    },
    {
     label:'놀라는 적',
     bad:'적이 가까워지면 한 번만 놀라게 해 주십시오.',
     bugs:['Trigger once를 쓰면 첫 적의 조건이 계속 참인 동안 새로 접근한 적은 반응하지 않을 수 있습니다.'],
     good:'Trigger once 대신 적의 오브젝트 변수로 놀란 상태를 각자 기록하고 아직 놀라지 않은 적만 처음 다가왔을 때 놀라는 동작을 실행해 주십시오.',
     verify:['한 적과 가까운 상태를 유지한 채 다른 적에게 다가갑니다.'],
     whyTitle:'적마다 오브젝트 변수가 필요합니다',
     whyBody:'적마다 오브젝트 변수를 두면 한쪽이 이미 주인공을 봤어도 다른 쪽은 처음 본 순간에 반응할 수 있습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'조건이 비어 있는 이벤트는 화면을 그릴 때마다 행동을 실행합니다.',
    fix:'점수를 더하는 줄에 주인공과 동전의 충돌 조건을 넣습니다.',
    verify:'동전에서 떨어져 기다리는 동안 점수가 그대로인지 봅니다.'
   },
   {
    cause:'동전을 남겨 두면 닿아 있는 동안 충돌 조건이 계속 참입니다.',
    fix:'접촉할 때마다 한 번씩만 세려면 충돌 조건 아래에 Trigger once while true를 덧붙입니다.',
    verify:'그대로 서 있을 때는 한 번만 오르고 떨어졌다 다시 닿으면 한 번 더 오르는지 봅니다.'
   },
   {
    cause:'Trigger once는 적 하나하나의 직전 상태를 따로 기억하지 않습니다.',
    fix:'각 적에게 ‘이미 놀람’ 변수를 둡니다. 처음 반응할 때 이 값을 바꿔 같은 적이 다시 놀라지 않게 합니다.',
    verify:'두 적의 감지 범위를 겹치게 놓고 차례로 접근해 두 번째 적도 반응하는지 봅니다.'
   }
  ]
 },
 construct:{
  kind:'tool',
  depth:'A',
  quick:{pick:'손님으로 이벤트 25개 안에서 설계',avoid:'무료로 설치용 앱을 내보낼 때',device:'브라우저의 WebGL 지원 확인'},
  meta:{
   checked:'2026-12-22',
   version:{value:'r515.2',released:'2026-12-17',src:'https://www.construct.net/en/make-games/releases/stable'}
  },
  panel:{
   title:'무료 실습에서 먼저 정할 범위',
   cols:['기준','쓸 수 있는 범위','실습을 나누는 방법'],
   rows:[
    ['손님','이벤트 25개','상자 위치와 문이 열리는 조건부터 정합니다.'],
    ['이메일 인증','로그인 후 이벤트 50개','이메일을 인증한 계정에서는 다음 장면의 규칙도 이어서 만듭니다.'],
    ['화면 구성','레이어 2개, 특수 효과 2개','배경을 한 층에 두고 상자와 문을 다른 층에 놓습니다.'],
    ['내보내기','Web (HTML5)','데스크톱·Android·iOS용 내보내기는 유료 기능입니다.']
   ]
  },
  clinic:{
   mode:'request',
   title:'학생이 직접 만들지, 완성한 게임을 열지 정합니다',
   cases:[
    {
     label:'만들기 실습',
     bad:'회원 가입 없이 퍼즐을 만들게 해 주십시오.',
     bugs:['손님이 쓸 수 있는 이벤트 수를 넘길 수 있습니다.'],
     good:'가입하지 않은 학생도 따라 하도록 상자 세 개를 모두 옮기면 문이 열리는 퍼즐을 설계해 주십시오. 이벤트는 25개, 레이어는 2개 이내로 구성합니다.',
     verify:['이벤트 수를 세고 상자 하나를 빼면 문이 닫히는지 봅니다.'],
     whyTitle:'규칙의 개수를 먼저 정합니다',
     whyBody:'손님이 그대로 따라 할 수 있는 단위로 예제를 나눕니다.'
    },
    {
     label:'완성본 전달',
     bad:'수업에 쓸 게임 파일을 보내 주십시오.',
     bugs:['학생이 ZIP을 풀고 시작 파일을 직접 누르면 file:/// 제약으로 게임이 멈출 수 있습니다.'],
     good:'Web (HTML5)로 내보낸 ZIP을 풀고 폴더 구조를 유지해 웹 서버(HTTPS·HTTP)에 올리는 절차와, file:///로 직접 열지 말아야 하는 안내를 함께 적어 주십시오.',
     verify:['업로드한 주소가 https:// 또는 http://로 시작하는지 보고 Network 탭에 404 응답이 없는지 확인합니다.'],
     whyTitle:'브라우저의 주소를 봅니다',
     whyBody:'편집기의 미리 보기와 내보낸 파일을 여는 방식은 다릅니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'코드에 배정한 좌석이 모두 찬 상태에서 새 사람이 같은 코드로 접속했습니다.',
    fix:'교사가 코드 상세 화면에서 사용 인원을 확인하고 빈 좌석 수에 맞춰 접속 순서를 나눕니다.',
    verify:'마지막 학생이 접속한 뒤에도 앞서 들어간 학생이 정식 기능을 쓰는지 봅니다.'
   },
   {
    cause:'코드로 들어간 학생은 편집기를 다시 열 때 코드를 새로 입력해야 합니다.',
    fix:'교사가 만료 시각을 확인합니다. 아직 유효한 코드라면 학생이 Account에서 Enter access code를 눌러 다시 입력합니다.',
    verify:'학생 화면에서 정식 기능을 다시 쓸 수 있는지 봅니다.'
   },
   {
    cause:'주소가 file:///로 시작하면 브라우저가 디스크에서 읽는 웹 게임의 동작을 제한합니다.',
    fix:'개발 중에는 편집기에서 미리 봅니다. 완성본은 ZIP을 풀고 폴더째 웹 서버에 올립니다.',
    verify:'주소가 https:// 또는 http://로 시작하는지 보고 첫 장면을 엽니다.'
   }
  ]
 },
 phaser:{
  kind:'tool',
  depth:'A',
  quick:{pick:'링크로 나눠 줄 2D 액션 게임',avoid:'3D 모델이나 도형 편집이 중심일 때',device:'크롬북과 태블릿 브라우저에서 실행'},
  meta:{
   checked:'2026-12-22',
   version:{value:'4.3.0',released:'2026-12-10',src:'https://phaser.io/download/release/v4.3.0/changelog'}
  },
  observe:[
   {control:'재생',see:'주황색 그림은 돌아가는데 민트색 충돌 영역은 수평을 유지합니다. 모서리가 어긋난 만큼 허공에서 부딪히거나 겹쳐 보입니다.'}
  ],
  trapsDetail:[
   {
    cause:'3판에서 쓰던 **preFX**가 4판에서 없어졌습니다.',
    fix:'WebGL로 그릴 때만 enableFilters()를 부르고 filters.internal에 효과를 더합니다. 효과가 안 나오는 기기를 위해 맞았다는 글자도 띄웁니다.',
    verify:'type을 WEBGL과 CANVAS로 바꿔 각각 새로 시작해 오류 없이 맞은 표시가 보이는지 봅니다.'
   },
   {
    cause:'움직이지 않는 발판은 그림 크기를 바꿔도 **충돌 영역**이 따라오지 않습니다.',
    fix:'setDisplaySize()로 늘린 바로 다음 줄에서 refreshBody()를 부릅니다.',
    verify:'충돌 영역을 화면에 표시해 그림과 양 끝이 맞는지 보고, 두 끝에 서 봅니다.'
   },
   {
    cause:'소리가 막혀 있는 동안의 재생 요청이 **차례로 쌓여** 있다가 풀리면서 나왔습니다.',
    fix:'막혀 있을 때 생긴 짧은 효과음은 건너뜁니다. 배경 음악만 풀리는 순간에 한 번 예약합니다.',
    verify:'시작 전에 효과음이 날 상황을 여러 번 만들고 화면을 눌러, 지난 소리가 들리지 않는지 확인합니다.'
   }
  ],
  clinic:{
   title:'한 줄 요청에서 빠지는 조건',
   mode:'request',
   cases:[
    {
     label:'맞는 효과',
     bad:'Phaser로 캐릭터가 맞으면 하얗게 번쩍이고 주변이 빛나게 해 주십시오.',
     bugs:['AI가 3판 방식으로 쓰면 빛나는 순간 **오류로 멈춥니다**.','WebGL을 쓰지 못하는 기기에서는 효과가 아예 보이지 않습니다.'],
     good:'Phaser 4.3.0입니다. 어느 기기에서나 맞았다는 글자를 띄우고, WebGL일 때만 sprite.enableFilters() 다음에 filters.internal.addGlow를 씁니다. 연달아 맞아도 효과를 겹쳐 넣지 마십시오.',
     verify:['WEBGL과 CANVAS로 각각 시작해 둘 다 글자가 나타났다 사라집니다.','연달아 세 번 맞아도 빛이 점점 세지지 않습니다.'],
     whyTitle:'판 번호가 요청의 절반입니다',
     whyBody:'Phaser 공식 문서도 AI가 4판에서 돌지 않는 **3판 코드**를 제안할 수 있다고 알립니다. 판 번호와 쓰지 말아야 할 이름을 함께 적으면 옛 예제를 따라 쓰는 일을 줄일 수 있습니다.'
    },
    {
     label:'소리와 터치',
     bad:'배경 음악과 효과음을 넣고 태블릿에서도 움직이고 점프하게 해 주십시오.',
     bugs:['이미 소리가 풀린 뒤에 풀리기를 기다리면 **음악이 끝내 나오지 않습니다**.','이동 버튼을 누른 채로는 점프가 되지 않습니다.'],
     good:'시작 버튼은 한 번만 처리하고, 소리가 막혀 있으면 UNLOCKED에 once로 연결하고 아니면 바로 재생해 주십시오. activePointers는 2로 두고 손가락마다 누른 버튼을 기억해 주십시오.',
     verify:['다른 곳을 먼저 누른 경우와 바로 시작한 경우 모두 음악이 한 겹입니다.','이동을 누른 채 점프하고, 점프 손가락만 떼도 계속 움직입니다.'],
     whyTitle:'소리가 풀리는 순간은 한 번뿐입니다',
     whyBody:'학생이 시작 버튼보다 다른 곳을 먼저 누르면 그때 이미 소리가 풀립니다. **지금 막혀 있는지**를 먼저 물어야 두 경우를 모두 처리합니다. 휴대전화가 무음이면 소리가 안 날 수 있으므로 정답 여부는 화면에도 표시합니다.'
    }
   ]
  }
 },
 excalibur:{
  kind:'tool',
  depth:'C',
  quick:{pick:'차마다 접촉 반응을 다르게 줄 때',avoid:'물리 엔진을 고르려면 Phaser',device:'기본 터치는 첫 손가락으로 시험'},
  meta:{
   checked:'2026-12-22',
   version:{value:'1.0.1',released:'2026-11-13',src:'https://registry.npmjs.org/excalibur'}
  },
  scope:'통과할 구역과 가로막을 벽을 구별하는 게임에 맞습니다.',
  traps:[
   {
    symptom:'벽에 닿았다는 표시가 뜨는데 차가 통과합니다',
    cause:'기본값인 Passive는 접촉을 알리지만 상대를 밀어내지 않습니다.',
    fix:'움직이는 차는 Active로, 벽은 Fixed로 지정합니다. 충전 구역만 Passive로 둡니다.',
    verify:'같은 차가 벽에서는 멈추고 충전 구역은 지나가는지 봅니다.'
   }
  ]
 },
 pixi:{
  kind:'tool',
  depth:'B',
  quick:{pick:'장식용 입자를 한꺼번에 그릴 때',avoid:'충돌 규칙까지 필요하면 Phaser',device:'오래된 태블릿은 작은 배경 그림부터'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'8.24.0',
    released:'2026-12-18',
    src:'https://api.github.com/repos/pixijs/pixijs/releases/tags/v8.24.0'
   }
  },
  panel:{
   title:'구슬과 배경을 다르게 다룹니다',
   rail:'그림 정리',
   intro:'따로 누를 그림과 다음 판에도 쓸 파일을 먼저 가려냅니다.',
   cols:['그림이나 파일','사용할 기능','적용할 때 주의할 점'],
   rows:[
    ['불꽃 장식','ParticleContainer','따로 눌러야 하는 구슬은 이 묶음에서 뺍니다.'],
    ['큰 배경','texture.source.unload()','그래픽 메모리에서만 내리며 다시 그릴 때 자동으로 복구됩니다.'],
    ['지난 판의 파일','Assets.unload()','보관함에서도 뺍니다. 다음 판의 글꼴은 제외합니다.']
   ]
  },
  traps:[
   {
    symptom:'시작하자마자 Cannot read properties of undefined (reading \'screen\')이 뜹니다',
    cause:'초기화가 끝나기 전에 `app.screen`에서 화면 크기를 읽었습니다.',
    fix:'같은 함수 안에서 `await app.init()`이 끝난 다음 크기를 읽고 `app.canvas`를 붙입니다.',
    verify:'새로 열 때마다 오류 없이 첫 구슬이 화면 가운데 나타나는지 봅니다.'
   },
   {
    symptom:'구슬을 한 번 눌렀는데 점수가 두 번 오릅니다',
    cause:'8.24.0 이전 판에서는 상위 객체의 `onclick`·`onpointertap` 같은 속성 핸들러가 한 번 눌러도 자식 앞뒤로 두 번 실행되는 문제가 있었습니다.',
    fix:'8.24.0으로 올린 뒤 예전에 두 번째 호출을 무시하려고 넣은 우회 코드가 있다면 지우고 다시 누릅니다.',
    verify:'한 번 눌렀을 때 호출 기록과 점수가 각각 한 번만 늘어나는지 봅니다.'
   }
  ]
 },
 konva:{
  kind:'tool',
  depth:'A',
  quick:{pick:'말을 집어서 원하는 칸에 놓을 때',avoid:'발판에 부딪히는 게임은 Phaser',device:'터치로 놓은 칸과 마우스로 놓은 칸 비교'},
  meta:{
   checked:'2026-12-22',
   version:{value:'10.14.0',released:'2026-12-09',src:'https://registry.npmjs.org/konva'}
  },
  trapsDetail:[
   {
    cause:'기본 설정에서는 말을 끄는 동안 포인터 아래에 어떤 도형이 있는지 검사하지 않습니다. 검사를 켜더라도 끄는 말이 위에서 포인터를 가리면 아래 칸이 잡히지 않습니다.',
    fix:'놓을 칸을 입력이 가능한 층에 두고 `Konva.hitOnDragEnabled`를 켭니다. 끄는 말은 임시 층으로 옮겨 칸 층의 `getIntersection()`으로 아래 칸을 찾습니다.',
    verify:'손을 떼기 전에도 지나가는 칸마다 표시가 옮겨 가는지 봅니다.'
   },
   {
    cause:'무대의 배율만 바꾸면 커서 아래 칸의 화면 위치도 바뀝니다.',
    fix:'확대 전 커서가 가리킨 판의 좌표를 구하고 새 배율에 맞춰 무대도 옮깁니다.',
    verify:'판 모서리에 커서를 두고 확대와 축소를 번갈아 해도 같은 칸을 가리키는지 봅니다.'
   },
   {
    cause:'다른 사이트에서 가져온 사진이 들어 있습니다. 사진을 보여 준 서버가 그림으로 저장하는 데 필요한 접근을 허용하지 않았습니다.',
    fix:'사진을 게임과 같은 사이트로 옮겨 판을 새로 그립니다. 외부 서버라면 게임 주소의 접근을 허용하고 사진 주소를 넣기 전에 `crossOrigin`을 Anonymous로 지정합니다.',
    verify:'저장한 파일을 다시 열어 배경 사진과 말이 함께 있는지 봅니다.'
   }
  ]
 },
 kaplay:{
  kind:'tool',
  depth:'B',
  quick:{pick:'짧은 컴포넌트 조합 2D 웹 시제품',avoid:'Arcade와 Matter를 골라 쓸 때',device:'브라우저·KAPLAYGROUND 웹 편집기'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'3001.0.19',
    released:'2025-06-15',
    src:'https://github.com/kaplayjs/kaplay/releases/tag/3001.0.19'
   }
  },
  panel:{
   title:'안정판·시험판·Phaser 선택 기준',
   rail:'선택 기준',
   intro:'수업용 2D 웹 게임을 시작할 때 판 선택과 Phaser로 넘어갈 경계를 견줍니다.',
   cols:['기준','KAPLAY 3001 안정판','4000 시험판 · Phaser'],
   rows:[
    ['설치와 안정성','`kaplay@3001`은 3001 계열을 선택합니다.','4000.0.0-alpha.28에서는 `debugKey` 대신 `debugButtons`를 씁니다.'],
    ['Kaboom 호환','기존 호출 이름은 두고 import 경로를 바꿔 시험합니다.','4000 시험판으로 옮길 때는 변경된 옵션과 이벤트를 확인합니다.'],
    ['객체와 물리','`add([])` 배열에 `area`와 `body` 컴포넌트를 붙여 처리합니다.','**Phaser**는 축 고정 Arcade와 회전 강체 Matter 두 물리 엔진을 고릅니다.'],
    ['실행과 전역','KAPLAYGROUND(90개 이상 예제)로 체험하고 배포는 `global: false`를 씁니다.','로컬 HTTP 서버로 서빙하며 전역 이름 충돌이 없도록 분리합니다.']
   ]
  },
  traps:[
   {
    symptom:'CDN으로 만든 index.html을 탐색기에서 더블클릭해 열었더니 그림과 게임이 불러와지지 않습니다',
    cause:'CDN과 HTML로 구성한 예제는 로컬 파일로 직접 열면 리소스를 읽지 못할 수 있습니다.',
    fix:'정적 HTML 폴더는 설치한 http-server로 엽니다. dev 명령이 있는 프로젝트에서는 npm run dev를 쓰고 표시된 HTTP 주소로 접속합니다.',
    verify:'개발자 도구 콘솔에 파일 로드 오류 없이 스프라이트가 화면에 표시되는지 확인합니다.'
   },
   {
    symptom:'전역 함수 모드로 만든 게임이 브라우저 업데이트나 다른 스크립트와 이름이 겹쳐 오동작합니다',
    cause:'기본 설정이 pos, sprite 같은 짧은 이름을 window 전역 객체에 올려 브라우저 내장 함수와 충돌할 수 있습니다.',
    fix:'const k = kaplay({ global: false })로 바꾸고 k.add(), k.pos()처럼 컨텍스트 변수로 호출합니다.',
    verify:'페이지를 다시 열어 함께 쓰는 스크립트의 기존 함수와 게임 조작이 모두 동작하는지 확인합니다.'
   },
   {
    symptom:'4000.0.0-alpha.28로 바꾼 뒤 debugKey 옵션이 동작하지 않습니다',
    cause:'이 시험판에서는 KAPLAYOpt.debugKey를 없애고 debugButtons를 사용합니다.',
    fix:'기존 3001 수업 예제라면 npm install --save-exact kaplay@3001.0.19로 판을 맞춥니다.',
    verify:'npm list kaplay에서 3001.0.19를 확인하고 수업 예제에 지정한 디버그 키가 반응하는지 봅니다.'
   }
  ]
 },
 three:{
  kind:'tool',
  depth:'A',
  quick:{pick:'모형을 고정하고 빛의 방향만 비교',avoid:'공동 편집은 PlayCanvas',device:'WebGL 2로도 열리는지 시험'},
  meta:{
   checked:'2026-12-22',
   version:{value:'0.188.0',released:'2026-12-21',src:'https://registry.npmjs.org/three'}
  },
  trapsDetail:[
   {
    cause:'옛 예제가 WebGL 1로 연 화면을 WebGLRenderer에 넘겼습니다.',
    fix:'WebGL 2를 쓸 수 있는지 확인하고 해당 방식으로 초기화합니다. 지원하지 않으면 모형 사진을 보여 줍니다.',
    verify:'같은 기기에서 새로 열어 모형이나 대체 사진이 뜨는지 봅니다.'
   },
   {
    cause:'표지판 그림의 색을 해석하는 방식인 색 공간이 빠졌을 수 있습니다.',
    fix:'색을 담은 PNG라면 `texture.colorSpace`에 `SRGBColorSpace`를 지정합니다.',
    verify:'조명은 그대로 두고 표지판 색만 원본에 가까워졌는지 비교합니다.'
   },
   {
    cause:'장면에서 모형을 빼도 그래픽 메모리에 모양과 재질이 남습니다.',
    fix:'다른 모형과 공유하지 않는 도형과 재질에 각각 `dispose()`를 호출합니다. 그림도 마지막 사용이 끝날 때 따로 해제합니다.',
    verify:'같은 두 모형을 번갈아 열고 `renderer.info`에서 도형과 그림 수가 계속 늘어나는지 봅니다.'
   }
  ]
 },
 babylon:{
  kind:'tool',
  depth:'B',
  quick:{pick:'중력을 바꾸며 공을 떨어뜨릴 때',avoid:'실시간 공동 편집은 PlayCanvas',device:'목표 속도와 태블릿의 실제 속도 비교'},
  meta:{
   checked:'2026-12-22',
   version:{value:'9.40.0',released:'2026-12-14',src:'https://registry.npmjs.org/@babylonjs/core'}
  },
  panel:{
   title:'바닥은 고정하고 공만 떨어뜨립니다',
   rail:'낙하 실험',
   intro:'PhysicsAggregate로 물체의 모양과 움직임을 묶을 때 적용하는 설정입니다.',
   cols:['실험 대상','질량 설정','시작하자마자 볼 움직임'],
   rows:[
    ['바닥','0','중력을 켜도 제자리에 머뭅니다.'],
    ['공','1','중력을 아래쪽으로 설정하면 공이 바닥으로 떨어집니다.']
   ]
  },
  traps:[
   {
    symptom:'콘솔에 Havok is not ready가 뜹니다',
    cause:'`await HavokPhysics()`(또는 전역 `await HK()`)로 초기화하지 않고 함수 상태 그대로 `HavokPlugin`을 만들었습니다.',
    fix:'`const havok = await HavokPhysics()`로 초기화를 마친 뒤 반환값을 `new HavokPlugin(true, havok)`의 두 번째 인수로 넘깁니다.',
    verify:'새로 열어도 준비 오류가 사라지고 공이 떨어지는지 봅니다.'
   },
   {
    symptom:'공을 만들 때 No Physics Engine available이 뜹니다',
    cause:'공이 속한 장면에서 물리 계산을 아직 켜지 않았습니다.',
    fix:'그 장면의 `enablePhysics`에 중력과 플러그인을 넘긴 뒤 공을 만듭니다.',
    verify:'공과 바닥을 같은 장면에 추가해 공이 바닥에 닿는지 확인합니다.'
   }
  ]
 },
 playcanvas:{
  kind:'tool',
  depth:'B',
  quick:{pick:'두 교사가 한 장면을 함께 편집',avoid:'비공개 자료는 무료 편집기에서 제외',device:'태블릿에서 WebGL 2 전환 확인'},
  meta:{
   checked:'2026-12-22',
   version:{value:'2.25.0',released:'2026-12-17',src:'https://registry.npmjs.org/playcanvas'},
   notice:{
    kind:'age',
    text:'PlayCanvas 서비스는 만 13세부터 이용할 수 있습니다. 일부 서비스에는 더 높은 연령 조건이 붙을 수 있습니다.',
    src:'https://playcanvas.com/terms'
   }
  },
  panel:{
   title:'누구와 어디서 만들지 정합니다',
   rail:'작업 방식',
   intro:'공동 편집이 필요한지, 모형을 공개해도 되는지로 고릅니다.',
   cols:['작업 방식','함께 작업하는 곳','결정할 조건'],
   rows:[
    ['무료 편집기','공개 프로젝트','전체 이용자에게 보여도 되는 예제를 씁니다.'],
    ['유료 편집기','비공개 프로젝트','공개 범위를 팀으로 좁혀야 할 때 검토합니다.'],
    ['엔진 단독','직접 작성한 코드','편집기 없이 코드로 만들고, `createGraphicsDevice`가 WebGPU 미지원 기기에서 WebGL 2로 전환하는지 확인합니다.']
   ]
  },
  traps:[
   {
    symptom:'동료 교사가 프로젝트를 열었지만 장면을 고치지 못합니다',
    cause:'Read Only 권한으로는 장면이나 자료를 편집할 수 없습니다.',
    fix:'관리자가 편집을 맡은 동료의 권한을 Read & Write로 지정합니다.',
    verify:'연습 모형을 옮긴 뒤 서로의 화면에 같은 위치가 보이는지 확인합니다.'
   },
   {
    symptom:'공개 모형을 복제하려는데 입력 양식 대신 안내문이 뜹니다',
    cause:'소유자가 원본 자료를 비공개로 두었다면 편집 권한이 없는 사람은 복제하지 못할 수 있습니다.',
    fix:'안내문에서 원본 자료의 공개 범위 때문인지 확인합니다. 수업에는 복제를 허용하는 예제를 고릅니다.',
    verify:'복제 기능인 Fork를 눌러 새 프로젝트를 만드는 양식이 나타나는지 봅니다.'
   }
  ]
 },
 reactthreefiber:{
  kind:'tool',
  depth:'B',
  quick:{pick:'목록과 모형의 선택을 연결할 때',avoid:'React 없는 뷰어는 Three.js',device:'정지 화면은 필요할 때만 그리기'},
  meta:{
   checked:'2026-12-22',
   version:{value:'9.8.2',released:'2026-10-14',src:'https://registry.npmjs.org/@react-three/fiber'}
  },
  panel:{
   title:'설치 목록에서 짝을 확인합니다',
   rail:'판 호환성',
   intro:'React의 첫 버전 번호를 확인한 뒤 설치할 패키지의 세부 조건까지 살핍니다.',
   cols:['기존 환경','맞출 패키지','확인할 범위'],
   rows:[
    ['React 18','@react-three/fiber 8','기존 앱을 유지한다면 이 조합을 고릅니다.'],
    ['React 19','@react-three/fiber 9','9.8.2는 React 19 이상 19.4 미만을 요구합니다.'],
    ['Three.js','@react-three/fiber 9.8.2','Three.js는 0.156 이상이어야 합니다.']
   ]
  },
  traps:[
   {
    symptom:'콘솔에 Hooks can only be used within the Canvas component! 오류가 뜹니다',
    cause:'화면을 그릴 Canvas의 바깥에서 `useFrame`을 불렀습니다.',
    fix:'회전하는 모형을 별도 부품으로 만들어 Canvas 안에 넣습니다. 그 부품에서 `useFrame`을 호출합니다.',
    verify:'목록은 바깥에 두어도 오류 없이 모형이 도는지 봅니다.'
   },
   {
    symptom:'같은 행성이 기기마다 다른 속도로 움직입니다',
    cause:'화면을 그릴 때마다 위치에 0.1씩 더하면 더 자주 그리는 기기에서 빨라집니다.',
    fix:'`useFrame`이 주는 시간 간격인 delta에 초당 속도를 곱한 만큼 움직입니다.',
    verify:'두 기기에서 같은 시간 동안 움직인 거리를 견줍니다.'
   },
   {
    symptom:'외부 모형을 화면에서 뺐는데 메모리에 남습니다',
    cause:'외부 물체를 그대로 넣는 `primitive`는 그 물체를 자동으로 해제하지 않습니다.',
    fix:'다른 곳에서도 쓰는지 확인하고 마지막 사용처가 끝날 때 모형 안의 도형과 재질, 그림에 각각 `dispose()`를 호출합니다.',
    verify:'다시 열어 쓰는 모형은 온전하고 버린 모형 수만큼 메모리가 계속 늘지 않는지 봅니다.'
   }
  ]
 },
 defold:{
  kind:'tool',
  depth:'C',
  quick:{pick:'적마다 다른 상태를 Lua로 관리',avoid:'기존 웹 코드를 그대로 쓸 때',device:'Windows 10에서 DX12 지원 확인'},
  meta:{
   checked:'2026-12-22',
   version:{value:'1.14.2',released:'2026-12-10',src:'https://github.com/defold/defold/releases/tag/1.14.2'}
  },
  scope:'Lua로 움직임을 쓰고 학교 PC와 웹에서 같은 게임을 시험할 때 고릅니다.',
  traps:[
   {
    symptom:'적 하나에게만 방패를 줬는데 다른 적도 함께 방패를 듭니다',
    cause:'전역 변수나 스크립트 최상단의 local 변수에 방패 유무를 저장하면 같은 스크립트를 쓰는 모든 적이 그 값을 공유합니다.',
    fix:'각 적의 스크립트에서 자기 상태를 가리키는 self에 방패 유무를 기록합니다.',
    verify:'한 적의 self.has_shield만 참으로 바꾸고 나머지 적은 방패가 없는지 봅니다.'
   },
   {
    symptom:'브라우저 콘솔에 Incorrect response MIME type과 application/wasm이 함께 보입니다',
    cause:'서버가 실행 파일의 형식을 브라우저에 잘못 알렸습니다.',
    fix:'서버에서 .wasm 파일의 응답 형식을 application/wasm으로 지정합니다.',
    verify:'브라우저 Network 탭에서 .wasm의 Content-Type이 application/wasm인지와 콘솔 경고가 사라졌는지 봅니다.'
   }
  ],
  panel:{
   title:'게임을 만들 컴퓨터와 실행할 환경',
   cols:['어디에서','공식 안내','미리 확인할 것'],
   rows:[
    ['편집기','Windows 10, macOS 12.0, Ubuntu 22.04 LTS','64비트(x86-64 또는 macOS arm-64) 운영체제인지 확인합니다.'],
    ['Windows','1.14.2 기본 실행 엔진은 DX12 사용','Windows 10 이상에서 그래픽 장치와 드라이버가 DX12를 지원하는지 확인합니다.'],
    ['브라우저','Lua 5.1.4로 실행','데스크톱의 LuaJIT 전용이나 다른 판 문법이 들어가지 않게 Lua 5.1 문법만 씁니다.']
   ]
  }
 },
 cocos:{
  kind:'tool',
  depth:'C',
  quick:{pick:'같은 장면을 두 웹 화면으로 비교',avoid:'WeChat에서 영상 부품이 필수일 때',device:'Windows 그래픽 드라이버 확인'},
  meta:{
   checked:'2026-12-22',
   version:{value:'3.8.8',released:'2025-12-16',src:'https://www.cocos.com/en/creator-download'}
  },
  scope:'TypeScript로 만든 카드 게임을 웹과 WeChat 미니게임에 함께 내보낼 때 검토합니다.',
  traps:[
   {
    symptom:'Windows에서 편집기를 열자 This browser does not support WebGL이 뜹니다',
    cause:'편집기가 화면을 그릴 때 필요한 기능을 그래픽 드라이버가 지원하지 않는 경우입니다.',
    fix:'학교 PC 관리자가 그래픽 카드 제조사의 공식 드라이버가 제대로 설치됐는지 확인하고 필요하면 업데이트합니다.',
    verify:'편집기를 다시 열어 오류가 사라지고 카드 장면이 보이는지 확인합니다.'
   }
  ]
 },
 renpy:{
  kind:'tool',
  depth:'B',
  quick:{pick:'읽은 단서에 따라 질문이 달라질 때',avoid:'이동과 충돌 판정이 중심일 때',device:'웹에서 OpenGL ES 3.0 필요'},
  meta:{
   checked:'2026-12-22',
   version:{value:'8.6.2',released:'2026-11-26',src:'https://www.renpy.org/release/8.6.2'}
  },
  panel:{
   title:'진술을 들은 뒤 질문을 어떻게 보여 줄지 정합니다',
   cols:['진행 상황','대본에서 정할 것','학생 화면'],
   rows:[
    ['단서 없음','돌아가는 항목에는 조건을 달지 않습니다.','다시 조사할 수 있습니다.'],
    ['단서 발견','마지막 질문에 if 조건을 붙입니다.','읽은 단서를 근거로 증인에게 질문합니다.'],
    ['미리 힌트 주기','config.menu_include_disabled를 True로 설정합니다.','아직 고를 수 없는 질문도 비활성 버튼으로 보입니다.']
   ]
  },
  traps:[
   {
    symptom:'영문 대사는 읽히는데 한글이 제대로 표시되지 않습니다',
    cause:'기본 글꼴에 한글을 표시하는 데 필요한 글자가 없습니다.',
    fix:'한글 글꼴 파일을 game 폴더에 넣습니다. gui.rpy의 gui.text_font와 gui.interface_text_font에 실제 파일명을 따옴표로 묶어 지정합니다. 오류 안내와 접근성 메뉴도 한글로 보려면 gui.system_font를 함께 맞춥니다.',
    verify:'한글 대사와 메인 메뉴를 모두 읽어 보고 긴 문장의 줄바꿈도 확인합니다.'
   },
   {
    symptom:'아직 단서를 못 찾았는데 질문 화면을 건너뜁니다',
    cause:'모든 질문에 조건을 달아 두어 지금 고를 수 있는 항목이 없습니다.',
    fix:'조건 없이 고를 수 있는 ‘다시 조사하기’를 남기고 단서가 필요한 질문에만 if를 붙입니다.',
    verify:'단서를 읽기 전에는 조사로 돌아갈 수 있고 읽은 뒤에는 새 질문을 고를 수 있는지 봅니다.'
   }
  ]
 },
 pygame:{
  kind:'tool',
  depth:'B',
  quick:{pick:'Python 수업에서 만드는 2D 게임',avoid:'웹 배포가 우선인 JavaScript 수업',device:'Python 3.10~3.15, 웹은 pygbag'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'2.5.8 (pygame-ce)',
    released:'2026-08-09',
    src:'https://github.com/pygame-community/pygame-ce/releases/tag/2.5.8'
   }
  },
  panel:{
   title:'배포판과 브라우저 실행의 차이',
   rail:'선택 기준',
   intro:'같은 `import pygame` 코드를 쓰지만 배포판과 실행 방식에 따라 지원 범위가 다릅니다.',
   cols:['구분','설치·구성 기준','수업에서의 차이'],
   rows:[
    ['원본 pygame','2.6.1 기준, Python 3.13 수정판','예제에 `pygame.FRect`가 나오면 설치한 배포판을 확인합니다.'],
    ['pygame-ce','전용 가상 환경에 설치, Python 3.10~3.15','`pygame.FRect`와 `pygame.key.get_just_pressed()`를 쓸 수 있습니다.'],
    ['pygbag 웹 실행','`main.py`, `await asyncio.sleep(0)`, OGG 소리','브라우저로 나눠 줄 수 있지만 비동기 루프와 **폴더 안 자산** 규칙을 지켜야 합니다.'],
    ['Godot과 비교','장면 편집기와 내장 물리 도구','코드로 게임 루프를 가르치면 Pygame, **장면 편집기와 내장 물리**가 필요하면 Godot을 고릅니다.']
   ]
  },
  traps:[
   {
    symptom:'창이 열렸는데 화면이 굳고 닫기 버튼이 먹지 않습니다',
    cause:'게임 루프가 이벤트를 처리하지 않으면 운영체제가 창을 **응답 없음**으로 표시할 수 있습니다.',
    fix:'매 프레임 `pygame.event.get()`으로 이벤트를 꺼내고 `pygame.QUIT`를 만나면 루프를 끝냅니다.',
    verify:'창을 끌고 다니고 X 버튼을 눌렀을 때 지연 없이 닫히는지 확인합니다.'
   },
   {
    symptom:'pygbag으로 브라우저에 띄웠더니 탭이 멈추거나 바로 꺼집니다',
    cause:'프레임마다 브라우저에 제어를 돌려주지 않으면 화면이 멈출 수 있습니다. `asyncio.run(main())` 뒤에 둔 `pygame.quit()`은 게임 시작 전에 실행될 수 있습니다.',
    fix:'루프를 `async def main()`으로 감싸 매번 `await asyncio.sleep(0)`을 실행합니다. 파일은 `asyncio.run(main())`으로 끝냅니다.',
    verify:'`main.py`가 든 `maze` 폴더의 상위 폴더에서 `python -m pygbag maze`를 실행합니다. `localhost:8000`에서 로딩이 끝난 뒤 화면을 클릭하고 방향키로 여러 번 이동해 봅니다.'
   },
   {
    symptom:'FRect나 get_just_pressed()를 부를 때 속성 오류가 납니다',
    cause:'원본 pygame이나 해당 기능이 없는 예전 pygame-ce로 실행했을 수 있습니다.',
    fix:'새 가상 환경을 활성화하고 `python -m pip install pygame-ce==2.5.8`을 실행합니다. 편집기도 이 환경의 Python으로 맞춥니다.',
    verify:'같은 실행 환경에서 `import pygame` 뒤 `print(getattr(pygame, \'IS_CE\', False))`가 1을 찍고 예제가 오류 없이 실행되는지 봅니다.'
   },
   {
    symptom:'다른 PC나 브라우저로 옮겼더니 지정한 글꼴이 풀립니다',
    cause:'`SysFont`는 지정한 글꼴이 없으면 비슷한 시스템 글꼴을 찾고, 적합한 글꼴도 없으면 내장 기본 글꼴을 씁니다.',
    fix:'배포할 수 있는 한글 글꼴 `.ttf` 파일을 프로젝트에 넣고 `pygame.font.Font`에 파일 경로와 크기를 넘깁니다.',
    verify:'해당 글꼴이 설치되지 않은 PC와 웹에서 같은 한글 안내문이 빠진 글자 없이 같은 모양으로 보이는지 확인합니다.'
   }
  ]
 },
 twine:{
  kind:'tool',
  depth:'A',
  quick:{pick:'선택형 갈림길 이야기와 텍스트 게임',avoid:'일러스트·BGM 중심 비주얼 노벨',device:'iOS는 홈 화면에 추가하고 사본 보관'},
  meta:{
   checked:'2026-12-22',
   version:{value:'2.12.1',released:'2026-10-06',src:'https://twinery.org/reference/en/release-notes/2-12.html'}
  },
  panel:{
   title:'내장 이야기 형식 네 가지 비교',
   rail:'이야기 형식',
   intro:'도중에 형식을 바꾸기 어렵기 때문에 수업 목표에 맞춰 처음에 하나를 고릅니다.',
   cols:['형식','특징','어울리는 수업'],
   rows:[
    ['Harlowe','Twine **기본값**이며 가벼운 내장 문법과 사용자 층이 큽니다.','별도 설정 없이 바로 시작하는 첫 선택형 이야기 차시'],
    ['Chapbook','가장 나중에 나와 배우기 쉽고 흔한 작업을 단순화했습니다.','글쓰기 비중이 크고 코드 부담을 줄여야 하는 국어·사회 수업'],
    ['SugarCube','가장 오래되어 자료가 많고 맞춤 설정 범위가 넓습니다.','화면과 동작을 직접 꾸미고 기존 예제를 참고할 때'],
    ['Snowman','최소 기능만 두고 **CSS와 JavaScript**로 직접 제어합니다.','웹 코드에 익숙한 교사가 화면을 직접 설계할 때']
   ]
  },
  clinic:{
   title:'Twine 요청문에서 빠지는 조건',
   mode:'request',
   cases:[
    {
     label:'분기 문법',
     bad:'Twine으로 역사 선택형 게임 코드를 써 주십시오.',
     bugs:['문법이 섞이거나 가져올 때 다른 형식이 지정되면 점수에 따라 결말이 갈리지 않을 수 있습니다.'],
     good:'Twine에서 Harlowe로 실행할 역사 이야기의 Twee 초안을 써 주십시오. 첫 장면에서 점수를 0으로 놓고 선택지 세 개에 각각 1점, 0점, -1점을 줍니다. 양수일 때와 나머지 경우의 결말을 나누고 다른 형식의 문법을 섞지 마십시오.',
     verify:['Library > Import로 가져온 뒤 Story > Details에서 Harlowe인지 확인합니다.','Build > Test로 매번 처음부터 시작해 첫 선택과 나머지 두 선택이 다른 결말로 이어지는지 봅니다.'],
     whyTitle:'형식 이름이 문법을 결정합니다',
     whyBody:'Twine은 형식마다 변수와 조건 문법이 다릅니다. **Harlowe**처럼 형식 이름을 못 박아야 실행되는 코드를 받습니다.'
    },
    {
     label:'이미지 연결',
     bad:'Twine 이야기에 배경 그림과 버튼 스타일을 예쁘게 넣어 주십시오.',
     bugs:['기기 전용 경로는 다른 기기에서 깨질 수 있습니다.','그림을 본문에 직접 넣으면 브라우저 저장 공간을 차지합니다.'],
     good:'발행 HTML 옆의 images 폴더에 있는 bg.png를 images/bg.png로 참조하는 Harlowe용 배경 CSS를 작성해 주십시오. 절대 경로나 Base64는 쓰지 말고 폴더를 옮겨 시험하는 절차도 적어 주십시오.',
     verify:['발행 HTML과 images 폴더를 함께 다른 위치에 복사하고 HTML을 열어 배경이 보이는지 확인합니다.'],
     whyTitle:'외부 폴더와 함께 발행합니다',
     whyBody:'Twine은 미디어를 내장하지 않습니다. **상대 경로**로 묶어 폴더째 ZIP이나 웹 호스팅에 올려야 다른 기기에서도 그림이 나옵니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'다른 브라우저나 프로필을 열었거나 해당 사이트의 저장 데이터가 지워졌을 수 있습니다.',
    fix:'원래 기기와 프로필부터 확인합니다. 사본이 있으면 빈 보관함에서 Library > Import로 가져옵니다. 같은 이름의 작품을 가져오면 원본을 덮어씁니다.',
    verify:'가져온 이야기의 마지막 장면과 선택지를 확인합니다. 저장 데이터와 사본이 모두 없다면 복원이 어려울 수 있습니다.'
   },
   {
    cause:'일부 파일 공유 서비스는 HTML을 브라우저에서 실행하지 않고 파일로만 전달합니다.',
    fix:'직접 만든 발행본을 내려받아 브라우저로 엽니다. 주소로 실행해야 한다면 학교에서 허용한 웹 호스팅을 씁니다.',
    verify:'학생과 같은 권한으로 파일이나 주소를 열어 첫 장면에서 다음 장면으로 이동하는지 봅니다.'
   },
   {
    cause:'상대 경로로 연결한 그림은 HTML에 포함되지 않습니다.',
    fix:'발행한 HTML과 images 폴더를 같은 위치에 두고 상대 경로(images/파일명.png)로 적은 뒤, 미리 볼 때마다 Publish to File로 다시 발행합니다.',
    verify:'발행 폴더의 HTML을 브라우저로 직접 열었을 때 그림이 보이고, ZIP으로 묶어 다른 PC에 풀어도 같은지 확인합니다.'
   },
   {
    cause:'일부 Safari 버전은 파일 다운로드 대신 **`blob://` 주소**의 새 탭에 발행 결과를 엽니다.',
    fix:'열린 탭에서 Safari 상단 File 메뉴의 Save As를 눌러 `.html` 파일로 직접 저장합니다.',
    verify:'저장한 `.html` 파일을 오프라인에서 더블클릭해 첫 장면과 선택지가 열리는지 봅니다.'
   }
  ]
 },
 arcade:{
  kind:'tool',
  depth:'A',
  quick:{pick:'빠른 2D 발판·타일·탄막 판정',avoid:'회전 강체, 경사로, 상자 쌓기',device:'Phaser에 포함된 브라우저용 물리 엔진'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'Phaser 4.3.0 내장',
    released:'2026-12-10',
    src:'https://phaser.io/download/release/v4.3.0/changelog'
   }
  },
  panel:{
   title:'Phaser 4.3.0 기본값과 바꾸는 기준',
   rail:'기본 설정',
   intro:'Phaser 4.3.0 Arcade World의 기본값을 확인하고 증상에 따라 조정합니다.',
   cols:['설정 항목','4.3.0 기본값','바꾸는 시점과 주의점'],
   rows:[
    ['고정 간격','`fixedStep: true`, `fps: 60`','120Hz 화면 떨림이나 고속 이동에는 **fps를 올립니다**. `fixedStep: false`는 `fps`와 `timeScale`을 끕니다.'],
    ['timeScale','`1` (보통 속도)','**2.0이 절반 속도**, 0.5가 두 배 속도입니다. `fixedStep: true`일 때만 적용됩니다.'],
    ['overlapBias','`4` 픽셀','두 직사각형이 같은 축으로 움직인 거리의 합에 더합니다. 이미 벽을 지나쳤다면 속도부터 낮춥니다.'],
    ['tileBias','`16` 픽셀','윗면에 겹쳤는데도 떨어질 때 조절합니다. 한 번에 타일을 건너뛰면 `fps`나 속도를 조절합니다.'],
    ['maxVelocity','축별 `10000` 픽셀/초','기본 상한이 매우 크므로 낙하·총알 물체는 `setMaxVelocity`로 속도를 줄입니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'Arcade의 직사각형 충돌체는 **축에 고정**돼 있어 스프라이트의 `angle`을 바꿔도 회전하지 않습니다.',
    fix:'막대와 캐릭터를 모두 Matter Physics에 넣고 막대와 같은 크기의 직사각형 충돌체를 함께 회전시킵니다.',
    verify:'`physics.matter.debug`를 켜고 막대를 45도 기울입니다. 외곽선이 막대의 양 끝과 맞고 빈 모서리를 캐릭터가 지나가는지 봅니다.'
   },
   {
    cause:'타일을 건너뛰면 검사할 때 겹친 부분이 없습니다. 윗면에 겹쳐도 그 깊이가 `tileBias`의 기본값인 16픽셀을 넘으면 세로 분리를 건너뛸 수 있습니다.',
    fix:'충돌할 타일과 캐릭터를 연결했는지 확인합니다. 좌표를 직접 바꾸지 말고 `body.setMaxVelocityY(600)`처럼 낙하 속도를 제한합니다. 초당 60회 계산하면 한 번에 최대 10픽셀 내려갑니다.',
    verify:'서로 다른 높이에서 최고 낙하 속도로 10회 착지시킵니다. 캐릭터의 충돌 상자 아랫면이 타일 윗면에서 멈추는지 봅니다.'
   },
   {
    cause:'정적 충돌체는 게임 오브젝트의 **이동·확대·크기 변경**을 자동으로 반영하지 않습니다.',
    fix:'`setDisplaySize()`로 발판을 바꾼 직후 `refreshBody()`를 호출해 충돌 상자를 동기화합니다.',
    verify:'디버그 파란 상자가 발판 양끝을 덮는지 보고 캐릭터로 양끝에 서서 떨어지지 않는지 확인합니다.'
   },
   {
    cause:'`touching.down`은 발아래의 동전과 겹치기만 해도 참이 될 수 있습니다.',
    fix:'발판은 `collider`로, 동전은 `overlap`으로 연결합니다. 점프는 발아래가 막혔다는 뜻인 `player.body.blocked.down`이 참일 때만 허용합니다.',
    verify:'발판 위에서 점프가 되고 공중에서 동전과 겹친 채 점프 키를 다시 누르면 더 올라가지 않는지 확인합니다.'
   }
  ]
 },
 matter:{
  kind:'tool',
  depth:'B',
  quick:{pick:'JavaScript 2D 쌓기·회전·관절',avoid:'고속 탄환 CCD나 3D 강체 물리',device:'WASM 없이 브라우저에서 바로 실행'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'0.20.0',
    released:'2024-06-23',
    src:'https://github.com/liabru/matter-js/blob/0.20.0/CHANGELOG.md'
   }
  },
  clinic:{
   title:'벽 통과와 오목 도형 요청 고치기',
   mode:'request',
   intro:'빠른 공은 **계산 간격**을, 구슬이 들어가지 않는 바구니는 충돌체 모양을 먼저 확인합니다.',
   cases:[
    {
     label:'빠른 공과 상자 쌓기',
     bad:'Matter.js로 공을 빠르게 쏴서 상자 탑을 무너뜨리고 다시 시작하게 해 주십시오.',
     bugs:['초당 200픽셀을 의도하고 속도에 200을 넣으면 **60배 빠르게** 출발합니다.','화면을 그릴 때마다 같은 횟수로 물리를 갱신하면 기기마다 게임 속도가 달라질 수 있습니다.'],
     good:'Matter.js 0.20.0으로 상자 3개를 공으로 쓰러뜨리는 게임을 만들어 주십시오. Runner.create({ delta: 1000 / 120 })로 실행기를 하나 만듭니다. Runner.run(runner, engine)은 처음에 한 번만 부르고 Engine.update를 따로 부르지 않습니다. 실험값으로 외벽 두께는 40픽셀, 공의 초기 가로 속도는 1/60초당 15픽셀로 정합니다. 다시 시작할 때는 중력을 복원하고 기존 상자와 공을 빼고 처음 위치에 정지 상태로 새로 만듭니다. 시험 모드에서는 상자를 치우고 중력을 끈 뒤 가까운 벽을 향해 수평으로 쏩니다. 공과 벽의 collisionStart를 기록합니다.',
     verify:['벽만 남기고 출발점을 바꿔 10번 쏩니다. 매번 벽과의 접촉이 기록되고 공이 벽 밖으로 나가지 않습니다.','다시 시작하면 공과 상자 3개가 제자리로 돌아오고 중력도 복원됩니다. 발사 전에 탭을 5초 떠났다가 돌아와도 탑이 서 있습니다.'],
     whyTitle:'왜 한 화면에서 두 번씩 계산하라고 하지 않습니까?',
     whyBody:'초당 60장을 그리면서 매번 1/60초씩 두 번 갱신하면 실제 1초 동안 게임은 2초 진행합니다. **`Runner`**가 경과 시간에 맞춰 계산 횟수를 정하게 합니다.'
    },
    {
     label:'위가 열린 바구니',
     bad:'Matter.js의 Bodies.fromVertices로 위가 열린 바구니를 만들어 구슬 5개를 담아 주십시오.',
     bugs:['오목한 윤곽 하나를 주고 분해 도구를 연결하지 않으면 **볼록 껍질**이 입구를 막습니다.','바닥과 양쪽 벽을 합친 뒤 각 부품도 따로 추가하면 충돌체가 겹칩니다.'],
     good:'Matter.js 0.20.0으로 위가 열린 바구니를 만들어 주십시오. 바닥과 양쪽 벽을 직사각형 3개로 만들어 Body.create({ parts, isStatic: true })로 합칩니다. 바구니는 합친 물체만 월드에 추가합니다. 구슬 5개가 나란히 들어갈 폭을 확보하고 각 구슬을 입구 위에서 떨어뜨립니다. 충돌 외곽선을 켜고 끄는 버튼을 넣습니다.',
     verify:['충돌선을 켜면 바닥과 양쪽 벽만 보이고 위쪽 입구는 열려 있습니다.','입구 위에서 떨어뜨린 구슬 5개가 모두 안에 머뭅니다.'],
     whyTitle:'오목 도형이 막힐 때 무엇부터 봅니까?',
     whyBody:'오목한 꼭짓점 목록을 그대로 쓰려면 `Bodies.fromVertices` 호출 전에 `Common.setDecomp`로 분해 도구를 연결합니다. **직사각형 세 조각**으로 만들면 자동 분해 없이도 빈 곳을 남길 수 있습니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'빠른 구슬이 얇은 벽에 닿지도 않고 그대로 뚫고 지나갑니다',
    cause:'이동 경로 전체를 검사하지 않으므로 한 번의 계산 전후에 공이 벽의 양쪽에 있고 양쪽 모두에서 겹치지 않으면 충돌을 놓칩니다.',
    fix:'초당 이동 거리를 60으로 나눠 `Body.setVelocity`에 넣습니다. 물리 계산 간격을 줄이거나 벽의 충돌체를 두껍게 합니다.',
    verify:'상자를 치우고 출발점을 조금씩 바꿔 최고 속도로 벽을 향해 10번 쏩니다. 매번 공과 벽의 `collisionStart`가 기록되고 공이 벽을 넘지 않는지 봅니다.'
   },
   {
    symptom:'enableSleeping을 켠 뒤 정적 발판을 치워도 위 상자가 공중에 떠 있습니다',
    cause:'잠든 상자에는 중력이 적용되지 않습니다. 정적 발판을 없애는 동작만으로는 상자가 깨어나지 않을 수 있습니다.',
    fix:'발판을 없앨 때 위에 있던 상자마다 `Matter.Sleeping.set(body, false)`를 호출합니다. 잠들기를 쓰지 않을 실험은 처음부터 `enableSleeping`을 기본값인 `false`로 둡니다.',
    verify:'`body.isSleeping`이 참일 때 발판을 치웁니다. 상자가 깨어나 값이 거짓으로 바뀌고 다음 계산부터 아래로 움직이는지 확인합니다.'
   },
   {
    symptom:'ㄷ자 블록 홈에 구슬을 넣는데 보이지 않는 벽에 막혀 튕겨 나갑니다',
    cause:'오목한 윤곽 하나를 `Bodies.fromVertices`에 넘겼을 때 분해 도구가 없으면 홈까지 덮는 볼록한 모양으로 충돌을 계산합니다.',
    fix:'`poly-decomp`를 설치하고 `Common.setDecomp(decomp)`로 등록한 뒤 충돌체를 다시 만듭니다. 바구니라면 바닥과 양쪽 벽을 직사각형으로 만들어 합칠 수도 있습니다.',
    verify:'와이어프레임에서 홈이 비어 있고 구슬이 안쪽에 들어가는지 확인합니다.'
   },
   {
    symptom:'다른 브라우저 탭을 다녀오면 쌓아 둔 탑이 무너지며 콘솔 경고가 뜹니다',
    cause:'직접 만든 루프에서 탭을 비운 시간까지 `Engine.update`에 한꺼번에 넘기면 권장 간격인 `1000 / 60`밀리초를 넘습니다.',
    fix:'탭으로 돌아오는 순간에는 이전 시각을 새로 잡고, 이후 경과 시간을 쌓아 고정 간격으로 나눠 계산합니다.',
    verify:'탭을 5초 떠났다가 돌아옵니다. 복귀 직후 `Engine.update`에 넘긴 시간도 `1000 / 60`밀리초 이하이고 발사 전 탑이 그대로인지 봅니다.'
   }
  ]
 },
 box2d:{
  kind:'tool',
  depth:'C',
  quick:{pick:'C17에 직접 연결하는 2D 관절 실험',avoid:'공식 JS 패키지로 바로 열 웹앱',device:'웹은 box2d3-wasm·Planck.js 사용'},
  meta:{
   checked:'2026-12-22',
   version:{value:'3.2.0',released:'2026-10-19',src:'https://github.com/erincatto/box2d/releases/tag/v3.2.0'}
  },
  scope:'진자나 경사면 실험을 만들 때 원본 Box2D와 웹용 구현 중 무엇을 쓸지 정합니다.',
  panel:{
   title:'원본 C17과 웹 포트의 갈림길',
   rail:'웹 포트',
   intro:'원본 Box2D는 C17 라이브러리이므로 브라우저 수업 앱은 포트 방식을 먼저 정합니다.',
   cols:['방식','기반과 환경','수업에서 고르는 기준'],
   rows:[
    ['Box2D 3.2.0','공식 C17 네이티브 라이브러리','C·C++·Zig·Swift 네이티브 프로젝트나 엔진 내부에 **직접 빌드**할 때 씁니다.'],
    ['box2d3-wasm','Box2D를 웹용으로 옮긴 외부 패키지','브라우저에서 격리 헤더 없이 열면 기본 가져오기가 **`compat`**를 선택합니다.'],
    ['Planck.js','Box2D 순수 JS·TS 재작성 포트','WebAssembly 없이 브라우저에서 진자나 경사면 실험을 만들 때 씁니다.']
   ]
  },
  traps:[
   {
    symptom:'Box2D 3.2.0에서 예제의 b2World 생성자 부분이 컴파일되지 않습니다',
    cause:'2.4용 C++ 예제의 월드 생성자를 3.2.0의 C API와 섞었을 수 있습니다.',
    fix:'`b2WorldDef def = b2DefaultWorldDef()`로 설정을 초기화합니다. `b2WorldId id = b2CreateWorld(&def)`로 월드를 만듭니다.',
    verify:'같은 3.2.0 헤더와 라이브러리로 빌드합니다. `b2World_Step(id, 1.0f / 60.0f, 4)`로 한 번 계산하고 `b2DestroyWorld(id)`로 종료되는지 봅니다.'
   },
   {
    symptom:'100픽셀짜리 상자가 자기 높이만큼 떨어지는 데 너무 오래 걸립니다',
    cause:'픽셀 수를 길이로 그대로 넘기면 상자 한 변을 100미터로 계산합니다. 움직이는 물체의 권장 크기는 0.1~10미터입니다.',
    fix:'예를 들어 100픽셀을 1미터로 정합니다. 화면에서 읽은 길이와 위치에는 0.01을 곱하고 그릴 때는 100을 곱합니다.',
    verify:'회전하지 않은 상자의 폭이 물리 계산에서는 1미터이고 화면에서는 100픽셀인지 확인합니다.'
   }
  ]
 },
 rapier:{
  kind:'tool',
  depth:'B',
  quick:{pick:'웹 3D 강체 물리·고속 2D CCD',avoid:'WASM 없이 짤 단순 2D 퍼즐',device:'WebAssembly를 지원하는 브라우저'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'0.21.0 (JS/WASM)',
    released:'2026-09-25',
    src:'https://registry.npmjs.org/@dimforge/rapier3d-compat'
   }
  },
  panel:{
   title:'차원과 실행 환경에 맞는 패키지 선택',
   rail:'패키지 선택',
   intro:'먼저 2D와 3D 중 하나를 고릅니다. 파일을 묶는 도구가 WASM을 지원하는지, 기기 간 재현이 필요한지도 확인합니다.',
   cols:['패키지','불러오는 방법과 특징','적용하는 장면'],
   rows:[
    ['rapier2d','동적 `import(\'@dimforge/rapier2d\')`','WASM을 불러올 수 있는 웹 환경에서 평면의 물체 위치와 회전을 계산합니다.'],
    ['rapier3d','동적 `import(\'@dimforge/rapier3d\')`','Three.js로 그린 입체 도형의 충돌과 센서 진입을 계산합니다.'],
    ['-compat','기본 import 뒤 `await RAPIER.init()`','번들러 WASM 설정 없이 base64 내장 패키지로 바로 돌릴 때 `rapier2d-compat`·`rapier3d-compat`를 씁니다.'],
    ['결정론 빌드','별도 `enhanced-determinism` 빌드','기기 간 비트 단위 **스냅샷 일치**가 필요한 재현 실험이면 `-deterministic` 패키지를 검토합니다.']
   ]
  },
  traps:[
   {
    symptom:'페이지가 열리자마자 WASM 초기화 오류로 멈추거나 .wasm 로딩이 실패합니다',
    cause:'파일을 묶는 도구가 WASM을 불러오지 못하거나 `-compat`의 초기화가 끝나기 전에 물리 계산을 시작했을 수 있습니다.',
    fix:'WASM 파일을 따로 읽지 못하는 환경에서는 `-compat`를 씁니다. 대기 안내를 띄우고 `await RAPIER.init()`이 끝나면 `World`를 만듭니다.',
    verify:'새로고침했을 때 콘솔 오류가 없고 대기 안내 직후 물리가 시작되는지 확인합니다.'
   },
   {
    symptom:'주사위가 바닥에 부딪혀 멈추는데 충돌 이벤트가 한 번도 오지 않습니다',
    cause:'물체끼리 닿아도 기본 설정에서는 이벤트를 보내지 않습니다. 이벤트를 켠 뒤에도 큐에 모인 기록을 직접 읽어야 합니다.',
    fix:'바닥 충돌체에 `setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)`를 적용합니다. `new RAPIER.EventQueue(true)`로 큐를 만듭니다. 매번 `world.step(eventQueue)` 직후 `eventQueue.drainCollisionEvents`로 읽습니다.',
    verify:'주사위를 떨어뜨리고 멈춘 뒤 바닥에서 떼어 봅니다. 두 물체의 접촉이 시작될 때 `started`가 참이고 떨어질 때 거짓인지 봅니다.'
   },
   {
    symptom:'2D 상자가 느리게 떨어지거나 충돌선이 그림보다 두 배 큽니다',
    cause:'100픽셀을 100미터로 넣으면 상자가 중력에 비해 너무 커집니다. 단위가 맞아도 `cuboid`에 전체 길이를 넣으면 충돌체가 두 배로 커집니다.',
    fix:'1미터를 50픽셀로 정하면 100픽셀은 2미터입니다. 각 변의 절반을 넣어 `ColliderDesc.cuboid(1, 1)`로 만들고 그릴 때 길이에 50을 곱합니다.',
    verify:'회전하지 않은 상자에 `world.debugRender()`의 선을 겹쳐 봅니다. 선의 폭과 높이가 각각 100픽셀이고 1미터 이동하면 그림이 50픽셀 움직이는지 확인합니다.'
   },
   {
    symptom:'같은 코드인데 다른 기기에서 도미노 결과가 다르게 나옵니다',
    cause:'기기마다 초기값이 조금 다르거나 도미노를 추가한 순서와 입력 시점이 다를 수 있습니다.',
    fix:'같은 판과 빌드를 쓰고 초기 좌표와 각도를 숫자로 저장합니다. 물체를 넣고 빼는 순서와 입력이 들어가는 계산 단계도 맞춥니다.',
    verify:'두 기기에서 같은 횟수만큼 계산한 뒤 `world.takeSnapshot()`이 반환한 바이트 배열의 길이와 내용을 비교합니다.'
   }
  ]
 }
}

// 탭 첫 화면의 증상 고르기: [글, 그 글의 함정 번호]. 문장은 글의 함정에서 읽어 한 곳에만 둡니다.
export const triage = [
  ['godot', 1],
  ['gdevelop', 0],
  ['phaser', 1],
  ['three', 1],
  ['twine', 0],
  ['matter', 0]
]
