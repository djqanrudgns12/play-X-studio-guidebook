// 키는 정렬 순서와 무관한 공개 주소입니다. 각 항목의 주 경로는 하나만 둡니다.
export const tree=[
 ['시작과 설계',[
 ['basics','바이브 코딩','terminal','AI에 전달할 동작과 결과를 확인하는 기준을 정합니다.',[
 ['design','기획과 검증','vibe loop prd prototype'],['workflow','작업 관리','context harness debug git']]],
 ['genre','게임 장르','gamepad-2','한 판에서 반복하는 행동에 따라 장르를 구분합니다.',[
 ['rules','장르의 기준','introgenre'],['timing','이동과 타이밍','platformer racing rhythm'],['battle','전투와 탐색','shooter roguelike'],['strategy','배치와 전략','defense strategy puzzle']]],
 ['view','시점과 공간','scan','시점과 투영을 선택하고 평면에서 깊이를 표현합니다.',[
 ['camera','카메라와 투영','topdown projection iso follow'],['depth','2.5D 표현','depth parallax billboard']]]]],
 ['게임 개발',[
 ['engine','게임 엔진','box','편집기에서 장면을 구성하고 동작을 연결하는 도구입니다.',[
 ['studio','범용 엔진','unity godot unreal'],['visual','시각적 편집','gdevelop construct'],['compact','2D·이야기 게임','defold cocos renpy'],['code','코드 중심 엔진과 프레임워크','bevy love pygame libgdx monogame'],['automation','자동화','unitycli']]],
 ['framework','웹 게임과 3D','blocks','브라우저에서 게임의 규칙을 실행하거나 장면을 그립니다.',[
 ['web2d','2D 게임','phaser excalibur'],['draw','2D 그리기','pixi konva'],['web3d','3D 렌더링','three babylon playcanvas reactthreefiber']]],
 ['physics','물리와 충돌','orbit','접촉을 감지하는 기준과 움직임을 계산하는 도구를 구분합니다.',[
 ['principle','충돌의 원리','body collision joint step'],['flat','2D 물리','arcade matter planck box2d'],['space','3D와 다차원 물리','rapier jolt']]],
 ['mechanics','게임 구현 기법','workflow','입력을 결과로 바꾸고 반복되는 계산을 관리합니다.',[
 ['input','입력과 상태','state jump pointer'],['logic','경로와 성능','astar pool seed']]]]],
 ['시각 제작',[
 ['render','그래픽과 렌더링','layers','화면을 구성하는 이미지와 연산 방식을 구분합니다.',[
 ['image','벡터와 픽셀','raster svg canvas'],['surface','표면과 재질','mesh shader'],['gpu','화면 출력과 성능','webgl webgpu drawcall']]],
 ['assets','에셋 제작','shapes','제작 도구와 게임에서 실제로 읽을 파일 형식을 선택합니다.',[
 ['source','원화와 소리','pixel imageai audio'],['model','3D 모델과 파일','blender glb uv station'],['generate','AI 제작 도구','tripo meshy higgsfield']]],
 ['motion','애니메이션','clapperboard','움직임을 만드는 방식과 장면에서 전환하는 조건을 정합니다.',[
 ['forms','그림과 뼈대','sprites rig spine'],['timing','속도와 전환','easing particles stateanim']]]]],
 ['화면과 서버',[
 ['frontend','프런트엔드','panels-top-left','게임 바깥의 설정, 점수표, 자료 화면을 구성합니다.',[
 ['ui','화면 구성','webui react vue svelte angular'],['island','기존 화면에 기능 추가','preact solid htmx'],['app','웹 프레임워크','astro nextjs nuxt sveltekit'],['styling','스타일과 접근성','tailwind responsive motionpref'],['tooling','개발 도구와 언어','vite typescript rust']]],
 ['backend','백엔드','network','점수를 받고 보관하거나 여러 기기의 상태를 맞춥니다.',[
 ['api','요청과 응답','serverapi api hono fastapi'],['services','서버 프레임워크','express fastify nestjs django'],['data','저장과 권한 · BaaS','local baas supabase firebase appwrite pocketbase convex'],['room','실시간 게임 서버','sync colyseus nakama durableobjects']]],
 ['cloud','클라우드 인프라','cloud','실행 환경과 보안 업데이트를 누가 관리할지 결정합니다.',[
 ['functions','함수와 엣지 · FaaS','faas cloudflareworkers lambda denodeploy'],['managed','관리형 배포 · PaaS','paas cloudrun render flyio railway'],['vm','가상 서버 · IaaS','iaas lightsail ec2 ncpserver digitalocean'],['service','완성형 서비스','saas']]]]],
 ['배포와 운영',[
 ['platform','플랫폼과 앱','monitor-smartphone','웹 주소, 데스크톱 설치 파일, 모바일 앱 중 전달 형식을 정합니다.',[
 ['desktop','웹을 데스크톱 앱으로','tauri electron wails neutralino'],['hybrid','웹을 모바일 앱으로','pwa capacitor ionic'],['mobile','모바일 공통 개발','flutter flame reactnative expo nativescript'],['share','코드와 화면 공유','kmp compose maui'],['native','기기별 기본 화면','swiftui jetpack winui'],['window','여러 운영체제의 창','avalonia qtquick']]],
 ['deploy','웹 배포','cloud-upload','가이드와 게임 파일을 웹에 올리고 화면과 파일 전송을 확인합니다.',[
 ['delivery','정적 사이트와 게임','deploy workersstatic netlify githubpages itch'],['git','저장소에서 바로 배포','gitlabpages codeberg surge'],['apps','웹 앱과 서버 렌더링','vercel firebasehosting amplify azurestatic'],['files','대용량 파일','r2']]]]]
]
export const tracks=[
 ['첫 게임의 규칙','입력 한 번으로 성공과 실패를 구별하는 점프 게임입니다.','vibe loop platformer jump phaser deploy'],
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
 ['게임 엔진','unity godot unreal bevy'],['웹 2D 게임','phaser excalibur pixi konva gdevelop construct defold cocos'],['웹 3D','three babylon playcanvas reactthreefiber'],['2D 물리','arcade matter planck box2d rapier'],['3D 물리','rapier jolt'],['3D 모델 생성','tripo meshy'],['이미지 형식','raster svg'],['데스크톱 앱','tauri electron wails neutralino avalonia qtquick winui maui'],['서비스 운영 범위','baas faas paas iaas saas'],['게임 장르','platformer shooter defense puzzle roguelike racing rhythm strategy'],['시각적 편집','construct gdevelop'],['2D 그래픽','pixi konva'],['프런트엔드 UI','react vue svelte angular preact solid htmx'],['웹 프레임워크','astro nextjs nuxt sveltekit'],['백엔드 API','hono fastapi express fastify nestjs django'],['BaaS','supabase firebase appwrite pocketbase convex'],['게임 서버','colyseus nakama durableobjects'],['서버리스 함수','cloudflareworkers lambda denodeploy'],['관리형 배포','cloudrun render flyio railway'],['IaaS','lightsail ec2 ncpserver digitalocean'],
 ['웹 호스팅','workersstatic deploy githubpages netlify itch vercel firebasehosting gitlabpages codeberg surge azurestatic amplify'],['모바일 앱 개발 방식','pwa capacitor flutter expo nativescript compose swiftui jetpack maui'],['2D·서사·코드 중심','defold cocos renpy love pygame libgdx monogame bevy godot unity gdevelop construct'],['네이티브 화면','jetpack swiftui winui compose'],['설치 방식','pwa tauri electron capacitor'],['점수판 구성','local baas serverapi sync'],['데이터 보관','local supabase firebase pocketbase'],['웹·게임 제작 방식','godot unity unreal phaser gdevelop construct'],['모바일 기본 화면','reactnative flutter nativescript maui'],['앱의 구성 관계','ionic capacitor'],['Flutter와 게임 장면','flutter flame'],['앱 개발과 실행','reactnative expo'],['공통 코드와 화면','kmp compose']
].map(([title,s])=>[title,s.split(' ')])
export const routes=[
 ['이 기기에만 저장','브라우저에서 이어 하기','오프라인으로 한 기기에서만 이어 한다면 별도 계정 없이 시작할 수 있습니다. 브라우저 데이터를 지우면 기록이 사라집니다.','webui local pwa'],
 ['다른 기기에서 열기','계정별 기록 동기화','계정과 활동 기록을 연결합니다. 다른 사람의 기록을 볼 수 없는지 두 계정으로 확인합니다.','webui baas supabase'],
 ['점수 제출','중복 제출 방지','매 판에 고유 번호를 부여합니다. 서버가 같은 번호를 다시 받아도 점수를 중복 반영하지 않습니다.','serverapi hono cloudflareworkers'],
 ['실시간 대전','한 방의 진행 순서','서버에서 입력의 순서를 정하고 모든 참여자에게 같은 결과를 전달합니다. 전용 서버를 직접 관리할 때만 IaaS까지 검토합니다.','sync colyseus iaas']
]
