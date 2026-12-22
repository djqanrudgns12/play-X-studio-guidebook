// 그림·모델·소리(art) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 glb:{
  lead:'3D 모델의 모양, 색, 뼈대와 움직임을 파일 하나에 담는 형식입니다. Blender에서 만든 교구를 웹 게임이나 엔진으로 옮길 때 씁니다.',
  fit:'모델과 그림 파일을 따로 챙기지 않고 하나로 전달할 때 맞습니다. 국제 표준이라 한 가지 엔진에 묶이지 않습니다.',
  risk:'계속 고칠 작업 원본으로는 쓰지 않습니다. Blender 파일을 따로 보관하고 GLB는 내보낸 결과물로 다룹니다. 늘 앞을 보는 안내판이라면 평면 그림이면 됩니다.',
  essay:[
   ['파일 크기와 메모리는 따로 계산합니다','JPEG 그림이 1 MB여도 화면에 올릴 때는 모두 펼쳐집니다. 4096×4096 그림 한 장은 메모리에서 약 **85 MB**를 차지하고, 세 장이면 255 MB입니다. 가로와 세로를 반으로 줄이면 4분의 1이 됩니다. 태블릿에서 게임이 꺼진다면 파일 용량보다 그림의 가로세로부터 봅니다.'],
   ['줄이기 전에 무엇이 큰지 봅니다','gltf-transform inspect로 모델을 열면 모양과 그림 가운데 어느 쪽이 큰지 나옵니다. 모양이 크면 Draco나 Meshopt, 그림이 크면 해상도나 KTX를 손봅니다. Draco는 받는 양을 줄이지만 **푸는 도구**까지 받아야 합니다. 모양 데이터가 1 MB보다 작으면 오히려 늘 수 있습니다.'],
   ['Blender의 조명은 따라오지 않습니다','Blender에서 보던 넓은 조명과 배경 빛은 내보낸 파일에 들어가지 않습니다. 금속 재질은 비칠 주변이 없으면 검게 보입니다. 웹에서는 **환경맵**을 따로 넣어 줍니다. 크기도 확인합니다. GLB의 1은 1미터이므로 1미터짜리 교구가 100으로 나왔다면 단위를 고칩니다.']
  ],
  prompt:'GLTFLoader로 model.glb를 열어 주십시오. 먼저 이 파일이 꼭 필요로 하는 확장을 읽고, Draco 같은 압축을 썼다면 불러오기 전에 디코더를 연결합니다. 환경맵을 넣고 모델 전체가 보이도록 카메라와 회전 중심을 맞춰 주십시오. 한 손가락과 마우스로 돌리고, 처음 보기로 돌아가는 버튼을 둡니다. 파일이 없거나 지원하지 않는 확장이면 까닭을 화면에 글로 알려 주십시오. 돌린 뒤 되돌려도 받침대까지 보이는지 확인해 주십시오.',
  refs:[
   ['Khronos: glTF 2.0 규격 (영어)','https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html'],
   ['Blender: GLB로 내보내기와 빠지는 것 (영어)','https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html'],
   ['Khronos: 파일을 끌어다 놓는 검사 도구 (영어)','https://github.com/KhronosGroup/glTF-Validator/blob/main/README.md'],
   ['glTF Transform: 크기 살펴보고 줄이기 (영어)','https://gltf-transform.dev/cli'],
   ['Three.js: 그림이 차지하는 메모리 (영어)','https://threejs.org/manual/pages/textures.html'],
   ['Three.js: 모델이 안 보일 때 (영어)','https://threejs.org/manual/pages/loading-3d-models.html'],
   ['Three.js: GLTFLoader 원본 코드 (영어)','https://github.com/mrdoob/three.js/blob/dev/examples/jsm/loaders/GLTFLoader.js']
  ],
  next:['blender','three','mesh']
 },
 imageai:{
  lead:'글로 설명해 게임 그림을 만들고 배경을 투명하게 비우는 방법입니다. 서비스마다 가입할 수 있는 나이와 그림을 나눠 줄 수 있는 조건이 달라 그것부터 확인합니다.',
  fit:'아이템, 소품, 배경의 첫 그림을 빠르게 여러 장 비교할 때 맞습니다. 교사가 만들고 조건을 확인한 그림을 게임에 넣으면 학생은 계정이 없어도 됩니다.',
  risk:'발 위치가 한 칸만 달라도 튀는 걷기 도트는 직접 맞춰 그리는 편이 빠릅니다. 학생이 쓰는 앱 안에서 Gemini API로 그림을 만드는 것은 약관에서 막고 있습니다.',
  howto:{
   steps:[
    ['배포해도 되는 그림인지 먼저 정합니다','서비스 이름, 만든 날짜, 쓰던 요금제, 참고로 넣은 그림의 출처를 적어 둡니다. Recraft **무료** 요금제의 그림은 시안으로만 쓰고 배포 폴더에 넣지 않습니다.'],
    ['투명 배경을 따로 지정합니다','OpenAI Image API라면 background를 transparent, 파일 형식을 PNG나 WebP로 둡니다. 요청 글에 “투명하게”라고 쓰는 것만으로는 부족할 수 있습니다.'],
    ['두 가지 색 위에 올려 봅니다','밝은 색과 어두운 색 위에 놓아 바깥으로 바탕색이 비치는지 봅니다. **회색 격자무늬가 그림에 찍혀** 있으면 투명한 그림이 아닙니다.'],
    ['기준 그림에 맞춰 크기를 모읍니다','같은 크기의 칸에 놓고 반투명하게 겹쳐 머리 크기와 발이 닿는 선을 맞춥니다.']
   ],
   done:'게임의 밝은 장면과 어두운 장면에서 모두 테두리 띠가 보이지 않고, 배포 폴더의 그림마다 출처 기록이 있습니다.',
   traps:[
    ['걷는 그림을 번갈아 보여 주면 얼굴과 옷 무늬가 바뀝니다','자세마다 그림을 새로 만들었습니다.'],
    ['게임에 넣으니 캐릭터 둘레에 흰색이나 검은색 띠가 보입니다','투명한 곳과 색이 있는 곳의 경계가 섞였습니다.'],
    ['Gemini에서 투명 배경을 지정했더니 400 INVALID_ARGUMENT가 뜹니다','파일 형식을 JPEG로 고정한 채 투명 배경을 요청했습니다.']
   ]
  },
  essay:[
   ['무료 수업이어도 배포 조건은 남습니다','Recraft 무료 요금제로 만든 그림은 약관상 **Recraft의 것**이고, 고쳐서 써도 바뀌지 않습니다. 판매뿐 아니라 남에게 나눠 주는 것도 막혀 있습니다. OpenAI 약관은 이용자가 결과물을 갖는다고 하지만, 그 그림이 다른 사람의 권리를 건드리지 않는다는 보증은 아닙니다. 알려진 캐릭터를 닮게 해 달라는 요청은 피합니다.'],
   ['여러 장을 한 사람이 그린 것처럼 맞춥니다','같은 설명으로 다시 만들어도 얼굴과 옷이 달라질 수 있습니다. **기준 그림 한 장**을 먼저 정하고, 다음부터 그 그림을 함께 넣어 자세만 바꿔 달라고 합니다. Recraft V4 Styles는 그림 1~10장으로 화풍을 정할 수 있습니다. 화풍이 같아도 크기와 위치까지 맞지는 않으므로 겹쳐 봅니다.'],
   ['사람이 고친 부분을 남겨 둡니다','미국 저작권청은 사람이 표현을 충분히 정한 부분만 보호받을 수 있다고 설명합니다. 한국에서도 똑같이 판단한다는 뜻은 아닙니다. 어떤 부분을 **직접 고르고 고쳤는지** 원본과 함께 보관하면 나중에 설명할 근거가 됩니다.']
  ],
  prompt:'위에서 내려다본 나무 다리 타일을 만드는 교사용 스크립트를 써 주십시오. OpenAI Image API에서 투명 배경을 지원하는 모델인지 먼저 확인하고 background는 transparent, output_format은 png로 둡니다. 다리는 좌우 끝까지 이어지고 위아래는 비어 있어야 합니다. 위아래 바깥의 투명도가 0인지 검사하고, 타일 세 개를 가로로 붙인 미리보기를 만들어 주십시오. 이음새가 어긋나면 고쳐야 할 곳을 알려 주십시오. API 키는 서버에서만 읽고 파일에 적지 마십시오.',
  refs:[
   ['OpenAI: 이미지 생성과 투명 배경 (영어)','https://developers.openai.com/api/docs/guides/image-generation'],
   ['Google: Gemini 이미지 생성 API (영어)','https://ai.google.dev/gemini-api/docs/image-generation'],
   ['Google: Gemini API를 쓸 수 있는 나이와 앱 (영어)','https://ai.google.dev/gemini-api/terms'],
   ['Google: Gemini 앱의 이미지 기능과 나이 (영어)','https://support.google.com/gemini/answer/14286560?hl=en'],
   ['Recraft: 무료 요금제 그림의 권리와 나이 (영어)','https://www.recraft.ai/legal/terms'],
   ['Recraft: API 요금과 상업적 이용 (영어)','https://www.recraft.ai/docs/api-reference/pricing'],
   ['Recraft: 배경 제거 (영어)','https://www.recraft.ai/docs/api-reference/tools/remove-background'],
   ['Recraft: 화풍 정하기 (영어)','https://www.recraft.ai/docs/api-reference/models/recraft-v4-styles'],
   ['OpenAI: 이용 약관 (영어)','https://openai.com/policies/terms-of-use/'],
   ['Midjourney: 이용 약관 (영어)','https://docs.midjourney.com/hc/en-us/articles/32083055291277-Terms-of-Service'],
   ['Godot: 투명 테두리 고치기 (영어)','https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html'],
   ['미국 저작권청: 생성형 AI 보고서 2부 (영어)','https://www.copyright.gov/newsnet/2025/1060.html']
  ],
  next:['raster','sprites','pixel']
 }
}

export const extras = {
 glb:{
  kind:'concept',
  depth:'B',
  quick:{scene:'Blender 모델을 게임에 넣을 때',decide:'그림 크기와 압축을 쓸지',myth:'한 파일이어도 조명은 빠집니다'},
  observe:[
   {control:'실시간 3D',see:'사진처럼 보이던 등대와 배가 실제 모델로 바뀌어 손가락으로 돌려집니다.'},
   {control:'GLB 받기',see:'파일 하나만 내려받습니다. 모양과 색이 모두 이 안에 있고 카메라 위치는 보는 프로그램이 정합니다.'}
  ],
  panel:{
   title:'모델이 이상할 때 먼저 볼 곳',
   intro:'모델 파일은 그대로인데 불러오는 쪽에서 빠뜨린 것이 있을 수 있습니다. 보이는 모습에 따라 먼저 볼 곳이 다릅니다.',
   cols:['보이는 모습','먼저 볼 것','고치는 방법'],
   rows:[
    ['아무것도 없음','크기와 **카메라 거리**','크기를 임시로 바꿔 보이면 단위를 고치고 카메라를 맞춥니다'],
    ['검은 금속','환경맵','장면에 환경맵을 넣고 모델을 돌려 봅니다'],
    ['열리지 않음','필요한 압축 도구','불러오기 **전에** 디코더를 연결합니다'],
    ['그림만 빠짐','함께 요청되는 파일','Network에서 404를 찾아 같은 폴더에 올립니다'],
    ['기기가 꺼짐','그림의 가로세로','반으로 줄인 복사본과 비교합니다']
   ]
  },
  traps:[
   {
    symptom:'No DRACOLoader instance provided 오류가 나고 모델이 열리지 않습니다',
    cause:'압축한 모델인데 **푸는 도구**를 연결하지 않았습니다.',
    fix:'DRACOLoader에 디코더 경로를 정하고, 모델을 불러오기 전에 GLTFLoader의 setDRACOLoader에 넘깁니다.',
    verify:'오류가 사라지고 모델이 보이는지, 디코더 파일 요청이 404가 아닌지 봅니다.'
   },
   {
    symptom:'HTML 파일을 두 번 눌러 열면 모델의 그림이 나오지 않습니다',
    cause:'주소가 **file://**로 시작하면 브라우저가 컴퓨터 안의 그림을 읽지 못하게 막습니다.',
    fix:'개발 서버를 켜고 localhost 주소로 엽니다.',
    verify:'localhost 주소에서 같은 모델의 무늬가 보이는지 확인합니다.'
   }
  ],
  meta:{checked:'2026-12-22'}
 },
 imageai:{
  kind:'service',
  depth:'A',
  quick:{free:'Recraft 무료 그림은 시안으로만',over:'배경 제거는 한 장에 0.01달러',school:'교사가 만들고 학생은 결과만 사용'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'서비스마다 가입 나이가 다릅니다. Recraft와 Gemini API는 만 18세부터 쓸 수 있습니다.',
    src:'https://www.recraft.ai/legal/terms'
   }
  },
  trapsDetail:[
   {
    cause:'같은 설명이라도 **따로 만든 그림**은 세부 모양이 달라집니다.',
    fix:'기준 그림을 매번 함께 넣고 자세만 바꿔 달라고 합니다. 달라진 칸만 골라 고칩니다.',
    verify:'그림을 반복 재생하며 얼굴 크기와 발이 닿는 높이가 그대로인지 봅니다.'
   },
   {
    cause:'그림을 부드럽게 줄이고 늘릴 때 투명한 곳의 숨은 색이 **테두리로** 번집니다.',
    fix:'Godot에서는 가져오기 설정의 Fix Alpha Border를 켜고 다시 가져옵니다. 원본에 띠가 있으면 직접 지웁니다.',
    verify:'밝은 하늘과 어두운 동굴 위로 캐릭터를 움직여 띠가 없는지 확인합니다.'
   },
   {
    cause:'JPEG는 **투명한 곳을 담지 못하는** 형식입니다.',
    fix:'mime_type을 image/png로 바꾸거나 아예 적지 않습니다.',
    verify:'받은 PNG를 두 가지 색 위에 올려 바탕이 비치는지 봅니다.'
   }
  ],
  panel:{
   title:'누가 어디까지 쓸 수 있습니까',
   intro:'2026년 12월에 각 서비스의 약관과 도움말에서 확인한 조건입니다. 학교 계정은 관리자가 켠 기능도 함께 봅니다.',
   cols:['서비스','쓸 수 있는 나이','게임에 넣기 전에'],
   rows:[
    ['OpenAI','만 13세 이상, 18세 미만은 **보호자 허락**','결과물은 이용자가 갖지만 남의 권리는 따로 살핍니다'],
    ['Gemini 앱','개인 계정의 이미지 편집은 만 18세 이상','학교 계정은 관리자 설정에 따라 다릅니다'],
    ['Gemini API','만 18세 이상 개발자','**미성년자가 쓰는 앱**에는 붙이지 않습니다'],
    ['Recraft','만 18세 이상','무료 요금제 그림은 나눠 주지 않습니다'],
    ['Midjourney','만 13세 이상이면서 나라별 최소 나이','쓰는 요금제의 이용 조건을 다시 봅니다']
   ]
  }
 }
}

export const triage = []
