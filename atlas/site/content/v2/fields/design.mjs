// 게임 설계(design) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 introgenre:{
  lead:'장르를 고를 때는 플레이어가 한 판에서 반복할 행동부터 정합니다. 같은 지도에서도 뛰어넘을지, 길을 지킬지에 따라 규칙이 달라집니다.',
  fit:'수업 주제는 정했는데 어떤 조작과 규칙으로 옮길지 막힐 때 이 기준을 씁니다. 첫 판은 핵심 행동과 목표를 하나씩만 남겨 시험합니다.',
  risk:'점프 높이나 적의 이동 경로를 정할 단계라면 플랫포머나 타워 디펜스 글로 넘어갑니다. 여기서는 어떤 행동으로 이길지까지 정합니다.',
  essay:[
   ['빼면 게임이 멈추는 동사 1개를 먼저 고릅니다','게임 설계자 Charmie Kim은 자주 하는 의도적인 행동에서 핵심 규칙을 찾습니다. 플랫포머에서 점프를 빼도 다음 발판에 닿는지 묻는 식입니다. Jerome Goomba의 비유를 빌리면 플레이어는 주어, 핵심 행동은 동사입니다. 여기에 목표를 붙이면 “학생이 길 옆에 포탑을 놓아 적을 막습니다”가 됩니다.'],
   ['바깥 3개 층은 핵심이 돌아간 뒤에 붙입니다','Kim은 게임을 핵심 행동, 보조 행동, 진행, 이야기의 **4개 층**으로 그립니다. 슈터라면 기본 무기만으로 표적을 맞힐 수 있는지 먼저 봅니다. 이때 무기를 사는 상점이나 임무를 소개하는 대사는 뒤로 미룰 수 있습니다.'],
   ['같은 동사가 매번 다른 상황과 부딪히게 합니다','Raph Koster는 같은 행동도 상황이 바뀌면 다른 판단이 필요하다고 설명합니다. 포탑을 놓는다면 설치할 수 있는 칸과 설치가 끝난 자리가 보여야 합니다. 적의 체력과 출구를 통과한 수도 표시하면 **무엇이 바뀌었고 목표에 얼마나 가까워졌는지** 알 수 있습니다.']
  ],
  prompt:'길 옆에 포탑 하나를 놓아 적을 막는 첫 판을 만들어 주십시오. 설치할 수 있는 칸을 표시하고 칸을 한 번 누르면 포탑을 세우고 적을 출발시킵니다. 사거리 안에서만 자동으로 쏘고 적의 남은 체력과 출구 통과 수를 표시합니다. 적을 쓰러뜨리면 승리하고 출구에 닿으면 패배합니다. 길이 사거리 안에 드는 칸과 닿지 않는 칸에 각각 놓아 두 결과를 확인해 주십시오.',
  refs:[
   ['Game Developer: 핵심 메커닉과 4개 층 구조 (영어)','https://www.gamedeveloper.com/design/designing-around-a-core-mechanic'],
   ['Game Developer: 주어·동사·목표 한 문장 설계 (영어)','https://www.gamedeveloper.com/design/game-design-as-a-sentence-'],
   ['Raph Koster: 동사 반복과 4가지 피드백 (영어)','https://www.raphkoster.com/2025/11/03/game-design-is-simple-actually/'],
   ['Game Developer: 행동에 따른 상태 변화와 피드백 (영어)','https://www.gamedeveloper.com/design/the-chemistry-of-game-design']
  ],
  next:['platformer','defense','puzzle']
 },
 loop:{
  lead:'핵심 플레이 루프는 행동하고 결과를 본 뒤 다음 행동을 정하는 과정을 되풀이하는 구조입니다. 점수가 올랐을 때 다음에 무엇을 해 볼 수 있는지 살핍니다.',
  fit:'짧은 수집 게임에서 같은 규칙을 여러 번 연습하게 할 때 씁니다. 별을 모은 뒤 다음 별까지 갈 길을 다시 고르게 합니다.',
  risk:'이야기를 한 번 읽고 확인 문제를 풀면 끝나는 활동은 읽기, 확인, 완료 순서로 정리합니다. 기기마다 이동 속도가 다르면 게임이 경과 시간을 어떻게 계산하는지 살핍니다.',
  howto:{
   steps:[
    ['핵심 동사 1개와 방해 요소 1개를 짝짓습니다','별을 모으는 게임이라면 이동을 가로막는 장애물 하나를 두고 어느 길로 돌아갈지 고르게 합니다.'],
    ['행동부터 모델링까지 4칸을 잇습니다','Daniel Cook의 스킬 아톰처럼 입력(행동), 상태 변화(시뮬레이션), 화면·소리 반응(피드백), **규칙 이해(모델링)** 4칸에 빈곳이 없는지 적습니다.'],
    ['결과를 다음 선택에 연결합니다','CityVille처럼 모은 재화로 다음 도구를 고르거나, Snake처럼 보상을 먹을수록 몸이 길어져 **다음 경로가 좁아지게** 연결합니다.'],
    ['다시 하기 전에 결과를 예측합니다','처음 보는 학생에게 다음에 누를 버튼과 예상 결과를 묻습니다. 다시 해 본 뒤 예상과 다른 점이 있으면 화면에서 어떤 단서를 놓쳤는지 함께 찾습니다.']
   ],
   done:'학생이 방금 본 결과를 근거로 다음 행동을 고르고 그 이유를 설명할 수 있습니다.',
   traps:[
    ['적을 막아 동전을 모아도 다음 차례에 할 수 있는 일이 같습니다','동전 수만 올리고 포탑을 사거나 강화하는 규칙을 연결하지 않았습니다.'],
    ['별을 주웠는데도 학생이 같은 자리를 계속 누릅니다','수집 수는 바뀌지만 화면에 수집 결과가 표시되지 않습니다.'],
    ['AI에게 핵심 게임 루프를 부탁했더니 화면 갱신 코드만 내놓습니다','입력 처리와 화면 갱신을 반복하는 실행 루프만 요청하고 플레이어의 다음 선택을 적지 않았습니다.']
   ]
  },
  essay:[
   ['결과를 보고 다시 시도하면 규칙을 익힙니다','Daniel Cook은 규칙을 배우는 작은 고리를 스킬 아톰이라고 부릅니다. 마리오의 점프를 예로 들면 버튼을 눌렀을 때 게임은 캐릭터의 이동을 계산하고 화면에 점프를 보여 줍니다. 학생은 다시 눌러 보며 이 버튼을 누르면 뛴다는 예측을 확인합니다. 한 번 읽고 지나가는 도입 이야기처럼 반복을 전제하지 않는 흐름은 **아크**라고 부릅니다.'],
   ['같은 동사라도 상황은 나선처럼 계속 달라집니다','Raph Koster는 핵심 루프를 문제와 맞부딪히는 조작 루프와 상황이 계속 변하는 **진행 나선** 둘로 나눕니다. Snake는 먹이를 줍는 동사를 반복하지만 먹을수록 몸이 길어져 자기 몸이 새 장애물이 됩니다. Charmie Kim이 분석한 CityVille에서는 모은 재화로 건물을 사고 그 건물에서 다시 재화를 모읍니다.'],
   ['짧은 조작과 한 판 뒤의 선택을 이어 봅니다','별 하나를 향해 움직일 때는 막힌 길을 살핍니다. 별을 모아 보상을 고를 때는 빠르게 이동할지, 멀리 있는 별까지 끌어올지 결정합니다. 이동은 자주 반복되고 보상은 그보다 긴 간격으로 돌아옵니다.']
  ],
  prompt:'방향키로 별을 모으는 게임을 만들어 주십시오. 별을 주울 때마다 수집 칸을 채우고 다음 별은 걸어서 닿을 수 있는 빈칸에 둡니다. 별 3개를 모으면 이동 속도 증가와 수집 거리 증가 중 하나만 고르게 합니다. 선택하면 수집 칸을 비우고 다음 선택까지 그 효과만 적용합니다. 같은 출발점에서 두 보상을 각각 골라 이동 시간과 별을 주울 수 있는 거리를 비교해 주십시오.',
  refs:[
   ['Game Developer: 스킬 아톰 4요소와 번아웃 (영어)','https://www.gamedeveloper.com/design/the-chemistry-of-game-design'],
   ['Lostgarden: 루프와 아크의 구분 (영어)','https://lostgarden.com/2012/04/30/loops-and-arcs/'],
   ['Raph Koster: 조작 루프와 진행 나선 (영어)','https://www.raphkoster.com/2025/11/03/game-design-is-simple-actually/'],
   ['Game Programming Patterns: 실행 엔진의 게임 루프 (영어)','https://gameprogrammingpatterns.com/game-loop.html'],
   ['Game Developer: CityVille의 재화 수집과 건물 구매 (영어)','https://www.gamedeveloper.com/design/designing-around-a-core-mechanic']
  ],
  next:['introgenre','prototype','state']
 },
 platformer:{
  lead:'발판의 높이와 간격을 읽고 뛸 시점을 정하는 장르입니다. 감으로 숫자를 고치기 전에 점프 높이와 최대 낙하 속도부터 고정합니다.',
  fit:'이동과 점프 시점 자체의 손맛, 발판 간격의 리듬을 핵심 재미로 삼을 때 고릅니다. 첫 코스는 벽 점프와 대시를 빼고 평평한 발판과 출구 깃발만으로 만듭니다.',
  risk:'반응 속도보다 풀이 순서를 익히는 수업이라면 시간 제한 없는 격자 퍼즐이 맞습니다. 점프를 넣을 때도 어려운 구간은 건너뛸 수 있게 합니다.',
  essay:[
   ['공개 소스의 물리 수치를 좌표 크기에 맞춰 읽습니다','Godot 공식 2D 플랫포머 예제(`player.gd`)는 이동 속도 300, 가속도 1800, 점프 속도 -725, 최대 낙하 속도 **700**을 씁니다. 상승 중 점프 키를 놓으면 수직 속도에 0.6을 곱해 낮게 뜁니다. 320×180 해상도인 Celeste(`Player.cs`)는 이동 90, 가속 1000, 공중 가속 배율 0.65, 중력 900, 일반 낙하 상한 160을 씁니다. 숫자를 그대로 베끼지 말고 자기 화면의 타일 크기와 가속 비율을 함께 맞춰 씁니다.'],
   ['발판을 놓기 전에 정점까지 걸리는 시간을 정합니다','GMTK Platformer Toolkit은 위쪽이 양수인 좌표에서 중력 가속도를 `-2 × 높이 ÷ 정점까지 걸리는 시간²`으로 계산합니다. 내려오는 시간까지 넣으면 목표보다 천천히 오릅니다. 가로로 갈 수 있는 거리는 달리는 속도와 착지할 발판의 높이에 따라서도 달라집니다.'],
   ['시간 보정과 공간 보정을 한두 개만 골라 넣습니다','Celeste에서는 발판 끝에서 걸어 나가도 0.1초 동안 점프를 받아 줍니다. 이 유예를 코요테 타임이라고 합니다. 머리가 천장 모서리에 걸리면 옆으로 최대 4픽셀까지 비킬 자리를 찾고, 벽에서 2픽셀 떨어져도 벽 점프를 허용합니다. Godot 예제는 공중에서 한 번 더 뛸 수 있으므로 발판 끝의 유예를 시험할 때는 추가 점프를 끕니다.']
  ],
  prompt:'한 화면에서 깃발까지 가는 2D 플랫포머를 만들어 주십시오. 상승 중 점프 키를 놓은 순간에만 수직 속도에 0.6을 곱합니다. 발판에서 걸어 나가면 0.1초 동안 한 번만 점프를 허용하고 점프 즉시 유예를 없앱니다. 짧게 누르면 낮게 뛰고, 유예가 끝났거나 이미 뛴 뒤에는 착지 전까지 다시 뛸 수 없는지 확인해 주십시오.',
  refs:[
   ['Celeste: 공개된 캐릭터 물리 상수 Player.cs (영어)','https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs'],
   ['Godot: 2D 플랫포머 데모 player.gd (영어)','https://github.com/godotengine/godot-demo-projects/blob/master/2d/platformer/player/player.gd'],
   ['Celeste 제작자: 시간·공간 보정 기법 모음 (영어)','https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html'],
   ['GMTK: 높이와 시간으로 중력 역산하기 (영어)','https://gmtk.itch.io/platformer-toolkit/devlog/395523/behind-the-code'],
   ['Godot: CharacterBody2D 경사각 기준 (영어)','https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html'],
   ['게임 접근성 지침: 정밀 타이밍 대안 제공 (영어)','https://gameaccessibilityguidelines.com/do-not-make-precise-timing-essential-to-gameplay-offer-alternatives-actions-that-can-be-carried-out-while-paused-or-a-skip-mechanism/'],
   ['PuzzleScript: 격자 치환 퍼즐 규칙 입문 (영어)','https://www.puzzlescript.net/Documentation/rules101.html']
  ],
  next:['jump','arcade','phaser']
 },
 racing:{
  lead:'레이싱은 커브를 미리 읽고 속도와 주행선을 조절해 기록을 겨루는 장르입니다. 첫 판은 혼자 한 바퀴를 달리며 이전 기록에 도전하게 합니다.',
  fit:'가속과 제동, 도로 밖 감속의 균형으로 1바퀴 기록을 단축하는 주행 감각을 만들 때 고릅니다. 같은 커브를 돌 때 도로 안에 머문 경우와 벗어난 경우의 시간을 비교합니다.',
  risk:'음악 박자에 맞춰 누른 시점을 겨루는 활동이라면 리듬 게임을 고릅니다. 레이싱에서는 같은 길을 얼마나 빨리 달렸는지가 기준입니다.',
  essay:[
   ['속도에 따라 옆으로 이동하는 거리가 달라집니다','Jake Gordon의 JavaScript Racer는 도로 중심을 0, 양 끝을 -1과 1로 둡니다. 옆으로 움직이는 거리는 `경과 시간 × 2 × 현재 속도 ÷ 최고 속도`입니다. 장애물 없는 직선에서 최고 속도를 유지하면 한쪽 끝에서 반대쪽까지 1초가 걸립니다. 커브에서는 바깥으로 밀리는 정도를 계수 0.3으로 조절합니다.'],
   ['따라잡기 보정이 드러나는 순간을 살핍니다','Godot의 `VehicleBody3D`는 사실적인 차량 물리를 구현하는 데 한계가 있습니다. 첫 판은 위에서 내려다보는 2D 트랙에서 기록을 잽니다. 나중에 상대 차를 더한다면 꼴찌가 멈출 때 앞차도 멈추는지 봅니다. Dave Mark와 Ernest Adams는 뒤처진 차를 기다리느라 상대가 느려지면 경주의 긴장감이 깨질 수 있다고 지적합니다.']
  ],
  prompt:'위에서 내려다보는 2D 레이싱 게임을 만들어 주십시오. 도로 중심을 0, 양 끝을 -1과 1로 두고 좌우 이동량은 현재 속도에 비례하게 합니다. 도로 밖에서 최고 속도의 1/4을 넘을 때만 초당 최고 속도의 절반만큼 추가로 감속합니다. 완주 시간과 최고 기록을 표시합니다. 정지 상태에서 옆으로 움직이지 않고 더 빠르게 완주할 때만 기록이 바뀌는지 확인해 주십시오.',
  refs:[
   ['Jake Gordon: JavaScript Racer 카메라·조향·이탈 감속 코드 (영어)','https://github.com/jakesgordon/javascript-racer/blob/master/v4.final.html'],
   ['Godot: VehicleBody3D 무게 중심과 물리 한계 문서 (영어)','https://docs.godotengine.org/en/stable/classes/class_vehiclebody3d.html'],
   ['Game Developer: 레이싱 게임의 따라잡기 보정과 한계 (영어)','https://www.gamedeveloper.com/design/rubber-banding-as-a-design-requirement'],
   ['Game Developer: 고무줄 보정의 부조리와 동적 난이도 원칙 (영어)','https://www.gamedeveloper.com/design/the-designer-s-notebook-difficulty-modes-and-dynamic-difficulty-adjustment'],
   ['Godot: 오디오·음악 동기화 공식 안내 (영어)','https://docs.godotengine.org/en/stable/tutorials/audio/sync_with_audio.html']
  ],
  next:['follow','easing','projection']
 },
 rhythm:{
  lead:'리듬 게임은 음악의 박자에 얼마나 가깝게 버튼을 눌렀는지 판정합니다. 입력을 인정하는 시간 범위인 판정 창을 밀리초로 정합니다.',
  fit:'같은 박자를 다시 들으며 입력이 빨랐는지 늦었는지 확인할 때 고릅니다. 먼저 한 키로 짧은 구간을 연주해 봅니다.',
  risk:'도로 곡률과 속도 비례 조향으로 주행 기록을 단축하는 활동이라면 레이싱 장르로 옮깁니다. 리듬 게임은 소리와 화면이 어긋나면 같은 박자를 눌러도 판정이 달라질 수 있습니다.',
  essay:[
   ['판정 창은 픽셀 거리가 아니라 밀리초로 고정합니다','StepMania의 `5_1-new` 소스에서 기본 판정 창은 아래 표와 같습니다. 설정에서 배율이나 추가 시간을 바꾸면 실제 범위도 달라집니다. 같은 픽셀 거리로 판정하면 표시가 빨리 움직일수록 누를 수 있는 시간이 짧아집니다. 목표 박자와 입력의 시각 차이를 쓰면 떨어지는 속도를 바꿔도 같은 오차에 같은 판정을 내릴 수 있습니다.'],
   ['프레임 횟수 대신 오디오 하드웨어 시계로 노트를 배치합니다','웹의 `setTimeout`은 화면 처리가 바쁠 때 늦게 실행될 수 있습니다. Chris Wilson의 메트로놈은 타이머가 깨어날 때마다 Web Audio의 **`AudioContext.currentTime`**을 기준으로 다음 소리를 미리 예약합니다. Unity의 `AudioSettings.dspTime`도 오디오가 처리한 샘플 수를 바탕으로 시간을 알려 줍니다. 두 경우 모두 예약한 곡 시작 시각을 빼야 곡 안의 위치를 알 수 있습니다.'],
   ['곡의 첫 박자와 기기 지연을 따로 확인합니다','Godot의 `conductor.gd`에서 `first_beat_offset_ms`는 곡 안의 첫 박자 위치입니다. 특정 곡에서만 어긋나면 이 위치부터 확인합니다. 같은 곡이 출력 장치를 바꿀 때마다 다르게 들리면 장치별로 비교합니다. 웹의 `AudioContext.outputLatency`는 출력 지연을 초 단위로 추정한 값입니다.']
  ],
  prompt:'한 키로 치는 웹 리듬 게임을 만들어 주십시오. 노트마다 예정한 곡 시작 시각에 박자 시간을 더해 목표 시각을 구합니다. AudioContext.currentTime에서 목표 시각을 빼고 1000을 곱한 뒤 보정값(ms)을 뺍니다. 같은 노트는 한 번만 판정합니다. 절대 오차가 45ms 이하면 Perfect, 그보다 크고 90ms 이하면 Good입니다. 너무 이른 입력은 무시하고 늦은 쪽 90ms를 넘기면 Miss로 처리합니다. 노트 속도를 바꿔도 같은 입력의 판정이 같은지 확인해 주십시오.',
  refs:[
   ['StepMania: 기본 5단계 밀리초 판정 창 Player.cpp (영어)','https://github.com/stepmania/stepmania/blob/5_1-new/src/Player.cpp'],
   ['Godot: 오디오·음악 동기화와 출력 지연 안내 (영어)','https://docs.godotengine.org/en/stable/tutorials/audio/sync_with_audio.html'],
   ['Godot: 리듬 게임 데모의 첫 박자와 시계 보정 (영어)','https://github.com/godotengine/godot-demo-projects/blob/master/audio/rhythm_game/game_state/conductor.gd'],
   ['web.dev: AudioContext.currentTime과 25ms·100ms 예약 (영어)','https://web.dev/articles/audio-scheduling'],
   ['MDN: 플랫폼·기기별 AudioContext.outputLatency (영어)','https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/outputLatency'],
   ['Unity: 샘플 기준 AudioSettings.dspTime 문서 (영어)','https://docs.unity3d.com/ScriptReference/AudioSettings-dspTime.html'],
   ['Jake Gordon: JavaScript Racer 주행 코드 (영어)','https://github.com/jakesgordon/javascript-racer/blob/master/v4.final.html']
  ],
  next:['audio','step','easing']
 },
 shooter:{
  lead:'슈터는 표적을 맞히고 날아오는 탄환을 피하는 게임입니다. 기체의 어느 부분에 탄환이 닿으면 피해를 입는지 화면에 표시합니다.',
  fit:'탄환 사이의 빈틈을 읽고 피하면서 명중 반응을 얻는 실시간 조작을 핵심 재미로 삼을 때 고릅니다. 첫 판에서는 자동 발사를 켜고 탄환 사이로 빠져나가는 동작을 시험합니다.',
  risk:'던전을 탐험하며 다음 행동을 천천히 고르는 활동에는 턴제 로그라이크가 맞습니다. 슈터를 터치로 조작할 때는 자동 발사로 동시에 누를 단추를 줄일 수 있습니다.',
  essay:[
   ['피탄 판정은 기체 그림보다 작게 줄이고 눈에 띄게 표시합니다','슈팅 개발자 안내(The Anatomy of a Shmup)는 플레이어 기체의 피탄 판정을 작게 줄였을 때 그 **중심 경계**를 분명히 보여 주라고 강조합니다. 날개 끝이 스쳐도 맞지 않으면 좁은 틈을 빠져나가는 쾌감이 생깁니다. 또 적 탄환은 폭발 이펙트나 아이템보다 항상 맨 위에 그리고, 어두운 배경과 밝은 탄환으로 대비를 높이며 화면 밖 적은 쏘지 못하게 막습니다.'],
   ['탄환을 다시 쓸 때 무엇이 남는지 확인합니다','Godot의 Bullet Shower는 탄환 500발이 반지름 8픽셀인 원을 공유합니다. 탄환 쪽의 충돌 검사 대상을 `body_set_collision_mask`로 비우고, 왼쪽으로 지나가 x가 -16보다 작아지면 오른쪽으로 옮깁니다. 이때 속도는 유지합니다. 다 쓴 탄환을 모아 두었다가 새로 쏘는 **오브젝트 풀** 방식에서는 발사할 때마다 새 위치와 속도를 지정합니다.'],
   ['지나치려던 적에게 조준선이 끌리는지 봅니다','스틱으로 표적을 따라갈 때 입력을 조금 보태 주는 기능을 **자석 보정**이라고 합니다. 가까이 있는 다른 적을 지나칠 때도 보정이 걸리면 원하는 적을 겨누기 어렵습니다. 같은 표적을 두고 보정을 켰을 때와 껐을 때를 비교합니다.']
  ],
  prompt:'한 화면에서 자동으로 발사하는 2D 슈터를 만들어 주십시오. 기체 중앙에 작은 원을 그려 실제 피탄 범위와 일치시킵니다. 적 탄환의 원이 이 원에 닿을 때만 피해를 주고 그 탄환은 회수합니다. 폭발 위에 적 탄환을 그립니다. 날개만 스칠 때는 피해가 없고 중심 원에 닿으면 한 번만 피해를 입는지 확인해 주십시오.',
  refs:[
   ['Godot: Bullet Shower의 탄환 이동과 충돌 검사 (영어)','https://github.com/godotengine/godot-demo-projects/blob/master/2d/bullet_shower/bullets.gd'],
   ['Game Developer: 슈팅 게임의 작은 피탄 판정과 탄환 가시성 (영어)','https://www.gamedeveloper.com/design/the-anatomy-of-a-shmup'],
   ['Game Developer: Insomniac GDC와 Halo의 조준 보정과 자석 효과 (영어)','https://www.gamedeveloper.com/design/why-not-just-use-thumbsticks-'],
   ['Game Developer: 모바일 터치 슈터의 자동 발사와 조준 보정 (영어)','https://www.gamedeveloper.com/game-platforms/ux-deep-dive-painful-reality-of-building-fps-experiences-on-mobile-part-1'],
   ['Game Programming Patterns: 오브젝트 풀로 탄환 재사용하기 (영어)','https://gameprogrammingpatterns.com/object-pool.html'],
   ['Game Studies: 로그라이크와 베를린 해석 분석 (영어)','https://gamestudies.org/2403/articles/cartlidge/']
  ],
  next:['pool','pointer','particles']
 },
 roguelike:{
  lead:'로그라이크는 배치가 달라지는 던전을 탐험하다 죽으면 처음부터 다시 도전하는 게임입니다. 한 판을 마치고 다른 전략을 시험할 시간이 남는지 살핍니다.',
  fit:'죽으면 처음으로 돌아가되 짧은 한 판 안에서 매번 다른 배치와 능력 조합을 시험하게 할 때 고릅니다. 한 판을 직접 재 보고 수업 중에 다시 도전할 시간이 부족하면 방 수를 줄입니다.',
  risk:'날아오는 탄환 사이로 빠르게 움직이는 연습이 목표라면 슈터를 고릅니다. 여기서는 시간에 쫓기지 않고 한 턴씩 움직이는 던전을 다룹니다.',
  essay:[
   ['베를린 해석은 장르의 특징을 설명합니다','2008년 국제 로그라이크 개발자 회의의 **베를린 해석**은 ADOM, Angband, Crawl, NetHack, Rogue 5개 기준작에서 9개 고가치 요소와 6개 저가치 요소를 뽑았습니다. 모든 요소를 갖출 필요는 없습니다. 예를 들어 무작위로 배치한 방에서 한 턴씩 이동하고 죽으면 첫 방부터 다시 시작할 수 있습니다. 이런 재시작 규칙을 **영구 죽음**이라고 합니다.'],
   ['짧은 한 판과 맞물리는 능력 조합이 재도전을 이끕니다','Slay the Spire 개발자 Anthony Giovannetti는 강한 능력 조합(시너지)을 허용하되 만능 전략 하나만 통하지 않게 여러 유형의 적을 배치했습니다. Dead Cells 개발진도 공격력 숫자만 다른 장비 대신 빙결·기절과 빠른 근접 공격처럼 역할이 다른 조합을 강조합니다. 길을 고르는 재미도 넣으려면 이미 이어진 방 사이에 다른 통로를 열어 봅니다.']
  ],
  prompt:'방 배치가 달라지는 턴제 던전을 만들어 주십시오. 방을 연결한 뒤 시작 방에서 출구로 가는 길과 특정 통로를 피해 가는 길을 표시합니다. 적을 한 차례 멈추는 빙결과 빠른 공격을 조합할 수 있게 합니다. 죽으면 이번 판의 능력을 지우고 첫 방에서 다시 시작합니다. 표시한 통로를 막아도 출구에 닿는지, 재시작하면 능력이 초기화되는지 확인해 주십시오.',
  refs:[
   ['Game Studies: 베를린 해석의 9개 고가치 요소와 한계 분석 (영어)','https://gamestudies.org/2403/articles/cartlidge/'],
   ['Game Developer: Slay the Spire의 능력 조합과 시너지 설계 (영어)','https://www.gamedeveloper.com/game-platforms/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-'],
   ['Robert Nystrom: 신장 트리와 우회 통로를 여는 던전 생성 (영어)','https://journal.stuffwithstuff.com/2014/12/21/rooms-and-mazes/'],
   ['Red Blob Games: 2D 시야와 그림자 계산 (영어)','https://www.redblobgames.com/articles/visibility/'],
   ['Game Developer: Dead Cells의 역할이 다른 무기 조합 (영어)','https://www.gamedeveloper.com/design/designing-each-of-the-50-weapons-in-i-dead-cells-i-to-feel-distinctive'],
   ['Game Developer: 슈팅 게임의 작은 피탄 판정과 탄환 가시성 (영어)','https://www.gamedeveloper.com/design/the-anatomy-of-a-shmup']
  ],
  next:['seed','state','shooter']
 },
 defense:{
  lead:'적이 지나는 경로와 포탑 사거리가 겹치는 지점을 골라 방어선을 세우는 장르입니다. 적 체력과 포탑 공격력, 웨이브 보상을 수식으로 묶어 균형을 맞춥니다.',
  fit:'포탑을 새로 놓을지 기존 포탑을 강화할지 비용과 사거리를 비교할 때 고릅니다. 길이 꺾인 곳에 포탑을 놓고 적이 사거리 안에 얼마나 오래 머무는지 잽니다.',
  risk:'유닛을 직접 칸마다 옮기며 적의 예고된 공격을 밀어내거나 차례를 주고받는 전술이 중심이라면 턴제 전략 장르로 옮깁니다. 적을 놓치기 쉽다면 길 전체가 한 화면에 들어오게 줄입니다.',
  essay:[
   ['적이 사거리 안에서 몇 발을 맞는지 셉니다','Goal Defense의 예에서 적은 사거리 안의 3.25칸을 초당 0.8칸씩 지나므로 **4.0625초** 동안 머뭅니다. 개발자는 이를 약 4초로 계산했습니다. 진입한 지 0.5초 뒤부터 0.5초마다 즉시 명중한다고 가정하면 4초까지 8발이 맞습니다. 발당 피해가 10이면 체력 75인 적은 7발에 5가 남고 8발째 쓰러집니다.'],
   ['포탑이 길을 막는다면 설치 전에 우회로를 확인합니다','같은 기지로 향하는 적들은 이동 조건이 같을 때 기지에서 각 칸까지 거리를 계산한 표를 함께 쓸 수 있습니다. 포탑이 장애물이 되는 판이라면 놓으려는 칸을 미리 막아 봅니다. 입구뿐 아니라 **이미 이동 중인 적**도 기지까지 갈 수 있을 때만 설치를 허용합니다.'],
   ['한 화면 맵과 일시 정지 배치가 사고에 집중하게 합니다','Defender\'s Quest 개발자 Lars Doucet은 스크롤 맵을 피하고 전장을 한 화면에 담아야 플레이어가 사고에 집중한다고 적었습니다. 또 일시 정지 중에도 포탑을 놓고 `1/4배`부터 `4배`까지 배속을 조절하게 했습니다. Goal Defense 개발자는 한두 차례 공격을 막을 때마다 새 포탑을 놓을 수 있도록 보상과 비용을 맞췄습니다.']
  ],
  prompt:'고정된 길에서 포탑 하나와 체력 75인 적 하나로 시험할 타워 디펜스를 만들어 주십시오. 적은 사거리 안의 3.25칸을 초당 0.8칸씩 이동합니다. 진입 0.5초 뒤부터 0.5초마다 즉시 피해 10을 줍니다. 일시 정지 중에는 이동과 공격 시계를 함께 멈춥니다. 7발 뒤 체력 5가 남고 8발째 쓰러지는지, 정지했다 재개해도 결과가 같은지 확인해 주십시오.',
  refs:[
   ['Red Blob Games: 타워 디펜스 플로 필드 경로 탐색 (영어)','https://www.redblobgames.com/pathfinding/tower-defense/'],
   ['Game Developer: Goal Defense의 DPS와 경제 균형 계산 (영어)','https://www.gamedeveloper.com/design/balance-in-td-games'],
   ['Game Developer: Defender\'s Quest의 한 화면 집중과 일시 정지 배치 (영어)','https://www.gamedeveloper.com/design/optimizing-tower-defense-for-focus-and-thinking---defender-s-quest'],
   ['Mindustry: 기본 포탑 duo 비용과 탄약 수치 Blocks.java (영어)','https://github.com/Anuken/Mindustry/blob/master/core/src/mindustry/content/Blocks.java'],
   ['Game Developer: Into the Breach의 턴제 전술 설계 (영어)','https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-']
  ],
  next:['astar','state','strategy']
 },
 strategy:{
  lead:'턴제 전략 게임은 유닛의 위치와 남은 이동력을 보고 행동 순서를 고르는 게임입니다. 적이 공격할 칸을 먼저 보여 주면 어디를 지킬지 판단할 수 있습니다.',
  fit:'손놀림보다 위치 선정, 지형 비용 계산, 행동 순서를 비교하는 사고 게임을 만들 때 고릅니다. 건물을 지키려면 어느 방향으로 적을 밀어야 하는지 먼저 예측하게 합니다.',
  risk:'여러 적이 한 기지로 몰려오고 길목에 포탑을 세우는 활동에는 타워 디펜스가 맞습니다. 이 글은 적의 예고를 본 뒤 아군을 한 기씩 움직이는 방식에 초점을 둡니다.',
  essay:[
   ['적을 피했을 때 뒤쪽 건물이 안전한지 봅니다','Into the Breach는 적이 공격할 곳을 미리 보여 줍니다. 아군이 공격을 피하면 뒤에 있는 건물이 맞을 수도 있습니다. 건물이 무너지면 최대 7점인 전력망에서 점수가 깎이고, 남은 점수가 없으면 게임이 끝납니다.'],
   ['같은 거리라도 돌아가면 이동력이 더 듭니다','GDQuest의 `GameBoard.gd`는 `_flood_fill`에서 가로와 세로 거리의 합을 `move_range`와 비교합니다. 장애물을 돌아가는 실제 걸음 수는 이보다 클 수 있습니다. 한 걸음의 비용이 모두 같으면 너비 우선 탐색으로 최단 걸음 수를 구합니다. 지형마다 비용이 다르면 **다익스트라 탐색**으로 각 칸까지 드는 최소 비용을 구할 수 있습니다.'],
   ['건물 사이에 적을 밀어낼 자리를 남깁니다','Into the Breach의 전장은 **8×8칸**입니다. 개발진은 작은 지도를 직접 만들며 건물 사이에 적이 끼는 배치를 피했습니다. 건물 두 채가 대각선이나 ㄴ자 모양으로 구석을 만들면 적을 밀어내다가 지켜야 할 건물에 부딪힐 수 있습니다.']
  ],
  prompt:'건물을 지키는 턴제 전략 게임을 만들어 주십시오. 상하좌우로만 이동하고 시작 칸은 무료입니다. 이동력은 3이며 들어가는 칸마다 평지는 1, 숲은 2를 씁니다. 장애물과 다른 유닛은 통과할 수 없습니다. 다익스트라 탐색으로 최소 비용이 3 이하인 칸만 표시합니다. 선택한 경로의 비용을 미리 보여 주고 확정할 때만 그 비용을 한 번 빼 주십시오. 적이 바라보는 방향의 바로 앞 칸에 공격 예고 화살표를 그립니다. 아군이 이동해 적을 빈칸으로 한 칸 밀면 적의 방향은 유지하고 새 위치에서 예고를 갱신합니다. 턴 종료 시 마지막으로 표시한 칸만 공격합니다. 아군의 이동을 확정하기 전에는 경로만 표시하고, 취소하면 위치와 행동력을 유지한 채 표시를 지워 주십시오. 숲과 평지를 차례로 지나면 이동력이 0인지, 적을 옆으로 밀면 원래 건물이 피해를 피하는지 확인해 주십시오.',
  refs:[
   ['Game Developer: Into the Breach의 전장 크기와 건물 배치 (영어)','https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-'],
   ['Game Developer: Subset Games의 적 행동 예고 인터뷰 (영어)','https://www.gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-'],
   ['GDQuest: 전술 이동 범위와 선택 취소 GameBoard.gd (영어)','https://github.com/gdquest-demos/godot-2d-tactical-rpg-movement/blob/main/godot4/GameBoard/GameBoard.gd'],
   ['Red Blob Games: 지형 비용과 다익스트라·A* 탐색 (영어)','https://www.redblobgames.com/pathfinding/a-star/introduction.html'],
   ['Red Blob Games: 타워 디펜스 플로 필드 (영어)','https://www.redblobgames.com/pathfinding/tower-defense/']
  ],
  next:['astar','iso','pointer']
 },
 puzzle:{
  lead:'정해진 규칙 안에서 조각의 위치와 순서를 바꿔 목표 상태를 만드는 장르입니다. 첫 판 배치로 규칙을 가르치고 자동 탐색으로 풀이 가능성을 확인합니다.',
  fit:'반응 속도보다 논리적 추론과 규칙 발견을 수업 목표로 삼을 때 고릅니다. 상자의 순서를 바꿔 보며 왜 길이 막혔는지 설명하게 합니다.',
  risk:'실시간으로 발판을 넘는 시점이 핵심이라면 플랫포머를 고릅니다. 퍼즐에서는 색을 구별하기 어려워도 풀 수 있게 상자와 목표에 같은 도형을 표시합니다.',
  howto:{
   steps:[
    ['어느 방향으로 밀 수 있는지 보여 줍니다','PuzzleScript에서는 `[ > Player | Crate ] -> [ > Player | > Crate ]`로 상자를 미는 규칙을 적습니다. 상자와 목표에는 같은 도형을 붙입니다.'],
    ['외길·제약·조합 순서로 3단계를 짭니다','첫 판에서는 상자 한 개를 곧장 밀어 봅니다. 다음 판에서 목표가 없는 모서리를 피하고 마지막 판에서 두 상자를 미는 순서를 정합니다.'],
    ['첫 수부터 되돌릴 수 있게 합니다','이동하기 직전의 판과 이동 수를 저장합니다. Z를 누르면 한 수 전으로, R을 누르면 첫 배치로 돌아가게 합니다.'],
    ['찾아낸 풀이를 첫 배치에서 따라 합니다','판을 처음부터 열어 자동 풀이를 실행합니다. 찾아낸 수순을 그대로 입력해 **모든 상자가 짝에 맞는 목표에 놓이는지** 봅니다.']
   ],
   done:'세 판 모두 첫 배치에서 목표까지 풀 수 있고 첫 수를 되돌리면 시작 위치와 이동 수가 복원됩니다.',
   traps:[
    ['조각이 떨어지는 사이에 연타했더니 조각이 겹치고 판이 꼬입니다','이전 교환의 낙하가 끝나기 전에 새 선택을 받았습니다.'],
    ['목표가 없는 모서리로 상자를 밀었는데 되돌릴 수 없습니다','옮긴 뒤의 배치만 저장해 첫 이동 전의 상태가 남지 않았습니다.'],
    ['목표 앞의 빈칸 하나를 벽으로 바꾼 뒤 상자를 넣을 수 없습니다','목표로 통하는 마지막 길이 막혔거나 상자 뒤에 설 자리가 사라졌습니다.'],
    ['1단계부터 판이 넓고 상자가 많아 학생이 시작도 못 하고 손을 놓습니다','처음부터 여러 상자와 갈림길이 보여 어느 것부터 시험할지 알기 어렵습니다.']
   ]
  },
  essay:[
   ['글 대신 첫 판 배치와 빈칸 제거로 규칙을 가르칩니다','Puzzledorf 개발자 Stuart Burfield는 첫 판에서 갈 길을 하나만 남겨 규칙을 가르쳤습니다. 시험에 참여한 사람 중에는 한눈에 살필 정보가 많아 포기한 사람도 있었습니다. 새 규칙을 따로 익힌 뒤 앞서 배운 규칙과 합쳐 봅니다.'],
   ['공정한 퍼즐은 내부 논리와 세 가지 정보가 모두 보입니다','Josh Bycer는 제작자 머릿속 답을 맞히는 방식 대신 일관된 **내부 논리**를 지키는 퍼즐이 공정하다고 설명합니다. 목표는 무엇인지, 무엇이 막고 있는지, 가진 도구가 무엇인지 세 가지가 화면에 드러나야 합니다. 상자 밀기라면 도착할 곳, 막힌 벽, 밀 수 있는 상자를 각각 알아볼 수 있어야 합니다.'],
   ['자동 풀이가 어디서 시작하고 끝났는지 봅니다','**PuzzleScript Plus**의 Solve 또는 F9는 현재 배치에서 시작합니다. 중간 저장 지점에 닿아도 성공으로 처리할 수 있고 최단 수순을 보장하지 않습니다. 최소 이동 수가 필요하면 Andrew Healey의 소코반 예처럼 한 칸 이동을 한 수로 세고 짧은 수순부터 모두 살피는 너비 우선 탐색(BFS)을 씁니다. 플레이어와 상자 위치가 모두 같은 상태는 다시 검사하지 않습니다.'],
   ['조각을 되돌리는 동안에도 입력을 막습니다','Kenney의 Match-3 예제는 기본 8×8 판에서 조각을 바꾼 뒤 0.3초를 기다렸다가 맞은 줄을 찾습니다. 맞은 줄이 없으면 원래 위치로 돌린 뒤 0.3초를 더 기다립니다. 맞은 줄이 있으면 제거와 낙하, 채우기를 반복합니다. 교환 중에는 `is_swapping`이 새 선택을 막지만 처음 판을 정리할 때도 입력이 막히는지 별도로 확인합니다.']
  ],
  prompt:'상하좌우로 움직이며 상자를 한 번에 하나만 미는 퍼즐을 만들어 주십시오. 외길에서 밀기, 막힌 모서리 피하기, 상자 둘의 순서 정하기로 세 판을 구성합니다. 상자와 같은 도형의 목표에 모두 올려야 이깁니다. 이동 전 상태를 저장해 Z는 한 수 전으로, R은 첫 배치로 되돌립니다. 한 칸 이동을 한 수로 세고 플레이어와 각 상자의 위치를 기록하는 너비 우선 탐색으로 각 판의 최단 수순을 출력합니다. 첫 배치에서 그대로 재생해 승리하는지 확인하고 탐색 중단은 미확인으로 표시해 주십시오.',
  refs:[
   ['Game Developer: Puzzledorf의 외길 도입과 빈칸 제거 (영어)','https://www.gamedeveloper.com/game-platforms/reflections-on-puzzle-design-in-puzzledorf'],
   ['Game Developer: 내부 논리와 공정한 퍼즐의 3질문 (영어)','https://www.gamedeveloper.com/design/a-study-into-puzzle-design'],
   ['PuzzleScript: 되돌리기와 재시작 키 (영어)','https://www.puzzlescript.net/Documentation/prelude.html'],
   ['PuzzleScript Plus: F9 자동 풀이 검사기 (영어)','https://auroriax.github.io/PuzzleScript/Documentation/solver.html'],
   ['Andrew Healey: 소코반 BFS 솔버와 변환표 (영어)','https://healeycodes.com/building-and-solving-sokoban'],
   ['Kenney: Match-3 교환 대기와 입력 잠금 (영어)','https://github.com/KenneyNL/Starter-Kit-Match-3/blob/main/scripts/main.gd'],
   ['게임 접근성 지침: 색 외 모양과 기호 병행 (영어)','https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-colour-alone/'],
   ['PuzzleScript: 상자 밀기 규칙 (영어)','https://www.puzzlescript.net/Documentation/rules101.html']
  ],
  next:['state','seed','matter']
 },
 topdown:{
  lead:'탑다운은 위에서 바닥 평면을, 횡스크롤은 옆에서 높낮이를 보여 주는 2D 시점입니다. 시점이 바뀌면 이동 입력, 중력, 충돌체 위치도 함께 달라집니다.',
  fit:'미로나 교실처럼 사방의 길과 동선을 한눈에 읽는 활동에는 탑다운을 고릅니다. 발판 높이와 점프 거리를 비교하는 활동에는 횡스크롤이 맞습니다.',
  risk:'점프 높이가 핵심 규칙인 게임을 수직 탑다운으로 만들면 높낮이를 읽기 어렵습니다. 이럴 때는 횡스크롤로 바꾸거나 사선 구도에 그림자를 더합니다.',
  essay:[
   ['8방향 이동은 대각선 방향 길이를 1로 맞춥니다','오른쪽과 아래 키 입력을 각각 1씩 더하면 방향 벡터는 `(1, 1)`입니다. 여기에 초당 400픽셀을 곱하면 대각선 속력은 **초당 약 566픽셀**로 가로 이동의 약 1.41배가 됩니다. 방향 벡터의 길이를 1로 맞추면 가로와 세로 성분이 각각 약 283이 되어 속력 400을 지킵니다. Godot의 `Input.get_vector()`는 네 방향 입력의 길이를 1.0 이하로 제한합니다.'],
   ['바닥과 천장이 있는지로 이동 모드를 가릅니다','발판을 오르는 횡스크롤 게임에서는 착지했을 때 다시 점프할 수 있습니다. Phaser Arcade Physics 예제는 아래로 중력 900을 주고 `body.blocked.down`이 참일 때 점프를 허용합니다. 탑다운 교실에서는 `body.setAllowGravity(false)`로 중력을 끄고 상하 이동을 키로 제어합니다. Godot `CharacterBody2D`의 `MOTION_MODE_FLOATING`은 사방의 충돌을 모두 벽으로 분류합니다.'],
   ['발이 멈출 자리와 그림이 가려질 순서를 따로 정합니다','천장이 낮은 횡스크롤에서는 캐릭터 머리도 천장과 부딪혀야 합니다. 비스듬히 내려다보는 교실에서는 발과 책상 밑동에만 충돌 상자를 둡니다. Godot 공식 아이소메트릭 데모도 벽·기둥과 플레이어의 충돌체를 바닥에 맞춥니다. 책상이 캐릭터를 가리려면 **그리기 순서**도 정해야 합니다. 발과 밑동을 기준으로 화면 아래쪽에 있는 그림을 나중에 그립니다.']
  ],
  prompt:'Godot에서 교실을 비스듬히 내려다보는 탑다운 장면을 만들어 주십시오. 중력을 더하지 않고 CharacterBody2D의 motion_mode를 MOTION_MODE_FLOATING으로 둡니다. 방향키 입력은 Input.get_vector()로 받아 초당 400픽셀의 속력을 곱하고 move_and_slide()로 이동합니다. 캐릭터 발과 책상 밑동에 충돌 상자와 정렬 기준점을 맞춥니다. 두 노드는 같은 최종 z_index에 두고 공통 부모에서 y_sort_enabled를 켭니다. 빈 곳에서 가로와 대각선으로 각각 1초 이동한 직선거리가 같은지 확인합니다. 책상 뒤를 지나면 가려지고 앞을 지나면 드러나며 발로 밑동을 통과할 수 없는지 확인합니다.',
  refs:[
   ['Godot: CharacterBody2D 이동 모드와 경사면 각도 (영어)','https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html'],
   ['Godot: 횡스크롤과 탑다운 이동 모드 구분 (영어)','https://docs.godotengine.org/en/stable/tutorials/physics/using_character_body_2d.html'],
   ['Godot: 2D 8방향 이동 예제 (영어)','https://docs.godotengine.org/en/stable/tutorials/2d/2d_movement.html'],
   ['Godot: 대각선 속도와 벡터 정규화 (영어)','https://docs.godotengine.org/en/stable/getting_started/first_2d_game/03.coding_the_player.html'],
   ['Godot: Input.get_vector 길이 제한 (영어)','https://docs.godotengine.org/en/stable/classes/class_input.html'],
   ['Phaser: Arcade Physics 중력과 충돌 오프셋 (영어)','https://phaser.io/oss/docs/phaser/concepts/physics/arcade'],
   ['Godot: 아이소메트릭 데모의 발밑 충돌체 (영어)','https://github.com/godotengine/godot-demo-projects/blob/master/2d/isometric/README.md'],
   ['Godot: 발밑 Y 좌표와 그리기 순서 (영어)','https://docs.godotengine.org/en/stable/classes/class_canvasitem.html']
  ],
  next:['projection','iso','platformer']
 },
 projection:{
  lead:'투영 방식은 멀어지는 물체를 작게 그릴지, 거리에 상관없이 같은 크기로 그릴지 정합니다. 시야각의 기준 축과 화면비에 따라 보이는 범위도 크게 달라집니다.',
  fit:'같은 방향으로 놓인 도형의 길이나 격자 칸을 비교할 때는 직교 투영을 고릅니다. 복도나 도로처럼 거리감과 깊이를 전달해야 하면 원근 투영이 맞습니다.',
  risk:'카메라를 기울여도 직교 투영에서는 먼 물체가 작아지지 않습니다. 복도 끝이 좁아 보이게 하려면 원근 투영으로 바꿉니다.',
  essay:[
   ['직교 투영에서는 앞뒤로 옮겨도 크기가 같습니다','같은 표지판을 방향은 그대로 두고 멀리 옮기면 원근에서는 작아지고 직교에서는 크기가 유지됩니다. 직교에서도 표지판을 옆으로 돌리면 폭이 좁아 보입니다. 길이를 비교할 때는 **같은 방향으로 놓인 변**을 고릅니다. 직교 화면을 확대하려면 Three.js `OrthographicCamera`의 `zoom`을 바꾸고 `updateProjectionMatrix()`를 호출합니다.'],
   ['시야각 숫자는 세로 기준인지 가로 기준인지 먼저 봅니다','Three.js `PerspectiveCamera`의 시야각(`fov`)은 위아래를 재는 **세로 기준**이며 기본값은 50도입니다. Godot `Camera3D`도 기본 `keep_aspect`가 세로 비율을 고정하는 `KEEP_HEIGHT`여서, 화면이 넓어질수록 가로 시야가 벌어집니다. 기본 세로 75.0도는 4:3 화면에서 가로 약 91.31도, 16:10에서 약 101.67도, 16:9에서 약 107.51도, 21:9에서 약 121.63도입니다. 휴대폰 세로 화면이 중심이면 `KEEP_WIDTH`를 고르고, Unity에서는 `FOV Axis`에서 기준 축을 먼저 확인합니다.'],
   ['근평면은 직교와 원근의 허용 범위가 다릅니다','Three.js `PerspectiveCamera`의 `near`는 기본 0.1이며 0보다 커야 합니다. Godot `Camera3D`의 기본 `near`는 0.05인데, 이보다 낮추면 전체 깊이 정밀도가 떨어져 **면이 겹쳐 깜박이는 Z-fighting**이 늘 수 있습니다. 반면 Three.js `OrthographicCamera`는 `near`에 0이나 음수도 허용합니다. 비스듬히 내려다보는 직교 장면에서 카메라 뒤편에 걸친 앞쪽 모형이 잘릴 때 음수 근평면으로 막을 수 있습니다.']
  ],
  prompt:'Three.js에서 위치와 방향이 같은 원근·직교 카메라를 전환할 수 있게 해 주십시오. 캔버스 크기가 바뀌면 렌더러 크기와 원근 카메라의 aspect를 맞추고 updateProjectionMatrix()를 호출합니다. 세로 fov는 50도로 두고 두 카메라의 zoom은 1로 시작합니다. 처음과 크기 변경 때마다 원근 카메라에서 getViewSize(distance, target)을 호출합니다. distance는 시선 방향으로 잰 기준면까지의 거리이고 target은 결과를 담을 Vector2입니다. target.x의 절반을 좌우로, target.y의 절반을 위아래로 잡아 직교 경계를 정합니다. 직교 카메라도 updateProjectionMatrix()를 호출합니다. 화면과 평행한 기준면에 원을 놓고 창 폭을 바꿔도 원이 둥근지 봅니다. 같은 창에서 투영을 전환할 때 원의 지름은 같고 앞쪽 부두와 뒤쪽 나무의 크기 비율은 달라지는지 확인합니다.',
  refs:[
   ['Three.js: PerspectiveCamera 세로 시야각과 속성 갱신 (영어)','https://threejs.org/docs/pages/PerspectiveCamera.html'],
   ['Three.js: OrthographicCamera 절두체 경계와 zoom (영어)','https://threejs.org/docs/pages/OrthographicCamera.html'],
   ['Godot: Camera3D 투영 방식과 세로 FOV 환산 (영어)','https://docs.godotengine.org/en/stable/classes/class_camera3d.html'],
   ['Unity: Camera 투영 모드와 FOV Axis (영어)','https://docs.unity.com/en-us/engine/6000.0/manual/cameras/birp/class-camera']
  ],
  next:['iso','depth','three']
 },
 iso:{
  lead:'아이소메트릭은 사각 격자를 마름모로 보여 주어 칸 위치와 건물 옆면을 함께 읽는 직교 화면입니다. 2D 게임은 주로 2 대 1 타일과 별도 좌표 변환식을 씁니다.',
  fit:'교실 배치, 마을 만들기, 전략 보드처럼 격자 칸과 건물 높이를 동시에 확인해야 할 때 고릅니다. 논리 계산은 일반 사각 배열에 두고 그릴 때만 마름모로 옮깁니다.',
  risk:'2 대 1 마름모 타일은 세 축을 같은 비율로 줄이는 수학적 등각 투영과 다릅니다. Tiled에서 줄마다 엇갈리는 지도를 골랐다면 아래 식도 그 배치에 맞춰 바꿉니다.',
  essay:[
   ['128x64 타일로 보는 좌표 변환과 역변환','Unity의 기본 `Cell Size`는 `x = 1`, `y = 0.5`입니다. 가로 128픽셀, 세로 64픽셀인 마름모의 절반 너비는 64픽셀, 절반 높이는 32픽셀입니다. Clint Bellanger의 식은 `(0, 0)` 칸의 **위 꼭짓점**을 원점으로 삼습니다. `(2, 1)` 칸의 위 꼭짓점은 원점에서 오른쪽으로 `(2 - 1) × 64 = 64`픽셀 떨어져 있습니다. 아래로는 `(2 + 1) × 32 = 96`픽셀입니다. 그림의 왼쪽 위를 지정할 때만 가로에서 64픽셀을 뺍니다. 칸 중심 `(64, 128)`을 역변환하면 `(64/64 + 128/32) / 2 = 2.5`, `(128/32 - 64/64) / 2 = 1.5`입니다. 두 값을 각각 내리면 `(2, 1)`입니다.'],
   ['캐릭터가 건물 사이에 들어가도록 정렬합니다','Unity의 `Chunk` 모드는 여러 타일을 묶어서 그립니다. 캐릭터가 타일 사이에 가려져야 하면 `Individual`로 바꿉니다. 층을 쌓는 `Isometric Z as Y`에서는 **셀 높이에 따라 정렬 축**도 바꿉니다. 셀 높이가 0.5이면 `Transparency Sort Axis`의 z 값은 `0.5 × -0.5 - 0.01 = -0.26`입니다. Godot에서는 `Isometric` 모양을 고른 뒤 캐릭터와 `TileMapLayer`의 최종 `z_index`를 맞춥니다. 공통 부모와 `TileMapLayer`에서 `Y Sort Enabled`를 켜고 타일별 `Y Sort Origin`을 밑동에 맞춥니다.']
  ],
  prompt:'가로 128픽셀, 세로 64픽셀의 마름모 지도를 만들어 주십시오. 충돌과 길 찾기는 사각 배열에서 계산하고 지도는 평행 이동만 허용합니다. 칸 (x, y)의 위 꼭짓점은 원점에서 오른쪽으로 (x - y) × 64, 아래로 (x + y) × 32픽셀 옮깁니다. 그림 왼쪽 위를 지정할 때만 가로에서 64픽셀을 뺍니다. 클릭 위치에서 현재 (0, 0) 칸 위 꼭짓점을 뺀 값을 (u, v)로 둡니다. (u/64 + v/32) / 2와 (v/32 - u/64) / 2를 각각 내린 값이 칸 번호입니다. 지도를 옮기기 전후에 (2, 1) 칸의 중심과 네 꼭짓점 바로 안쪽을 눌러 같은 칸이 선택되는지 확인해 주십시오.',
  refs:[
   ['Clint Bellanger: 2:1 아이소메트릭 좌표 변환식 (영어)','https://clintbellanger.net/articles/isometric_math/'],
   ['Unity: 아이소메트릭 타일맵과 2:1 비율 (영어)','https://docs.unity.com/en-us/engine/6000.0/manual/unity2d/tilemaps/isometric-tilemap/create-isometric-tilemap'],
   ['Unity: 아이소메트릭 높이 정렬과 Individual 모드 (영어)','https://docs.unity.com/en-us/engine/6000.0/manual/unity2d/tilemaps/isometric-tilemap/tilemap-renderer-isometric-modes'],
   ['Tiled: 아이소메트릭과 스태거드 레이어 소개 (영어)','https://doc.mapeditor.org/en/stable/manual/introduction/'],
   ['Godot: TileSet Isometric 모양과 Y Sort Origin (영어)','https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html'],
   ['Godot: 공통 부모의 Y 정렬과 층 번호 (영어)','https://docs.godotengine.org/en/stable/classes/class_canvasitem.html']
  ],
  next:['projection','depth','strategy']
 },
 follow:{
  lead:'카메라 추적은 주인공을 따라 화면이 언제, 어느 방향으로 움직일지 정합니다. 반응이 느리면 달릴 때 다음 발판이 너무 늦게 보입니다.',
  fit:'한 화면보다 넓은 횡스크롤이나 탑다운 지도에서 주인공을 따라가야 할 때 씁니다. 작은 움직임의 흔들림을 줄이면서 진행 방향 앞쪽 시야를 미리 열어 줍니다.',
  risk:'한 화면에 보드 전체가 들어오는 퍼즐이나 퀴즈라면 주인공을 따라갈 필요가 없습니다. 시점을 고정하면 말이 움직여도 판의 위치가 그대로입니다.',
  essay:[
   ['데드존은 작은 움직임과 점프 흔들림을 걸러 냅니다','Itay Keren은 2D 게임에서도 눈으로 보는 움직임과 몸이 느끼는 움직임이 다르면 불편할 수 있다고 설명합니다. 주인공이 조금 움직여도 카메라가 따라가지 않는 구간을 **데드존**이라고 합니다. Sonic the Hedgehog는 빠르게 달릴 때 앞이 보이도록 가로 폭을 좁히고 작은 점프에 덜 반응하도록 세로 폭을 키웠습니다. Super Mario World는 점프가 이 구간을 벗어나면 카메라가 따라가고, 착지하면 발판 높이에 시야를 맞춥니다.'],
   ['앞보기 방향은 돌아선 거리로 정할 수 있습니다','가로 데드존이 너무 넓으면 캐릭터가 화면 끝에 치우쳐 다음 장애물이 늦게 보입니다. 진행 방향으로 카메라 중심을 미리 옮기는 앞보기로 시야를 확보합니다. Super Mario World는 잠깐 뒤돌아도 **정한 경계를 넘을 때까지** 기존 기준점을 유지합니다. Cave Story는 걷는 속도에 맞춰 두 기준점 사이를 서서히 옮깁니다. Unity Cinemachine에서 앞보기를 켠 뒤 화면이 떨리면 예측 시간인 `Lookahead Time`을 줄여 봅니다.'],
   ['추적이 늦을 때는 달리는 장면을 살핍니다','현재 위치와 목표 사이를 일정 비율만큼 옮기는 방법을 선형 보간이라고 합니다. Itay Keren이 소개한 식은 `lerp(a, b, t) = a + t * (b - a)`입니다. 0에서 100을 향해 매번 남은 거리의 0.1씩 움직이면 위치는 10, 19, 27.1로 변합니다. 한 번에 움직이는 거리가 작을수록 화면이 더 천천히 따라옵니다. **점프를 시작해야 하는 자리**에 도착하기 전에 다음 발판이 보이는지 최고 속도로 달리며 확인합니다.']
  ],
  prompt:'Godot Camera2D로 횡스크롤 주인공을 따라가게 해 주십시오. drag_horizontal_enabled와 drag_vertical_enabled를 모두 켜고 여백은 0.2에서 시작합니다. 작은 점프가 상하 여백 안에 들도록 조절하고 다른 높이의 발판에 착지하면 시야 높이를 다시 맞춥니다. 앞보기 방향은 반대쪽 경계를 넘을 때만 바꿉니다. 위치 보간을 켜고 최고 속도에 맞춰 조절합니다. 앞보기와 흔들림을 합친 뒤 화면이 지도 밖으로 나가지 않도록 offset을 제한합니다. 제자리 점프 때 화면이 고정되고 최고 속도에서도 점프 지점 전에 다음 발판이 보이는지 확인합니다. 지도 양끝에서 방향 전환과 흔들림이 겹쳐도 빈 배경이 없어야 합니다.',
  refs:[
   ['Itay Keren (Game Developer): 횡스크롤 카메라 이론과 사례 (영어)','https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers'],
   ['Godot: Camera2D 드래그 여백·부드러움·경계 제한 (영어)','https://docs.godotengine.org/en/stable/classes/class_camera2d.html'],
   ['Phaser: Camera startFollow, setDeadzone, setBounds (영어)','https://phaser.io/oss/docs/phaser/concepts/cameras'],
   ['Unity Cinemachine: Position Composer 앞보기와 감쇠 (영어)','https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html']
  ],
  next:['topdown','projection','iso']
 },
 depth:{
  lead:'가림 순서는 2D 그림을 앞뒤로 겹쳐 입체감을 만드는 규칙입니다. 그림 가운데를 기준으로 삼으면 큰 나무 뒤의 작은 캐릭터가 앞으로 나올 수 있습니다.',
  fit:'탑다운이나 사선 구도의 교실과 숲에서 캐릭터가 책상과 나무 뒤로 숨었다가 앞으로 걸어 나와야 할 때 씁니다. 발밑 높이를 기준으로 삼아 2D 그림만으로 앞뒤 입체감을 만듭니다.',
  risk:'다리 위와 아래처럼 같은 화면 위치에 층이 겹치면 Y 좌표만으로는 앞뒤를 나눌 수 없습니다. 이때는 층 번호나 별도 레이어를 함께 써야 합니다.',
  essay:[
   ['Y 정렬은 발밑 기준점과 같은 층에서 동작합니다','Godot에서 공통 부모의 `y_sort_enabled`를 켜면 화면 아래쪽에 있는 노드가 위쪽 노드 앞에 그려집니다. 이때 **최종 `z_index`가 같은 노드끼리** 비교합니다. `z_as_relative`가 기본값인 `true`일 때 부모의 최종 값이 3이고 자식이 2이면 합은 5입니다. Unity에서는 두 그림의 `Sorting Layer`와 `Order in Layer`를 같게 둡니다. `Transparency Sort Mode`에서 `Custom Axis`를 고르고 `Transparency Sort Axis`를 `(0, 1, 0)`으로 맞춥니다.'],
   ['중간 그룹 노드와 중심 기준점이 겹침 오류를 부릅니다','Godot에서 부모 노드 `A`에 `y_sort_enabled`를 켜도 자식 폴더 `B`에 꺼져 있으면 문제가 생깁니다. `B` 아래의 손자 노드들이 각자 정렬되지 않고 모두 **`B`의 Y 위치 하나에 묶여** 그려집니다. Unity `Sprite Renderer`에서는 `Sprite Sort Point`가 `Center`이면 키가 큰 나무와 작은 캐릭터의 순서가 쉽게 뒤집힙니다. 기준점을 발밑과 나무 밑동에 두고 `Pivot`으로 바꿔야 발이 밑동을 지나는 순간 앞뒤가 정확히 바뀝니다.'],
   ['다층 구조와 클릭 순서는 Y 정렬과 따로 다룹니다','다리 아래를 지나는 캐릭터가 상판 위로 튀어나오면 층을 먼저 나눕니다. Unity에서는 같은 `Sorting Layer` 안에서 `Order in Layer`가 -1이면 3보다 뒤에 그려집니다. Godot에서는 `z_index`로 층을 고정합니다. `TileMapLayer`의 `y_sort_origin`은 모든 타일의 `Y Sort Origin`에 같은 값을 더합니다. 한편 Godot에서 **Y 정렬은 클릭 처리 순서를 바꾸지 않습니다**. 겹친 버튼이 잘못 눌리면 입력 순서를 따로 확인합니다.']
  ],
  prompt:'탑다운 숲의 가림 순서를 구현해 주십시오. 캐릭터와 나무의 정렬 기준점을 발과 밑동에 맞춥니다. Godot에서는 그 자리에 각 노드의 원점을 두고 그림을 맞춰 옮깁니다. 공통 부모와 중간 묶음 노드에서 y_sort_enabled를 켜고 최종 z_index를 같게 둡니다. Unity에서는 Sorting Layer와 Order in Layer를 일치시킵니다. Transparency Sort Mode는 Custom Axis, 축은 (0, 1, 0)으로 정합니다. 발과 밑동에 Pivot을 놓고 Sprite Sort Point를 Pivot으로 설정합니다. 아래 통로의 캐릭터, 다리 상판, 위 통로의 캐릭터 순으로 그립니다. Godot은 최종 z_index를, Unity는 같은 Sorting Layer의 Order in Layer를 이 순서대로 높입니다. 계단을 오르내릴 때 캐릭터 층을 바꿉니다. 발이 밑동보다 1픽셀 위일 때는 뒤로, 아래일 때는 앞으로 보이는지 확인합니다. 다리 아래에서는 상판에 가려지고 위에서는 상판 위에 보이는지 확인합니다.',
  refs:[
   ['Godot: CanvasItem y_sort_enabled와 z_index (영어)','https://docs.godotengine.org/en/stable/classes/class_canvasitem.html'],
   ['Godot: TileMapLayer y_sort_origin (영어)','https://docs.godotengine.org/en/stable/classes/class_tilemaplayer.html'],
   ['Unity: 2D 정렬 순서와 Custom Axis (영어)','https://docs.unity.com/en-us/engine/6000.0/manual/unity2d/sprite/sort-sprites/2d-renderer-sorting'],
   ['Unity: Sprite Renderer Sprite Sort Point (영어)','https://docs.unity.com/en-us/engine/6000.0/manual/unity2d/sprite/sprite-renderer-reference'],
   ['Godot: TileSet 타일별 Y Sort Origin (영어)','https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html']
  ],
  next:['parallax','billboard','projection']
 },
 parallax:{
  lead:'패럴랙스는 먼 배경은 느리게, 가까운 배경은 빠르게 옮겨 2D 깊이감을 만듭니다. 반복 너비와 그림 원점을 맞추지 않으면 이음새가 뚝 끊깁니다.',
  fit:'횡스크롤 달리기나 기차 창밖처럼 배경 몇 겹의 속도 차만으로 거리감과 주행 속도를 전달할 때 고릅니다. 3D 배경 없이도 가벼운 2D 그림으로 깊은 공간감을 낼 수 있습니다.',
  risk:'발판 그림만 배경과 함께 느리게 움직이면 실제로 밟을 자리와 어긋납니다. 발판과 충돌체는 같은 위치에 두고 장식용 배경의 속도를 바꿉니다.',
  essay:[
   ['가로와 세로의 이동 비율을 따로 정합니다','Godot은 층마다 `Parallax2D`를 쓰도록 권장합니다. `scroll_scale`의 첫 값은 가로, 둘째 값은 세로 이동 비율입니다. 가로 배율이 0이면 카메라가 좌우로 움직여도 그 층은 제자리에 보입니다. 1이면 일반 배경처럼 움직이고 1보다 크면 더 빠르게 지나갑니다. Phaser에서는 **캔버스 크기의 `TileSprite`**를 두고 `tilePosition`으로 그림을 옮깁니다. 맵 전체 크기로 만들면 불필요하게 메모리를 씁니다.'],
   ['이음새 끊김은 원점과 화면 크기에서 생깁니다','Godot의 반복 영역은 `(0, 0)`에서 오른쪽 아래로 `repeat_size`만큼 뻗습니다. 그림 가운데를 원점에 두면 일부가 반복 영역 밖에 놓입니다. **그림 왼쪽 위를 원점**에 맞춘 뒤 시작 위치만 `scroll_offset`으로 옮깁니다. 288×208 그림을 가로로 절반 옮길 때는 `(-144, 0)`을 씁니다. 화면과 그림이 모두 288×208인 예제에서는 `zoom`을 `(0.5, 0.5)`로 줄이고 `repeat_times`를 3으로 늘려 좌우를 채웁니다. 가로로만 반복하면 위아래가 비므로 하늘과 풀 그림을 세로로 더 늘립니다.']
  ],
  prompt:'Godot에서 횡스크롤 배경을 만들어 주십시오. Parallax2D의 scroll_scale을 하늘 (0.1, 1), 언덕 (0.5, 1), 숲 (0.7, 1)로 둡니다. 각 그림은 화면을 덮도록 준비하고 왼쪽 위를 (0, 0)에 맞춥니다. 가로 repeat_size는 확대를 반영한 한 주기의 너비로 정합니다. 자동 스크롤을 끄고 줌 1에서 카메라를 오른쪽으로 100픽셀 옮겨 각각 왼쪽으로 10, 50, 70픽셀 움직이는지 확인합니다. 각 층의 이음새를 두 번씩 지나도록 왕복합니다. 카메라를 가장 멀리 뺀 상태에서 좌우가 비면 repeat_times를 늘리고 위아래가 비면 그림을 세로로 더 채웁니다.',
  refs:[
   ['Godot: 2D Parallax 비율·무한 반복·배치 오류 (영어)','https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html'],
   ['Godot: Parallax2D 속성 참고서 (영어)','https://docs.godotengine.org/en/stable/classes/class_parallax2d.html'],
   ['Phaser: TileSprite 개념과 tilePosition 스크롤 (영어)','https://phaser.io/oss/docs/phaser/concepts/gameobjects/tile-sprite'],
   ['Phaser: TileSprite API 문서 (영어)','https://phaser.io/oss/docs/api-documentation/class/gameobjects-tilesprite']
  ],
  next:['depth','follow','easing']
 },
 billboard:{
  lead:'빌보드는 3D 공간의 2D 평면 그림이 항상 카메라를 바라보도록 돌리는 기법입니다. 회전 축과 투명 처리를 잘못 고르면 나무가 눕거나 겹침이 뒤집힙니다.',
  fit:'건물 위 이름표나 먼 숲의 나무를 평면 그림으로 보여 줄 때 고릅니다. 이름표는 화면을 향하게 하고 나무는 지면에 수직으로 세운 채 좌우로 돌립니다.',
  risk:'수직으로 세운 평면은 위에서 내려다볼수록 납작하게 보입니다. 나무 꼭대기나 뒷면까지 살펴야 한다면 입체 모형을 씁니다.',
  essay:[
   ['땅에 선 나무는 수직축만 돌게 고정합니다','Godot `StandardMaterial3D`의 `Billboard Mode`에서 `Enabled`를 고르면 그림이 카메라의 기울기까지 따라갑니다. 나무에는 **`Y-Billboard`**를 써서 수직축을 중심으로만 돌립니다. Three.js `Sprite`의 `center`를 기본값 `(0.5, 0.5)`에서 `(0.5, 0)`으로 옮기면 아래쪽 중앙이 기준점이 됩니다. 그래도 카메라의 기울기는 따라갑니다. 원근 카메라에서 거리가 달라져도 이름표 크기를 유지하려면 `SpriteMaterial`의 `sizeAttenuation`을 `false`로 둡니다.'],
   ['겹치는 투명 평면과 그림자 회전을 따로 살핍니다','반투명 그림끼리 겹치면 먼 나뭇잎이 가까운 줄기 위로 튀어나올 수 있습니다. 가장자리가 선명한 잎은 **불투명도가 기준보다 낮은 픽셀을 버리는 방식**으로 그립니다. Godot `Sprite3D`는 `ALPHA_CUT_DISCARD`를 고르고 `alpha_scissor_threshold`로 경계를 정합니다. 기본 기준값은 0.5입니다. Godot에서 빌보드가 그림자를 드리우도록 설정했다면 시점을 돌릴 때 그림자도 함께 돌아가는지 살펴봅니다.']
  ],
  prompt:'Three.js에서 색이 다른 나무 세 그루와 건물 이름표를 만들어 주십시오. 나무는 밑동이 바닥에 닿는 평면 메시로 세웁니다. X축과 Z축 회전을 고정하고 Y축 회전만 갱신해 카메라를 향하게 합니다. 잎의 빈틈은 alphaTest 0.5로 잘라 내고 transparent는 false, depthWrite는 true로 둡니다. 이름표는 Sprite로 만들어 화면을 향하게 합니다. 카메라를 옆으로 돌리고 비스듬히 내려다보며 줄기가 수직으로 서 있는지 확인합니다. 가까운 줄기가 먼 잎에 가려지지 않고 잎 사이로 뒤쪽 나무가 보이는지 확인해 주십시오.',
  refs:[
   ['Godot: SpriteBase3D 빌보드·alpha_cut·그림자 (영어)','https://docs.godotengine.org/en/stable/classes/class_spritebase3d.html'],
   ['Godot: StandardMaterial3D Y-Billboard와 Alpha Scissor (영어)','https://docs.godotengine.org/en/stable/tutorials/3d/standard_material_3d.html'],
   ['Godot: Sprite3D 클래스 문서 (영어)','https://docs.godotengine.org/en/stable/classes/class_sprite3d.html'],
   ['Three.js: Sprite 중심점과 기본 동작 (영어)','https://threejs.org/docs/pages/Sprite.html'],
   ['Three.js: SpriteMaterial 투명 기본값과 크기 감쇠 (영어)','https://threejs.org/docs/pages/SpriteMaterial.html'],
   ['Three.js: Material alphaTest와 depthWrite (영어)','https://threejs.org/docs/pages/Material.html']
  ],
  next:['depth','parallax','topdown']
 }
}

export const extras = {
 introgenre:{
  kind:'concept',
  depth:'B',
  quick:{scene:'주제를 첫 게임 규칙으로 옮길 때',decide:'가장 자주 반복할 핵심 동사 1개',myth:'화려한 배경이 장르를 정한다는 생각'},
  panel:{
   title:'같은 지도에서 장르를 바꾸는 행동',
   rail:'동사별 비교',
   intro:'플레이어가 무엇을 해야 이기는지 정하고 첫 판에서 시험할 장면을 고릅니다.',
   cols:['핵심 동사','가까운 장르','첫 판에서 해 볼 일'],
   rows:[
    ['뛰어넘기','플랫포머','발판 끝에서 뛰어 다음 발판에 착지합니다.'],
    ['조준해 쏘기','슈터','기본 무기로 움직이는 표적을 맞힙니다.'],
    ['길 옆에 놓기','타워 디펜스','출구와 모퉁이 중 어느 자리에 놓아야 적을 막을 수 있는지 비교합니다.'],
    ['칸에 말 두기','전략','같은 말의 위치만 바꿔 지킬 수 있는 칸을 비교합니다.'],
    ['조각 옮기기','퍼즐','길을 막은 조각을 어느 순서로 밀어야 출구가 열리는지 찾습니다.']
   ]
  },
  traps:[
   {
    symptom:'상점을 끄자 표적이 보여도 한 발도 쏠 수 없습니다',
    cause:'첫 무기를 상점에서 사야만 발사할 수 있게 만들었습니다.',
    fix:'시작할 때 기본 무기를 지급하고 상점에서는 다른 무기만 고르게 합니다.',
    verify:'상점을 끄고 새 판을 시작해 기본 무기로 표적을 맞힐 수 있는지 봅니다.'
   },
   {
    symptom:'길이 달라져도 같은 칸에 포탑을 놓으면 늘 적을 막습니다',
    cause:'포탑의 사거리가 넓어 그 칸에서 모든 길을 지킬 수 있습니다.',
    fix:'두 길이 갈라지는 곳에서 한쪽 길에만 닿도록 사거리를 줄입니다.',
    verify:'같은 자리에 놓고 길만 바꿔 봅니다. 다른 길로 온 적이 통과하면 포탑을 옮겨 다시 막아 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 loop:{
  kind:'concept',
  depth:'A',
  quick:{scene:'한 번 해 보고 끝나는 규칙을 고칠 때',decide:'결과가 바꿀 다음 선택과 상황',myth:'점수만 키우면 계속 재미있다는 오해'},
  panel:{
   title:'루프, 아크, 실행 게임 루프의 차이',
   rail:'구조 비교',
   intro:'비슷하게 들리는 세 개념은 반복하는 대상과 설계 목적이 서로 다릅니다.',
   cols:['구분','무엇이 반복되는가','수업 게임에서의 쓰임'],
   rows:[
    ['핵심 루프','행동·시뮬레이션·피드백·모델링 고리가 **다음 선택**을 바꿉니다.','시도 결과를 보고 다음 이동 경로를 다시 고를 때 씁니다.'],
    ['아크','같은 행동을 반복하도록 설계하지 않은 흐름입니다.','도입 이야기나 한 번 풀고 넘어가는 1회성 퀴즈에 맞습니다.'],
    ['실행 루프','기본 예제는 입력 처리, 상태 갱신, 그리기를 반복합니다.','AI 요청 시 **규칙 순환**과 섞이지 않게 단계를 풀어 적습니다.']
   ]
  },
  clinic:{
   title:'핵심 루프를 부탁할 때 빠지는 고리',
   mode:'request',
   cases:[
    {
     label:'점수만 오르는 규칙',
     bad:'재미있는 핵심 게임 루프를 만들어 주십시오. 점수도 계속 올라가게 해 주십시오.',
     bugs:['화면만 갱신하거나 점수만 올라가고 다음 행동은 그대로일 수 있습니다.'],
     good:'방향키로 별을 모으는 게임을 만들어 주십시오. 별을 주울 때마다 수집 칸을 채우고 다음 별은 걸어서 닿을 수 있는 빈칸에 둡니다. 별 3개를 모으면 이동 속도 증가와 수집 거리 증가 중 하나만 고르게 합니다. 선택하면 수집 칸을 비우고 다음 선택까지 그 효과만 적용합니다. 같은 출발점에서 두 보상을 각각 골라 이동 시간과 별을 주울 수 있는 거리를 비교해 주십시오.',
     verify:['별 3개를 모아 보상을 고르면 수집 칸이 비고 다시 채워지는지 봅니다.','속도를 고르면 같은 거리를 더 빨리 가고, 수집 거리를 고르면 더 멀리서도 별을 줍는지 봅니다.'],
     whyTitle:'왜 보상의 차이를 적습니까?',
     whyBody:'두 선택이 이동 시간과 수집 거리에 각각 어떤 영향을 주는지 같은 장면에서 비교할 수 있습니다.'
    },
    {
     label:'스토리 10단계 요청',
     bad:'스토리 10단계를 만들어서 학생들이 끝까지 재미있게 하게 해 주십시오.',
     bugs:['이야기의 길이만 정하면 다음 도전에 반영할 선택이 빠질 수 있습니다.'],
     good:'포탑 하나로 시작해 적의 공격을 세 차례 막는 게임을 만들어 주십시오. 첫째와 둘째 공격을 막을 때마다 동전 하나를 지급합니다. 다음 공격 전 동전을 써서 빈자리에 포탑을 추가하거나 기존 포탑의 공격력을 올리게 합니다. 하나를 고르면 다른 쪽은 잠그고 다음 공격을 시작합니다. 셋째 공격을 막으면 승리합니다.',
     verify:['두 선택을 각각 시험해 포탑 수와 공격력 중 고른 값만 바뀌는지 확인합니다.','동전 하나로 두 번 살 수 없고 마지막에는 구매 창 없이 끝나는지 봅니다.'],
     whyTitle:'왜 마지막 공격을 따로 적습니까?',
     whyBody:'다음 공격이 있을 때만 보상을 쓰게 해야 마지막에 쓸 곳 없는 동전을 받지 않습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'동전 수만 올리고 포탑을 사거나 강화하는 규칙을 연결하지 않았습니다.',
    fix:'공격을 막으면 동전을 지급하고 다음 공격 전에 설치와 강화 중 하나에 쓰게 합니다.',
    verify:'같은 배치에서 각각 선택해 동전이 차감되고 포탑 수나 공격력이 달라지는지 봅니다.'
   },
   {
    cause:'수집 수는 바뀌지만 화면에 수집 결과가 표시되지 않습니다.',
    fix:'별을 주운 즉시 그 별을 지우고 수집 칸을 하나 채웁니다.',
    verify:'소리를 끄고 별을 주워도 학생이 방금 주운 별과 남은 수를 말할 수 있는지 봅니다.'
   },
   {
    cause:'입력 처리와 화면 갱신을 반복하는 실행 루프만 요청하고 플레이어의 다음 선택을 적지 않았습니다.',
    fix:'기본 예제의 `processInput`, `update`, `render` 외에 별을 모아 보상을 고르는 규칙을 요청합니다.',
    verify:'별을 모은 뒤 고른 보상이 실제 이동 속도나 수집 거리를 바꾸는지 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 platformer:{
  kind:'concept',
  depth:'B',
  quick:{scene:'발판 간격과 점프 시점이 핵심일 때',decide:'목표 높이, 정점 시간, 최대 낙하 속도',myth:'중력 숫자만 키우면 조작감이 좋다는 생각'},
  observe:[
   {control:'장면 이동',see:'막대를 끝부분으로 옮기면 캐릭터가 왼쪽 돌 발판 끝을 지나 뛰어오릅니다. 발판 가장자리에서 푸른 반원이 퍼집니다.'}
  ],
  panel:{
   title:'점프 높이와 이동 거리를 바꾸는 값',
   rail:'물리 수치',
   intro:'공개 소스의 숫자는 화면 해상도와 좌표 단위가 다르므로 비율과 항목 구성을 참고합니다.',
   cols:['기준','이동·점프 상수','수업 게임에서 챙길 점'],
   rows:[
    ['Godot 데모','이동 300 · 가속 1800 · 점프 -725 · 최대 낙하 700','상승 중 버튼을 놓으면 수직 속도에 **0.6배**를 곱해 높이를 줄입니다.'],
    ['Celeste','320×180 기준 이동 90 · 중력 900 · 일반 낙하 상한 160','공중 가속 0.65배, 점프 유예 **0.1초**, 모서리 보정 최대 4픽셀입니다.'],
    ['GMTK 역산식','위가 양수일 때 `-2 × 높이 ÷ 정점 시간²`','발판 높이를 타일 단위로 먼저 정해 **레벨과 물리**를 맞춥니다.'],
    ['Godot 경사면','기본 바닥 한계각 45도','바닥에서만 점프하도록 했다면 가파른 비탈에서 바닥으로 판정되는지 봅니다.']
   ]
  },
  traps:[
   {
    symptom:'발판 위에서 점프한 뒤 공중에서 또 뛸 수 있습니다',
    cause:'Godot 데모는 바닥에서 추가 점프를 충전하고 공중에서 한 번 쓸 수 있게 합니다.',
    fix:'점프를 한 번만 허용하려면 `try_jump()`에서 공중 점프 분기를 빼고 바닥에서만 뛰게 합니다.',
    verify:'발판 위에서 뛴 뒤 공중에서 다시 눌러도 올라가지 않고 착지하면 다시 뛰는지 봅니다.'
   },
   {
    symptom:'발판을 다 깔아 둔 뒤 중력을 고쳤더니 넘어가지 못하는 구간이 생겼습니다',
    cause:'중력을 바꿔 점프 높이나 공중에 머무는 시간이 달라졌습니다.',
    fix:'출발 지점과 달리는 속도를 고정하고 점프 높이와 정점 시간을 다시 맞춥니다. 그래도 짧으면 착지 발판을 당깁니다.',
    verify:'추가 점프를 끄고 막혔던 구간에서 한 번 뛰어 다음 발판 위에 서는지 확인합니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 racing:{
  kind:'concept',
  depth:'C',
  quick:{scene:'속도·조향·이탈 감속으로 기록 단축',decide:'속도 비례 조향, 도로 밖 감속, 보정 유무',myth:'상대가 항상 따라잡아야 재밌다는 생각'},
  scope:'짧은 트랙에서 조향과 도로 이탈이 한 바퀴 기록에 미치는 영향을 비교할 때 읽습니다.',
  observe:[
   {control:'장면 이동',see:'시간 막대를 오른쪽으로 밀어 커브 구간에 멈추면 먼 산과 도로 중심이 옆으로 밀리고, 바깥쪽 화살표 표지와 바닥 타이어 자국이 바뀝니다.'}
  ],
  traps:[
   {
    symptom:'고속으로 도로를 벗어나도 도로 안과 속도 변화가 같습니다',
    cause:'도로 밖인지 확인했지만 `offRoadLimit`을 넘을 때 적용할 추가 감속이 빠졌습니다.',
    fix:'좌우 위치가 -1 미만이거나 1을 넘고 속도가 최고 속도의 1/4을 넘으면 `offRoadDecel`에 경과 시간을 곱해 속도에 더합니다.',
    verify:'같은 고속에서 같은 키를 누른 채 곧은 도로 안팎의 속도 변화를 비교합니다. 기준 속도 이하에서는 추가 감속이 없어야 합니다.'
   },
   {
    symptom:'꼴찌 차를 세우면 앞서가던 상대 차까지 멈춥니다',
    cause:'뒤처진 차와 거리가 벌어질수록 앞차의 속도를 정지할 때까지 낮춥니다.',
    fix:'상대 차가 있는 판에서 거리 차이에 따른 감속을 끄고 정해 둔 속도로 달리게 합니다.',
    verify:'꼴찌 차를 멈추고도 앞차가 계속 달려 두 차의 간격이 벌어지는지 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 rhythm:{
  kind:'concept',
  depth:'B',
  quick:{scene:'음악 박자와 입력 시점을 맞출 때',decide:'판정 창(ms), 오디오 시계, 지연 오프셋',myth:'프레임 간격 누적으로 박자를 맞춘다는 오해'},
  observe:[
   {control:'장면 이동',see:'막대를 천천히 옮기면 노트가 판정선에 닿을 때 해당 칸이 밝아지고 고리가 퍼집니다. 소리는 나오지 않습니다.'}
  ],
  panel:{
   title:'리듬 게임의 판정 창 수치와 시계·지연 보정 기준',
   rail:'판정과 동기화',
   intro:'판정 창은 StepMania 소스의 기본값입니다. 오른쪽은 직접 적용해 볼 예시입니다.',
   cols:['항목','공개 수치와 API','수업 게임 적용'],
   rows:[
    ['판정 창','StepMania: W1 ±22.5ms · W2 **±45ms** · W3 ±90ms · W4 ±135ms · W5 ±180ms','절대 오차 45ms 이하는 Perfect, 45ms 초과 90ms 이하는 Good입니다. 늦은 쪽 한계를 넘기면 Miss입니다.'],
    ['기준 시계','웹 `AudioContext.currentTime` · Unity `AudioSettings.dspTime`','웹 메트로놈 예제에서는 25ms 간격으로 다음 **100ms**의 소리를 예약합니다.'],
    ['시작 지연','Godot의 `get_time_to_next_mix()`와 `get_output_latency()`의 합','재생 요청 뒤 소리가 나오기까지 걸리는 시간을 추정합니다.']
   ]
  },
  traps:[
   {
    symptom:'화면이 잠시 끊긴 뒤 노트가 음악보다 계속 늦게 도착합니다',
    cause:'그린 횟수에 따라 노트를 일정한 거리씩 옮겨 빠진 화면만큼 이동량이 줄었습니다.',
    fix:'매번 `AudioContext.currentTime`에서 예약한 곡 시작 시각을 빼고 그 시각에 맞는 위치를 그립니다.',
    verify:'창 크기를 바꾼 뒤 같은 박자에서 멈춰 봅니다. 이전보다 노트가 계속 뒤처지는지 비교합니다.'
   },
   {
    symptom:'출력 장치를 바꾸면 같은 곡에서 늦음 표시가 한쪽으로 쏠립니다',
    cause:'출력 지연이 장치에 따라 달라질 수 있습니다. 같은 곡에서 장치만 바꾸어 비교합니다.',
    fix:'늦은 입력을 양수로 표시합니다. 밀리초로 환산한 입력 오차에서 사용자가 정한 보정값을 한 번만 뺍니다.',
    verify:'같은 입력 기록에 양의 보정값을 더 주면 표시 오차가 그만큼 줄어드는지 봅니다. 실제로 다시 눌러 쏠림도 줄었는지 살핍니다.'
   },
   {
    symptom:'소리를 빨리 나오게 하려고 오디오 버퍼를 최소로 줄였더니 음악이 지지직 끊깁니다',
    cause:'버퍼가 작아지면 소리를 섞는 작업이 제때 끝나지 않아 소리가 끊길 수 있습니다.',
    fix:'버퍼를 이전 설정으로 돌리고 출력 지연은 따로 보정합니다.',
    verify:'같은 구간을 다시 들어 끊김이 사라졌는지 확인합니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 shooter:{
  kind:'concept',
  depth:'B',
  quick:{scene:'실시간 탄막 회피와 조준 명중 설계',decide:'중심 피탄 크기, 탄환 풀, 조준 보정',myth:'기체 그림 크기대로 판정해야 공정하다는 오해'},
  observe:[
   {control:'장면 이동',see:'탄환이 기체 가까이 지나갈 때 중앙의 작은 마름모를 둘러싼 고리가 밝고 굵어집니다.'}
  ],
  panel:{
   title:'슈터 구현에서 확인할 판정·가시성·조준 기준',
   rail:'핵심 기준',
   intro:'피해를 판정할 범위와 화면에 보이는 표시가 일치하는지 확인합니다.',
   cols:['영역','공개 기준과 원리','직접 확인할 장면'],
   rows:[
    ['피탄 판정','플레이어 중심을 그림보다 작게 두고 **경계 표식**을 드러냅니다.','날개에만 닿을 때와 중심 원에 닿을 때의 피해를 비교합니다.'],
    ['탄환 가시성','적 탄환은 폭발·아이템보다 맨 위에, 어두운 배경과 **높은 대비**로 그립니다.','폭발이 일어난 곳을 지나는 탄환을 눈으로 따라가 봅니다.'],
    ['탄환 재사용','Godot 데모는 탄환 500발을 속도 20부터 80 사이로 움직입니다.','왼쪽을 벗어난 탄환은 속도를 유지한 채 오른쪽에서 돌아옵니다.'],
    ['조준 보정','표적을 따라가도록 입력을 보정합니다.','나란히 선 적 사이로 조준선을 옮겨 봅니다.']
   ]
  },
  traps:[
   {
    symptom:'폭발이 일어날 때마다 적 탄환이 사라졌다 다시 보입니다',
    cause:'탄환을 그린 뒤 불투명한 폭발 그림을 덮었습니다.',
    fix:'폭발과 아이템을 먼저 그리고 그 위에 적 탄환을 그립니다.',
    verify:'같은 위치에서 폭발을 켜고 꺼도 탄환이 지나가는 길이 계속 보이는지 확인합니다.'
   },
   {
    symptom:'자동 조준 보정을 켰더니 지나치려는 적 위에서 조준선이 붙잡혀 뒤쪽 표적을 못 맞힙니다',
    cause:'지나가려는 적을 추적할 표적으로 잘못 골라 입력을 보정했습니다.',
    fix:'조준 보정을 끄고 같은 동작을 해 봅니다. 걸림이 사라지면 강도를 낮추거나 끌 수 있게 합니다.',
    verify:'적이 둘 나란히 있을 때 앞 적을 지나 뒤 적을 겨누어도 조준선이 멈추지 않는지 시험합니다.'
   },
   {
    symptom:'다시 꺼낸 탄환이 이전 발사 방향으로 날아갑니다',
    cause:'탄환을 다시 쓸 때 이전 속도를 그대로 두었습니다.',
    fix:'발사할 때마다 위치와 속도, 수명과 충돌 상태를 새로 지정합니다.',
    verify:'탄환 하나만 두고 오른쪽으로 쏜 뒤 회수합니다. 같은 탄환을 왼쪽으로 쏘면 왼쪽으로 가는지 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 roguelike:{
  kind:'concept',
  depth:'C',
  quick:{scene:'짧은 판에서 매번 다른 조합 실험',decide:'패배 뒤 초기화할 범위와 능력 조합',myth:'베를린 9요소를 다 넣어야 한다는 오해'},
  scope:'패배 후 첫 방으로 돌아가 다른 경로나 능력 조합을 시험할 때 읽습니다.',
  observe:[
   {control:'장면 이동',see:'탐험가가 먼저 움직이고 뒤이어 적이 움직입니다. 막대를 천천히 옮겨 탐험가의 위치에 따라 기둥 뒤 그림자의 방향이 어떻게 달라지는지 봅니다.'}
  ],
  traps:[
   {
    symptom:'길 하나가 막히면 출구로 갈 다른 길이 없습니다',
    cause:'모든 방을 연결하는 데 꼭 필요한 통로만 남겼습니다.',
    fix:'막힌 통로의 양쪽 구역을 다른 길로도 연결합니다.',
    verify:'같은 지도에서 해당 통로를 잠시 막고 시작 방에서 출구까지 다른 경로로 갈 수 있는지 확인합니다.'
   },
   {
    symptom:'보상을 골라도 공격력 숫자만 올라가서 첫 판과 두 번째 판의 싸움이 똑같습니다',
    cause:'보상은 공격력만 바꾸고 적이 움직이는 차례에는 영향을 주지 않습니다.',
    fix:'적을 한 차례 멈추는 빙결과 이어서 쓸 수 있는 빠른 공격을 넣습니다.',
    verify:'같은 적 앞에서 빙결을 쓴 경우에만 적이 한 차례 멈추고 그 사이에 공격할 수 있는지 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 defense:{
  kind:'concept',
  depth:'B',
  quick:{scene:'경로 위 사거리 중첩과 자원 투자 설계',decide:'사거리 안의 명중 횟수와 설치 비용',myth:'포탑 종류가 많을수록 전략이 깊다는 오해'},
  observe:[
   {control:'장면 이동',see:'얼음 포탑의 원 안으로 들어온 적은 몸이 푸르게 바뀌고 둘레에 빛이 생깁니다. 원을 벗어나면 붉은색으로 돌아옵니다.'}
  ],
  panel:{
   title:'포탑의 피해와 보상을 정하는 기준',
   rail:'균형 수치',
   intro:'공개 개발 사례의 수식과 Mindustry·Defender\'s Quest 기준을 수업용으로 줄였습니다.',
   cols:['항목','공개 사례 수치','수업에서 확인할 점'],
   rows:[
    ['기본 전투식','Goal Defense에서 3.25칸 ÷ 초당 0.8칸 = 4.0625초','처음 맞는 시점과 간격을 정하고 8발이 모두 맞으면 피해는 8×10=80입니다.'],
    ['경제 주기','Goal Defense: **1~2웨이브**마다 배치·강화, 클리어 시 필드 60~70%','지난 공격의 보상과 잔액을 더해 다음 포탑을 살 수 있는지 봅니다.'],
    ['포탑과 탄약','Mindustry의 `duo`는 구리 35개로 짓습니다. 구리탄 피해는 9, 흑연탄 피해는 18입니다.','흑연탄은 재장전 배율도 0.8로 다릅니다. 같은 시간에 몇 발이 맞는지 비교합니다.'],
    ['시간·화면','Defender\'s Quest: 한 화면 맵, 일시 정지 배치, **1/4배~4배속**','고정 경로 한 화면에 일시 정지 배치와 1배·2배속만 붙입니다.']
   ]
  },
  traps:[
   {
    symptom:'포탑을 놓자 이미 들어온 적이 막다른 길에 멈춥니다',
    cause:'입구에서 출구까지의 길만 확인해 포탑 뒤에 남은 적이 갇혔습니다.',
    fix:'놓을 칸을 임시로 막고 기지에서 갈 수 있는 칸을 표시합니다. 입구와 모든 적의 칸이 표시될 때만 설치하고 비용을 뺍니다.',
    verify:'입구에 우회로가 있어도 적 하나가 갇히면 설치가 취소되고 돈이 그대로인지 봅니다.'
   },
   {
    symptom:'첫 공격을 다 막아도 다음 공격 전에 포탑을 살 돈이 모자랍니다',
    cause:'첫 공격 후 잔액에 보상을 더한 금액이 포탑 가격보다 적습니다.',
    fix:'첫 승리 뒤 추가 배치를 의도했다면 부족한 금액만큼 보상을 올리거나 가격을 낮춥니다.',
    verify:'첫 공격 직후 새 포탑을 사 보고 잔액에서 표시한 가격만큼만 빠지는지 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 strategy:{
  kind:'concept',
  depth:'B',
  quick:{scene:'턴마다 위치와 행동 순서를 고를 때',decide:'턴 단계, 적 예고 공개, 지형 이동 비용',myth:'정보를 숨겨야 전략이 깊다는 생각'},
  observe:[
   {
    control:'장면 이동',
    see:'초반 구간에서 파란 유닛의 이동 가능 칸과 장애물 우회 경로를 먼저 확인한 뒤, 막대를 중간과 후반으로 넘기면 아군 공격에 이어 붉은 적 턴 반격으로 차례가 바뀝니다.'
   }
  ],
  clinic:{
   title:'턴을 넘기기 전에 확인할 규칙',
   mode:'request',
   cases:[
    {
     label:'턴 순서와 정보 공개',
     bad:'턴제 전략 게임을 만들어 주십시오. 적 AI가 알아서 싸우게 해 주십시오.',
     bugs:['적을 밀었는데도 처음 표시한 건물에 피해가 갈 수 있습니다.','경로를 살펴보기만 해도 행동력이 줄어들 수 있습니다.'],
     good:'적이 바라보는 방향의 바로 앞 칸에 공격 예고 화살표를 그립니다. 아군이 이동해 적을 빈칸으로 한 칸 밀면 적의 방향은 유지하고 새 위치에서 예고를 갱신합니다. 턴 종료 시 마지막으로 표시한 칸만 공격합니다. 아군의 이동을 확정하기 전에는 경로만 표시하고, 취소하면 위치와 행동력을 유지한 채 표시를 지워 주십시오.',
     verify:['건물을 향한 적을 옆으로 밀면 화살표가 이동하고 원래 건물이 안전한지 봅니다.','이동을 취소하면 표시가 지워지고 위치와 행동력이 그대로인지 봅니다.'],
     whyTitle:'왜 적의 공격을 미리 보여 줍니까?',
     whyBody:'적을 밀기 전과 후에 위험 칸을 비교하면 어떤 행동이 건물을 지켰는지 설명할 수 있습니다.'
    },
    {
     label:'지형 이동 비용',
     bad:'유닛은 3칸 이동하고, 숲은 느리게 지나가게 해 주십시오.',
     bugs:['칸 수만 세면 숲을 지난 뒤 남은 이동력이 실제보다 크게 표시될 수 있습니다.'],
     good:'상하좌우로만 이동하고 시작 칸은 무료입니다. 이동력은 3이며 들어가는 칸마다 평지는 1, 숲은 2를 씁니다. 장애물과 다른 유닛은 통과할 수 없습니다. 다익스트라 탐색으로 최소 비용이 3 이하인 칸만 표시합니다. 선택한 경로의 비용을 미리 보여 주고 확정할 때만 그 비용을 한 번 빼 주십시오.',
     verify:['외길에서 숲 다음 평지까지 비용이 3이고 그다음 평지는 선택할 수 없는지 봅니다.','이동을 확정하면 남은 이동력이 0인지 봅니다.'],
     whyTitle:'왜 숲에 다익스트라 탐색이 필요합니까?',
     whyBody:'단순 칸 수 탐색은 **지형 가중치**를 반영하지 못합니다. 누적 비용이 이동력 이하인 칸만 골라야 화면 표시와 실제 이동이 일치합니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'숲 칸의 이동 비용을 2로 올렸는데도 유닛이 닿을 수 없는 칸까지 이동 가능 범위로 표시됩니다',
    cause:'어떤 지형을 지나든 지나간 칸 수만 세고 있습니다.',
    fix:'각 칸까지 드는 최소 이동 비용을 계산해 남은 이동력 이하인 칸만 표시합니다.',
    verify:'이동력 3으로 숲과 평지가 이어진 외길을 따라갑니다. 숲에 2, 평지에 1을 써서 그다음 칸은 표시되지 않아야 합니다.'
   },
   {
    symptom:'건물 사이에 들어간 적을 밀면 어느 쪽이든 건물에 부딪힙니다',
    cause:'아군이 접근할 수 있는 방향에서 밀면 적이 도착할 칸을 건물이 차지하고 있습니다.',
    fix:'건물 하나를 옮겨 아군이 접근할 칸과 적이 밀려날 빈칸을 함께 확보합니다.',
    verify:'문제가 된 칸에 적을 다시 놓고 아군이 접근해 건물에 부딪히지 않도록 밀 수 있는지 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 puzzle:{
  kind:'concept',
  depth:'A',
  quick:{scene:'논리 순서와 규칙 발견이 핵심일 때',decide:'3단계 도입 순서, 되돌리기, 풀이 검사',myth:'조각이 많을수록 좋은 퍼즐이라는 오해'},
  observe:[
   {
    control:'장면 이동',
    see:'시간 막대를 앞에서 뒤로 천천히 훑으면 첫 교환으로 파란 조각 4개가 사라진 뒤 위 조각이 떨어져 세로 3개 자동 연쇄가 이어지고, 끝부분에서 원래 판으로 돌아갑니다.'
   }
  ],
  panel:{
   title:'상자 밀기 퍼즐을 세 판으로 나누는 예',
   rail:'3단계 설계',
   intro:'규칙을 한꺼번에 설명하지 않고 단계마다 배울 점 1가지와 확인 조건을 나눕니다.',
   cols:['단계','배치 원칙','통과 확인'],
   rows:[
    ['1단계 도입','외길에 상자 하나와 목표를 나란히 놓습니다.','별도 설명 없이 어느 쪽으로 밀어야 하는지 짚어 봅니다.'],
    ['2단계 제약','모서리 막힘이나 각도 전환 같은 **실패 상태 1가지**를 체험하게 합니다.','막혔을 때 Z로 직전 수로 돌아가 다시 시도합니다.'],
    ['3단계 조합','상자 둘을 놓고 어느 쪽부터 밀어야 길이 남는지 묻습니다.','찾아낸 순서를 첫 배치부터 재생해 두 상자가 제자리에 도착하는지 봅니다.']
   ]
  },
  clinic:{
   title:'상자 밀기와 조각 맞추기에서 확인할 규칙',
   mode:'request',
   cases:[
    {
     label:'상자 밀기 3단계',
     bad:'재미있는 상자 밀기 퍼즐 게임을 5단계 만들어 주십시오.',
     bugs:['첫 판부터 밀기 순서가 복잡하면 규칙을 알기 어렵습니다.','상자 위치만 비교하면 같은 배치에서 플레이어가 다른 쪽에 서야 풀리는 수를 놓칠 수 있습니다.'],
     good:'상하좌우로 움직이며 상자를 한 번에 하나만 미는 퍼즐을 만들어 주십시오. 외길에서 밀기, 막힌 모서리 피하기, 상자 둘의 순서 정하기로 세 판을 구성합니다. 상자와 같은 도형의 목표에 모두 올려야 이깁니다. 이동 전 상태를 저장해 Z는 한 수 전으로, R은 첫 배치로 되돌립니다. 한 칸 이동을 한 수로 세고 플레이어와 각 상자의 위치를 기록하는 너비 우선 탐색으로 각 판의 최단 수순을 출력합니다. 첫 배치에서 그대로 재생해 승리하는지 확인하고 탐색 중단은 미확인으로 표시해 주십시오.',
     verify:['세 판의 수순을 처음부터 따라 하며 같은 도형끼리 맞는지 봅니다.','흑백으로도 짝을 구별할 수 있고 첫 이동 뒤 Z를 누르면 첫 배치로 돌아가는지 봅니다.'],
     whyTitle:'왜 BFS 검사와 도형 표시를 함께 적습니까?',
     whyBody:'도형이 다른 상자는 자리를 맞바꾸면 결과가 달라집니다. 풀이 검사기도 상자별 도형과 위치를 구분해야 실제 승리 조건에 맞는 답을 찾습니다.'
    },
    {
     label:'매치3 연쇄 처리',
     bad:'조각 두 개를 바꾸면 같은 색 3개가 사라지고 위에서 떨어지게 해 주십시오.',
     bugs:['낙하 도중 두 번째 교환이 들어와 그림과 실제 칸이 달라질 수 있습니다.','더는 맞출 방법이 없는데도 새 입력만 기다릴 수 있습니다.'],
     good:'색과 모양이 다른 조각으로 가로나 세로로 같은 종류 세 개 이상을 맞추는 퍼즐을 만들어 주십시오. 첫 판 정리부터 입력을 잠급니다. 이웃한 두 조각을 바꾸기 직전의 판을 저장합니다. 맞는 줄이 없으면 원위치로 돌리고 기록을 버립니다. 맞으면 제거와 낙하, 채우기를 반복하고 연쇄 전체를 한 수로 되돌릴 수 있게 합니다. 가능한 교환이 없으면 판을 다시 섞습니다. 맞은 줄이 없고 가능한 교환이 남은 것을 확인한 뒤에만 입력을 받습니다. 섞기가 계속 실패하면 풀 수 있는 예비 판을 씁니다.',
     verify:['조각이 떨어질 때 연달아 눌러도 새 교환이 시작되지 않고 한 번 되돌리면 처음 교환하기 전으로 돌아가는지 봅니다.','가능한 교환이 없는 판을 넣어 다시 섞인 뒤 실제로 한 줄을 맞출 수 있는지 봅니다.'],
     whyTitle:'왜 연쇄가 끝난 뒤에만 입력을 풉니까?',
     whyBody:'중간에 새 교환이 끼어들면 배열 좌표와 애니메이션 위치가 갈라집니다. **한 번의 연쇄 전체**를 입력 잠금과 되돌리기 단위로 묶어야 안전합니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'이전 교환의 낙하가 끝나기 전에 새 선택을 받았습니다.',
    fix:'첫 판을 채울 때와 교환을 시작할 때 입력을 막습니다. 무효 교환이 되돌아오거나 마지막 연쇄가 끝난 뒤에만 잠금을 풉니다.',
    verify:'첫 판의 낙하, 교환 취소, 연쇄 도중에 눌러 봅니다. 판이 멈춘 뒤에만 새 선택이 되는지 확인합니다.'
   },
   {
    cause:'옮긴 뒤의 배치만 저장해 첫 이동 전의 상태가 남지 않았습니다.',
    fix:'유효한 이동을 하기 전에 플레이어와 상자 위치, 이동 수를 함께 저장합니다. PuzzleScript에서는 `noundo` 설정이 없는지도 봅니다.',
    verify:'첫 수에 막히는 판에서 Z로 첫 배치와 이동 수를 복원하고, 다른 수를 둔 뒤 R로 재시작해 봅니다.'
   },
   {
    cause:'목표로 통하는 마지막 길이 막혔거나 상자 뒤에 설 자리가 사라졌습니다.',
    fix:'상자와 플레이어가 지나갈 칸을 다시 열고 판을 처음부터 불러와 Solve 또는 F9로 찾은 순서를 직접 따라 합니다.',
    verify:'수정한 판에서 최종 승리가 되는지 봅니다. 검사 도중 멈춘 경우는 미확인으로 남깁니다.'
   },
   {
    cause:'처음부터 여러 상자와 갈림길이 보여 어느 것부터 시험할지 알기 어렵습니다.',
    fix:'첫 판에서는 외길에 상자 하나와 목표만 두고 다음 판에서 갈림길을 더합니다.',
    verify:'처음 보는 학생에게 첫 판을 보여 주고 어느 방향으로 밀어야 하는지 스스로 찾는지 봅니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 topdown:{
  kind:'concept',
  depth:'B',
  quick:{scene:'길 찾기·교실 탐험 vs 점프 발판',decide:'중력 유무, 대각선 정규화, 충돌 위치',myth:'카메라 각도만 바꾼다고 조작이 맞지 않음'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'위에서',see:'거의 수직으로 내려다보아 길과 부두 배치는 뚜렷하지만 등대의 높이는 읽기 어렵습니다.'},
   {control:'사선',see:'시점을 비스듬히 기울이면 등대와 건물의 높이와 옆면이 함께 드러납니다.'},
   {control:'실시간 3D',see:'모형을 드래그하거나 방향키로 돌려 수직에 가까운 각도와 사선 각도에서 건물 가림 차이를 살핍니다.'}
  ],
  panel:{
   title:'탑다운과 횡스크롤의 조작·판정 차이',
   rail:'시점별 판정',
   intro:'같은 2D 캐릭터라도 시점에 따라 이동 규칙과 충돌 상자의 기준이 달라집니다.',
   cols:['설계 요소','탑다운','횡스크롤'],
   rows:[
    ['이동 입력','상하좌우 키를 조합해 8방향으로 움직입니다. 대각선 입력의 길이를 **1로 맞춥니다**.','좌우 이동에 점프 입력을 더하고 바닥 착지 여부를 확인합니다.'],
    ['중력과 경사','중력을 끄고 바닥·천장 구분 없이 사방을 벽으로 처리합니다.','중력을 아래로 적용합니다. Godot 지상 모드의 기본 바닥 경사 한계는 **45도**입니다.'],
    ['Godot 모드','`MOTION_MODE_FLOATING`은 모든 충돌을 벽으로 보고 미끄러지는 동안 속력을 유지합니다.','기본 `MOTION_MODE_GROUNDED`로 바닥·벽·천장 판정을 나눕니다.'],
    ['충돌체 위치','발과 밑동에서 충돌을 판정하고, 두 지점의 세로 위치로 가림 순서를 정합니다.','머리부터 발끝까지 감싸 천장 충돌과 발판 착지를 판정합니다.']
   ]
  },
  traps:[
   {
    symptom:'탑다운 캐릭터가 대각선으로 이동할 때만 유독 빨라집니다',
    cause:'오른쪽과 아래 입력을 그대로 더하면 벡터가 `(1, 1)`이 되어 길이가 **약 1.41배**로 늘어납니다.',
    fix:'속력을 곱하기 전에 `normalized()`로 길이를 1로 맞추거나 Godot의 `Input.get_vector()`를 사용합니다.',
    verify:'장애물 없는 곳에서 가로와 대각선으로 각각 1초간 움직여 출발점부터 도착점까지의 직선거리를 비교합니다.'
   },
   {
    symptom:'Godot 탑다운 게임에서 아래쪽 벽에 닿자 착지한 것으로 표시됩니다',
    cause:'`CharacterBody2D`의 기본값인 `MOTION_MODE_GROUNDED`가 남아 있어 위아래 접촉을 바닥과 천장으로 계산합니다.',
    fix:'`motion_mode`를 `MOTION_MODE_FLOATING`으로 설정하고 `move_and_slide()`로 이동합니다.',
    verify:'사방의 벽에 하나씩 부딪힌 직후 `is_on_wall()`만 참이고 `is_on_floor()`와 `is_on_ceiling()`은 거짓인지 봅니다.'
   },
   {
    symptom:'책상 뒤를 걸을 때 발과 책상 밑동 사이에 빈 공간이 있는데도 막힙니다',
    cause:'책상이나 캐릭터의 충돌 상자가 **그림 전체**를 감싸 바닥에서 떨어진 부분까지 막습니다.',
    fix:'캐릭터의 발과 책상 밑동에 충돌 상자를 맞춥니다. Phaser에서는 `body.setSize()`와 `body.setOffset()`을 씁니다.',
    verify:'충돌 상자 표시를 켜고 책상 뒤로 걸어갈 때 발밑만 책상 바닥에 닿는지 확인합니다.'
   }
  ]
 },
 projection:{
  kind:'concept',
  depth:'B',
  quick:{scene:'도형·지도 비교 vs 3D 거리감',decide:'투영 방식, FOV 기준 축, near 값',myth:'직교 카메라는 다가가도 커지지 않음'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'직교',see:'앞쪽 부두의 폭과 등대 뒤 나무의 높이를 눈여겨봅니다. 이어서 원근을 눌러 두 크기의 비율을 비교합니다.'},
   {control:'원근',see:'직교 그림과 비교하면 등대 뒤 나무에 비해 앞쪽 부두가 더 크게 보입니다.'},
   {control:'실시간 3D',see:'시점을 고정한 채 직교와 원근 버튼을 번갈아 눌러 크기 비율 변화만 비교합니다.'}
  ],
  clinic:{
   mode:'request',
   title:'투영과 시야각 요청 고치기',
   intro:'직교 카메라는 **좌우와 상하 경계**로 화면에 담을 범위를 정합니다. 원근 카메라처럼 `aspect`만 바꾸면 표시 영역과 비율이 어긋납니다.',
   cases:[
    {
     label:'직교 전환과 창 크기',
     bad:'Three.js 원근 카메라를 직교 카메라로 바꾸고 창 크기에 맞춰 aspect를 갱신합니다.',
     bugs:['`OrthographicCamera`에는 `aspect`가 없어 창이 넓어지면 섬과 원형 표지가 **옆으로 찌그러집니다**.','카메라를 가까이 옮겨도 물체 크기가 그대로이고, `updateProjectionMatrix()`가 빠지면 설정 변경이 반영되지 않습니다.'],
     good:'캔버스 표시 크기에 렌더러를 맞추고 직교 카메라의 세로 범위는 고정합니다. 세로 범위에 표시 너비와 높이의 비를 곱해 가로 범위를 구하고 중심에서 좌우로 절반씩 나눕니다. 화면과 평행한 원을 가운데에 놓고 zoom을 1에서 2로 바꾸는 버튼을 만듭니다. 경계나 zoom을 바꿀 때마다 updateProjectionMatrix()를 호출합니다.',
     verify:['창 폭을 바꿔도 원의 가로와 세로 지름이 같은지 확인합니다.','창 크기를 고정하고 `zoom`을 1에서 2로 올렸을 때 원의 지름이 2배가 되는지 봅니다.'],
     whyTitle:'왜 직교 카메라는 다가가도 커지지 않습니까?',
     whyBody:'직교 투영은 평행한 광선으로 장면을 투사해 거리에 따른 축소가 없습니다. 화면에 담기는 직사각형 범위(`left`~`right`, `top`~`bottom`)나 **`zoom` 배율**을 바꿔야 크기가 달라집니다.'
    },
    {
     label:'넓은 화면과 시야각',
     bad:'Godot 원근 카메라의 시야각을 가로 75도로 맞추려고 fov에 75를 넣습니다.',
     bugs:['기본 `keep_aspect`가 `KEEP_HEIGHT`여서 `fov` 75는 세로 각도로 적용되고, 16:9 화면에서는 **가로 약 107.51도**가 됩니다.','가로로 긴 화면일수록 좌우에 더 많은 물체가 보여 기기마다 보이는 구역이 달라집니다.'],
     good:'Godot Camera3D를 원근 투영으로 두고 keep_aspect를 KEEP_WIDTH로, fov를 75로 설정합니다. 카메라 위치와 방향을 고정하고 중앙에서 좌우로 각각 37.5도 떨어진 방향에 표식을 놓습니다. 화면비를 바꿔도 두 표식의 중심이 좌우 끝에 오게 합니다.',
     verify:['16:9에서 두 표식의 중심이 각각 화면 왼쪽 끝과 오른쪽 끝에 오는지 봅니다.','4:3으로 바꿔도 좌우 경계는 그대로이고 위아래로 더 넓게 보이는지 확인합니다.'],
     whyTitle:'왜 세로 시야각과 가로 시야각이 다릅니까?',
     whyBody:'화면이 가로로 길수록 같은 세로 각도 안에 더 넓은 가로 시야가 들어옵니다. 세로 75.0도일 때 4:3은 가로 약 91.31도지만, 21:9는 **약 121.63도**까지 벌어집니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'직교 카메라로 바꾼 뒤 창 크기를 늘리자 원형 표지가 타원으로 찌그러집니다',
    cause:'캔버스만 넓어지고 `OrthographicCamera`의 좌우 경계가 그대로라 그림이 옆으로 늘어났습니다.',
    fix:'렌더러를 캔버스 표시 크기에 맞춥니다. 직교 경계의 폭을 높이 × 표시 너비 ÷ 표시 높이로 다시 정하고 `updateProjectionMatrix()`를 부릅니다.',
    verify:'화면에 평행하게 놓은 원형 표지가 창을 늘렸다 줄여도 원으로 남는지 봅니다.'
   },
   {
    symptom:'Godot 원근 카메라의 near를 줄였더니 먼 벽에 붙인 장식이 깜박입니다',
    cause:'근평면을 0에 가깝게 내리면 깊이 계산 정밀도가 떨어져 **Z-fighting**이 늘어납니다.',
    fix:'가장 가까운 모형이 잘리지 않는 선에서 `near`를 올립니다. 장식과 벽이 같은 면에 포개졌다면 둘을 조금 떼어 놓습니다.',
    verify:'같은 경로로 카메라를 움직일 때 먼 장식이 깜박이지 않고 가까운 모형도 온전히 보이는지 확인합니다.'
   },
   {
    symptom:'Three.js에서 fov나 zoom 값을 바꿨는데 화면이 전혀 변하지 않습니다',
    cause:'투영 관련 속성을 고친 뒤 `updateProjectionMatrix()`를 호출하지 않았습니다.',
    fix:'원근에서는 `fov`나 `aspect`, 직교에서는 좌우와 상하 경계를 바꾼 뒤 `updateProjectionMatrix()`를 호출합니다. `zoom`을 바꾼 뒤에도 같은 함수를 부릅니다.',
    verify:'버튼으로 `zoom`이나 `fov`를 바꾼 직후 첫 프레임에서 시야 크기가 즉시 달라지는지 확인합니다.'
   }
  ]
 },
 iso:{
  kind:'concept',
  depth:'C',
  scope:'사각 배열의 계산 규칙을 유지하면서 2 대 1 마름모 격자와 건물 옆면을 함께 보여 줄 때 씁니다.',
  quick:{scene:'마을 배치·교실 지도·전략 보드',decide:'2:1 타일 비율, 변환식, 정렬 기준',myth:'2:1 타일은 수학적 등각 투영과 다름'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'등각',see:'등대 왼쪽 집에서 지붕 아래의 두 벽면과 부두의 모서리가 어느 방향으로 뻗는지 봅니다.'},
   {control:'위에서',see:'위에서 내려다보면 집의 벽면은 거의 보이지 않고 지붕과 길이 잘 보입니다.'},
   {control:'원근',see:'직교를 누른 뒤 원근으로 바꿉니다. 앞쪽 부두가 등대 뒤의 나무에 비해 얼마나 커지는지 살핍니다.'}
  ],
  panel:{
   title:'2 대 1 아이소메트릭 핵심 설정',
   rail:'핵심 설정',
   cols:['점검 대상','기준 규칙','놓치기 쉬운 보정'],
   rows:[
    ['타일 비율','가로와 세로 2 대 1(Unity 기본 `x=1, y=0.5`, 예: 128x64)','충돌과 길 찾기는 **사각 배열 좌표**에서 계산합니다.'],
    ['그림 원점','논리 원점은 마름모의 위쪽 꼭짓점입니다.','왼쪽 위 기준 그리기는 가로에서 절반 너비(**64**)를 뺍니다.'],
    ['정렬 모드','Unity에서 캐릭터가 타일 사이에 들어가려면 `Individual`을 씁니다.','`Isometric Z as Y`의 정렬 축 z는 셀 높이 × -0.5 - 0.01입니다. 높이가 0.5일 때 **-0.26**입니다.']
   ]
  },
  traps:[
   {
    symptom:'캐릭터가 아이소메트릭 건물 뒤로 걸어갔는데도 건물 앞에 겹쳐 보입니다',
    cause:'Unity의 기본 `Chunk` 모드는 타일을 묶어 그려 캐릭터가 서로 다른 깊이의 타일 사이에 들어갈 수 없습니다.',
    fix:'Unity의 일반 아이소메트릭 타일맵에서 캐릭터와 타일의 정렬 층과 순서 값을 맞춥니다. `Tilemap Renderer`의 `Mode`를 `Individual`로 바꿉니다. `Transparency Sort Mode`는 `Custom Axis`, `Transparency Sort Axis`는 `(0, 1, 0)`으로 둡니다.',
    verify:'캐릭터를 건물 앞쪽 칸과 뒤쪽 칸에 번갈아 세워 앞쪽에서는 캐릭터가, 뒤쪽에서는 건물이 가리는지 확인합니다.'
   },
   {
    symptom:'마우스로 마름모 타일을 클릭했는데 바로 옆 칸이 선택됩니다',
    cause:'카메라를 옮긴 뒤에도 예전 원점을 쓰거나 클릭 위치에서 **그림용 반 너비**를 한 번 더 뺐습니다.',
    fix:'이동만 하는 지도에서는 클릭 위치에서 현재 `(0, 0)` 칸의 위 꼭짓점 위치를 뺍니다. 그 차이를 바로 역변환해 두 좌표를 각각 내립니다.',
    verify:'지도를 옮기기 전후에 `(0, 0)`과 `(2, 1)` 칸의 네 꼭짓점 바로 안쪽을 눌러 같은 칸이 선택되는지 봅니다.'
   }
  ]
 },
 follow:{
  kind:'concept',
  depth:'B',
  quick:{scene:'넓은 횡스크롤·탑다운 지도 추적',decide:'데드존, 앞보기 전환 조건, 보간 속도',myth:'경계 제한이 offset 이동까지 막지 않음'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'장면 이동',see:'막대를 옮기면 파란 차량은 화면 아래 가운데 부근에 머물고, 굽이치는 도로와 먼 산줄기가 주행 방향에 맞춰 좌우로 이동합니다.'}
  ],
  panel:{
   title:'엔진별 카메라 추적 설정과 기본값',
   rail:'엔진 설정',
   intro:'데드존, 부드러운 보간, 앞보기, 경계 제한에 대응하는 공식 속성과 기본값입니다.',
   cols:['추적 요소','Godot Camera2D','Phaser · Unity Cinemachine'],
   rows:[
    ['데드존','`drag_horizontal_enabled`와 `drag_vertical_enabled`는 기본 `false`, 각 여백은 **0.2**','Phaser `setDeadzone(width, height)`로 중앙 여유 영역 지정'],
    ['부드러운 보간','`position_smoothing_enabled`를 켜면 `position_smoothing_speed`의 기본값은 **5.0**','Phaser `startFollow`의 `lerpX` 기본값은 1입니다. 0.1로 낮추면 느리게 따라옵니다.'],
    ['앞보기','`offset`으로 진행 방향 미리 이동(경계 넘김 주의)','Unity Cinemachine `Lookahead Time`으로 미래 위치 예측'],
    ['지도 경계','`limit_left`·`limit_right`로 이동 정지','Phaser `setBounds(x, y, width, height)`로 지도 밖 차단']
   ]
  },
  traps:[
   {
    symptom:'지도 끝 경계를 설정했는데 앞보기나 흔들림이 켜지면 바깥 빈 배경이 보입니다',
    cause:'Godot `Camera2D`의 `limit_left`·`limit_right`는 카메라 이동만 막고 **`offset`은 경계 바깥으로 화면을 밀어낼 수** 있습니다.',
    fix:'앞보기와 흔들림을 합친 뒤 화면 양쪽 끝이 지도 안에 남도록 `offset`을 제한합니다. 시야가 지도보다 넓으면 배경을 더 채웁니다.',
    verify:'캐릭터를 지도 왼쪽과 오른쪽 끝 벽에 붙인 채 방향 전환과 화면 흔들림을 일으켜 빈 배경이 나오는지 확인합니다.'
   },
   {
    symptom:'부드러운 추적을 켰더니 빠르게 달릴 때 캐릭터가 화면 끝에 몰립니다',
    cause:'Phaser에서 `lerpX`가 작으면 가로 추적이 늦어져 주인공이 화면 끝에 몰릴 수 있습니다.',
    fix:'`lerpX`를 1로 바꿔 문제가 사라지면 기존 값에서 조금씩 높입니다. 여전히 늦으면 가로 데드존을 줄여 봅니다.',
    verify:'최고 속도로 달릴 때 점프를 시작해야 하는 지점에 닿기 전에 다음 발판이 보이는지 확인합니다.'
   },
   {
    symptom:'부드러운 추적을 적용한 픽셀 아트에서 배경 타일 경계가 미세하게 떨립니다',
    cause:'Phaser에서 카메라 좌표에 소수점이 남으면 타일 경계가 픽셀 격자와 어긋날 수 있습니다.',
    fix:'확대 배율을 **정수**로 맞추고 `startFollow`의 두 번째 인수 `roundPixels`에 `true`를 넣습니다. 기존 보간 값은 유지합니다.',
    verify:'같은 정수 배율에서 같은 길을 천천히 걸으며 `roundPixels`만 껐다 켜 타일 경계의 반짝임을 비교합니다.'
   }
  ]
 },
 depth:{
  kind:'concept',
  depth:'B',
  quick:{scene:'나무·책상 앞뒤를 오가는 2D 장면',decide:'발밑 기준점, 중간 노드 설정, 층 번호',myth:'Y 정렬이 클릭 입력 순서까지 바꾸지 않음'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'나무 뒤',see:'주황색 말의 발이 나무 밑동보다 위에 있어 말을 먼저 그리고 나무를 나중에 그려 말의 일부가 가려집니다.'},
   {control:'나무 앞',see:'말의 발이 나무 밑동보다 아래로 내려가면 나무를 먼저 그리고 말을 나중에 그려 말이 줄기 앞에 보입니다.'}
  ],
  clinic:{
   mode:'request',
   title:'Y 정렬 요청 고치기',
   intro:'Y 정렬을 켜 달라는 말만 적으면 **기준점과 중간 폴더 설정**이 빠져 겹침 오류가 남습니다.',
   cases:[
    {
     label:'나무와 캐릭터 겹침',
     bad:'숲 장면의 캐릭터와 나무에 Y 정렬을 켜서 앞뒤가 자연스럽게 가려지게 합니다.',
     bugs:['`Center`로 정렬하면 작은 캐릭터의 발이 밑동보다 조금 위에 있어도 몸의 중심이 나무 중심보다 아래라서 앞에 보일 수 있습니다.','Godot에서 나무 묶음 폴더 노드의 `y_sort_enabled`가 꺼져 있으면 **숲 전체가 한꺼번에** 캐릭터 앞뒤로 튑니다.'],
     good:'캐릭터와 나무의 정렬 기준점을 발과 밑동에 맞춥니다. Godot에서는 그 자리에 각 노드의 원점을 두고 그림을 맞춰 옮깁니다. 공통 부모와 중간 묶음 노드에서 y_sort_enabled를 켜고 최종 z_index를 같게 둡니다. Unity에서는 Sorting Layer와 Order in Layer를 일치시킵니다. Transparency Sort Mode는 Custom Axis, 축은 (0, 1, 0)으로 정합니다. 발과 밑동에 Pivot을 놓고 Sprite Sort Point를 Pivot으로 설정합니다.',
     verify:['발을 나무 밑동보다 1픽셀 위에 두면 줄기 뒤에, 1픽셀 아래에 두면 줄기 앞에 보이는지 확인합니다.','나무 여러 그루 사이를 지날 때 나무마다 개별적으로 가려지고 드러나는지 봅니다.'],
     whyTitle:'왜 그림 가운데가 아니라 발밑을 기준으로 삼습니까?',
     whyBody:'키가 큰 나무는 그림 가운데가 캐릭터보다 훨씬 위에 있어도 실제 밑동은 캐릭터 발보다 아래에 있을 수 있습니다. 바닥에 닿는 **밑동과 발밑 좌표**를 비교해야 눈으로 보는 위치와 일치합니다.'
    },
    {
     label:'다리 위와 아래',
     bad:'다리 위를 걷는 캐릭터와 아래를 지나는 캐릭터를 모두 같은 Y 정렬로 처리합니다.',
     bugs:['같은 화면 좌표에서 아래를 지나는 캐릭터의 발이 다리 기준점보다 아래로 내려가면 **다리 위로 튀어나옵니다**.','Godot에서 `z_as_relative`가 켜진 자식 노드의 최종 `z_index`를 놓치면 다른 층으로 빠집니다.'],
     good:'아래 통로의 캐릭터, 다리 상판, 위 통로의 캐릭터 순으로 그립니다. Godot은 최종 z_index를, Unity는 같은 Sorting Layer의 Order in Layer를 이 순서대로 높입니다. 계단을 오르내릴 때 캐릭터 층을 바꿉니다.',
     verify:['캐릭터가 다리 아래를 통과할 때 다리 상판 뒤에 가려지는지 확인합니다.','계단을 올라 다리 위를 건널 때 다리 위에 그려지는지 봅니다.'],
     whyTitle:'왜 층을 먼저 나누고 Y 정렬을 씁니까?',
     whyBody:'Y 정렬은 같은 바닥 높이 위에 서 있는 물체들의 앞뒤를 가릅니다. 높이가 다른 두 바닥이 포개질 때는 층 번호로 먼저 위아래를 고정해야 앞뒤가 섞이지 않습니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'나무 폴더에 묶어 둔 나무들이 개별 위치와 상관없이 한꺼번에 캐릭터 앞뒤로 튑니다',
    cause:'Godot 최상위 노드의 `y_sort_enabled`는 켰지만 중간 부모 컨테이너 노드에 `y_sort_enabled`가 꺼져 있어 자식들이 부모 Y 값 하나에 묶였습니다.',
    fix:'정렬에 참여하는 모든 중간 `CanvasItem` 부모 노드에도 `y_sort_enabled`를 켜고 최종 `z_index`를 같게 맞춥니다.',
    verify:'나무 여러 그루 사이를 위아래로 걸으며 각 나무가 개별적으로 캐릭터를 가리거나 뒤로 물러나는지 확인합니다.'
   },
   {
    symptom:'키 큰 나무 뒤에 선 작은 캐릭터가 줄기 앞에 보입니다',
    cause:'발은 밑동보다 조금 위에 있어도 캐릭터의 중심은 나무 중심보다 아래일 수 있습니다. `Center`로 정렬하면 이때 캐릭터가 앞에 그려집니다.',
    fix:'Unity에서 `Sorting Layer`와 `Order in Layer`를 같게 하고 `Custom Axis`를 `(0, 1, 0)`으로 둡니다. `Pivot`을 발과 밑동에 놓고 `Sprite Sort Point`를 `Pivot`으로 바꿉니다.',
    verify:'나무 줄기 바로 위와 바로 아래에 캐릭터를 번갈아 세워 발밑이 밑동을 지날 때 앞뒤가 전환되는지 봅니다.'
   },
   {
    symptom:'다리 아래로 지나가는 캐릭터가 다리 위로 튀어나와 보입니다',
    cause:'다리와 캐릭터가 같은 `z_index`나 같은 `Sorting Layer`에서 Y 좌표만으로 비교되고 있습니다.',
    fix:'아래 통로의 캐릭터, 다리 상판, 위 통로의 캐릭터 순으로 최종 `z_index`나 같은 층의 `Order in Layer`를 높입니다. 계단에서는 캐릭터 층을 바꿉니다.',
    verify:'다리 아래를 지날 때는 가려지고, 계단을 올라 위를 건널 때는 다리 위에 보이는지 확인합니다.'
   }
  ]
 },
 parallax:{
  kind:'concept',
  depth:'C',
  scope:'2D 배경 층마다 이동 비율을 달리해 달리는 속도감과 원근 깊이를 줄 때 씁니다.',
  quick:{scene:'횡스크롤 배경과 기차 창밖 연출',decide:'층별 속도 비율, repeat_size, 원점',myth:'노드 확대가 repeat_size에 자동 반영 안 됨'},
  meta:{checked:'2026-12-22'},
  observe:[
   {
    control:'장면 이동',
    see:'막대를 오른쪽으로 조금 옮기면 앞쪽의 어두운 숲이 왼쪽으로 가장 빨리 지나갑니다. 중간 숲은 앞쪽 숲의 절반 속도로 움직이고 먼 산은 더 느립니다. 해는 제자리에 남습니다.'
   }
  ],
  panel:{
   title:'Godot의 다섯 층 예시에서 화면에 보이는 이동 거리',
   rail:'속도 비율',
   cols:['배경 층','scroll_scale','화면에서 왼쪽으로 이동한 거리'],
   rows:[
    ['하늘','`(0.1, 1)`','가로로 **10픽셀**만 밀려 아주 멀리 있는 느낌을 줍니다.'],
    ['높은·낮은 구름','`(0.2, 1)` · `(0.3, 1)`','각각 20픽셀, 30픽셀 이동해 하늘과 층을 나눕니다.'],
    ['언덕','`(0.5, 1)`','카메라의 절반인 **50픽셀**만큼 움직이는 중간 거리층입니다.'],
    ['가까운 숲','`(0.7, 1)`','70픽셀씩 빠르게 지나가 주행 속도감을 전달합니다.']
   ],
   intro:'줌을 1로 두고 자동 스크롤을 끕니다. 카메라를 오른쪽으로 100픽셀 옮기면 각 층은 100에 가로 배율을 곱한 만큼 왼쪽으로 움직입니다.'
  },
  traps:[
   {
    symptom:'무한 반복 배경이 스크롤되다 중간에서 잘리며 갑자기 앞으로 튑니다',
    cause:'Godot `Parallax2D`에서 원점에 그림 중앙을 맞추면 일부가 반복 영역 밖에 놓입니다. 확대된 그림의 너비와 `repeat_size`가 달라도 이음새가 어긋납니다.',
    fix:'배경 그림의 왼쪽 위 모서리를 `(0, 0)`에 맞추고, 화면 너비 이상의 이음매 없는 실제 크기에 맞춰 `repeat_size`를 다시 계산합니다. 시작 위치만 옮길 때는 `scroll_offset`을 씁니다.',
    verify:'줌 1에서 각 층의 이음새가 두 번 지나도록 왕복합니다. 가로 배율 0.1인 층은 카메라를 반복 너비의 20배만큼 움직입니다.'
   },
   {
    symptom:'카메라를 줌아웃하자 잘 이어지던 배경 양끝에 빈 공간이 드러납니다',
    cause:'기본 줌 화면에만 맞춘 배경이 `zoom (0.5, 0.5)`처럼 축소되면서 화면 너비보다 작아졌습니다.',
    fix:'기본 배율에서 정상이라면 축소한 상태로 `repeat_times`를 기본값 1에서 늘려 좌우를 채웁니다. 가로 반복만 쓴다면 위아래는 배경 그림을 세로로 늘려 채웁니다.',
    verify:'카메라를 가장 멀리 뺀 상태에서 좌우로 움직이며 위아래를 포함한 네 가장자리에 빈 곳이 없는지 살핍니다.'
   }
  ]
 },
 billboard:{
  kind:'concept',
  depth:'C',
  scope:'3D 공간에서 이름표, 먼 숲, 입자처럼 평면 그림을 카메라 쪽으로 돌려 그릴 때 씁니다.',
  quick:{scene:'3D 건물 이름표·먼 나무·입자 효과',decide:'기울기까지 따라갈지, Y축으로만 돌지',myth:'반투명 그림은 겹침 순서가 틀릴 수 있음'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'시연 시작',see:'처음에는 두 나무가 모두 정면으로 보입니다. 받침대의 주황색 삼각형이 처음 정면이던 방향을 가리킵니다.'},
   {control:'장면 이동',see:'막대를 끝까지 옮기면 왼쪽 나무는 옆으로 얇아지다 사라져 받침대와 그림자만 남습니다. 오른쪽 나무는 계속 정면을 향합니다.'}
  ],
  panel:{
   title:'투명 처리 방식에 따른 겹침과 그림자 차이',
   rail:'투명 정렬',
   cols:['투명 처리','겹침 정렬과 그림자','알맞은 대상'],
   rows:[
    ['알파 블렌딩','반투명이 부드럽지만 **겹침 정렬 오류**가 날 수 있습니다.','연기, 빛 번짐처럼 경계가 흐린 입자 효과'],
    ['알파 컷아웃','Godot의 `Alpha Scissor` 재질은 그림자를 드리울 수 있습니다. Three.js `Sprite`는 `alphaTest`를 써도 그림자를 드리우지 않습니다.','나뭇잎, 울타리처럼 경계가 뚜렷한 컷아웃 그림'],
    ['깊이 사전 패스','Godot `ALPHA_CUT_OPAQUE_PREPASS`는 불투명한 부분의 깊이를 먼저 기록합니다. 반투명 부분에는 정렬 오류가 남을 수 있습니다.','반투명 가장자리를 남기면서 겹침 오류를 줄일 때']
   ]
  },
  traps:[
   {
    symptom:'나무 빌보드를 여러 그루 겹쳐 세웠더니 카메라를 돌릴 때 뒤쪽 나무가 앞으로 튀어나옵니다',
    cause:'투명한 면을 겹치면 앞뒤 정렬이 틀릴 수 있습니다. Godot `Sprite3D`는 기본으로 알파를 혼합하고 Three.js `SpriteMaterial`은 `transparent`가 기본 `true`입니다.',
    fix:'경계가 선명한 잎에는 Godot `Sprite3D`의 `alpha_cut`을 `ALPHA_CUT_DISCARD`로 둡니다. `alpha_scissor_threshold`는 0.5로 맞춥니다. Three.js에서는 `alphaTest: 0.5`, `transparent: false`, `depthWrite: true`로 맞춥니다.',
    verify:'색이 다른 나무를 앞뒤로 세우고 카메라를 옆으로 움직입니다. 가까운 줄기는 가려지지 않고 잎 사이 빈틈으로 먼 나무가 보이는지 확인합니다.'
   },
   {
    symptom:'카메라를 위에서 비스듬히 내려다보자 땅에 서 있던 나무 빌보드가 뒤로 눕습니다',
    cause:'모든 축이 카메라를 따라 도는 전체 빌보드(Godot `Enabled`, Three.js 기본 `Sprite`)를 써서 카메라의 상하 기울기까지 그대로 따라 기울었습니다.',
    fix:'Godot에서는 `Y-Billboard`를 고릅니다. Three.js에서는 평면 메시의 밑동을 고정하고 Y축 회전만 카메라 방향에 맞게 갱신합니다.',
    verify:'카메라를 수평에서 위쪽 비스듬한 각도로 올릴 때 나무 줄기가 지면에 수직으로 서 있는지 확인합니다.'
   }
  ]
 }
}

// 탭 첫 화면의 증상 고르기: [글, 그 글의 함정 번호]. 문장은 글의 함정에서 읽어 한 곳에만 둡니다.
export const triage = [
  ['loop', 0],
  ['puzzle', 3],
  ['defense', 0],
  ['topdown', 0],
  ['follow', 1],
  ['depth', 1]
]
