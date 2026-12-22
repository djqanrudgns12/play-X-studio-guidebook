// 엔진과 라이브러리(engine) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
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
 }
}

export const extras = {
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
 }
}

export const triage = []
