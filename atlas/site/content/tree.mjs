// 키는 정렬 순서와 무관한 공개 주소입니다. 각 항목의 주 경로는 하나만 둡니다.
// 묶음: [묶음 id, 이름, 분야들] · 분야: [id, 이름, 아이콘, 설명, 소분류들, 옵션]
// 소분류: [id, 이름, 글 목록, 이 묶음에서 얻는 것, 판단 문장, 아이콘]
// 옵션의 steps:true는 소분류가 순서대로 이어지는 절차임을 뜻합니다.
// 판단 문장은 순서가 있는 분야에서 '다음 단계 기준', 나머지 분야에서 '이럴 때 봅니다'로 보입니다.
export const tree=[
 ['make','만드는 순서',[
 ['basics','바이브 코딩 6단계','list-checks','만들 것을 3줄로 줄이는 단계부터 공개 전 보안 점검까지, 각 단계의 할 일과 다음 단계 통과 기준을 순서대로 정리했습니다.',[
 ['plan','만들 것 정하기','vibe scope prd','처음부터 완성본을 시키지 않고, 한 판의 크기를 3개 이하 기능으로 줄여 끝난 상태를 문장으로 고정합니다.','한 판의 시작과 성공, 실패를 각각 한 문장으로 적었고 예와 아니요로 판정할 수 있습니다.','target'],
 ['setup','작업 환경 준비','aitool harness context','AI가 파일을 고치면 그 자리에서 실행해 볼 수 있도록 도구, 실행 명령, 15줄 지침 파일을 먼저 준비합니다.','고친 게임을 한 동작으로 실행할 수 있고, 금지 규칙이 지침 파일에 남아 있습니다.','wrench'],
 ['request','요청하기','request prototype slice showing','한 번에 한 동작씩 쪼개어 대상, 조건, 결과, 그대로 둘 것, 확인 방법을 함께 전달합니다.','요청 하나에 바뀌는 동작이 하나이고, 눈으로 확인할 방법이 함께 적혀 있습니다.','send'],
 ['verify','실행하고 확인하기','playcheck diffcheck','완료 답변을 믿기 전에 5항목 확인표를 직접 눌러 보고 바뀐 파일과 지워진 줄을 훑습니다.','첫 실행, 일부러 실패, 다시 시작을 눌러 보았고 요청하지 않은 파일 변경이 없습니다.','play'],
 ['fix','고치고 되돌리기','debug stuck git','오류가 반드시 재현되는 짧은 순서를 찾고, 두 번 고쳐도 안 풀리면 저장한 시점으로 즉시 돌아갑니다.','문제가 생기는 순서를 다시 만들 수 있고, 언제든 돌아갈 커밋 시점이 남아 있습니다.','rotate-ccw'],
 ['finish','공개 전 점검','safecheck handoff','공개 파일에서 API 키와 학생 개인정보를 걸러 내고, 다음 작업을 위한 1페이지 기록을 남깁니다.','새 창에서 공개 주소를 열어도 비밀값과 학생 정보가 없고, 다음 1작업이 적혀 있습니다.','shield-check']],{steps:true}]]],
 ['game','게임 만들기',[
 ['design','게임 설계','gamepad-2','반복할 행동과 장르, 화면을 보는 방향을 정합니다.',[
 ['rules','규칙과 재미','introgenre loop','무엇을 반복하고 무엇을 고르는 게임인지 정합니다.','수업 주제는 정했는데 학생이 한 판에서 반복할 행동을 고르지 못했습니다.','repeat'],
 ['genres','장르별 규칙','platformer racing rhythm shooter roguelike defense strategy puzzle','여덟 장르의 짧은 장면에서 규칙의 차이를 봅니다.','반복할 행동은 정했고, 그 행동에 맞는 이기는 조건과 조작을 찾고 있습니다.','gamepad-2'],
 ['view','시점과 카메라','topdown projection iso follow','어느 방향에서 볼지, 카메라가 언제 따라갈지 정합니다.','위에서 볼지 옆에서 볼지, 화면이 주인공을 따라갈지 정하지 못했습니다.','camera'],
 ['depth','평면에서 깊이 표현','depth parallax billboard','2D 그림의 앞뒤와 거리를 표현합니다.','2D 그림을 그대로 쓰면서 나무 뒤로 숨거나 먼 산이 천천히 움직이는 장면이 필요합니다.','layers']]],
 ['mechanics','게임 기능 구현','workflow','조작, 충돌, 적, 점수처럼 게임에 붙일 기능을 하나씩 만듭니다.',[
 ['input','조작 입력','pointer jump','터치와 마우스를 함께 받고, 늦거나 이른 점프를 보완합니다.','버튼을 눌렀는데 반응이 늦거나, 터치와 마우스에서 다르게 움직입니다.','pointer'],
 ['contact','이동과 충돌','body collision step joint','닿는 범위를 정하고 통과, 정지, 연결을 구분합니다.','물체끼리 부딪혔을 때 막을지, 통과시킬지, 이어 붙일지 정해야 합니다.','boxes'],
 ['flow','상태와 화면 전환','state sceneflow','지금 할 수 있는 행동을 정하고 시작부터 결과까지 잇습니다.','점프 중에 또 뛰거나, 다시 하기를 눌러도 앞 판의 값이 남아 있습니다.','workflow'],
 ['enemy','적과 맵, 난이도','astar wave seed','적이 길을 찾고, 나타나는 간격과 맵이 달라지게 합니다.','적이 벽을 돌아서 쫓아오게 하거나, 판마다 다른 맵을 열어야 합니다.','route'],
 ['reward','반응과 점수','feedback scoring','조작한 결과를 바로 알리고 점수를 남깁니다.','맞혔는지 놓쳤는지 알아보기 어렵거나, 점수를 남기고 순위를 매겨야 합니다.','trophy'],
 ['speed','느려질 때','pool drawcall','만들고 버리는 횟수와 그리는 횟수를 줄입니다.','규칙은 완성했는데 총알이나 나무가 늘어나면 화면이 끊깁니다.','gauge']]],
 ['art','그림·모델·소리','shapes','게임에 넣을 그림, 입체 모형, 움직임과 소리를 준비합니다.',[
 ['image','2D 그림','raster svg pixel','확대했을 때의 차이를 보고 파일 형식을 고릅니다.','버튼 그림, 배경 사진, 도트 캐릭터를 어떤 파일로 저장할지 정하지 못했습니다.','image'],
 ['model','3D 모델','mesh uv blender glb station','모형의 면과 표면 그림을 만들고 게임에서 읽을 파일로 내보냅니다.','만들거나 받은 입체 모형을 게임에 넣었더니 무늬나 부품이 빠져 보입니다.','box'],
 ['generate','AI로 만들기','imageai tripo meshy higgsfield','생성한 그림과 모형, 영상을 게임에 쓰기 전에 살핍니다.','직접 그리기 어려워 AI 서비스의 무료 범위와 이용 조건을 비교해야 합니다.','sparkles'],
 ['motion','움직임과 소리','sprites rig spine easing particles stateanim audio','자세와 속도, 효과음을 장면에 맞춥니다.','캐릭터가 걷고 뛰는 동작이나 버튼 반응, 효과음을 넣을 차례입니다.','clapperboard'],
 ['source','무료 자료와 글꼴','kenney freesound hangulfont','이용 조건을 확인하고 그림, 효과음, 글꼴을 가져다 씁니다.','직접 만들지 않고 써도 되는 그림, 효과음, 한글 글꼴을 찾고 있습니다.','download'],
 ['gpu','화면에 그리는 방식','canvas webgl webgpu shader','브라우저가 그림을 그리는 방법과 표면 색을 계산하는 방법입니다.','엔진 없이 브라우저에 직접 그리거나, 그림이 흐리고 빛이 깨지는 원인을 찾고 있습니다.','cpu']]]]],
 ['tools','도구 고르기',[
 ['engine','엔진과 라이브러리','box','게임 전체를 만드는 엔진과 필요한 기능만 더하는 라이브러리를 나누어 고릅니다.',[
 ['studio','설치해서 쓰는 엔진','unity godot unreal unitycli','PC에 설치한 편집기에서 장면과 동작을 만듭니다.','PC에 프로그램을 설치할 수 있고, 여러 장면으로 된 게임을 편집기에서 만들려고 합니다.','monitor'],
 ['visual','블록과 조건표로 만들기','entry scratch makecodearcade gdevelop construct','글로 된 코드 대신 블록이나 조건표로 규칙을 만듭니다.','코드를 처음 배우는 학생이 블록이나 조건표로 규칙을 만드는 수업입니다.','blocks'],
 ['web2d','웹 2D','phaser excalibur pixi konva kaplay','브라우저에서 2D 게임을 실행하거나 그림을 움직입니다.','설치 없이 링크로 여는 2D 게임을 만들거나, 웹 화면에서 도형을 끌어 옮겨야 합니다.','globe'],
 ['web3d','웹 3D','three babylon playcanvas reactthreefiber','브라우저에서 입체 장면을 그립니다.','브라우저에서 입체 모형을 돌려 보거나 공이 떨어지는 장면을 보여 주려고 합니다.','orbit'],
 ['compact','2D와 이야기 게임','defold cocos renpy pygame twine','작은 2D 게임이나 대화 중심 게임, 파이썬 수업에 맞춘 도구입니다.','작은 2D 게임, 갈림길 이야기, 파이썬 수업처럼 만들 것이 이미 정해져 있습니다.','book-open'],
 ['physics','물리 계산','arcade matter box2d rapier','충돌과 회전을 계산하는 기능만 따로 붙입니다.','쓰던 도구는 그대로 두고, 쌓기와 부딪힘을 계산하는 기능만 더하려고 합니다.','atom']]],
 ['frontend','화면과 UI','panels-top-left','게임 바깥의 설정, 점수표, 자료 화면을 구성합니다.',[
 ['ui','화면의 기본','webui responsive motionpref tailwind','기기 크기와 접근성을 고려해 버튼과 점수표를 놓습니다.','휴대폰에서 버튼이 잘리거나, 답안을 적는 동안 게임 캐릭터까지 움직입니다.','smartphone'],
 ['library','화면 라이브러리','react vue svelte angular htmx','값이 바뀌면 화면도 바뀌게 하는 도구입니다.','점수판, 목록, 창이 여럿이라 값이 바뀔 때마다 화면을 손으로 고치기 어렵습니다.','refresh-cw'],
 ['parts','화면에 붙이는 부품','shadcn zustand motion','대화상자, 함께 쓰는 값, 움직임을 필요한 만큼만 더합니다.','화면은 완성했고 대화상자, 함께 쓰는 점수, 카드 움직임 중 하나만 더하려고 합니다.','component'],
 ['app','웹 프레임워크','astro nextjs nuxt sveltekit','여러 쪽으로 된 사이트의 주소와 자료 읽기를 함께 다룹니다.','단원마다 주소가 따로 있는 사이트나 해설과 퀴즈를 함께 싣는 자료집을 만듭니다.','files'],
 ['check','시험과 오류 수집','vitest playwright sentry','계산 규칙과 화면 흐름을 자동으로 시험하고 공개한 뒤의 오류를 모읍니다.','고칠 때마다 점수 계산과 제출 화면을 손으로 눌러 보고 있습니다.','file-check'],
 ['tooling','언어와 빌드','vite typescript rust','쓸 언어를 고르고, 코드를 점검해 배포할 파일로 묶습니다.','파일이 여러 개로 늘었거나, 값의 종류가 어긋나는 실수를 실행하기 전에 잡으려고 합니다.','package']]],
 ['platform','앱 제작 도구','monitor-smartphone','웹 주소, 데스크톱 설치 파일, 모바일 앱 중 전달 형식을 정합니다.',[
 ['builder','말로 만드는 도구','appbuilder','하고 싶은 일을 글로 적으면 화면과 서버까지 만들어 주는 웹 도구를 비교합니다.','코드를 직접 다루지 않고 글로 설명해 교사용 웹 앱을 만들어 보려고 합니다.','wand-sparkles'],
 ['desktop','웹을 데스크톱 앱으로','tauri electron','만들어 둔 웹 화면을 PC에 설치하는 프로그램으로 묶습니다.','완성한 웹 퀴즈를 교실 PC에 설치해 실행하려고 합니다.','monitor'],
 ['hybrid','웹을 모바일 앱으로','pwa capacitor ionic','웹 화면을 유지하면서 휴대전화 기능을 연결합니다.','완성한 웹 화면을 휴대전화에 설치하거나 카메라 같은 기기 기능과 연결하려고 합니다.','smartphone'],
 ['mobile','모바일 앱 새로 만들기','flutter flame reactnative expo','Android와 iOS에서 함께 쓸 화면을 새로 만듭니다.','웹 화면 없이 처음부터 Android와 iOS 앱을 함께 만들려고 합니다.','tablet-smartphone'],
 ['share','여러 운영체제에서 공유','kmp maui','코드나 화면을 여러 운영체제에서 함께 씁니다.','채점 규칙 같은 코드를 Kotlin이나 C#으로 작성해 여러 기기에서 다시 쓰려고 합니다.','share-2'],
 ['native','운영체제 전용 화면','swiftui jetpack winui','한 운영체제의 기본 화면과 기능에 맞춥니다.','iPad, Android, Windows 가운데 한 기기에서만 쓸 수업 도구를 만듭니다.','app-window']]]]],
 ['publish','저장과 공개',[
 ['backend','저장과 서버','database','점수를 받고 보관하거나 여러 기기의 상태를 맞춥니다.',[
 ['place','저장 위치 정하기','local serverapi baas sync','이 기기, 서버, 실시간 공유 중 필요한 범위를 정합니다.','점수나 진행 기록을 이 기기에만 둘지, 다른 기기에서도 볼지 정하지 못했습니다.','hard-drive'],
 ['data','로그인과 데이터 서비스 · BaaS','supabase firebase appwrite pocketbase convex appsscript d1','회원 확인과 기록 보관을 맡길 서비스를 비교합니다.','학생마다 다른 기기에서 제출하고, 교사가 한곳에서 기록을 봐야 합니다.','database'],
 ['api','요청을 처리하는 서버','api hono fastapi express fastify nestjs django','점수 검사와 AI 호출처럼 서버에서 할 일을 만듭니다.','점수를 서버에서 다시 검사하거나, AI 서비스의 비밀 키를 감춰야 합니다.','server'],
 ['room','실시간 게임 서버','colyseus nakama durableobjects socketio','같은 방의 차례와 상태를 맞춥니다.','여러 학생이 같은 방에서 동시에 문제를 풀거나 차례를 주고받습니다.','users']]],
 ['deploy','배포와 호스팅','cloud-upload','만든 파일을 주소로 공개하고, 서버가 필요하면 누가 관리할지 정합니다.',[
 ['delivery','웹 게임과 파일 올리기','deploy workersstatic netlify githubpages itch r2','완성한 파일을 올려 링크로 공유합니다.','HTML, 그림, 소리로 된 완성 파일을 링크 하나로 나눠 주려고 합니다.','link'],
 ['apps','웹 앱 올리기','vercel firebasehosting amplify azurestatic','로그인이나 서버 기능이 붙은 웹 앱을 공개합니다.','화면과 서버 코드를 한 저장소에서 함께 올리려고 합니다.','app-window'],
 ['functions','함수만 실행 · FaaS','faas cloudflareworkers lambda','요청이 올 때만 짧은 코드를 실행합니다.','게임이 끝날 때 채점하는 일처럼 잠깐만 실행할 코드가 있습니다.','zap'],
 ['managed','서버 운영 맡기기 · PaaS와 SaaS','paas saas cloudrun render flyio railway','실행 환경의 관리를 서비스에 맡깁니다.','계속 켜 둘 서버 앱은 있지만 운영체제까지 관리하기는 어렵습니다.','server-cog'],
 ['vm','서버 직접 관리 · IaaS','iaas lightsail ec2 ncpserver digitalocean','가상 서버를 빌려 설정과 보안까지 직접 관리합니다.','운영체제 설정과 포트를 직접 바꿔야 하고, 보안 점검과 요금 확인을 맡을 사람이 있습니다.','server']]]]]
]
// 2026-12-22 개편 전의 분류 주소입니다. 공유된 링크가 새 위치로 이어지게 합니다.
// 첫 값은 분야 전체의 새 위치, 나머지는 [옛 소분류, 새 위치]이며 순서는 옛 번호 주소(#topic/engine/1)와 같습니다.
export const moved={
 basics:['basics',['design','basics/plan'],['workflow','basics/setup']],
 genre:['design/genres',['rules','design/rules'],['timing','design/genres'],['battle','design/genres'],['strategy','design/genres']],
 view:['design/view',['camera','design/view'],['depth','design/depth']],
 engine:['engine',['studio','engine/studio'],['visual','engine/visual'],['compact','engine/compact'],['code','engine/compact'],['automation','engine/studio']],
 framework:['engine/web2d',['web2d','engine/web2d'],['draw','engine/web2d'],['web3d','engine/web3d']],
 physics:['engine/physics',['principle','mechanics/contact'],['flat','engine/physics'],['space','engine/physics']],
 mechanics:['mechanics',['input','mechanics/input'],['logic','mechanics/enemy']],
 render:['art/gpu',['image','art/image'],['surface','art/model'],['gpu','art/gpu']],
 assets:['art',['source','art/image'],['model','art/model'],['generate','art/generate']],
 motion:['art/motion',['forms','art/motion'],['timing','art/motion']],
 frontend:['frontend',['ui','frontend/ui'],['island','frontend/library'],['app','frontend/app'],['styling','frontend/ui'],['tooling','frontend/tooling']],
 backend:['backend',['api','backend/api'],['services','backend/api'],['data','backend/data'],['room','backend/room']],
 cloud:['deploy/functions',['functions','deploy/functions'],['managed','deploy/managed'],['vm','deploy/vm'],['service','deploy/managed']],
 platform:['platform',['desktop','platform/desktop'],['hybrid','platform/hybrid'],['mobile','platform/mobile'],['share','platform/share'],['native','platform/native'],['window','platform/share']],
 deploy:['deploy',['delivery','deploy/delivery'],['git','deploy/delivery'],['apps','deploy/apps'],['files','deploy/delivery']]
}
// 종료되거나 고를 이유가 없어 뺀 글입니다. 공유된 링크와 책갈피는 비슷한 글로 이어집니다.
export const retired={
 denodeploy:'read/cloudflareworkers',
 codeberg:'read/githubpages',
 surge:'read/netlify',
 gitlabpages:'read/githubpages',
 wails:'read/tauri',
 neutralino:'read/tauri',
 qtquick:'read/maui',
 avalonia:'read/maui',
 nativescript:'read/expo',
 jolt:'read/rapier',
 planck:'read/box2d',
 libgdx:'read/godot',
 monogame:'read/unity',
 bevy:'read/godot',
 love:'read/pygame',
 compose:'read/kmp',
 preact:'read/react',
 solid:'read/react',
 legacy:'contents'
}
export const tracks=[
 ['첫 게임의 규칙','입력 한 번으로 성공과 실패를 구별하는 점프 게임입니다.','scope loop platformer jump playcheck phaser deploy'],
 ['열차의 정차 판정','차체와 승강장의 위치를 비교하고 정차 신호를 만듭니다.','station glb collision unity godot unreal'],
 ['2.5D 지도','건물 뒤로 들어간 캐릭터가 가려지는 입체 지도를 만듭니다.','projection iso depth parallax billboard'],
 ['포탑의 사거리','길 위의 적을 감지하고 한 번 공격한 뒤 다음 대상을 고릅니다.','defense astar collision state pool'],
 ['기기 간 기록 공유','한 기기의 점수판을 다른 기기에서도 읽을 수 있게 합니다.','local webui serverapi baas supabase firebase'],
 ['실시간 공동 플레이','같은 방의 참여자에게 동일한 차례와 진행 상태를 전달합니다.','sync colyseus nakama durableobjects iaas'],
 ['학교 PC용 설치 파일','네트워크가 끊겨도 자료가 열리는지 비교합니다.','pwa tauri electron responsive motionpref'],
 ['이미 만든 웹 게임 공개','폴더를 그대로 전달하는 경우와 저장소에서 자동으로 배포하는 경우를 비교합니다.','vite netlify githubpages workersstatic r2'],
 ['교실 배치도 만들기','책상을 옮기는 입력과 화면 크기, 저장할 위치를 하나씩 정합니다.','konva pointer responsive local pwa'],
 ['그림을 입체 소품으로','한 장의 그림에서 출발해 모형의 뒷면과 표면 그림을 확인합니다.','imageai tripo meshy blender uv glb']
].map(([t,d,s])=>[t,d,s.split(' ')])
export const pairs=[
 ['게임 엔진','unity godot unreal'],['웹 2D 게임','phaser excalibur pixi konva gdevelop construct defold cocos kaplay'],['웹 3D','three babylon playcanvas reactthreefiber'],['2D 물리','arcade matter box2d rapier'],['3D 물리','rapier babylon godot unity'],['3D 모델 생성','tripo meshy'],['이미지 형식','raster svg'],['데스크톱 앱','tauri electron winui maui'],['서비스 운영 범위','baas faas paas iaas saas'],['게임 장르','platformer shooter defense puzzle roguelike racing rhythm strategy'],['시각적 편집','construct gdevelop'],['2D 그래픽','pixi konva'],['프런트엔드 UI','react vue svelte angular htmx'],['웹 프레임워크','astro nextjs nuxt sveltekit'],['백엔드 API','hono fastapi express fastify nestjs django'],['BaaS','supabase firebase appwrite pocketbase convex'],['게임 서버','colyseus nakama durableobjects socketio'],['서버리스 함수','cloudflareworkers lambda'],['관리형 배포','cloudrun render flyio railway'],['IaaS','lightsail ec2 ncpserver digitalocean'],
 ['웹 호스팅','workersstatic deploy githubpages netlify itch vercel firebasehosting azurestatic amplify'],['모바일 앱 개발 방식','pwa capacitor flutter expo swiftui jetpack maui kmp'],['2D·서사·코드 중심','defold cocos renpy pygame godot unity gdevelop construct twine'],['네이티브 화면','jetpack swiftui winui'],['설치 방식','pwa tauri electron capacitor'],['점수판 구성','local baas serverapi sync'],['데이터 보관','local supabase firebase pocketbase'],['웹·게임 제작 방식','godot unity unreal phaser gdevelop construct'],['모바일 기본 화면','reactnative flutter maui'],['앱의 구성 관계','ionic capacitor'],['Flutter와 게임 장면','flutter flame'],['앱 개발과 실행','reactnative expo'],
 ['블록 코딩','scratch entry makecodearcade'],['이야기 게임','twine renpy'],['시험 도구','vitest playwright'],['학급 점수 모으기','appsscript supabase d1'],['그림과 소리 자료','kenney freesound'],
 ['웹에서 그리는 방식','canvas webgl webgpu konva'],['React를 쓰는 범위','react webui nextjs reactthreefiber'],['학급 기록 서버','supabase django colyseus baas'],['서버에 맡기는 일','serverapi api sync cloudflareworkers'],['실시간 방의 서버','durableobjects sync firebase hono'],['2D와 3D 웹 게임','phaser three'],['게임 파일을 두는 곳','deploy r2']
].map(([title,s])=>[title,s.split(' ')])
export const routes=[
 ['이 기기에만 저장','브라우저에서 이어 하기','오프라인으로 한 기기에서만 이어 한다면 별도 계정 없이 시작할 수 있습니다. 브라우저 데이터를 지우면 기록이 사라집니다.','webui local pwa'],
 ['다른 기기에서 열기','계정별 기록 동기화','계정과 활동 기록을 연결합니다. 다른 사람의 기록을 볼 수 없는지 두 계정으로 확인합니다.','webui baas supabase'],
 ['점수 제출','중복 제출 방지','매 판에 고유 번호를 부여합니다. 서버가 같은 번호를 다시 받아도 점수를 중복 반영하지 않습니다.','serverapi hono cloudflareworkers'],
 ['실시간 대전','한 방의 진행 순서','서버에서 입력의 순서를 정하고 모든 참여자에게 같은 결과를 전달합니다. 전용 서버를 직접 관리할 때만 IaaS까지 검토합니다.','sync colyseus iaas']
]
