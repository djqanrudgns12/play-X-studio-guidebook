const urp='https://unity.com/demos/urp-3d-sample'
const city='https://dev.epicgames.com/documentation/en-us/unreal-engine/city-sample-project-unreal-engine-demonstration'
const manual='https://docs.godotengine.org/en/stable/getting_started/introduction/first_look_at_the_editor.html'
const platform='https://store.godotengine.org/asset/godot-foundation/platformer-3d-demo/'
export const galleries={
 unity:[
 ['unity8','정원','나뭇잎에 가려진 길과 돌바닥에 맺힌 빛을 비교합니다. 작은 조명이 길의 방향을 알려 줍니다.','Unity · URP 3D Sample',urp],
 ['unity5','조종석','계기판의 빛이 시선을 모읍니다. 같은 범용 렌더 파이프라인(URP)으로 만든 조종석의 여러 시점입니다.','Unity · URP 3D Sample',urp],
 ['unity6','오아시스','낮은 구조물의 그림자와 멀리 있는 바위의 색 차이로 공간의 깊이를 표현합니다.','Unity · URP 3D Sample',urp],
 ['unity4','건축','처마 아래의 어두운 면과 바깥의 밝은 면이 경계를 이룹니다. 서로 다른 거리에서 본 건물입니다.','Unity · URP 3D Sample',urp]],
 unreal:[
 ['unreal9','Lumen 켬','고가도로 밑의 차량과 도로에 반사광이 들어옵니다. 같은 위치에서 Lumen을 끈 그림과 비교합니다.','Epic Games · City Sample',city],
 ['unreal10','Lumen 끔','같은 구도의 도로입니다. 차체와 고가도로 아래쪽에 나타나는 밝기 차이에 주목합니다.','Epic Games · City Sample',city],
 ['unreal11','낮','건물의 윤곽과 큰 그림자가 도로의 폭을 드러냅니다.','Epic Games · City Sample',city],
 ['unreal12','밤','같은 거리의 야경입니다. 창문과 가로등, 차량 조명이 도로 표면에 반사됩니다.','Epic Games · City Sample',city]],
 godot:[
 ['godot3','플레이 화면','발판 위의 캐릭터와 수집물 사이의 거리를 위에서 비스듬히 보여 주는 3D 플랫폼 게임입니다.','Godot Foundation · Platformer 3D Demo',platform],
 ['godot2d','2D 편집기','왼쪽에서 노드를 선택하고 가운데에서 위치를 잡습니다. 선택한 노드의 속성은 오른쪽에 표시됩니다.','Godot Engine 문서 기여자 · 편집기 예시 · CC BY 3.0',manual],
 ['godot3d','3D 편집기','시점이 바뀌어도 씬 트리와 속성 패널의 역할은 같습니다. 편집기 그림은 플레이 화면과 별개의 예제입니다.','Godot Engine 문서 기여자 · 편집기 예시 · CC BY 3.0',manual]]
}
export const queries={
 pool:'초기화|객체 재사용|오브젝트 풀링',drawcall:'군집|나무가 많으면 느림|같은 물체 반복|그리기 명령',jump:'점프가 씹혀요|점프 씹힘|점프가 안돼요|입력 지연',matter:'벽을 뚫고 지나가요|터널링',body:'물리|물리 엔진|충돌 모양|안 닿았는데 죽어요|물체가 닿기 전에 튕깁니다|충돌 범위',depth:'캐릭터가 나무 뒤로 가려져요|Y 정렬',three:'화면이 검게 나와요|검은 화면',audio:'모바일에서 소리가 안 나요|음소거',deploy:'학생 기기에 설치 없이|설치 없이|COOP COEP|Content-Encoding|링크로 배포',blender:'블렌더 모델 색이 빠져요',mesh:'메시|메쉬',meshy:'메시|메쉬',godot:'고도|고닷|고도엔진',iso:'쿼터뷰',legacy:'플래시|Flash|플래시 플레이어',baas:'RLS|다른 기기에서 열기|공유 저장',unity:'FixedUpdate|유니티|프리팹',arcade:'AABB 회전|판정 안 돌아감',tauri:'WebView2 오프라인|타우리',webui:'프론트엔드|프런트엔드|게임 메뉴',station:'열차|기차|정차|3D 예제',defense:'타워디펜스',hono:'호노',unreal:'언리얼|언리얼 엔진',serverapi:'rank|leaderboard|백엔드|점수판|랭킹|순위표',ncpserver:'네이버 클라우드|NCP',iaas:'가상 서버|IaaS',phaser:'페이저|페이서'}
