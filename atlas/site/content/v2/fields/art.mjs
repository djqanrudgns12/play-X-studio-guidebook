// 그림·모델·소리(art) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 raster:{
  lead:'래스터 이미지는 바둑판처럼 나눈 칸마다 색을 기록한 그림입니다. 같은 그림도 저장 형식에 따라 내려받는 파일 크기가 달라집니다.',
  fit:'풀과 그늘의 색이 조금씩 다른 들판 사진을 게임 배경으로 쓸 때 고릅니다. 들판 위를 달리는 말은 배경이 비치도록 투명도를 지원하는 PNG나 WebP로 따로 저장합니다.',
  risk:'지도 위 나침반을 안내판에서도 크게 쓴다면 작은 그림을 그대로 늘릴 때 바늘 끝이 뭉개질 수 있습니다. 원과 직선으로 그린 나침반은 SVG로 준비합니다.',
  essay:[
   ['그림에서 지켜야 할 부분부터 찾습니다','들판을 배경으로만 쓴다면 멀리 있는 풀잎 몇 개가 뭉쳐 보여도 괜찮을 수 있습니다. 풀잎을 찾아 세는 게임이라면 하나하나 구분할 수 있어야 합니다. 말 그림은 원래 색을 그대로 복원하는 **무손실 압축**으로 저장하고 갈기 사이의 빈틈까지 살펴봅니다.'],
   ['압축률을 읽을 때는 비교 대상을 봅니다','Google의 비교에서 무손실 WebP는 PNG보다 **26%** 작았습니다. MDN이 소개한 예에서 일부 정보를 버려 크기를 줄인 손실 AVIF는 화질이 비슷한 JPEG보다 약 50% 작았습니다. 두 수치만으로 내 그림에서 어느 형식이 더 작을지 알 수 없습니다.'],
   ['픽셀을 담을 메모리는 따로 계산합니다','웹에서 그림을 그리는 영역인 캔버스에서 빨강·초록·파랑·투명도를 각각 한 바이트로 읽으면 한 칸에 4바이트가 필요합니다. 정사각형의 한 변을 16픽셀에서 128픽셀로 늘리면 가로와 세로가 각각 8배가 됩니다. 색을 담는 배열은 **64배**로 커집니다. 파일 형식만 바꾸고 칸 수를 유지하면 이 배열의 크기는 같습니다.']
  ],
  prompt:'들판 사진은 JPEG와 AVIF로, 말 그림은 PNG와 무손실 WebP로 저장해 주십시오. 각 쌍의 가로와 세로 픽셀 수를 맞추고 파일 크기를 바이트로 적습니다. 밝은 풀밭과 어두운 길 위에서 갈기 사이가 비치는지 확인해 주십시오.',
  refs:[
   ['Google: 무손실 WebP와 PNG 용량 비교 (영어)','https://developers.google.com/speed/webp'],
   ['MDN: 그림 형식별 용도와 AVIF 압축 (영어)','https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types'],
   ['Godot: 투명한 가장자리 처리 (영어)','https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html'],
   ['MDN: 캔버스 확대 설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled'],
   ['MDN: 형식별 후보와 대체 그림 (영어)','https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture'],
   ['MDN: 픽셀 배열의 크기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Pixel_manipulation_with_canvas'],
   ['MDN: 래스터와 벡터의 차이 (영어)','https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Including_vector_graphics_in_HTML']
  ],
  next:['svg','canvas','mesh'],
  howto:{
   steps:[
    ['표시할 장면을 정합니다','게임에서 말을 가장 크게 보여 줄 장면을 엽니다. 원본의 가로·세로 픽셀 수를 기록합니다.'],
    ['후보를 나란히 놓습니다','같은 원본을 크기 변경 없이 PNG와 무손실 WebP로 내보냅니다. 윤곽이 같은지 보고 더 작은 파일을 고릅니다.'],
    ['대체 그림을 둡니다','웹에서 파일 후보를 묶는 `picture` 안의 `source`에 WebP와 `type` 값 `image/webp`를 넣습니다. 마지막 `img`에는 대체할 PNG 주소를 적습니다.']
   ],
   done:'WebP source의 type을 미지원 값으로 바꿔도 같은 자리에 PNG 말이 그대로 보입니다.',
   traps:[
    ['말의 갈기 둘레에 검은 띠가 생깁니다','투명한 경계 주변의 색이 섞이면 띠가 보일 수 있습니다.'],
    ['캔버스에서 도트 그림을 키우니 각진 모서리가 흐립니다','기본 확대 설정이 픽셀 경계를 흐리게 합니다.'],
    ['AVIF를 지원하지 않는 기기에서 들판이 비어 있습니다','해당 기기가 읽을 대체 그림이 빠졌습니다.']
   ]
  }
 },
 svg:{
  lead:'SVG는 원과 선 같은 도형을 그리는 방법을 기록한 벡터 그림 형식입니다. 화면 크기가 달라도 선명하지만 칸을 채우는 방식에 따라 끝이 잘릴 수 있습니다.',
  fit:'힌트 버튼과 안내판에 같은 돋보기를 그릴 때 씁니다. 작은 버튼에 맞춘 그림을 크게 보여 줘도 렌즈의 둥근 선이 또렷합니다.',
  risk:'숲 사진을 통째로 도형으로 옮길 필요는 없습니다. 풍경은 JPEG로 두고 확대해서 보여 줄 길 표시만 SVG로 그립니다.',
  essay:[
   ['화면의 칸과 그림의 범위를 나눕니다','버튼은 가로로 길고 돋보기를 그린 종이는 정사각형이라고 생각해 봅니다. 종이에서 어느 범위를 보여 줄지는 `viewBox`로 정합니다. 손잡이 끝이 범위 밖에 있다면 버튼을 키우기 전에 그 끝까지 범위를 넓힙니다.'],
   ['표식은 끝까지 보이도록 여백을 둡니다','같은 돋보기를 정사각형과 가로로 긴 칸에 넣어 봅니다. 긴 칸에서 렌즈가 원으로 남고 손잡이도 다 보이면 양옆이 빌 수 있습니다. 배경을 채우는 그림이라면 끝이 조금 잘려도 되지만 **뜻을 전하는 표식**은 여백을 남기는 편이 낫습니다.'],
   ['받은 파일을 어디에서 여는지 살핍니다','SVG에는 도형을 눌렀을 때 실행하는 코드도 들어갈 수 있습니다. 브라우저가 `img`로 불러온 그림에 두는 제한은 파일을 직접 열거나 문서로 끼울 때는 적용되지 않습니다. 출처를 확인할 수 없는 SVG는 브라우저로 직접 열거나 안내 페이지에 그대로 끼워 넣지 않습니다. 단순한 돋보기라면 원과 선으로 다시 그립니다.']
  ],
  prompt:'힌트 버튼의 돋보기를 SVG로 그려 주십시오. 렌즈와 손잡이를 viewBox에 모두 넣고 xMidYMid meet로 표시합니다. 힌트는 HTML 버튼이 열도록 합니다. 가로로 긴 버튼과 정사각형 버튼에서 원이 찌그러지지 않고 손잡이 끝과 여백을 눌러도 힌트가 열리는지 확인해 주십시오.',
  refs:[
   ['MDN: 그림의 좌표 범위 (영어)','https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/viewBox'],
   ['MDN: 비율과 정렬 설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/preserveAspectRatio'],
   ['MDN: 이미지에 적용되는 제한 (영어)','https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image'],
   ['MDN: 벡터 그림을 웹에 넣는 방법 (영어)','https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Including_vector_graphics_in_HTML'],
   ['MDN: 사진에 맞는 형식 (영어)','https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types'],
   ['W3C SVG Working Group: SVG 문서의 스크립트 처리 (영어)','https://svgwg.org/svg2-draft/conform.html']
  ],
  next:['raster','canvas','mesh'],
  howto:{
   steps:[
    ['그림의 범위를 잡습니다','`viewBox`에 왼쪽 위 모서리의 가로 좌표와 세로 좌표, 너비, 높이를 차례로 적습니다. 손잡이 끝까지 포함합니다.'],
    ['비율을 유지합니다','`preserveAspectRatio`에 기본값인 `xMidYMid meet`를 씁니다. 표시할 칸의 너비를 바꿔 보며 렌즈와 손잡이를 살핍니다.'],
    ['버튼과 그림을 연결합니다','직접 만든 SVG를 `img`로 넣고 그림을 감싸는 HTML 버튼에 힌트를 여는 동작을 연결합니다.']
   ],
   done:'버튼 너비가 달라도 돋보기가 온전히 보이고 그림 바깥쪽 여백에서도 힌트가 열립니다.',
   traps:[
    ['돋보기 손잡이 끝이 사라집니다','그림을 채우는 방식 때문에 끝이 잘릴 수 있습니다.'],
    ['버튼을 늘리자 렌즈가 납작해집니다','버튼 모양을 따라 그림의 비율이 달라졌습니다.'],
    ['그림을 버튼에 넣자 눌러도 힌트가 열리지 않습니다','그림 안에서 클릭을 처리하도록 만들었을 수 있습니다.'],
    ['돋보기 안에 넣은 별만 보이지 않습니다','별을 다른 파일에서 가져오는지 살펴봅니다.']
   ]
  }
 },
 pixel:{
  lead:'픽셀 아트는 작은 격자에 한 칸씩 색을 놓아 형태를 그리는 방식입니다. 그림을 키울 때는 한 칸이 차지할 너비와 색을 섞는 설정을 함께 봅니다.',
  fit:'한 칸으로 눈을 찍고 몇 칸으로 옷깃을 그리는 작은 캐릭터에 어울립니다. 팀마다 옷 색을 바꾸려면 옷에 쓸 색을 따로 정해 둡니다.',
  risk:'색을 정해 놓고 그리기 어려운 장면이라면 색 번호를 일일이 관리하기가 번거롭습니다. Aseprite의 RGB 모드에서 원하는 색을 바로 골라 그립니다.',
  essay:[
   ['확대가 일어나는 곳을 찾습니다','웹에서 그림을 그리는 영역을 캔버스라고 합니다. 가로 16픽셀인 그림을 캔버스 안에서 48픽셀로 그리면 원본 한 칸이 가로 3칸을 차지합니다. 그 뒤 웹페이지가 캔버스 전체를 다시 키울 수도 있습니다. 이때만 흐려진다면 화면 표시를 정하는 CSS에 `image-rendering: pixelated`를 적용합니다.'],
   ['직접 그린 그림과 편집 프로그램은 배포 조건이 다릅니다','Aseprite로 직접 그린 캐릭터는 판매할 게임에도 넣을 수 있습니다. 학생들에게 편집 프로그램까지 복사해 주려면 **특별 교육용 라이선스**가 필요합니다. 수업에서 학생이 직접 편집한다면 교사가 먼저 신청해 허용 범위를 확인합니다.']
  ],
  prompt:'가로 16픽셀 캐릭터를 캔버스에 가로 48픽셀로 그려 주십시오. 세로도 3배로 늘리고 그리기 전에 imageSmoothingEnabled를 false로 설정하며, 캔버스를 CSS로 더 키운다면 image-rendering: pixelated도 적용합니다. 원본에서 한 칸인 눈이 가로세로 3칸씩 또렷하게 보이는지 확인해 주십시오.',
  refs:[
   ['MDN: 픽셀 배율과 화면 확대 (영어)','https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look'],
   ['MDN: 캔버스 보간 설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled'],
   ['Aseprite: 팔레트의 색 번호 (영어)','https://aseprite.org/docs/color-mode/'],
   ['Aseprite: 창작물 이용과 교육용 허가 (영어)','https://aseprite.org/faq/'],
   ['Aseprite: 색상 모드별 편집 (영어)','https://aseprite.org/docs/tutorial/color-bar-tutorial/']
  ],
  next:['imageai','audio','blender']
 },
 mesh:{
  lead:'메시는 꼭짓점을 이어 만든 면으로 물체의 모양을 표현합니다. 지붕을 돌릴 때 한쪽만 뚫려 보인다면 그 면이 어느 쪽을 향했는지 확인합니다.',
  fit:'지붕의 경사는 그대로 두고 나무와 금속이 빛을 받는 모습을 견줄 때 씁니다. 웹에서 입체 장면을 그리는 Three.js에서는 같은 모양에 다른 재질을 입힐 수 있습니다.',
  risk:'종이 한 장을 돌려 보면 Three.js의 기본 설정에서는 뒷면이 보이지 않습니다. 양쪽에서 볼 종이라면 재질의 side를 DoubleSide로 지정합니다.',
  essay:[
   ['삼각형 수는 보여 줄 곳에 맞춥니다','Google은 안드로이드에서 모형을 보여 주는 Scene Viewer에 삼각형 **30,000~50,000개**를 권합니다. 상한으로 권장한 100,000개를 넘으면 검사기에 경고가 뜹니다. 이 수치는 Scene Viewer용입니다. 학급 게임에서는 수업에 쓸 기기에서 지붕을 돌려 보며 움직임이 끊기는지 살핍니다.'],
   ['금속으로 바꿔도 지붕의 각은 그대로입니다','Three.js의 표준 재질에서 금속의 성질을 정하는 `metalness`를 나무는 0, 금속은 1로 둡니다. 같은 위치에서 두 모습을 번갈아 봅니다. 지붕 모서리의 각을 바꾸려면 꼭짓점의 위치를 고칩니다.']
  ],
  prompt:'같은 지붕에 나무(metalness 0)와 금속(metalness 1) 재질을 번갈아 입혀 주십시오. 모양과 조명, 앞면만 그리는 FrontSide 설정은 그대로 두고 삼각형의 선만 보는 기능을 추가합니다. 모형을 한 바퀴 돌려도 밖에서 지붕이 빠져 보이지 않는지 점검해 주십시오.',
  refs:[
   ['Google: Scene Viewer 권장 삼각형 수 (영어)','https://developers.google.com/ar/develop/scene-viewer'],
   ['Three.js: 형상과 재질 (영어)','https://threejs.org/docs/pages/Mesh.html'],
   ['Blender: 법선 메뉴와 면의 방향 (영어)','https://docs.blender.org/manual/en/latest/modeling/meshes/editing/mesh/normals.html'],
   ['Three.js: 앞면과 양면 표시 (영어)','https://threejs.org/docs/pages/Material.html'],
   ['Khronos: 삼각형의 방향과 뒷면 생략 (영어)','https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html'],
   ['Three.js: 금속성 설정 (영어)','https://threejs.org/docs/pages/MeshStandardMaterial.html']
  ],
  next:['meshy','blender','glb']
 },
 uv:{
  lead:'UV는 입체 모형의 각 면에 붙일 무늬를 평면 그림에서 찾는 좌표입니다. 상자를 어디서 잘라 펼치느냐에 따라 무늬가 이어지는 곳이 달라집니다.',
  fit:'한 장의 그림에 운송장과 품목 코드를 그려 각각 윗면과 옆면에 붙일 때 씁니다. 표면에 입힐 그림을 텍스처라고 합니다.',
  risk:'운송장 가운데로 이음새가 지나가면 글자의 양쪽을 따로 맞춰야 합니다. 상자 뒤쪽 모서리를 잘라 운송장이 한 조각에 들어가게 펼칩니다.',
  essay:[
   ['자를 곳은 무늬를 보고 정합니다','종이 상자를 펼칠 때 모든 모서리를 자를 필요는 없습니다. 입체에서는 붙어 있지만 펼친 그림에서 떨어지는 경계가 **이음새**입니다. 굽은 부분을 더 잘게 나누면 그림이 덜 늘어날 수 있습니다. 대신 경계를 넘는 줄무늬를 맞춰야 할 곳이 늘어납니다.'],
   ['조각을 띄운 뒤 가장자리 색을 채웁니다','Blender의 UV Editor에서 `UV > Pack Islands`로 전개도 조각 사이를 띄웁니다. 표면의 색을 이미지에 기록하는 작업을 굽기라고 합니다. 구울 때 가장자리 색으로 빈틈을 채우면 상자를 작게 표시해도 경계에 다른 색이 덜 섞입니다.']
  ],
  prompt:'상자의 전개도와 입체 모형을 나란히 보여 주십시오. 윗면 운송장과 옆면 품목 코드를 골라 두 그림에서 같은 부분을 표시합니다. 각 면을 정면에서 봐도 글자가 기울지 않는지, 상자를 작게 줄였을 때 경계가 번지지 않는지 확인해 주십시오.',
  refs:[
   ['Blender: 입체 면과 전개도 (영어)','https://docs.blender.org/manual/en/5.2/modeling/meshes/uv/unwrapping/introduction.html'],
   ['Blender: 이음새를 놓는 자리 (영어)','https://docs.blender.org/manual/en/5.2/modeling/meshes/uv/unwrapping/seams.html'],
   ['Blender: 조각 배치와 늘어남 조정 (영어)','https://docs.blender.org/manual/en/5.2/modeling/meshes/uv/editing.html'],
   ['Blender: 굽기 여백과 경계 색 (영어)','https://docs.blender.org/manual/en/5.2/render/cycles/baking.html']
  ],
  next:['blender','glb','station']
 },
 blender:{
  lead:'Blender는 입체 모형을 고치고 게임용 파일로 내보내는 제작 도구입니다. 웹으로 보낼 때는 필요한 부품을 고르고 실제 크기를 먼저 맞춥니다.',
  fit:'교실 배치 게임에서 의자가 책상 밑으로 들어갈지 보려면 의자의 폭부터 알아야 합니다. Blender에서는 치수를 맞춘 뒤 의자 부품만 골라 웹에서 읽는 GLB 파일로 내보낼 수 있습니다.',
  risk:'작업 화면에서 보던 조명이 웹에서도 똑같아야 한다면 내보내기만으로는 부족합니다. 학생이 시점을 바꿀 필요가 없다면 완성한 장면을 정지 그림으로 보여 줍니다.',
  essay:[
   ['배율이 1이어도 의자는 책상보다 클 수 있습니다','물체를 감싸는 상자의 크기는 `Dimensions`에 표시됩니다. 의자의 폭을 맞춘 뒤 Object Mode에서 Object > Apply > Scale을 실행합니다. **지금 크기를 유지한 채** 배율만 1로 돌아갑니다. GLB에 쓰이는 형식인 glTF는 거리를 미터로 기록하므로 웹에서도 같은 단위로 폭을 재 봅니다. 움직일 모형이라면 뼈대를 연결하기 전에 배율을 적용합니다.'],
   ['교실에서는 같은 장기 지원판으로 맞춥니다','일반판 5.3이 나온 뒤에도 5.2 장기 지원판은 **2028년 7월까지** 지원됩니다. 공식 배포 목록에서 확인한 이 계열의 최신판은 5.2.6입니다. Windows 설치 프로그램에는 관리자 권한이 필요합니다. 학교에서 실행을 허용한다면 압축을 풀어 쓰는 ZIP판도 선택할 수 있습니다.'],
   ['앞면이 파랗게 보이지 않을 수 있습니다','면의 방향을 보여 주는 Face Orientation에서 앞면 기본색이 4.4부터 투명으로 바뀌었습니다. 예전 설명과 달리 파란색이 보이지 않아도 앞면일 수 있습니다. 면을 뒤집기 전에 내보낸 의자를 돌려 보며 등받이가 어느 쪽에서 사라지는지 확인합니다.']
  ],
  prompt:'움직이지 않는 의자 모형의 Dimensions를 기록하고 Object > Apply > Scale로 배율을 적용해 주십시오. 좌판·다리·등받이를 모두 골라 glTF Binary(.glb)로 내보냅니다. 웹에서 GLB를 다시 열어 의자 폭을 미터로 비교하고 아래에서 봐도 부품이 빠지지 않았는지 확인해 주십시오.',
  refs:[
   ['Blender: 장기 지원 기간 (영어)','https://developer.blender.org/docs/release_notes/compatibility/'],
   ['Blender: 5.2 계열 공식 배포 목록 (영어)','https://download.blender.org/release/Blender5.2/'],
   ['Blender: glTF 내보내기 (영어)','https://docs.blender.org/manual/en/5.2/addons/scene_gltf2.html'],
   ['Blender: 배율 적용 (영어)','https://docs.blender.org/manual/en/5.2/scene_layout/object/editing/apply.html'],
   ['Blender: 물체의 치수 (영어)','https://docs.blender.org/manual/en/5.2/scene_layout/object/properties/transforms.html'],
   ['Khronos: 거리 단위 (영어)','https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html'],
   ['Blender: 4.4 면 방향 표시 변경 (영어)','https://developer.blender.org/docs/release_notes/4.4/user_interface/'],
   ['Blender: Windows 설치 방법 (영어)','https://docs.blender.org/manual/en/5.2/getting_started/installing/windows.html']
  ],
  next:['station','uv','glb']
 },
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
 station:{
  lead:'열차 정거장은 열차가 구간을 통과할 때와 멈출 때를 구분하는 예제입니다. 두 선 사이에 열차 중심이 들어와 멈춰야 도착 횟수가 오릅니다.',
  fit:'같은 길로 지나가도 언제 멈추느냐에 따라 점수가 달라지는 게임에 맞습니다. 정차한 채 화면을 여러 번 그려도 도착은 한 번만 셉니다.',
  risk:'열차 옆면이 승강장에 닿았는지까지 알아야 하는 게임에는 중심점 하나로 부족합니다. 차체와 승강장이 실제로 차지하는 범위를 따로 검사합니다.',
  essay:[
   ['삼각형이 선 위에 있어도 구간 안입니다','열차의 중심을 나타내는 삼각형의 가로 위치가 **-0.8 이상 0.8 이하**이면 구간 안입니다. 선 위에 있어도 움직이는 동안에는 문이 닫혀 있습니다. 이동이 끝나면 화면에 ‘문 열림’이 뜹니다. 판정 구간을 숨겨도 이 규칙은 그대로입니다.'],
   ['모형과 함께 옮겨야 할 규칙이 있습니다','웹 뷰어가 Three.js의 GLTFLoader로 입체 모형 파일인 GLB를 읽습니다. 이름이 `Train_`으로 시작하는 메시를 찾아 각 부품의 지역 좌표(`position`)를 같은 가로 값으로 옮깁니다. 다른 모형으로 바꿀 때는 부품별 기준 위치부터 맞춰야 어긋나지 않습니다. 실제 속력을 재는 대신 이동 중이면 1, 동작이 끝나면 0을 판정 함수에 보냅니다. 다른 엔진에 옮길 때도 이동이 끝났다는 신호와 이미 정차했는지 기억하는 기능이 필요합니다.']
  ],
  prompt:'열차의 중심이 두 경계선을 포함한 구간에 있고 이동이 끝나면 문 열림을 표시해 주십시오. 한 번 들어온 열차가 같은 구간에서 다시 멈춰도 도착 횟수를 올리지 않습니다. 통과하면 0회, 첫 정차 뒤에는 1회, 나갔다가 다시 들어와 정차하면 2회인지 시험해 주십시오.',
  refs:[
   ['Play-X Studio: 방문 기록과 정차 판정 (한국어)','https://raw.githubusercontent.com/djqanrudgns12/play-X-studio-guidebook/1a945366c1d552407cdb03489e3e97eea9244a9f/atlas/site/media/arrival.mjs'],
   ['Play-X Studio: 열차 부품 선택과 이동 (한국어)','https://raw.githubusercontent.com/djqanrudgns12/play-X-studio-guidebook/1a945366c1d552407cdb03489e3e97eea9244a9f/atlas/site/media/station.mjs'],
   ['Play-X Studio: 정지 그림과 실시간 조작 (한국어)','https://raw.githubusercontent.com/djqanrudgns12/play-X-studio-guidebook/1a945366c1d552407cdb03489e3e97eea9244a9f/atlas/site/ui/exhibits.js'],
   ['Three.js: 모형 파일 읽기 (영어)','https://threejs.org/docs/pages/GLTFLoader.html'],
   ['Three.js: 부품별 위치 (영어)','https://threejs.org/docs/pages/Object3D.html']
  ],
  next:['unity','godot','unreal']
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
 },
 tripo:{
  lead:'Tripo는 사진이나 스케치로 입체 모형을 만드는 서비스입니다. 무료로 만든 모형은 기본 공개이므로 다른 사람이 봐도 되는 소재를 고릅니다.',
  fit:'직접 그린 찻잔을 돌려 보며 손잡이가 뒤쪽에서도 이어지는지 살필 때 씁니다. 무료 계정에서는 한 번에 한 작업을 진행하고 H2.5 모형을 월 15회까지 내려받을 수 있습니다.',
  risk:'공개할 수 없는 작품은 기기 안에서 직접 만듭니다. 게임에 출처를 밝힐 수 있다면 Meshy 무료판의 저작자 표시 조건인 CC BY 4.0도 살펴봅니다.',
  essay:[
   ['만들기 전에 내보낼 수 있는지 봅니다','Smart Mesh P2.0은 모형을 이루는 면의 수를 정할 수 있습니다. 삼각형은 **500~50,000개**, 사각형은 500~25,000개가 범위입니다. 무료로 파일을 받을 수 있는 모델은 H2.5입니다. 사람이나 네 발 달린 동물에 움직일 뼈대를 붙이는 작업을 리깅이라고 합니다. 리깅에는 별도로 20크레딧이 듭니다.'],
   ['판매할 게임이라면 서로 다른 안내를 확인합니다','약관 5.2.1은 무료 결과물을 누구나 출처 표시 없이 상업적으로도 쓸 수 있도록 합니다. 법이 허용하고 제작자가 처분할 수 있는 권리에 한하며 제삼자 권리는 제외됩니다. 그런데 무료판 도움말은 상업 이용을 금지하고 요금표는 출처 표시를 요구합니다. **판매 전에 Tripo에 적용 조건을 확인합니다.** 나중에 결제해도 기존 무료 모형의 조건은 자동으로 바뀌지 않습니다.']
  ],
  prompt:'Tripo로 만든 찻잔을 앞뒤로 돌려 보도록 해 주십시오. 손잡이가 이어지는지 선으로 살피고 사용한 모델과 내려받을 수 있는 형식을 기록합니다. 판매용 후보는 이용 조건을 확인할 때까지 따로 표시해 주십시오.',
  refs:[
   ['Tripo: 무료판의 공개 범위와 다운로드 (영어)','https://www.tripo3d.ai/help/billing/free-plan-features-and-trial-information'],
   ['Tripo: 무료 결과물과 연령에 관한 약관 (영어)','https://www.tripo3d.ai/terms'],
   ['Tripo: 자동 리깅과 관절 보정 (영어)','https://www.tripo3d.ai/product-doc/studio/module-post-processing/rigging-animation'],
   ['Tripo: 그림에서 입체 모형 만들기 (영어)','https://www.tripo3d.ai/product-doc/studio/model-generation/image-to-3d'],
   ['Meshy: 무료 파일의 이용 조건 (영어)','https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan'],
   ['Tripo: 모델별 내보내기와 상업 이용 표 (영어)','https://www.tripo3d.ai/product-doc/studio/getting-started/pricing-credits']
  ],
  next:['meshy','blender','mesh']
 },
 meshy:{
  lead:'Meshy는 그림을 입체 모형으로 바꾸는 서비스입니다. 무료판에서 새로 만든 모형은 표면 그림이 없는 Meshy 6 Lite만 월 10회까지 받을 수 있습니다.',
  fit:'직접 그린 등대의 지붕과 출입구 모양부터 확인할 때 고릅니다. 무료 계정에 매달 주는 생성용 100크레딧과 파일을 받는 횟수는 따로 셉니다.',
  risk:'학생이 그림을 보낼 때마다 게임이 Meshy에 모형 제작을 자동으로 요청하려면 유료판이 필요합니다. 무료판을 쓴다면 교사가 미리 받은 파일을 게임에 넣습니다.',
  essay:[
   ['등대 지붕을 바꿨다면 그 사실도 적습니다','무료 모형의 이용 허가인 **CC BY 4.0**은 출처 표시 등의 조건을 지키면 상업 이용을 허용합니다. 게임의 제작 정보에 Meshy와 이용 허가문 링크를 적고 무엇을 고쳤는지 밝힙니다. 저작자 이름과 원본 링크, 저작권 고지 등이 제공됐다면 함께 남깁니다. 참고한 그림을 쓸 권리도 따로 확인합니다.'],
   ['자동으로 만들 때는 작업 번호를 보관합니다','다른 프로그램에서 Meshy에 작업을 요청하는 통로가 API입니다. 무료판에서는 크레딧을 더 사도 API를 쓸 수 없습니다. 유료 API로 그림을 무늬 없는 Meshy 6 Lite 모형으로 만들면 건당 5크레딧이 듭니다. 첫 응답의 `result`에는 작업 번호가 들어 있습니다. 게임에 ‘준비 중’을 표시하고 그 번호로 진행 상태를 조회합니다.']
  ],
  prompt:'무늬를 입히기 전에 받은 Meshy 6 Lite 등대 모형을 돌려 볼 수 있게 해 주십시오. 지붕과 출입구가 보이는지 살피고 제작 정보에서 Meshy, CC BY 4.0 링크, 원본 출처와 변경 내용을 확인할 수 있게 합니다.',
  refs:[
   ['Meshy: 무료 생성과 다운로드 제한 (영어)','https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan'],
   ['Meshy: 가입 연령과 서비스 이용 약관 (영어)','https://www.meshy.ai/terms-of-use'],
   ['Creative Commons: 저작자 표시 4.0 조건 (영어)','https://creativecommons.org/licenses/by/4.0/'],
   ['Meshy: 이미지 변환 작업의 생성과 조회 (영어)','https://docs.meshy.ai/en/api/image-to-3d'],
   ['Meshy: 유료 API의 작업별 비용 (영어)','https://help.meshy.ai/en/articles/16815622-how-many-credits-does-each-meshy-api-task-cost'],
   ['Meshy: 상업 이용과 참조 원본의 권리 (영어)','https://help.meshy.ai/en/articles/16102098-can-i-use-meshy-assets-commercially']
  ],
  next:['mesh','tripo','blender']
 },
 higgsfield:{
  lead:'Higgsfield는 정지 그림에 움직임을 더해 영상으로 만드는 서비스입니다. 학생의 조작과 관계없이 같은 순서로 보여 줄 도입 장면에 어울립니다.',
  fit:'보물 창고 문이 열리면서 첫 문제가 나타나는 장면에 씁니다. 교사가 그림을 넣고 문이 움직이는 동안 카메라를 고정하라고 글로 지시합니다.',
  risk:'완성된 영상 속 문은 학생이 화면을 미는 만큼만 열 수 없습니다. 손으로 여는 문은 게임에서 배경과 따로 그린 뒤 손가락을 움직인 거리에 맞춰 옮깁니다.',
  essay:[
   ['한 편을 만들 때도 갱신 조건을 봅니다','무료판에는 매달 지급하는 크레딧이 없습니다. 미국 요금표에서 Starter는 월 결제 기준 **19달러에 270크레딧**입니다. 한국에서 청구될 금액은 결제 화면에서 확인합니다. 한 편에 드는 크레딧은 모델과 영상 길이, 해상도에 따라 다릅니다. 구독은 해지하지 않으면 같은 기간으로 자동 갱신됩니다. 홈페이지에서 직접 구독했다면 Payment Setting에서 해지할 수 있습니다.'],
   ['도입 영상은 교사가 준비합니다','학생이 생성 서비스에 가입할 필요가 없도록 완성한 영상을 게임에 넣습니다. 판매할 게임에 무료판 영상을 쓸 때는 조건을 한 번 더 확인합니다. 약관 4.4는 결과물의 상업 이용을 제한하지 않는다고 밝히지만 요금 안내에서는 무료판의 상업 이용을 제외합니다. 해당 기능에 적용되는 추가 약관이 기본 약관과 다르면 추가 약관이 우선합니다.']
  ],
  prompt:'보물 창고 문이 열리는 영상을 도입에 한 번 재생해 주십시오. loop는 끄고, 자동 재생이 NotAllowedError로 막히면 재생과 건너뛰기 버튼을 보여 줍니다. 건너뛰기를 누르면 pause()로 영상을 멈추고 첫 문제를 엽니다. 끝까지 본 경우에도 첫 문제가 한 번만 열리고 영상 소리가 남지 않는지 확인해 주십시오.',
  refs:[
   ['Higgsfield: 미국 요금표 (영어)','https://higgsfield.ai/pricing.md'],
   ['Higgsfield: 가입 연령과 결과물 이용 및 구독 갱신 (영어)','https://higgsfield.ai/terms-of-use-agreement'],
   ['Higgsfield: 그림에서 영상 만들기 (영어)','https://higgsfield.ai/image-to-video-ai'],
   ['Higgsfield: 무료판과 크레딧 기준 (영어)','https://higgsfield.ai/blog/higgsfield-pricing-explained'],
   ['MDN: 자동 재생 거절 처리 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play'],
   ['MDN: 재생 종료와 반복 설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/ended_event'],
   ['MDN: 재생 멈추기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/pause']
  ],
  next:['imageai','sprites','motionpref']
 },
 sprites:{
  lead:'여러 동작 그림을 한 장에 격자로 모아 두고 칸 좌표만 바꿔 재생하는 방식입니다. 칸 사이 여백과 재생 속도를 놓치면 테두리가 번지거나 동작이 밀립니다.',
  fit:'픽셀 아트나 손그림 캐릭터의 걷기, 달리기, 점프처럼 동작 수가 적고 그림의 개성을 살려야 할 때 고릅니다. 여러 그림을 한 장에 넣으면 화면에 함께 그릴 때 그림 파일을 덜 바꿔도 됩니다.',
  risk:'한 변의 상한이 4096픽셀인 기기에서는 가로 512픽셀짜리 그림 9장을 한 줄에 붙일 수 없습니다. 3장씩 3줄로 배치하거나 동작별로 시트를 나눕니다.',
  howto:{
   steps:[
    ['걷기 그림의 바닥선을 맞춥니다','128×128픽셀 칸 6개에 걷는 자세를 하나씩 그립니다. 땅을 딛는 발이 각 칸의 같은 높이에 오게 합니다.'],
    ['한 줄에 6칸을 배치합니다','이 예시는 바깥에 1픽셀, 칸 사이에 2픽셀을 비우고 테두리를 복제하지 않습니다. 내보낸 PNG가 **780×130픽셀**인지 확인합니다.'],
    ['Phaser에 자를 위치를 알려 줍니다','`load.spritesheet()`에서 칸 너비 `frameWidth`와 높이 `frameHeight`를 128로 둡니다. 바깥 여백 `margin`은 1, 칸 사이 간격 `spacing`은 2로 적습니다.'],
    ['초당 보여 줄 그림 수를 정합니다','`anims.create()`에서 0번부터 5번까지 순서대로 넣습니다. 초당 10장씩 반복하려면 `frameRate`는 10, `repeat`는 -1로 둡니다.']
   ],
   done:'한 바퀴가 0.6초 걸리고 바닥을 딛는 발의 높이가 일정합니다.',
   traps:[
    ['캐릭터 가장자리에 옆 칸 그림 조각이나 얇은 색 선이 번져 보입니다','영역 경계 밖의 색까지 섞일 수 있습니다.'],
    ['여백을 넣어 다시 내보냈더니 뒤쪽 칸으로 갈수록 그림이 잘리며 밀립니다','실제 칸 사이 간격과 `spacing` 값이 다릅니다.'],
    ['6칸 걷기 동작이 너무 빨리 지나가 발이 정신없이 움직입니다','`frameRate`와 `duration`을 모두 생략하면 기본값은 24 FPS입니다.'],
    ['픽셀 아트 캐릭터의 눈과 테두리 굵기가 움직일 때마다 들쭉날쭉해집니다','그림 중심을 맞추는 과정에서 픽셀 경계 사이에 놓일 수 있습니다.']
   ]
  },
  essay:[
   ['시트 한 변의 길이를 기기에 맞춥니다','WebGL은 여러 그림을 한 장에 모으면 한꺼번에 그리기 좋습니다. MDN은 거의 모든 기기에서 기대할 수 있는 크기로 한 변 **4096픽셀**을 듭니다. 간격 없이 512픽셀짜리 9장을 붙이면 가로가 4608픽셀입니다. 수업에 쓸 기기에서 텍스처 한 변의 상한인 `MAX_TEXTURE_SIZE`와 비교합니다.'],
   ['빈칸과 복제한 테두리를 구분합니다','그림을 확대할 때 옆 칸의 색까지 섞이면 가장자리에 얇은 줄이 나타날 수 있습니다. Aseprite의 `--shape-padding`은 칸 사이에 간격을 둡니다. `--extrude`는 각 그림의 테두리 색을 바깥으로 **1픽셀** 복제합니다. 두 옵션을 함께 썼다면 완성된 PNG에서 복제한 부분을 빼고 원래 그림이 시작하는 위치를 잽니다.'],
   ['그림 수와 초당 재생 수를 따로 정합니다','Godot 예제에서 걷기는 6장, 달리기는 8장입니다. 초당 10장씩 같은 시간 동안 보여 주면 걷기는 **0.6초**, 달리기는 0.8초가 걸립니다. Phaser에서 재생 속도인 `frameRate`와 전체 시간인 `duration`을 함께 주면 `frameRate`가 우선합니다.']
  ],
  prompt:'Phaser에서 한 줄짜리 walk_sheet.png가 780×130픽셀인지 확인하고 다르면 작업을 멈춰 알려 주십시오. 128×128픽셀 6칸을 margin 1, spacing 2로 자릅니다. 바닥을 딛는 발의 높이를 맞추고 0번부터 5번까지 frameRate 10, repeat -1로 반복해 주십시오. 첫 칸과 마지막 칸의 왼쪽 좌표가 각각 1과 651인지 봅니다. 6칸 모두 발이 바닥선에 닿고 한 바퀴가 0.6초 걸리는지 확인합니다.',
  refs:[
   ['MDN: WebGL 텍스처 크기와 그림 묶기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices'],
   ['Phaser: 스프라이트 시트 로더의 margin과 spacing (영어)','https://phaser.io/oss/docs/phaser/concepts/textures'],
   ['Phaser: 애니메이션 frameRate 기본 24 FPS와 duration (영어)','https://phaser.io/oss/docs/phaser/concepts/animations'],
   ['Godot: 2D 스프라이트 애니메이션 튜토리얼 (영어)','https://docs.godotengine.org/en/stable/tutorials/2d/2d_sprite_animation.html'],
   ['Godot: Sprite2D의 region_filter_clip_enabled와 centered (영어)','https://docs.godotengine.org/en/stable/classes/class_sprite2d.html'],
   ['Aseprite: CLI의 padding과 extrude 내보내기 옵션 (영어)','https://aseprite.org/docs/cli/'],
   ['Unity: Sprite Atlas의 Padding 기본 4픽셀 (영어)','https://docs.unity3d.com/Manual/sprite/atlas/sprite-atlas-reference.html'],
   ['Phaser: 시트를 자르는 좌표와 필수 칸 너비 (영어)','https://raw.githubusercontent.com/phaserjs/phaser/master/src/textures/parsers/SpriteSheet.js']
  ],
  next:['rig','spine','easing']
 },
 rig:{
  lead:'모델에 뼈대를 심고 각 뼈가 표면을 얼마나 움직일지 가중치로 정합니다. 같은 모델도 뷰어가 일부 가중치만 읽으면 관절 모양이 달라질 수 있습니다.',
  fit:'한 3D 캐릭터에 걷기, 인사, 점프 같은 여러 자세를 입히고 다른 동작 파일까지 다시 쓸 때 고릅니다. 팔꿈치 주변의 가중치를 조절하면 팔을 굽힐 때 표면이 접히는 모양이 달라집니다.',
  risk:'상자나 표지판처럼 관절을 구부릴 일이 없는 물체에는 뼈대를 넣지 않습니다. 불필요한 뼈가 늘어나면 계산량만 커지므로 일반 메시의 위치와 회전만 움직입니다.',
  essay:[
   ['뷰어가 가중치를 몇 개까지 읽는지 확인합니다','glTF 2.0은 꼭짓점 하나에 영향을 주는 뼈를 **한 세트에 최대 4개**씩 기록합니다. 여러 세트를 담아도 뷰어가 첫 세트만 읽을 수 있습니다. 이때는 사본에서 꼭짓점마다 영향을 주는 뼈를 최대 4개로 줄이고 원본과 같은 자세로 비교합니다. 소수로 기록한 가중치는 꼭짓점마다 모든 세트의 합을 1.0에 가깝게 맞춥니다.'],
   ['이름을 바꾸기 전에 관절 연결을 확인합니다','VRM 1.0은 `hips`와 `spine` 같은 역할마다 모델 안의 관절 번호를 지정합니다. 예를 들어 `leftUpperArm`은 왼쪽 위팔, `leftLowerArm`은 왼쪽 아래팔에 연결합니다. Godot의 `SkeletonProfileHumanoid`에는 4개 그룹으로 나눈 **56개 뼈**가 있습니다. 동작을 옮길 때는 두 목록에서 같은 역할을 하는 뼈를 찾습니다.']
  ],
  prompt:'VRM 1.0의 humanBones에서 왼쪽 위팔과 아래팔이 실제로 연결된 관절 번호를 확인해 주십시오. 한 세트만 읽는 뷰어용 사본은 꼭짓점마다 뼈를 최대 4개로 줄이고 가중치 합을 1로 맞춥니다. 같은 인사 동작에서 왼팔이 움직이고 팔꿈치 모양이 원본과 비슷한지 비교합니다.',
  refs:[
   ['Khronos Group: glTF 2.0 스키닝 가중치 4개와 합 1.0 규격 (영어)','https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html'],
   ['VRM Consortium: 휴머노이드 관절과 노드 연결 (영어)','https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/humanoid.md'],
   ['Godot: SkeletonProfileHumanoid 56개 뼈 구조 (영어)','https://docs.godotengine.org/en/stable/classes/class_skeletonprofilehumanoid.html'],
   ['Unity: 캐릭터 리깅 뼈 수와 4가중치 최적화 (영어)','https://docs.unity3d.com/Manual/ModelingOptimizedCharacters.html'],
   ['Blender: 웨이트 페인트 Limit Total과 Normalize All (영어)','https://docs.blender.org/manual/en/latest/sculpt_paint/weight_paint/editing.html'],
   ['Three.js: SkinnedMesh의 boundingSphere 갱신 (영어)','https://threejs.org/docs/pages/SkinnedMesh.html']
  ],
  next:['sprites','spine','easing']
 },
 spine:{
  lead:'Spine은 그림 조각에 뼈대를 붙여 움직이는 2D 편집기입니다. 게임에서 동작을 재생하는 코드인 런타임을 넣을 때는 배포 조건을 확인합니다.',
  fit:'한 2D 캐릭터의 의상과 무기를 바꾸며 걷기와 인사 동작을 다시 쓸 때 고릅니다. 게임에서는 미리 만든 동작을 섞거나 겹쳐 재생할 수 있습니다.',
  risk:'구매 예산이 없고 학생이 직접 만든 동작을 저장해 게임에 넣어야 한다면 체험판으로는 어렵습니다. 이때는 스프라이트 시트나 엔진에 내장된 애니메이션을 씁니다.',
  essay:[
   ['학생이 게임만 할 때와 직접 편집할 때를 구분합니다','제작자가 편집기 라이선스를 갖추고 약관 제2조를 지키면 게임만 하는 학생은 각자 편집기를 살 필요가 없습니다. 게임은 런타임에 주요 기능을 더해야 하며 편집기를 대체하는 제작 도구여서는 안 됩니다. 게임과 콘텐츠를 만들거나 수정할 때는 유효한 라이선스가 필요합니다. 마지막 수정 때도 유효했다면 제2.2조의 조건에 따라 **계약 기간이 끝난 뒤에도** 그 판을 배포할 수 있습니다. 배포 자료에 부록 A의 런타임 약관 전문과 저작권 고지를 넣습니다.'],
   ['파일을 내보낸 편집기와 런타임의 버전을 맞춥니다','Spine에서 내보낸 JSON이나 바이너리를 읽으려면 버전의 처음 두 숫자 묶음이 맞아야 합니다. 예를 들어 4.3.26으로 내보낸 파일에는 **4.3 계열** 런타임을 씁니다. 런타임을 4.2에서 4.3으로 올리면 기존 파일도 4.3 편집기에서 다시 내보냅니다. 새 판으로 저장하면 구판에서 열 수 없으므로 원본을 따로 보관합니다.']
  ],
  prompt:'캐릭터 JSON을 내보낸 편집기와 게임에 설치한 Spine Runtimes의 버전 계열을 대조해 주십시오. 두 버전이 모두 4.3 계열이면 캐릭터를 불러와 걷기와 인사를 재생합니다. 다르면 원본을 덮어쓰지 말고 두 버전을 알려 주십시오. 배포 자료에는 부록 A의 런타임 약관 전문과 저작권 고지를 넣습니다. 동작이 재생되고 배포 자료에 약관과 저작권 고지가 모두 있는지 확인합니다.',
  refs:[
   ['Esoteric Software: Spine Runtimes 라이선스 약관 (영어)','https://esotericsoftware.com/spine-runtimes-license'],
   ['Esoteric Software: Spine Editor 라이선스 약관 (영어)','https://esotericsoftware.com/spine-editor-license'],
   ['Esoteric Software: Spine 가격과 교육용 라이선스 (영어)','https://esotericsoftware.com/spine-purchase'],
   ['Esoteric Software: 편집기와 런타임 버전 동기화 (영어)','https://esotericsoftware.com/spine-versioning'],
   ['Esoteric Software: Spine 변경 기록과 최신 판 (영어)','https://esotericsoftware.com/spine-changelog'],
   ['Esoteric Software: Spine 런타임 구조 (영어)','https://esotericsoftware.com/spine-runtime-architecture'],
   ['Esoteric Software: 체험판의 저장과 내보내기 제한 (영어)','https://esotericsoftware.com/spine-download']
  ],
  next:['sprites','rig','easing']
 },
 easing:{
  lead:'시작과 끝 사이의 값을 채우는 동작을 트윈이라고 합니다. 속도가 변하는 방식인 이징에 따라 같은 시간에 열리는 메뉴도 다르게 느껴집니다.',
  fit:'버튼 눌림, 점수 팝업 등장, 카드 이동처럼 시작과 끝이 정해진 움직임에 민첩한 반응과 감속을 줄 때 고릅니다. 프레임 그림을 늘리지 않고도 무게감을 조절할 수 있습니다.',
  risk:'중력 낙하나 충돌 반사처럼 외부 힘에 따라 경로가 매 순간 바뀌는 움직임에는 맞지 않습니다. 그런 장면은 물리 엔진이나 매 프레임 속도 계산으로 처리합니다.',
  essay:[
   ['들어올 때는 빠르게 출발하고 나갈 때는 가속합니다','Microsoft의 WinUI 3은 화면 요소에 쓰는 시간을 일반 250밀리초(ms), 빠름 167ms, 더 빠름 83ms로 구분합니다. 등장할 때는 빠르게 출발해 멈추고, 사라질 때는 점점 빨라지는 곡선을 예로 듭니다. 웹 메뉴를 열 때 처음에 굼떠 보인다면 시간을 그대로 두고 `ease-in`을 **`ease-out`**으로 바꿔 비교합니다.'],
   ['같은 속성을 바꾸는 동작만 중단합니다','버튼이 커지는 중에 포인터를 빼면 크기를 바꾸는 두 동작이 겹칠 수 있습니다. Phaser의 `killTweensOf(target)`은 그 버튼의 다른 동작까지 끕니다. 크기만 바꾸려면 해당 트윈을 저장해 Phaser에서는 `stop()`, Godot에서는 `kill()`로 멈춥니다. GSAP의 `overwrite` 기본값은 `false`입니다. **`"auto"`**로 설정하면 처음 그릴 때 진행 중인 동작에서 충돌하는 속성만 중단합니다.'],
   ['동작 줄이기 설정을 켠 학생을 배려합니다','화면을 크게 확대하거나 좌우로 미는 동작이 불편한 학생도 있습니다. 웹에서는 `prefers-reduced-motion: reduce`로 기기에 설정한 동작 줄이기 여부를 확인합니다. 이때 팝업을 바로 표시하거나 짧게 투명도만 바꿉니다.']
  ],
  prompt:'Phaser 퀴즈 버튼의 원래 크기를 저장해 주십시오. 포인터가 들어오거나 나가면 진행 중인 크기 트윈만 stop()으로 멈춥니다. 현재 크기에서 시작해 진입 시 원래보다 살짝 크게, 이탈 시 원래 크기로 167ms 동안 감속하며 바꿉니다. 동작 줄이기를 켜면 확대를 중단하고 원래 크기에서 색만 바꿉니다. 버튼 경계를 빠르게 5번 오간 뒤 밖에서 멈추면 원래 크기인지 확인합니다. 안에서 멈춰도 확대가 누적되지 않고 동작 줄이기를 켜면 색만 바뀌는지 봅니다.',
  refs:[
   ['Microsoft Learn: WinUI 3 Fluent 모션 지속 시간과 이징 (영어)','https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing'],
   ['web.dev: UI 이징 선택 기준 (영어)','https://web.dev/articles/the-basics-of-easing?hl=en'],
   ['MDN: prefers-reduced-motion 동작 줄이기 지침 (영어)','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion'],
   ['MDN: CSS easing-function 개요 (영어)','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function'],
   ['Phaser: Tweens 충돌 방지와 killTweensOf (영어)','https://phaser.io/oss/docs/phaser/concepts/tweens'],
   ['GSAP: Tween의 overwrite 기본값과 충돌 정리 (영어)','https://gsap.com/docs/v3/GSAP/Tween/'],
   ['Godot: Tween의 kill() 중단 절차 (영어)','https://docs.godotengine.org/en/stable/classes/class_tween.html']
  ],
  next:['particles','stateanim','sprites']
 },
 particles:{
  lead:'작은 입자에 속도와 수명을 주어 불꽃이나 먼지를 만듭니다. 저사양 기기에서는 입자 수와 함께 반투명한 그림이 겹치는 면적도 살핍니다.',
  fit:'별 획득, 착지 먼지, 정답 반짝임처럼 1초 이내로 짧게 퍼졌다 사라지며 행동 결과를 알릴 때 고릅니다. 그림 시트를 따로 그리지 않고도 이동 방향과 타격감을 전할 수 있습니다.',
  risk:'넓게 퍼지는 반투명 연기나 안개가 발판과 경고 문구를 가릴 수 있습니다. 그런 배경 연출은 단색 변화나 짧은 테두리 강조로 바꿉니다.',
  essay:[
   ['입자 수가 같아도 겹치는 면적에 따라 부담이 달라집니다','반투명 연기가 겹치면 같은 픽셀을 여러 번 그립니다. 이렇게 한 자리를 덧그리는 일을 **오버드로**라고 합니다. 태블릿에서 연기가 퍼질 때만 끊긴다면 개수는 그대로 두고 입자 크기를 줄여 비교합니다. Godot에서는 그래픽 처리에 부담이 클 때 `CPUParticles2D`가 `GPUParticles2D`보다 잘 동작할 수도 있습니다.'],
   ['한 번에 내보낼 수와 동시에 보일 수를 나눠 정합니다','Phaser에서 수명이 500밀리초인 빛을 0.2초마다 16개씩 터뜨린다고 가정합니다. 0.4초에는 세 묶음이 겹쳐 **48개**가 남습니다. 동시에 살아 있는 수는 `maxAliveParticles`로 제한합니다. Unity의 `Max Particles`도 동시에 남아 있는 수를 제한하며 한도에 닿으면 일부 입자를 제거합니다.'],
   ['방출기는 고정하고 별의 위치만 전달합니다','Phaser에서는 방출기를 옮기면 앞서 나온 빛도 함께 움직입니다. 방출기를 `(0, 0)`에 두고 `explode(count, x, y)`에 별의 위치를 넘깁니다. `reserve()`로 미리 준비한 입자도 총수인 `maxParticles`에 포함됩니다. 총수 한도를 미리 채우면 첫 방출부터 막힐 수 있어 이 예제에서는 **동시 활성 수만 제한**합니다.']
  ],
  prompt:'Phaser에서 방출기 하나를 (0, 0)에 고정합니다. emitting: false, lifespan: 500, maxAliveParticles: 48, maxParticles: 0으로 설정하고 처음에만 reserve(48)을 호출해 주십시오. 별을 얻을 때마다 별의 월드 좌표 x, y로 emitter.explode(16, x, y)를 호출합니다. 처음에 빛 16개가 나오고 별을 0.2초 간격으로 5번 먹어도 앞선 빛이 끌려가지 않는지 봅니다. 활성 입자는 48개 이하이고 마지막 획득 1초 뒤에는 0개인지 확인합니다. 다시 별을 먹어도 빛이 나와야 합니다.',
  refs:[
   ['Godot: 2D 파티클 시스템과 CPUParticles2D 비교 (영어)','https://docs.godotengine.org/en/stable/tutorials/2d/particle_systems_2d.html'],
   ['Godot: CPUParticles2D와 구형 기기 호환 (영어)','https://docs.godotengine.org/en/stable/classes/class_cpuparticles2d.html'],
   ['Godot: GPU 최적화와 투명 오버드로 비용 (영어)','https://docs.godotengine.org/en/stable/tutorials/performance/gpu_optimization.html'],
   ['Phaser: ParticleEmitter 재사용과 explode 위치 전달 (영어)','https://phaser.io/oss/docs/phaser/concepts/gameobjects/particles'],
   ['Phaser: maxAliveParticles·maxParticles·reserve API (영어)','https://phaser.io/oss/docs/api-documentation/class/gameobjects-particles-particleemitter'],
   ['Unity: Particle System Main 모듈 Max Particles (영어)','https://docs.unity3d.com/Manual/PartSysMainModule.html'],
   ['Phaser: 방출 전 상한 검사와 비활성 입자 계산 (영어)','https://raw.githubusercontent.com/phaserjs/phaser/master/src/gameobjects/particles/ParticleEmitter.js']
  ],
  next:['easing','stateanim','sprites']
 },
 stateanim:{
  lead:'대기, 걷기, 점프, 공격 같은 동작 사이를 조건에 맞춰 넘기는 규칙입니다. 전환 시점과 완료 이벤트를 잘못 잡으면 조작이 늦거나 캐릭터가 굳습니다.',
  fit:'속도, 착지 여부, 공격 입력에 따라 동작이 수시로 바뀌는 캐릭터에 씁니다. 현재 동작에서 다음 동작으로 넘어갈 조건을 한곳에 모아 봅니다.',
  risk:'가만히 반짝이거나 회전만 하는 소품에는 상태 전환 구조를 넣지 않습니다. 상태가 하나뿐이면 단순 루프 애니메이션이나 트윈 하나로 끝냅니다.',
  essay:[
   ['입력 즉시 바꿀 전환과 끝난 뒤 바꿀 전환을 가릅니다','Godot의 `Immediate`는 바로 전환을 시작하고 `At End`는 현재 동작이 끝날 때까지 기다립니다. 두 자세를 섞는 시간인 `xfade_time`의 기본값은 0.0초입니다. Unity의 **`Has Exit Time`**을 켜고 `Exit Time`을 0.75로 두면 동작이 75% 진행된 뒤 다른 조건을 확인합니다. `Fixed Duration`을 켜면 `Transition Duration`은 초 단위이고, 끄면 출발 동작 길이에 대한 비율입니다.'],
   ['같은 시점에 어느 발이 닿는지 비교합니다','Godot의 **`Sync`**는 걷기를 재생하던 위치에서 달리기를 시작합니다. 걷기에서는 오른발, 달리기에서는 왼발이 닿는 시점이라면 전환할 때 발이 바뀝니다. 한 동작 안에서도 발이 미끄러지면 보폭과 실제 이동 거리를 비교합니다. Godot에서 뼈대 중심의 이동을 추출하는 루트 모션을 쓰면 그림은 제자리에서 움직입니다. `AnimationTree`에서 꺼낸 이동량을 캐릭터에 반영합니다.'],
   ['끝까지 재생했을 때와 중간에 끊겼을 때를 구분합니다','Godot은 반복 재생 중에 `animation_finished`를 보내지 않습니다. Phaser는 정한 횟수만큼 재생을 마치면 `ANIMATION_COMPLETE`를 보내지만 **무한 반복**에는 끝이 없습니다. 재생 중 `stop()`으로 끊거나 다른 동작을 시작하면 `ANIMATION_STOP`을 보냅니다. Three.js에서도 마지막 자세를 유지하는 `clampWhenFinished`는 중간에 끊긴 동작에는 적용되지 않습니다.']
  ],
  prompt:'Phaser에서 걷기는 반복하고 이동 중에만 ignoreIfPlaying을 true로 둡니다. 공격은 repeat: 0으로 한 번 시작하고 공격 중에는 걷기 재생 요청을 막아 주십시오. 점프 입력은 허용하고 점프하면 공격을 중단합니다. ANIMATION_COMPLETE와 ANIMATION_STOP에서 공격 동작인지 확인한 뒤 공격이 잠근 입력만 풀어 주십시오. 이동 키를 길게 눌러도 걷는 자세가 바뀌는지 확인합니다. 공격을 마친 뒤와 점프로 공격을 끊고 착지한 뒤에 각각 이동할 수 있어야 합니다.',
  refs:[
   ['Godot: AnimationTree 전환 방식과 Root Motion (영어)','https://docs.godotengine.org/en/stable/tutorials/animation/animation_tree.html'],
   ['Godot: AnimationNodeStateMachineTransition SwitchMode (영어)','https://docs.godotengine.org/en/stable/classes/class_animationnodestatemachinetransition.html'],
   ['Godot: AnimationMixer animation_finished 루프 예외 (영어)','https://docs.godotengine.org/en/stable/classes/class_animationmixer.html'],
   ['Unity: Animation Transitions의 Has Exit Time과 Fixed Duration (영어)','https://docs.unity3d.com/Manual/class-Transition.html'],
   ['Phaser: 애니메이션 이벤트와 ignoreIfPlaying (영어)','https://phaser.io/oss/docs/phaser/concepts/animations'],
   ['Three.js: AnimationAction crossFadeTo와 clampWhenFinished (영어)','https://threejs.org/docs/pages/AnimationAction.html']
  ],
  next:['easing','particles','sprites']
 },
 audio:{
  lead:'짧은 효과음과 긴 배경음은 파일 형식과 재생 방식을 나누어 다룹니다. 컴퓨터에서도 브라우저가 첫 입력 전 소리를 차단할 수 있습니다.',
  fit:'정답, 충돌, 시간 임박처럼 화면을 보는 동안 놓치기 쉬운 신호를 소리로도 알릴 때 씁니다. 효과음은 메모리에 담아 다시 쓰고 배경음은 앞부분부터 재생합니다.',
  risk:'게임을 음소거하거나 기기에서 소리를 끄면 소리로만 알린 경고를 놓칩니다. 정답과 오답, 남은 시간은 글자와 아이콘으로도 보여 줍니다.',
  howto:{
   steps:[
    ['효과음과 배경음의 형식과 재생 방식을 나눕니다','짧은 효과음은 미리 재생할 수 있게 풀어서 메모리의 `AudioBuffer`에 담습니다. 긴 배경음은 앞부분부터 재생할 수 있는 `<audio>`로 불러옵니다. 구형 아이패드에서 쓸 MP3 파일도 준비합니다.'],
    ['소리를 켜는 버튼에서 재생을 요청합니다','소리를 처리하는 `AudioContext`가 `suspended` 상태라면 버튼을 눌렀을 때 `resume()`을 호출합니다. 같은 클릭 안에서 배경음의 `play()`도 요청합니다. 거절되면 다시 누를 수 있는 버튼을 남깁니다.'],
    ['같은 효과음을 여러 번 재생합니다','소리 데이터는 다시 쓰되 재생을 맡는 `AudioBufferSourceNode`는 매번 새로 만듭니다. 같은 버퍼를 지정하고 출력에 연결한 뒤 `start()`를 한 번만 호출합니다.'],
    ['음소거 버튼과 시각 신호를 함께 시험합니다','배경음과 효과음을 끄는 토글을 화면 구석에 두고, 모든 중요 피드백을 화면에도 표시합니다. 무음 스위치를 켠 아이패드와 소리를 끈 크롬북에서 진행에 막힘이 없는지 확인합니다.']
   ],
   done:'시작 전에는 조용하고 효과음을 5번 연달아 재생해도 오류가 없으며 소리를 꺼도 화면만 보고 끝낼 수 있습니다.',
   traps:[
    ['배경음이 나오지 않고 play()에서 NotAllowedError가 뜹니다','브라우저가 배경음의 재생 요청을 허용하지 않았을 수 있습니다.'],
    ['아이폰에서 볼륨을 올려도 Web Audio 효과음이 들리지 않습니다','아이폰의 무음 설정과 게임의 음소거를 따로 확인합니다.'],
    ['크롬북에서는 들리던 .ogg 소리가 오래된 아이패드에서 안 나옵니다','사용 중인 iPadOS의 Safari가 해당 Ogg 형식을 지원하는지 봅니다.'],
    ['첫 효과음은 들리는데 두 번째부터 재생 오류가 납니다','한 번 시작한 재생 노드에 또 `start()`를 호출했을 수 있습니다.']
   ]
  },
  essay:[
   ['교사 컴퓨터에서 들려도 학생 기기에서는 다를 수 있습니다','Chrome은 71부터 Web Audio에도 자동 재생 정책을 적용합니다. 컴퓨터에서는 해당 사이트에서 소리와 함께 영상을 자주 재생했다면 자동 재생을 허용할 수 있습니다. 처음 접속한 학생도 소리를 켤 수 있도록 화면에 재생 버튼을 둡니다.'],
   ['기기가 무음이어도 정답을 확인할 수 있게 합니다','WebKit에는 아이폰을 무음으로 두면 Web Audio 효과음이 들리지 않는 사례가 있습니다. 미디어 재생용 `playback` 설정은 기기에서 듣던 다른 소리를 멈출 수 있습니다. 교실 퀴즈에서는 기기의 무음 설정을 존중하고 정답과 오답을 화면에 글자와 아이콘으로도 표시합니다.'],
   ['배경음 한 곡을 학급 전체가 받는 양을 계산합니다','표의 설정으로 만든 60초 곡을 학생 30명이 한 번씩 끝까지 받는다고 가정합니다. 캐시와 파일 부가 정보는 빼고 1MB를 1,000KB로 계산합니다. MP3는 1명당 24KB × 60초로 1,440KB이며, 30명이 받으면 **43.2MB**입니다. 같은 방식으로 WAV는 158.4MB, Ogg Vorbis는 28.8MB입니다.'],
   ['연타할 때 첫 소리와 다음 소리를 비교합니다','미리 풀어 둔 효과음은 재생할 때 파일을 다시 받을 필요가 없습니다. 브라우저에 원하는 지연 특성을 알리는 `latencyHint`는 이미 **`interactive`**가 기본값입니다. 브라우저가 요청을 그대로 따르지 않을 수 있습니다. 수업 기기에서 정답 표시와 소리를 비교해 첫 소리만 늦는지 매번 늦는지 확인합니다.']
  ],
  prompt:'게임은 소리 없이 시작합니다. 소리 켜기를 누르면 같은 클릭 안에서 AudioContext 상태가 suspended라면 resume()을 호출하고 배경음 MP3의 play()도 요청해 주십시오. NotAllowedError가 나면 재생 버튼을 다시 보여 줍니다. 정답 효과음은 MP3를 미리 풀어 두고 매번 새 재생 노드에 같은 버퍼를 연결합니다. 기기의 무음 설정을 유지하고 게임 음소거로 두 소리를 모두 끕니다. 정답과 오답은 글자로도 표시합니다. 소리를 켠 뒤 정답 효과음을 5번 연속 재생해도 오류가 없는지 확인합니다. 재생이 거절된 경우와 음소거한 경우에도 글자를 보고 문제를 풀 수 있는지 봅니다.',
  refs:[
   ['Chrome: 자동 재생 정책과 AudioContext resume (영어)','https://developer.chrome.com/blog/autoplay?hl=en'],
   ['MDN: 미디어·Web Audio 자동 재생과 NotAllowedError (영어)','https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay'],
   ['WebKit: 아이폰의 무음 설정과 Web Audio 사례 (영어)','https://bugs.webkit.org/show_bug.cgi?id=237322'],
   ['MDN: 오디오 세션 유형과 다른 소리에 미치는 영향 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type'],
   ['WebKit: Safari 18.4 Ogg Opus·Vorbis 지원 추가 (영어)','https://webkit.org/blog/16574/webkit-features-in-safari-18-4/'],
   ['Godot: 음원 저장 설정별 1초 용량 (영어)','https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_audio_samples.html'],
   ['MDN: AudioBufferSourceNode 1회 재생과 버퍼 재사용 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode'],
   ['MDN: AudioContext latencyHint 설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/AudioContext']
  ],
  next:['pixel','imageai','blender']
 },
 kenney:{
  lead:'Kenney는 그림, 3D 모델, 효과음을 묶음으로 제공하는 사이트입니다. 에셋 페이지의 게임 자료에는 출처 표시 의무가 없는 CC0가 적용됩니다.',
  fit:'수업 게임에서 같은 팩의 아이콘과 효과음을 여러 학생이 고쳐 쓸 때 고릅니다. 필요한 개별 팩은 유료 묶음을 사지 않고도 받을 수 있습니다.',
  risk:'현장 녹음된 사실적인 생활 소음이나 긴 환경음 샘플이 필요하면 Freesound를 봅니다. 다만 Freesound는 만 18세 이상 가입과 파일별 CC 라이선스 확인이 필요합니다.',
  howto:{
   steps:[
    ['개별 팩에서 무료 내려받기를 선택합니다','Impact Sounds 페이지에서 CC0 License를 확인하고 Download를 누릅니다. 기부하지 않으면 Continue without donating...을 고릅니다.'],
    ['파일과 원본 주소를 짝지어 둡니다','`assets/kenney/`에는 확인한 Kenney 자료를 넣습니다. 다른 곳에서 받은 파일은 원본 주소와 허가 조건을 `credits.json`에 기록합니다.'],
    ['재생이 안 될 때 오디오 형식을 확인합니다','Audacity의 File > Import > Audio로 OGG 파일을 엽니다. File > Export Audio에서 MP3나 WAV를 골라 새 파일로 저장합니다.'],
    ['선택 크레딧에는 텍스트나 공식 배지만 씁니다','감사를 남기고 싶으면 텍스트 "Kenney"나 `kenney.nl/badges`의 공식 배지를 넣습니다. 홈페이지 상단 로고를 따로 떼어 쓰지 않습니다.']
   ],
   done:'게임을 실행할 기기에서 그림을 확인하고 점프 버튼을 눌러 효과음이 들리는지 확인합니다.',
   traps:[
    ['Download를 눌렀더니 기부 창이 떠서 유료 결제해야만 받을 수 있는 줄 알았습니다','Impact Sounds의 기부 창에는 결제 없이 받는 선택지가 있습니다.'],
    ['같은 기기에서 MP3는 재생되는데 내려받은 OGG 효과음은 들리지 않습니다','브라우저가 해당 OGG 파일의 형식을 지원하지 않을 수 있습니다.'],
    ['CC0 자료라서 Kenney 홈페이지 상단 로고를 게임 시작 화면에 크게 넣었습니다','Kenney는 에셋 페이지의 게임 자료와 별도로 홈페이지 상단 로고는 따로 사용하지 말라고 안내합니다.'],
    ['Kenney 그림과 OpenGameArt 그림을 한 폴더에 섞어 썼다가 출처 표시가 필요한 파일을 구분하지 못했습니다','Kenney는 모든 팩이 CC0지만 OpenGameArt는 CC-BY 3.0·4.0 등 출처 의무가 있는 라이선스가 섞여 있습니다.']
   ]
  },
  essay:[
   ['CC0는 저작권을 풀지만 상표와 로고까지 풀지는 않습니다','CC0는 법이 허용하는 범위에서 저작권 등을 포기하는 방식입니다. 상업용 게임에도 자료를 복사하거나 고쳐 쓸 수 있습니다. **상표권과 특허권**, 다른 사람의 초상이나 사생활에 관한 권리는 별도로 확인합니다. 제작자가 게임을 보증한다고 오해할 표현도 피합니다.'],
   ['개별 팩과 일괄 묶음은 받는 방식이 다릅니다','필요한 팩만 따로 받으면 기부하지 않아도 됩니다. itch.io의 **Kenney Game Assets All-in-1**은 무료 공개 자료 60,000개 이상을 한 번에 받는 유료 묶음입니다. 효과음과 음악 반복 구간 1,200개 이상이 포함되며 Windows와 Linux에서는 선택형 보조 앱도 제공합니다.'],
   ['다른 사이트에서 받은 파일은 허가문을 따로 봅니다','OpenGameArt에는 CC0와 **CC BY 3.0·4.0** 등 여러 허가가 있습니다. 한 작품에 대안으로 여러 허가가 적혀 있다면 그중 하나를 골라 조건을 지킵니다. 파일을 폴더로 나눈 뒤에도 원본 페이지에서 저작자가 요청한 표시 문구를 확인합니다.']
  ],
  prompt:'assets/kenney/의 개별 PNG 스프라이트와 MP3로 변환한 효과음을 써서 점프 게임을 만들어 주십시오. 크레딧에는 텍스트 "Assets: Kenney (CC0)" 한 줄을 넣어 주십시오. 사용한 파일 경로를 credits.json과 대조해 주십시오. 폴더명으로 허가를 추정하지 마십시오. 원본 주소, 저작자, 작품명, 허가명과 링크, 수정 내역, 제공된 고지를 확인하고 필요한 문구를 크레딧에 표시합니다. 기록이 없거나 사용 조건을 확인하지 못한 파일은 제외하고 목록을 보여 주십시오.',
  refs:[
   ['Kenney: 지원 FAQ와 CC0·로고 안내 (영어)','https://kenney.nl/support'],
   ['Kenney: 선택 출처 표시용 공식 배지 (영어)','https://kenney.nl/badges'],
   ['Kenney: Game Assets All-in-1 묶음 안내 (영어)','https://kenney.itch.io/kenney-game-assets'],
   ['Kenney: 개별 무료 팩 예시와 기부 선택 안내 (영어)','https://kenney.nl/assets/impact-sounds'],
   ['Kenney: OGG 오디오 파일을 MP3·WAV로 변환하기 (영어)','https://kenney.nl/knowledge-base/general/convert-ogg-files-to-other-audio-formats'],
   ['Creative Commons: CC0 1.0 Universal 요약 (영어)','https://creativecommons.org/publicdomain/zero/1.0/deed.en'],
   ['OpenGameArt.org: FAQ와 다중 라이선스 출처 규칙 (영어)','https://opengameart.org/content/faq'],
   ['Audacity: 오디오 파일 내보내기 (영어)','https://manual.audacityteam.org/man/file_export_dialog.html']
  ],
  next:['sprites','audio','pixel']
 },
 freesound:{
  lead:'전 세계 이용자가 올린 효과음과 현장 녹음을 공유하는 사이트입니다. 내려받으려면 로그인해야 하고 계정은 만 18세부터 만들 수 있습니다.',
  fit:'문 여는 소리나 발자국처럼 특정 상황의 녹음을 찾을 때 고릅니다. 교사는 계정의 attribution list에서 내려받은 소리를 찾아 출처 목록을 만들 수 있습니다.',
  risk:'만 18세 미만 학생이 가입해 각자 내려받는 수업에는 맞지 않습니다. 출처 표시 의무가 없는 게임 효과음 묶음이 필요하다면 Kenney의 CC0 팩을 봅니다.',
  essay:[
   ['공개 여부와 이용 목적을 구분합니다','소리마다 CC0, CC BY, CC BY-NC 등 허가가 다릅니다. **CC BY-NC 4.0**에서는 상업적 이익이나 금전적 보상이 주된 목적인지 살핍니다. 옛 Sampling+는 창작적 변형과 원본 전체의 재배포에 서로 다른 조건을 둡니다. 해당 소리로 만든 작품 자체를 제외한 광고나 홍보에는 쓸 수 없습니다.'],
   ['소리 주소와 허가문 링크를 함께 남깁니다','내려받은 기록은 계정의 **attribution list**에서 찾습니다. CC BY 4.0 소리라면 ‘소리 제목 / 작성자 / 원본 주소 / CC BY 4.0 / 앞부분 자름’처럼 적습니다. 허가명에는 `https://creativecommons.org/licenses/by/4.0/` 링크를 연결합니다. 제공된 저작권·허가·면책 고지와 이전 수정 표시는 함께 남깁니다.'],
   ['교사가 먼저 받아 저작권 신고 위험까지 걸러 배부합니다','이용약관상 계정을 등록하려면 **만 18세 이상**이어야 하며, 로그인하지 않으면 파일을 내려받을 수 없습니다. 수업 전 교사가 본인 계정으로 효과음을 받아 라이선스별 폴더와 `credits.txt`로 묶어 나눕니다. 누구나 소리를 올리는 곳이라 저작권 있는 음원이 실수로 올라온 경우도 있으므로, 방송이나 상업 게임 추출음처럼 보이는 파일은 피하고 직접 녹음된 소리 위주로 고릅니다.']
  ],
  prompt:'교사가 제공한 Freesound 효과음 목록으로 게임 크레딧을 만들어 주십시오. 소리 제목과 작성자, 원본 주소, 허가명과 판, 허가문 링크를 구분합니다. 제공된 저작권·허가·면책 고지와 이전 수정 표시를 보존하고 이번 변경도 적습니다. 정보가 빠졌다면 추측하지 말고 확인할 파일을 알려 주십시오. CC BY-NC는 상업용에서 제외하고 두 링크를 각각 시험하는 방법도 적어 주십시오.',
  refs:[
   ['Freesound: FAQ 라이선스·출처 문구·attribution list (영어)','https://freesound.org/help/faq/'],
   ['Freesound: 이용약관과 만 18세 가입 조건 (영어)','https://freesound.org/help/tos_web/'],
   ['Creative Commons: CC0 1.0 Universal 요약 (영어)','https://creativecommons.org/publicdomain/zero/1.0/deed.en'],
   ['Creative Commons: CC BY 4.0 요약 (영어)','https://creativecommons.org/licenses/by/4.0/deed.en'],
   ['Creative Commons: CC BY-NC 4.0 요약 (영어)','https://creativecommons.org/licenses/by-nc/4.0/deed.en'],
   ['Kenney: 지원 FAQ와 CC0 정책 비교 (영어)','https://kenney.nl/support'],
   ['Creative Commons: Sampling Plus 1.0 요약 (영어)','https://creativecommons.org/licenses/sampling+/1.0/deed.en']
  ],
  next:['audio','sprites','safecheck']
 },
 hangulfont:{
  lead:'웹폰트는 브라우저가 내려받아 화면에 글자를 그리는 글꼴입니다. 일부 글자만 넣어 용량을 줄이면 입력칸에서 빠진 글자를 대신 그릴 글꼴도 필요합니다.',
  fit:'Windows, macOS, 크롬북, 태블릿에서 수업 웹앱과 게임의 한글 모양을 일관되게 맞출 때 적용합니다. 외부 CDN이 막힐 수 있는 교실에서는 원 허가문이 허용하는 WOFF2 파일을 앱 안에 함께 묶어 자체 호스팅합니다.',
  risk:'정적 부분 글꼴만 단독 지정해 학생이 이름이나 답안을 자유롭게 적는 입력칸에 붙이면 없는 글자가 깨지거나 튀어 보입니다. 전송량을 아예 없애야 하는 초경량 웹앱이라면 OS 시스템 한글 글꼴 스택만 씁니다.',
  essay:[
   ['글꼴 용량은 실제로 쓰는 굵기를 더해 봅니다','유니코드에는 한글 음절 **11,172자**가 따로 등록돼 있습니다. 글꼴마다 담은 글자와 압축 결과가 달라 음절 수만으로 용량을 알 수 없습니다. WOFF2는 웹에서 쓰는 압축 글꼴 형식입니다. 첫 화면에 필요한 굵기의 파일 크기를 더한 뒤 굵기를 바꿀 수 있는 가변 글꼴과 비교합니다.'],
   ['입력칸에서는 빠진 글자를 따로 시험합니다','브라우저는 `font-family`에 지정한 순서대로 **글자마다** 그릴 수 있는 글꼴을 찾습니다. 부분 글꼴에서 빠진 음절은 뒤의 글꼴로 표시돼 모양이 달라질 수 있습니다. 글자마다 모양이 달라지면 입력칸 전체에 기기의 한글 글꼴을 우선 적용합니다.'],
   ['눈누에서 글꼴을 고른 뒤 제작사의 허가문을 엽니다','눈누의 사용 범위 표는 참고용입니다. 제작사의 원문에서 앱에 글꼴 파일을 넣을 수 있는지, 수정과 재배포에 어떤 조건이 붙는지 확인합니다. Pretendard v1.3.9는 **Pretendard**를 예약된 글꼴 이름으로 지정합니다. 권리자의 명시적 서면 허락 없이 수정본의 기본 이름에 이 이름을 쓸 수 없습니다.']
  ],
  prompt:'웹 게임에 Pretendard v1.3.9 WOFF2를 적용해 주십시오. 자체 호스팅이라면 실제로 쓰는 굵기 2~3개만 넣고, unicode-range로 나뉜 동적 서브셋 파일에는 preload를 걸지 마십시오. input과 textarea에는 "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif 폴백을 반드시 이어 적습니다. 배포 폴더에 원본 SIL OFL 1.1 LICENSE 파일을 함께 두고, 이름 입력칸에 뷁·쀍을 입력했을 때 깨지지 않는지 확인 방법도 적어 주십시오.',
  refs:[
   ['Unicode Consortium: 한글 완성형 11,172자 FAQ (영어)','https://www.unicode.org/faq/korean.html'],
   ['Google web.dev: WOFF2 30% 압축과 preload 주의 (영어)','https://web.dev/articles/font-best-practices'],
   ['MDN: CSS unicode-range 선택 다운로드 동작 (영어)','https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/unicode-range'],
   ['MDN: CSS font-family 글자 단위 폴백 동작 (영어)','https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-family'],
   ['orioncactus: Pretendard 웹폰트와 다이나믹 서브셋 안내 (한국어)','https://github.com/orioncactus/pretendard/blob/main/packages/pretendard/README.md'],
   ['orioncactus: Pretendard v1.3.9 원 허가문 (영어)','https://github.com/orioncactus/pretendard/blob/v1.3.9/LICENSE'],
   ['orioncactus: v1.3.9 Regular 전체 파일 (영어)','https://github.com/orioncactus/pretendard/blob/v1.3.9/packages/pretendard/dist/web/static/woff2/Pretendard-Regular.woff2'],
   ['프로젝트눈누: 요약표 참고 안내와 원 허가문 확인 고지 (한국어)','https://noonnu.cc/font_page/694']
  ],
  next:['webui','responsive','safecheck']
 },
 canvas:{
  lead:'Canvas 2D는 웹페이지의 한 영역에 선과 그림을 직접 그리는 도구입니다. 선명하게 그리려면 화면에 보이는 폭과 안에 담을 픽셀 수를 따로 정합니다.',
  fit:'격자판에 움직이는 점을 그리고 손으로 짚은 곳에 표시할 때 고릅니다. 같은 격자는 한 번 그려 두고 다시 쓸 수 있습니다.',
  risk:'판 안에 그린 제출 단추는 화면 읽기 도구가 버튼으로 인식하기 어렵습니다. 키보드로 답을 고르거나 제출하는 곳은 HTML 버튼으로 만듭니다.',
  essay:[
   ['가운데 점의 가로 좌표가 100일 때와 200일 때','표시 폭이 200이고 내부 폭이 400인 판의 가운데를 누릅니다. 화면에서 잰 거리는 왼쪽 끝부터 100이지만 실제 그림의 픽셀 번호는 **100 × 400 ÷ 200 = 200**입니다. 화면 단위로 그리도록 배율을 맞췄다면 점을 찍을 때는 100을 그대로 씁니다. 여기에 다시 배율을 곱하면 점의 중심이 오른쪽 경계까지 밀립니다.'],
   ['점 몇 개까지 그릴 수 있는지 재는 법','초당 60장을 목표로 삼으면 한 장을 만드는 데 약 16.66밀리초가 있습니다. 브라우저도 이 시간을 쓰므로 web.dev는 앱이 맡은 일을 10밀리초 안에 마치는 목표를 제시합니다. 움직임이 끊기기 직전의 점 수를 기록할 때 기기와 판의 내부 크기도 함께 적습니다.'],
   ['격자를 저장할지, 그리는 일을 나눌지','같은 격자를 자꾸 그린다면 보이지 않는 판에 미리 그려 두고 복사합니다. 입력을 받는 동안 그림 계산도 따로 돌려야 한다면 별도 작업 공간인 워커를 씁니다. `OffscreenCanvas`로 그리기를 맡길 때는 워커에 판을 넘긴 뒤 그리기 도구를 꺼냅니다.']
  ],
  prompt:'Canvas 2D로 격자판을 만들고 누른 자리에 점을 찍어 주십시오. 표시 폭이 200이고 내부 폭이 400일 때 중앙을 눌러도 점이 가운데 오는지 시험합니다. 창 크기를 바꿔도 이전 점을 다시 그려 주십시오.',
  refs:[
   ['MDN: 고밀도 화면 보정 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio'],
   ['WebGL Fundamentals: 캔버스 좌표 환산 (영어)','https://webglfundamentals.org/webgl/lessons/webgl-picking.html'],
   ['MDN: 화면 크기와 접근성 (영어)','https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas'],
   ['MDN: 크기 재설정 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/width'],
   ['MDN: 그리기 권한 이전 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/transferControlToOffscreen'],
   ['MDN: 화면 밖에서 그리기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas'],
   ['web.dev: 프레임 시간 예산 (영어)','https://web.dev/articles/rendering-performance'],
   ['Chrome: 화면 누락 측정 (영어)','https://developer.chrome.com/docs/devtools/performance/reference?hl=en']
  ],
  next:['raster','svg','mesh'],
  howto:{
   steps:[
    ['판 크기 정하기','표시할 가로와 세로를 200픽셀씩으로 정하고 각각에 기기 픽셀 비율을 곱합니다. 비율이 2면 내부 너비가 400픽셀입니다.'],
    ['그리기 단위 맞추기','가로와 세로에 같은 비율로 `scale`을 적용합니다. 가로 좌표 100에 그린 세로선이 판 한가운데 오는지 봅니다.'],
    ['누른 곳 표시하기','판에 테두리와 여백이 없다면 누른 가로 위치에서 판의 왼쪽 끝 위치를 뺍니다. 세로도 위쪽 끝을 기준으로 계산해 손끝에 점이 찍히는지 봅니다.'],
    ['점 늘려 보기','판 크기는 고정하고 움직이는 점의 수만 늘려 Chrome 성능 기록을 남깁니다. 붉은 실선 무늬로 표시한 누락 구간과 그때의 점 수를 적습니다.']
   ],
   done:'창 크기를 바꿔도 누른 곳에 점이 남고 수업 기기에서 움직임이 끊기기 시작하는 조건을 설명할 수 있습니다.',
   traps:[
    ['태블릿에서 판의 테두리와 글자가 흐립니다','내부 그림이 표시 크기에 비해 작습니다.'],
    ['창 크기를 조절하자 그린 점이 사라집니다','너비나 높이를 다시 지정하면서 판이 초기화됐습니다.'],
    ['워커로 넘기려는데 InvalidStateError가 뜹니다','그리기 권한을 넘기는 순서를 확인합니다.']
   ]
  }
 },
 webgl:{
  lead:'WebGL 2는 웹에서 그래픽 장치로 입체 장면을 그리는 기능입니다. 여러 모형을 나란히 보여 줄 때도 그림판 하나를 나눠 쓸 수 있습니다.',
  fit:'모형 목록에서 하나를 고르고 앞뒤로 돌려 보는 활동에 맞습니다. 선택한 모형만 입체로 그리면 목록이 길어져도 그리기 환경은 하나로 유지됩니다.',
  risk:'학교 기기에서 처음부터 입체 화면을 열지 못할 수 있습니다. 이때도 관찰할 수 있도록 같은 모형의 사진과 설명을 준비합니다.',
  essay:[
   ['미리보기 하나도 화면 수에 들어갑니다','브라우저는 그림판에 연결한 그리기 환경을 컨텍스트라고 부릅니다. 작은 미리보기라도 판을 따로 만들면 컨텍스트를 하나씩 차지합니다. 여러 모형을 꼭 한꺼번에 보여 줘야 한다면 한 판에 각 모형이 들어갈 구역을 나눕니다.'],
   ['태블릿에서 그림 한 변의 상한을 읽습니다','모형 표면에 붙이는 그림을 텍스처라고 합니다. MDN은 한 변 4096픽셀을 참고값으로 제시합니다. 수업용 태블릿에서는 **기기가 알려 주는 최대 변 길이**와 준비한 그림의 긴 쪽을 비교합니다. 그림이 상한 안에 들어와도 여러 페이지가 그래픽 장치에 큰 부담을 주면 연결을 잃을 수 있습니다.'],
   ['연결이 끊기면 다음 그림부터 멈춥니다','`webglcontextlost`는 이미 그리던 판의 연결을 잃었다는 알림입니다. 이 알림을 처리할 때 `preventDefault()`를 호출해 앱이 복원을 맡겠다고 알리고 다음 그림 예약을 취소합니다. 복원 알림을 기다리는 동안에는 모형 사진을 보여 줍니다.']
  ],
  prompt:'WebGL 2로 선택한 모형만 공용 그림판에 보여 주십시오. 초기화 실패와 실행 중 연결 유실을 구분해 기록합니다. 유실과 복원을 모의시험하고 복원 뒤에 처음과 같은 무늬가 나타나는지 확인해 주십시오.',
  refs:[
   ['MDN: 그리기 시작 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext'],
   ['Khronos: 복원 표준 (영어)','https://raw.githubusercontent.com/KhronosGroup/WebGL/main/specs/latest/1.0/index.html'],
   ['MDN: 복원 알림 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event'],
   ['Chromium: 활성 화면 상한 (영어)','https://raw.githubusercontent.com/chromium/chromium/main/content/renderer/webgraphicscontext3d_provider_impl.cc'],
   ['WebKit: 동시 컨텍스트 관리 (영어)','https://raw.githubusercontent.com/WebKit/WebKit/main/Source/WebCore/html/canvas/WebGLRenderingContextBase.cpp'],
   ['Mozilla: WebGL 기본 설정 (영어)','https://raw.githubusercontent.com/mozilla-firefox/firefox/main/modules/libpref/init/StaticPrefList.yaml'],
   ['MDN: 기기 한도 읽기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices'],
   ['Khronos: 유실·복원 확장 규격 (영어)','https://registry.khronos.org/webgl/extensions/WEBGL_lose_context/']
  ],
  next:['webgpu','drawcall','raster'],
  howto:{
   steps:[
    ['정지 사진에서 시작하기','사진 위에 3D 보기 버튼을 두고 새 판에서 `getContext("webgl2")`를 요청합니다. 실패하면 사진과 설명이 남습니다.'],
    ['그림 크기 확인하기','같은 기기에서 `gl.getParameter(gl.MAX_TEXTURE_SIZE)`를 표시합니다. 모형 표면에 붙일 그림의 긴 변이 이 값을 넘는지 봅니다.'],
    ['연결 끊기 시험하기','시험용 확장인 WEBGL_lose_context 객체를 미리 변수에 받아 두고 `loseContext()`를 호출합니다. `webglcontextlost`에서 `preventDefault()`를 부르고 그리기를 멈춘 뒤 사진으로 돌아가는지 봅니다.'],
    ['복구 기다리기','유실 알림 처리가 끝난 뒤 미리 받아 둔 확장 객체로 `restoreContext()`를 호출합니다. 복원 알림이 온 다음 모형과 표면 그림이 모두 돌아오는지 봅니다.']
   ],
   done:'입체 화면이 끊길 때는 사진을 볼 수 있고, 복원 뒤에는 무늬가 있는 모형을 다시 돌릴 수 있습니다.',
   traps:[
    ['처음부터 그림이 없고 getContext가 null을 돌려줍니다','이미 다른 방식으로 연 판인지 확인합니다.'],
    ['미리보기를 늘리자 먼저 열었던 모형이 사라집니다','활성 상태인 그리기 환경이 너무 많습니다.'],
    ['연결이 돌아왔는데 모형이나 표면 무늬가 빠져 있습니다','끊기기 전의 그림과 모양 데이터를 다시 올려야 합니다.']
   ]
  }
 },
 webgpu:{
  lead:'WebGPU는 웹에서 그래픽 장치에 그림과 계산을 함께 맡기는 기능입니다. 같은 버전의 Chrome을 써도 크롬북 기종에 따라 지원 여부가 달라집니다.',
  fit:'입자의 위치를 한꺼번에 계산하고 그 결과를 바로 그림으로 보여 줄 때 고릅니다. 수업용 기기에서 그래픽 장치가 준비되는지 먼저 확인합니다.',
  risk:'기기가 섞인 반에서 WebGPU만 준비하면 일부 학생은 관찰을 시작하지 못할 수 있습니다. 같은 현상을 볼 수 있는 WebGL 2 화면도 준비합니다.',
  essay:[
   ['크롬북에서는 두 가지를 확인합니다','Chrome 113에서는 Vulkan이라는 그래픽 처리 방식을 지원하는 크롬북부터 WebGPU를 쓸 수 있었습니다. 수업에 쓸 주소를 열고 먼저 브라우저가 그래픽 장치를 찾는지 봅니다. 장치가 보이면 실험에 필요한 기능을 요청해 실제로 쓸 수 있는지 확인합니다.'],
   ['대체 화면에서도 같은 현상을 관찰합니다','WebGL 2 자체에는 WebGPU의 컴퓨트 셰이더가 없습니다. Three.js의 WebGPURenderer가 WebGL 2로 전환하더라도 입자 계산까지 그대로 돌아가는지 직접 시험합니다. 시작 화면에 현재 그리기 방식을 표시해 두면 학생이 어느 경로를 보는지 알 수 있습니다.']
  ],
  prompt:'입자의 움직임을 보여 줄 때 WebGPU 기능과 장치 생성 결과를 차례로 확인해 주십시오. 어느 단계에서든 실패하면 WebGL 2로 준비한 장면을 열고 현재 방식을 표시합니다. 양쪽 모두에서 입자가 움직이는지 시험해 주십시오.',
  refs:[
   ['Chrome: 최초 지원 기기 (영어)','https://developer.chrome.com/docs/web-platform/webgpu/overview?hl=en'],
   ['WebKit: Safari의 WebGPU (영어)','https://webkit.org/blog/17312/webkit-features-in-safari-26-0/'],
   ['GPU for the Web: 브라우저 구현 현황 (영어)','https://github.com/gpuweb/gpuweb/wiki/Implementation-Status'],
   ['MDN: GPU 지원 자료 (영어)','https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/GPU.json'],
   ['MDN: 그래픽 장치 요청 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/GPU/requestAdapter'],
   ['MDN: 장치 만들기 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/GPUAdapter/requestDevice'],
   ['Chrome: 기기별 지원 확인 (영어)','https://developer.chrome.com/docs/web-platform/webgpu/troubleshooting-tips?hl=en'],
   ['Three.js: 그리기 방식 선택 (영어)','https://threejs.org/manual/pages/webgpurenderer.html']
  ],
  next:['webgl','drawcall','raster']
 },
 shader:{
  lead:'셰이더는 그래픽 장치에서 꼭짓점의 위치나 화면에 찍을 색을 계산하는 프로그램입니다. 구의 표면을 거칠게 바꾸면 밝은 점이 넓게 퍼집니다.',
  fit:'구의 모양과 조명을 그대로 두고 반사광이 달라지는 이유를 설명할 때 씁니다. 밝은 부분의 폭과 모서리에 맺힌 빛을 함께 살핍니다.',
  risk:'화면을 채운 물체의 색을 복잡하게 계산하면 오래된 기기에서 움직임이 끊길 수 있습니다. 먼저 작게 그려 확대한 화면으로 바꾸고 선명도와 속도를 견줍니다.',
  essay:[
   ['거칠기와 밝기를 구별합니다','Three.js 표준 재질에서 거칠기가 0이면 거울처럼 반사하고 1이면 빛이 넓게 퍼집니다. 유광에서 반광으로 바꿀 때는 흰 점의 가장자리를 따라가 봅니다. 조명은 그대로인데 점이 넓어지면서 가운데가 흐려집니다.'],
   ['오류 기록에서 고칠 줄을 찾습니다','그래픽 장치가 실행할 형태로 코드를 바꾸는 과정을 컴파일이라고 합니다. 경고만 있어도 기록이 남으므로 `COMPILE_STATUS`로 실패를 먼저 확인한 뒤 `getShaderInfoLog()`를 엽니다. 번역 도구가 ANGLE이라면 `ERROR:` 뒤에 파일 번호, 줄 번호, 문제 표현, 설명 순으로 읽습니다.']
  ],
  prompt:'조명과 구의 모양은 고정하고 표면 거칠기만 바꿔 주십시오. 휴대폰에서도 유광과 무광의 반사광 차이가 보이는지 확인합니다. 컴파일에 실패하면 해당 줄과 오류 내용을 함께 표시해 주십시오.',
  refs:[
   ['MDN: 색과 위치 계산 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial/Adding_2D_content_to_a_WebGL_context'],
   ['Three.js: 표준 재질의 거칠기 (영어)','https://threejs.org/docs/pages/MeshStandardMaterial.html'],
   ['MDN: 화면 비용과 정밀도 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices'],
   ['WebGL Fundamentals: 모바일 정밀도와 반사광 (영어)','https://webglfundamentals.org/webgl/lessons/webgl-precision-issues.html'],
   ['MDN: 셰이더 오류 기록 (영어)','https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/getShaderInfoLog'],
   ['ANGLE: 오류 위치와 메시지 (영어)','https://raw.githubusercontent.com/google/angle/main/src/compiler/translator/Diagnostics.cpp'],
   ['WebGL2 Fundamentals: 이전 문법에서 바뀐 점 (영어)','https://webgl2fundamentals.org/webgl/lessons/webgl1-to-webgl2.html'],
   ['ANGLE: 이름을 찾지 못한 오류 (영어)','https://raw.githubusercontent.com/google/angle/main/src/compiler/translator/ParseContext.cpp']
  ],
  next:['mesh','raster','svg']
 }
}

export const extras = {
 raster:{
  kind:'concept',
  depth:'A',
  quick:{scene:'들판 위를 달리는 말의 갈기 표현',decide:'가로·세로 픽셀 수와 저장 형식',myth:'파일을 줄이면 메모리도 그만큼 줄어든다는 생각'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'16픽셀',see:'왼쪽 나침반에서 흰 바늘 끝이 몇 칸으로 뭉쳐 보입니다.'},
   {control:'128픽셀',see:'바늘의 사선이 더 촘촘해집니다. 오른쪽 나침반의 바늘은 그대로입니다.'}
  ],
  panel:{
   title:'들판 사진과 말 그림을 따로 저장합니다',
   cols:['그림','첫 후보','비교할 부분'],
   rows:[
    ['들판 사진','손실 AVIF','JPEG와 비교해 풀잎의 명암이 남는지 봅니다.'],
    ['말 그림 원본','PNG','갈기 사이로 바닥이 보이는지 살핍니다.'],
    ['전송할 말 그림','무손실 WebP','PNG와 색과 투명도가 같은지 보고 바이트 수를 비교합니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'Godot에서 주변 색을 섞어 그릴 때 투명한 부분의 색이 경계로 번질 수 있습니다.',
    fix:'원본에 띠가 없다면 가져오기 설정의 Process에서 `Fix Alpha Border`를 확인합니다. 기본값은 켜짐입니다. 꺼져 있다면 켜고 다시 가져옵니다.',
    verify:'밝은 곳과 어두운 곳에 말을 번갈아 놓고 띠가 줄었는지 봅니다.'
   },
   {
    cause:'캔버스는 기본적으로 확대할 때 경계를 부드럽게 그립니다.',
    fix:'그림을 그리기 전에 `imageSmoothingEnabled`를 `false`로 설정합니다.',
    verify:'같은 배율에서 모서리의 네모난 칸이 구분되는지 봅니다.'
   },
   {
    cause:'브라우저가 AVIF 후보를 건너뛴 뒤 읽을 배경이 없습니다.',
    fix:'`picture` 안의 `source`에 `type` 값 `image/avif`를 지정하고 `img`에 같은 사진의 JPEG를 연결합니다.',
    verify:'AVIF `source`에 `type`이 `image/avif`로 들어 있는지 보고, `type`을 미지원 값으로 바꿨을 때 JPEG 들판이 나타나는지 확인합니다.'
   }
  ]
 },
 svg:{
  kind:'concept',
  depth:'A',
  quick:{scene:'작은 힌트 버튼과 큰 안내판에 쓸 돋보기',decide:'그림 전체를 보일지 칸을 채울지',myth:'그림 파일에는 코드가 없다는 생각'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'48픽셀',see:'왼쪽 나침반의 원 둘레에 작은 계단이 보입니다. 오른쪽 원의 윤곽은 바뀌지 않습니다.'},
   {control:'16픽셀',see:'왼쪽 원의 계단이 더 커져 오른쪽과의 차이가 뚜렷해집니다.'}
  ],
  panel:{
   title:'정사각형 그림을 긴 칸에 넣어 봅니다',
   intro:'그림을 가운데 놓고 칸 바깥은 가린 경우입니다.',
   cols:['맞춤 값','원래 비율','가로로 긴 칸에서 보이는 모습'],
   rows:[
    ['meet','유지합니다.','그림 양옆이 비고 위아래 끝이 모두 보입니다.'],
    ['slice','유지합니다.','칸을 다 채우면서 그림의 위아래가 칸 밖으로 나갑니다.'],
    ['none','칸에 맞춰 바꿉니다.','렌즈가 옆으로 긴 타원이 됩니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'그림이 칸 밖까지 커졌을 수 있습니다.',
    fix:'`slice`는 그림과 칸의 비율이 다를 때 일부를 칸 밖으로 밀어냅니다. 손잡이가 `viewBox` 안에 있는지 보고 `meet`로 바꿉니다.',
    verify:'세로로 긴 칸과 가로로 긴 칸에서 손잡이 끝을 찾습니다.'
   },
   {
    cause:'가로와 세로를 서로 다른 배율로 늘렸을 수 있습니다.',
    fix:'`none`으로 설정했다면 `xMidYMid meet`로 바꿉니다.',
    verify:'버튼 폭을 바꿔도 렌즈의 가로와 세로 길이가 같은지 봅니다.'
   },
   {
    cause:'이미지 안의 자바스크립트는 실행이 제한됩니다.',
    fix:'SVG 안에서 클릭을 처리했다면 해당 코드를 빼고 페이지의 버튼에 동작을 연결합니다.',
    verify:'돋보기 그림을 누를 때와 그림 바깥의 버튼 여백을 누를 때 모두 같은 힌트가 뜨는지 봅니다.'
   },
   {
    cause:'브라우저에 따라 SVG를 이미지로 표시할 때 외부 파일을 불러오지 못합니다.',
    fix:'별이 다른 파일을 가리키는지 확인하고 필요한 선을 SVG 안에 직접 그립니다.',
    verify:'실제 버튼에서 렌즈 안에 별이 나타나는지 봅니다.'
   }
  ]
 },
 pixel:{
  kind:'concept',
  depth:'B',
  quick:{scene:'작은 캐릭터의 눈과 옷 색을 살릴 때',decide:'한 칸을 몇 배로 그릴지와 색 번호',myth:'정수 배율만 맞추면 또렷하다는 생각'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'16픽셀',see:'파란 바탕과 흰 바늘이 만나는 곳에서 네모난 색 칸이 크게 보입니다.'},
   {control:'48픽셀',see:'왼쪽 나침반의 색 칸이 작아지고 바늘 가장자리의 계단이 더 촘촘해집니다.'}
  ],
  panel:{
   title:'옷 색을 바꿀 때 팔레트가 하는 일',
   cols:['색상 모드','색을 고르는 방법','팀 색을 바꿀 때'],
   rows:[
    ['Indexed','색을 모아 둔 팔레트에서 최대 256색을 번호로 지정합니다.','옷에 쓴 번호의 색을 고치면 그 번호를 쓰는 칸이 함께 바뀝니다.'],
    ['RGB','팔레트에 없는 색도 바로 칠합니다.','팔레트만 고쳐도 옷이 따라 바뀌지는 않습니다. 옷 부분에 새 색을 칠합니다.']
   ]
  },
  traps:[
   {
    symptom:'캔버스 안에서 눈 주변에 옅은 색이 번집니다',
    cause:'확대할 때 이웃한 색을 섞는 보간이 켜져 있습니다.',
    fix:'`drawImage`로 키우기 전에 `imageSmoothingEnabled`를 `false`로 둡니다.',
    verify:'눈과 얼굴 사이에 흐린 띠가 남는지 살핍니다.'
   },
   {
    symptom:'화면을 확대하니 같은 굵기의 줄무늬가 들쭉날쭉합니다',
    cause:'웹페이지 한 칸이 기기 화면의 칸에 딱 맞지 않으면 일부 줄이 더 두껍게 보일 수 있습니다.',
    fix:'브라우저의 페이지 확대를 기본 배율로 돌려 봅니다. 기본 배율에서도 고르지 않다면 기기 화면의 `devicePixelRatio`가 정수가 아닌지 확인합니다.',
    verify:'기본 배율에서 줄 폭이 고른지 보고 수업 기기에서도 같은 장면을 엽니다.'
   },
   {
    symptom:'옷을 파란색으로 바꾸자 눈까지 파래집니다',
    cause:'Indexed 모드에서 눈과 옷에 같은 색 번호를 썼습니다.',
    fix:'팔레트에 눈 전용 색 번호를 따로 만들어 눈을 다시 칠한 뒤, 옷에 쓴 번호의 색만 바꿉니다.',
    verify:'두 팀의 캐릭터를 견주어 눈 색이 그대로인지 확인합니다.'
   }
  ]
 },
 mesh:{
  kind:'concept',
  depth:'C',
  quick:{scene:'지붕을 돌려 보며 빈 곳을 찾을 때',decide:'삼각형 수와 겉을 향한 면',myth:'모든 게임에 같은 면 수가 맞는다는 생각'},
  meta:{checked:'2026-12-22'},
  scope:'물체를 돌려 보며 모양과 표면을 따로 고쳐야 할 때 씁니다.',
  observe:[
   {control:'실시간 3D',see:'모형 아래에 면 구조 버튼이 나타납니다. 이 버튼을 누르면 지붕과 바위를 나눈 삼각형의 선이 드러납니다.'}
  ],
  traps:[
   {
    symptom:'지붕 조각이 안에서는 보이고 밖에서는 사라집니다',
    cause:'그 조각의 앞면이 건물 안쪽을 향했을 수 있습니다. 면의 앞뒤는 꼭짓점을 잇는 순서에 따라 달라집니다.',
    fix:'면에 수직인 방향을 법선이라고 합니다. Blender의 Face Orientation으로 뒤집힌 면을 찾습니다. Edit Mode에서 그 면만 골라 Mesh > Normals > Flip으로 앞뒤를 바꿉니다.',
    verify:'다시 내보낸 모형을 앞면만 그리는 설정으로 돌려 보며 바깥쪽의 빈 곳이 사라졌는지 확인합니다.'
   }
  ]
 },
 uv:{
  kind:'concept',
  depth:'C',
  quick:{scene:'상자에 운송장과 품목 코드를 붙일 때',decide:'펼칠 모서리와 무늬 사이의 여백',myth:'접히는 곳마다 무늬가 끊긴다는 생각'},
  meta:{checked:'2026-12-22'},
  scope:'한 장의 그림에서 면마다 다른 무늬를 골라 입힐 때 살펴봅니다.',
  observe:[
   {control:'앞면 · 취급주의',see:'전개도 가운데 칸과 입체 상자 앞면의 주황 취급주의 라벨이 함께 강조됩니다. 중심 좌표는 U 0.34, V 0.35입니다.'},
   {control:'옆면 · 품목 코드',see:'강조 표시가 오른쪽 칸과 상자 옆면의 청록색 라벨로 옮겨 갑니다. 중심이 U 0.66, V 0.40으로 바뀝니다.'}
  ],
  traps:[
   {
    symptom:'상자 앞면을 똑바로 봐도 네모난 라벨이 비뚤어져 있습니다',
    cause:'모형을 펼치면서 원래 직각이던 모서리의 각도가 달라졌을 수 있습니다.',
    fix:'원본 그림의 모양을 먼저 봅니다. 전개도에서 각도가 어긋났다면 UV Editor의 UV > Minimize Stretch로 차이를 줄입니다.',
    verify:'상자 앞면을 다시 정면에서 보고 라벨의 네 모서리가 원본처럼 직각인지 살핍니다.'
   },
   {
    symptom:'상자를 멀리서 보면 이음새에 다른 색이 번집니다',
    cause:'작게 표시할 때 이웃한 색을 섞는 과정에서 조각 바깥의 색이 들어올 수 있습니다.',
    fix:'조각 사이를 띄웁니다. Blender의 Cycles에서 구울 때 Margin의 Type을 Extend로 정하고 픽셀 단위인 Size를 늘립니다.',
    verify:'같은 상자를 가까이서 본 다음 게임에 쓸 크기까지 줄여 색 띠가 남는지 봅니다.'
   }
  ]
 },
 blender:{
  kind:'tool',
  depth:'B',
  quick:{pick:'의자 치수와 부품을 손봐서 GLB로 보낼 때',avoid:'원래 조명을 그대로 옮겨야 할 때',device:'Windows ZIP판은 관리자 권한 불필요'},
  meta:{
   checked:'2026-12-22',
   version:{value:'5.2.6',released:'2026-12-15',src:'https://download.blender.org/release/Blender5.2/'}
  },
  panel:{
   title:'웹으로 보낼 의자에 맞춰 내보내기를 정합니다',
   cols:['설정','쓰는 경우','열어 보고 확인할 것'],
   rows:[
    ['glTF Binary','모양과 표면 그림을 묶어 보냅니다.','GLB 하나로 의자와 무늬가 함께 보입니다.'],
    ['선택한 물체','의자 부품을 고른 뒤 Include의 Selected Objects를 켭니다.','시험용 바닥과 책상이 빠지고 의자 부품은 남습니다.'],
    ['수정 효과','Data > Mesh의 Apply Modifiers로 수정 효과를 반영합니다.','의자 다리와 등받이의 윤곽이 작업 화면과 일치합니다.']
   ]
  },
  traps:[
   {
    symptom:'작업할 때 있던 의자 다리가 웹에서 빠집니다',
    cause:'따로 만든 다리를 선택하지 않고 Selected Objects로 내보냈을 수 있습니다.',
    fix:'작업 파일에서 빠진 부품을 찾아 좌판과 함께 선택한 뒤 다시 내보냅니다.',
    verify:'새 파일을 열고 밑면을 돌려 보며 다리를 하나씩 셉니다.'
   },
   {
    symptom:'의자에 닿던 빛이 웹에서 사라집니다',
    cause:'Blender의 Area 조명과 주변을 밝히는 World 조명은 glTF로 옮겨지지 않습니다.',
    fix:'두 조명에 의존했다면 웹 장면에도 의자 앞과 옆을 구분할 수 있도록 조명을 둡니다.',
    verify:'같은 방향에서 등받이 앞쪽과 옆쪽의 밝기를 비교합니다.'
   }
  ]
 },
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
 station:{
  kind:'concept',
  depth:'B',
  quick:{scene:'역을 지나친 열차와 멈춘 열차 구별',decide:'중심 위치와 이동이 끝났는지 여부',myth:'열차 앞부분만 닿아도 도착한다는 생각'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'3D 실행',see:'열차 위에 파란 삼각형이 나타납니다. 정차를 누르면 삼각형이 두 선 사이에서 초록색으로 바뀌고 문 열림이 표시됩니다.'},
   {control:'승강장',see:'승강장과 선로를 보여 주는 정지 그림으로 바뀝니다. 실시간 조작 버튼과 도착 횟수는 사라집니다.'}
  ],
  panel:{
   title:'열차가 같은 자리에 있어도 결과가 달라집니다',
   intro:'이 예제의 판정 함수에 위치와 이동 상태를 넣어 비교한 결과입니다.',
   cols:['중심 위치','이동 상태','문과 도착 횟수'],
   rows:[
    ['두 선 사이','멈추지 않고 통과합니다.','문은 닫혀 있고 도착 횟수는 그대로입니다.'],
    ['경계선 위','이번 방문에서 처음 멈춥니다.','문이 열리고 도착 횟수가 한 번 늘어납니다.'],
    ['구간 안','계속 멈춰 있습니다.','문은 열려 있고 횟수는 더 늘지 않습니다.'],
    ['구간 밖','정차한 뒤 출발합니다.','문이 닫히고 다음 방문을 셀 수 있습니다.']
   ]
  },
  traps:[
   {
    symptom:'다른 게임에 옮기자 멈춘 열차의 도착 횟수가 계속 오릅니다',
    cause:'화면을 그릴 때마다 처음 정차한 것으로 처리했습니다.',
    fix:'첫 정차를 기록하고 중심이 구간을 벗어날 때만 그 기록을 지웁니다. 누적 횟수는 남깁니다.',
    verify:'처음 멈춘 뒤 시점을 돌려도 도착 1회인지 봅니다.'
   },
   {
    symptom:'모형을 교체한 뒤 차체 부품이 없다는 오류가 납니다',
    cause:'이름의 첫 부분을 보고 열차를 찾는데 일치하는 부품이 없습니다.',
    fix:'차체와 바퀴 각각의 메시 이름이 `Train_`으로 시작하는지 밑줄까지 확인합니다. 상위 묶음 이름만 바꾸지 말고 승강장 메시에는 이 표시를 붙이지 않습니다.',
    verify:'열차를 출발시켜 바퀴가 차체와 함께 움직이고 승강장은 제자리에 남는지 봅니다.'
   }
  ]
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
 },
 tripo:{
  kind:'service',
  depth:'C',
  quick:{free:'월 200크레딧, H2.5 다운로드 15회',over:'자동 결제 없음, 한도·타 모델은 유료',school:'무료 결과는 기본 공개'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'약관상 만 13세 이상이어야 합니다. 개인정보처리방침이나 현지 법령이 더 높은 연령을 요구하면 그 기준을 따릅니다.',
    src:'https://www.tripo3d.ai/terms'
   }
  },
  scope:'다른 사람이 보거나 다시 써도 되는 자작 소품으로 입체 모양을 시험할 때 고릅니다.',
  traps:[
   {
    symptom:'P2.0으로 만든 찻잔의 가는 손잡이가 끊겨 보입니다',
    cause:'목표 면 수가 적으면 얇은 부분이 사라질 수 있습니다.',
    fix:'다른 조건은 그대로 두고 목표 면 수를 높여 다시 만듭니다.',
    verify:'면을 선으로 표시하고 손잡이가 찻잔에 닿는 양쪽 끝을 살핍니다.'
   },
   {
    symptom:'캐릭터가 팔을 들면 어깨가 움푹 들어갑니다',
    cause:'뼈대를 자동으로 붙이면서 팔을 움직일 때 어깨 표면이 지나치게 당겨질 수 있습니다.',
    fix:'가중치는 뼈가 표면을 당기는 정도입니다. Tripo 안에서는 직접 고칠 수 없으니 내보낼 수 있다면 FBX로 받아 Blender에서 조절합니다.',
    verify:'같은 각도로 팔을 올렸다 내릴 때 어깨가 접히는 모양을 비교합니다.'
   }
  ]
 },
 meshy:{
  kind:'service',
  depth:'C',
  quick:{free:'무늬 없는 6 Lite를 월 10회 다운로드',over:'크레딧 추가 구매로도 다운로드·API 불가',school:'만 18세 미만은 부모나 보호자 허락 필요'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'약관은 만 14세 또는 거주 국가에서 서비스 이용에 동의할 수 있는 최저 연령을 기준으로 둡니다. 만 18세 미만은 부모나 보호자의 허락도 필요합니다.',
    src:'https://www.meshy.ai/terms-of-use'
   }
  },
  scope:'모형에 무늬를 입히기 전에 파일을 받아도 되고 게임에 출처를 표시할 수 있을 때 고릅니다.',
  traps:[
   {
    symptom:'생성 크레딧이 남았는데 Download를 누르면 업그레이드 안내가 뜹니다',
    cause:'Meshy 6 Lite 외의 모델이거나 표면 그림을 입혔거나 이달의 다운로드 10회를 다 썼을 수 있습니다.',
    fix:'모델 이름과 남은 횟수를 먼저 봅니다. 횟수가 남았다면 무늬를 입히기 전의 6 Lite 모형을 선택합니다.',
    verify:'받은 파일을 열어 등대의 지붕 모양과 출입구 위치를 살핍니다.'
   }
  ]
 },
 higgsfield:{
  kind:'service',
  depth:'C',
  quick:{free:'일부 모델만 이용, 매달 주는 크레딧 없음',over:'추가 생성은 유료, 구독은 자동 갱신',school:'만 18세 이상, 현지 성년 기준도 확인'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'계정을 만들거나 서비스를 쓰려면 만 18세 이상이어야 합니다. 현지 성년 연령이 더 높으면 그 나이부터 이용할 수 있습니다.',
    src:'https://higgsfield.ai/terms-of-use-agreement'
   }
  },
  scope:'교사가 미리 만들어 둔 영상을 보여 준 뒤 학생의 조작을 받을 때 씁니다.',
  traps:[
   {
    symptom:'첫 그림에서 멈춰 문제가 나오지 않습니다',
    cause:'브라우저가 자동 재생을 막아 `play()` 요청을 거절했을 수 있습니다.',
    fix:'재생 요청이 `NotAllowedError`로 거절되면 직접 재생하거나 건너뛸 수 있는 버튼을 표시합니다.',
    verify:'자동 재생을 막은 환경에서 두 버튼으로 각각 첫 문제까지 가 봅니다.'
   },
   {
    symptom:'문이 열리자마자 영상이 처음으로 돌아갑니다',
    cause:'정방향으로 반복 재생하면 영상이 끝났음을 알리는 `ended` 신호가 오지 않습니다.',
    fix:'반복 설정인 `loop`를 끄고 `ended` 신호에 첫 문제를 여는 동작을 연결합니다.',
    verify:'영상이 끝까지 재생된 뒤 처음으로 돌아가지 않고 첫 문제가 한 번만 열리는지 확인합니다.'
   }
  ]
 },
 sprites:{
  kind:'concept',
  depth:'A',
  quick:{scene:'픽셀·손그림 캐릭터의 걷기·점프 재생',decide:'칸 크기, 여백·복제, 동작별 FPS',myth:'칸만 딱 맞춰 붙이면 번지지 않는다는 생각'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'기준점 어긋남 (떨림)',see:'F2에서 발이 바닥선 위로 뜹니다. 다음 프레임을 누르면 F3에서는 바닥선 아래로 내려갑니다.'},
   {control:'기준점 정렬 (정상)',see:'여섯 칸의 발바닥이 모두 바닥 기준선에 고정되어 걷기를 재생해도 발 높이가 흔들리지 않습니다.'},
   {control:'4 FPS',see:'초당 4장으로 바뀝니다. 걷기 재생을 누른 뒤 8 FPS로 바꾸면 같은 여섯 자세를 두 배 빠르게 보여 줍니다.'}
  ],
  panel:{
   title:'시트 내보내기와 로더 수치 맞추기',
   rail:'시트 기준',
   intro:'내보낼 때 정한 숫자와 **엔진 로더에 적는 숫자**가 어긋나지 않게 맞춥니다.',
   cols:['항목','확인할 값','어긋났을 때 생기는 일'],
   rows:[
    ['시트 한 변','학교 기기의 `MAX_TEXTURE_SIZE` 확인','기기가 허용하는 크기를 넘으면 한 장으로 불러올 수 없습니다.'],
    ['칸 간격과 복제','Unity `Padding` 기본 **4픽셀**, Aseprite `--extrude`는 1픽셀 복제','칸이 붙어 있으면 확대할 때 이웃 칸의 색이 섞일 수 있습니다.'],
    ['로더 여백값','Phaser `margin`·`spacing` 기본 **0**','바깥 여백을 틀리면 첫 칸부터 어긋나고 간격을 틀리면 오차가 쌓입니다.'],
    ['동작 프레임 수','Godot 예시에서 걷기 **6장**, 달리기 8장','같은 속도로 틀어도 칸이 많을수록 한 바퀴가 길어집니다.'],
    ['재생 속도','Phaser에서 `frameRate`와 `duration`을 둘 다 생략하면 **24 FPS**','6칸이 0.25초 만에 끝납니다. 10 FPS로 바꾸면 0.6초 걸립니다.']
   ]
  },
  clinic:{
   title:'스프라이트 시트 요청 고치기',
   intro:'시트 크기와 칸 간격을 알려 주고, 한 바퀴에 걸리는 시간까지 확인합니다.',
   cases:[
    {
     label:'시트 불러오기',
     bad:'걷기 스프라이트 시트 PNG를 불러와 애니메이션을 재생합니다.',
     bugs:['Phaser는 칸 너비가 없으면 시트를 자르지 못합니다.','`frameRate`와 `duration`을 모두 빼면 24 FPS로 재생됩니다.'],
     good:'Phaser에서 한 줄짜리 walk_sheet.png가 780×130픽셀인지 확인하고 다르면 작업을 멈춰 알려 주십시오. 128×128픽셀 6칸을 margin 1, spacing 2로 자릅니다. 바닥을 딛는 발의 높이를 맞추고 0번부터 5번까지 frameRate 10, repeat -1로 반복해 주십시오.',
     verify:['첫 칸과 마지막 칸의 왼쪽 좌표가 각각 1과 651인지 봅니다.','6칸 모두 발이 바닥선에 닿고 한 바퀴가 0.6초 걸리는지 확인합니다.'],
     whyTitle:'왜 시트 여백 숫자를 코드에도 적습니까?',
     whyBody:'PNG 이미지 자체에는 여백이 몇 픽셀인지 적혀 있지 않습니다. 로더에 **같은 숫자**를 알려 주어야 매 칸의 시작 좌표가 맞습니다.'
    },
    {
     label:'여러 동작 합치기',
     bad:'캐릭터 동작 3개를 한 장의 큰 시트에 모두 합쳐서 그립니다.',
     bugs:['칸 크기가 다르면 한 격자 설정으로 자를 수 없습니다.','그림마다 밑에 남는 여백이 다르면 자세를 바꿀 때 발이 뜹니다.'],
     good:'대기 4장, 걷기 6장, 점프 4장을 순서대로 한 줄씩 배치해 주십시오. 각 줄은 128×128픽셀 6칸으로 만들고 여백 없이 남는 칸은 비워 둡니다. 대기와 걷기의 지지 발, 점프의 출발과 착지 높이를 맞춥니다. 각 줄에서 그림이 있는 칸만 재생해 주십시오.',
     verify:['가로 128×6, 세로 128×3인 시트에서 빈칸이 재생되지 않는지 봅니다.','점프 직전과 착지 직후에 발이 같은 바닥선에 닿는지 봅니다.'],
     whyTitle:'왜 동작이 달라도 칸 크기를 통일합니까?',
     whyBody:'한 가지 칸 크기로 자르면 동작을 바꿀 때도 같은 좌표 규칙을 씁니다. 칸 안에서 발의 위치도 따로 맞춰야 합니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'Godot `Sprite2D`에서 한 칸만 잘라 쓸 때 필터가 지정한 영역 바깥의 색까지 읽을 수 있습니다.',
    fix:'`region_enabled`를 켜고 `region_rect`를 해당 칸에 맞춘 뒤 `region_filter_clip_enabled`를 켭니다.',
    verify:'같은 칸을 확대해 영역 자르기를 켜기 전후로 옆 칸의 색이 사라지는지 비교합니다.'
   },
   {
    cause:'실제 간격이 2픽셀인데 `spacing`이 기본값 0이면 칸마다 2픽셀씩 차이가 더 벌어집니다.',
    fix:'완성된 PNG에서 첫 칸까지의 거리를 재서 `margin`에, 칸 사이 거리를 재서 `spacing`에 적습니다.',
    verify:'예시에서 0번과 5번의 왼쪽 좌표가 각각 1과 651인지 확인합니다.'
   },
   {
    cause:'Phaser `anims.create()`에서 `frameRate`와 `duration`을 모두 생략하면 기본값 **24 FPS**로 재생되어 6칸 걷기가 0.25초 만에 끝납니다.',
    fix:'6칸 걷기를 0.6초에 마치려면 `frameRate`를 10으로 둡니다.',
    verify:'0번 칸부터 다시 0번 칸이 나타날 때까지 0.6초가 걸리는지 봅니다.'
   },
   {
    cause:'Godot `Sprite2D`에서 `centered`가 켜져 있으면 그림이 픽셀 사이에 걸릴 수 있습니다.',
    fix:'`centered`를 끄고 그림의 위치를 다시 맞춥니다.',
    verify:'캐릭터를 1픽셀씩 옮기며 눈과 외곽선 굵기가 일정하게 유지되는지 확대해 봅니다.'
   }
  ]
 },
 rig:{
  kind:'concept',
  depth:'C',
  scope:'3D 캐릭터에 동작을 입히거나 관절을 굽혔을 때 표면이 일그러지는 원인을 찾을 때 씁니다.',
  quick:{scene:'3D 캐릭터 팔다리 굽힘과 동작 재사용',decide:'뷰어가 읽는 가중치 수와 관절별 연결',myth:'뼈가 많을수록 더 부드럽다는 생각'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'한쪽 뼈에만 연결',see:'처음 자세에서 위팔과 아래팔의 경계가 꺾입니다. 팔을 펴면 꺾임이 줄어듭니다.'},
   {control:'뼈대 없음',see:'팔꿈치 조절이 잠기고 관절이 굽혀지지 않은 채 어깨 축을 중심으로 팔 전체가 통째로 기울어집니다.'},
   {control:'부드러운 스키닝',see:'팔꿈치 주변 가중치를 두 뼈에 완만하게 나누어 팔을 깊이 굽혀도 표면이 매끄럽게 접힙니다.'}
  ],
  panel:{
   title:'웹에서 캐릭터를 움직이기 전 확인할 값',
   rail:'리깅 기준',
   cols:['기준','확인할 값','판단 방법'],
   rows:[
    ['꼭짓점 가중치','한 세트에 최대 **4개**, 전체 합은 1.0에 가깝게','한 세트만 읽는 뷰어라면 추가 세트가 빠진 자세를 비교합니다.'],
    ['뼈 수 관리','Unity Generic 예시에서 30개에 15개 추가','뼈대 연산은 **50%** 늘어납니다. 게임 전체 속도는 기기에서 비교합니다.'],
    ['관절 대응','VRM `hips`와 `spine`에 연결한 관절 번호','골반과 척추에 해당하는 관절이 각각 맞는지 확인합니다.']
   ]
  },
  traps:[
   {
    symptom:'glTF로 내보내 팔꿈치를 굽히면 표면이 뾰족하게 튀어나옵니다',
    cause:'원본은 매끄러운데 한 세트만 읽는 뷰어에서만 튄다면 4개를 넘는 뼈의 영향이 빠졌을 수 있습니다.',
    fix:'Blender에서 사본의 가중치 그룹 잠금을 확인합니다. 조정할 그룹의 잠금을 풀고 `Limit Total`을 4로 적용한 뒤 `Normalize All`로 합을 1로 맞춥니다.',
    verify:'같은 뷰어에서 원본과 사본의 팔꿈치를 같은 각도로 굽혀 튀어나오던 부분이 사라졌는지 봅니다.'
   },
   {
    symptom:'Three.js에서 움직이던 캐릭터가 카메라 가장자리에서 갑자기 사라집니다',
    cause:'뼈가 움직여 몸이 처음 계산한 경계 구 밖으로 나가면 Three.js가 캐릭터 전체를 화면 밖으로 판단할 수 있습니다.',
    fix:'매 프레임 뼈의 새 자세를 반영한 뒤 화면을 그리기 전에 `SkinnedMesh`의 `computeBoundingSphere()`를 호출합니다.',
    verify:'같은 카메라 위치에서 팔을 뻗어 손만 화면에 걸쳐도 그 부분이 계속 보이는지 확인합니다.'
   }
  ]
 },
 spine:{
  kind:'tool',
  depth:'C',
  scope:'유료 라이선스 예산이 있고, 2D 캐릭터의 의상·표정 교체와 동작 블렌딩을 여러 장면에 재사용할 때만 검토합니다.',
  quick:{pick:'의상·표정 교체가 많은 2D 캐릭터',avoid:'체험판으로 동작을 저장해야 할 때',device:'학생이 편집할 컴퓨터 대수를 셉니다'},
  meta:{
   checked:'2026-12-22',
   version:{value:'4.3.26',released:'2026-09-07',src:'https://esotericsoftware.com/spine-changelog'},
   notice:{
    kind:'terms',
    text:'교사의 Professional 라이선스는 학생과 공유할 수 없습니다. Education으로 만든 게임은 **기간이 끝난 뒤에도 상업적으로 쓸 수 없습니다**.',
    src:'https://esotericsoftware.com/spine-editor-license'
   }
  },
  panel:{
   title:'Spine 라이선스별 비용과 배포 범위',
   rail:'라이선스',
   cols:['라이선스','가격과 기간','사용 조건과 제한'],
   rows:[
    ['Professional','기명 1인 **$379**. 최대 2대 설치, 한 번에 1대 사용','최근 12개월 총매출·투자수익·벤처 자금·기타 조달 자금 합계가 미화 $500,000 미만이어야 합니다.'],
    ['Education','10대 $850 · 25대 $1,700 · 50대 **$2,900**(연간)','재학생 교육만을 위해 설립·운영하는 인가 기관이 대상입니다. 직원 또는 학생이 전일제 환산 5명 이상이어야 합니다.'],
    ['Trial','무료(평가·시험 전용)','저장·내보내기 불가. **런타임 통합·배포 권한 없음**.']
   ],
   intro:'30명이 2명씩 짝을 지어 편집하면 15대, 각자 편집하면 30대입니다. 표에 나온 Education 상품 하나로 수업하려면 각각 25대와 50대 구간을 살핍니다.'
  },
  traps:[
   {
    symptom:'체험판에서 만든 동작을 저장하거나 게임용 파일로 내보낼 수 없습니다',
    cause:'Spine Trial에서는 프로젝트 저장과 애니메이션 내보내기를 지원하지 않습니다.',
    fix:'재생 시험에는 체험판과 함께 제공되는 예제 파일을 씁니다. 직접 만든 동작을 저장하려면 작업을 시작하기 전에 저장 가능한 편집기를 준비합니다.',
    verify:'수업 전에 작은 연습 프로젝트를 저장한 뒤 다시 열고 동작을 JSON으로 내보낼 수 있는지 봅니다.'
   },
   {
    symptom:'편집기를 업데이트해 다시 내보낸 캐릭터가 웹이나 게임에서 열리지 않습니다',
    cause:'파일을 내보낸 편집기와 게임의 런타임에서 버전의 첫 두 숫자 묶음이 다르면 데이터를 읽을 수 없습니다.',
    fix:'기존 런타임을 유지하려면 구판에서 열리는 원본을 같은 계열의 편집기로 다시 내보냅니다. 런타임을 올렸다면 모든 동작 파일을 새 버전에 맞춰 내보냅니다.',
    verify:'내보낸 판과 런타임의 버전 계열을 비교하고 게임을 다시 열어 이전 캐릭터와 새 캐릭터가 모두 움직이는지 봅니다.'
   }
  ]
 },
 easing:{
  kind:'concept',
  depth:'B',
  quick:{scene:'버튼 반응, 팝업 등장·퇴장, 카드 이동',decide:'재생 시간, 속도 곡선, 겹친 동작 처리',myth:'새 트윈을 걸면 이전 트윈이 자동 종료됨'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'장면 이동',see:'시연을 연 뒤 막대를 출발점에서 조금만 옮깁니다. 빠르게 출발해 감속하는 맨 아래 물체가 앞서고, 천천히 시작하는 가운데 물체가 뒤처집니다.'}
  ],
  panel:{
   title:'움직임 방향별 시간과 속도 곡선',
   rail:'시간과 곡선',
   intro:'WinUI 3의 시간과 곡선을 참고해 버튼과 팝업의 반응을 비교합니다.',
   cols:['장면','설정 예시','주의할 점'],
   rows:[
    ['버튼 반응','WinUI 3의 빠름 **167ms**, 더 빠름 83ms','처음에 느리게 움직이는 `ease-in`은 반응이 늦어 보일 수 있습니다.'],
    ['화면에 들어오기','`Fast Out, Slow In` (`cubic-bezier(0, 0, 0, 1)`)','빠르게 나타나 제자리에서 감속해야 민첩하게 느껴집니다.'],
    ['화면에서 나가기','`Slow Out, Fast In` (`cubic-bezier(1, 0, 1, 1)`)','처음에 천천히 움직이다가 화면 밖으로 나갈 때 빨라집니다.'],
    ['연타·중간 끊김','크기 트윈만 Phaser `stop()`, Godot `kill()`, GSAP `overwrite: "auto"`','이전 트윈을 끄지 않으면 두 트윈이 같은 속성을 번갈아 덮어씁니다.'],
    ['동작 줄이기','`prefers-reduced-motion: reduce` 감지 시 **이동·확대 축소**','큰 확대나 화면 패닝은 어지럼을 유발할 수 있어 짧은 전환으로 바꿉니다.']
   ]
  },
  traps:[
   {
    symptom:'버튼에 마우스를 빠르게 올렸다 떼면 크기가 덜덜 떨리거나 중간에 멈춥니다',
    cause:'같은 버튼의 크기를 바꾸는 트윈이 동시에 실행되면 두 동작이 서로 값을 덮어쓸 수 있습니다.',
    fix:'Phaser에서 진행 중인 크기 트윈만 `stop()`으로 멈춥니다. 현재 크기에서 마지막 포인터 위치에 맞는 크기까지 새 트윈을 만듭니다.',
    verify:'버튼 경계를 빠르게 오간 뒤 안에서 멈추면 커진 채로, 밖에서 멈추면 원래 크기로 남는지 봅니다.'
   },
   {
    symptom:'버튼을 누를 때마다 화면 반응이 한 박자 늦게 움직입니다',
    cause:'시작이 느린 `ease-in`으로 메뉴를 열면 초반에 이동한 거리가 짧아 반응이 늦어 보일 수 있습니다.',
    fix:'재생 시간과 이동 거리는 두고 속도 곡선만 `ease-out`으로 바꿉니다.',
    verify:'같은 버튼을 눌러 초반에는 메뉴가 더 멀리 움직이고 끝나는 시점은 같은지 비교합니다.'
   },
   {
    symptom:'기기에서 동작 줄이기를 켰는데도 팝업이 크게 확대됩니다',
    cause:'웹페이지에서 동작 줄이기 설정을 읽고도 확대 동작을 따로 중단하지 않으면 그대로 재생될 수 있습니다.',
    fix:'동작 줄이기 설정이 켜져 있으면 큰 이동과 확대를 끄고 즉시 전환이나 짧은 투명도 변화로 바꿉니다.',
    verify:'기기 접근성 설정에서 동작 줄이기를 켠 뒤 팝업과 화면 전환에서 큰 움직임이 사라졌는지 봅니다.'
   }
  ]
 },
 particles:{
  kind:'concept',
  depth:'B',
  quick:{scene:'별 획득, 착지 먼지, 짧은 타격 표시',decide:'한 번에 보일 개수, 수명, 겹치는 면적',myth:'입자가 적으면 크기가 커도 가볍다는 생각'},
  meta:{checked:'2026-12-22'},
  observe:[
   {control:'별 획득 (짧은 빛)',see:'1회 방출을 누르면 별에서 빛이 퍼지고 활성 입자 수가 0개로 돌아갑니다. 위쪽 함정 경고는 계속 보입니다.'},
   {control:'착지 먼지',see:'방출 위치가 아래쪽 바닥으로 옮겨집니다. 1회 방출을 누르면 먼지가 바닥 양옆으로 퍼집니다.'},
   {control:'시야를 가리는 입자',see:'크고 수명이 긴 반투명 입자가 여러 겹 겹치면서 뒤쪽 함정 경고 문구가 흐려지고 반투명 겹침 계기가 높아집니다.'}
  ],
  clinic:{
   title:'파티클 효과 요청 고치기',
   intro:'별을 연달아 먹을 때 먼저 퍼지던 빛의 위치와 동시에 보이는 개수를 확인합니다.',
   cases:[
    {
     label:'연속 별 획득',
     bad:'별을 먹을 때마다 그 자리에 화려한 반짝임 파티클을 만들어 터뜨립니다.',
     bugs:['대기 중인 입자까지 총수 한도를 채우면 첫 번째 별에서도 빛이 나오지 않을 수 있습니다.','방출기를 옮겨 재사용하면 이미 퍼지던 이전 입자까지 새 위치로 끌려갑니다.'],
     good:'Phaser에서 방출기 하나를 (0, 0)에 고정합니다. emitting: false, lifespan: 500, maxAliveParticles: 48, maxParticles: 0으로 설정하고 처음에만 reserve(48)을 호출해 주십시오. 별을 얻을 때마다 별의 월드 좌표 x, y로 emitter.explode(16, x, y)를 호출합니다.',
     verify:['처음에 빛 16개가 나오고 별을 0.2초 간격으로 5번 먹어도 앞선 빛이 끌려가지 않는지 봅니다.','활성 입자는 48개 이하이고 마지막 획득 1초 뒤에는 0개인지 확인합니다. 다시 별을 먹어도 빛이 나와야 합니다.'],
     whyTitle:'왜 방출기를 (0, 0)에 고정합니까?',
     whyBody:'Phaser 방출기를 움직이면 **이미 살아 있는 입자까지 함께 이동**합니다. 좌표를 `(0, 0)`에 고정하고 `explode`에 월드 좌표를 넘겨야 방출기 하나로 여러 자리를 처리합니다.'
    },
    {
     label:'배경 연기 연출',
     bad:'화면에 연기와 안개 파티클을 계속 뿜어 분위기를 만듭니다.',
     bugs:['반투명 입자가 넓게 겹치면 같은 자리를 여러 번 그립니다.','연기 뒤에 있는 함정 경고나 발판이 잘 보이지 않을 수 있습니다.'],
     good:'Godot에서 배경 연기를 걷어 내고 착지 때만 발밑에서 작은 먼지 총 10개를 양옆으로 퍼뜨려 주십시오. GPUParticles2D에서 One Shot을 켜고 Explosiveness는 1, 수명은 0.5초로 둡니다. 먼지가 경고 문구나 발판 끝을 덮지 않게 해 주십시오.',
     verify:['한 번 착지한 뒤 가만히 있으면 먼지가 사라지고 다시 나오지 않는지 봅니다.','학교 태블릿에서 연속으로 착지해도 경고와 발판 끝이 보이는지 확인합니다.'],
     whyTitle:'왜 연기가 겹치는 면적도 확인합니까?',
     whyBody:'앞쪽 연기 사이로 뒤쪽 연기가 비치므로 겹친 자리는 여러 번 그립니다. 입자가 몇 개 없어도 넓게 겹치면 그만큼 그릴 부분이 늘어납니다.'
    }
   ]
  },
  traps:[
   {
    symptom:'별을 연속으로 먹자 화면이 느려지고 뒤쪽 경고 문구가 하얗게 흐려집니다',
    cause:'앞선 빛의 수명이 끝나기 전에 큰 반투명 입자가 다시 퍼지면 경고 문구 위에 여러 겹이 남습니다.',
    fix:'Phaser에서 `maxAliveParticles`로 동시 개수를 제한합니다. 경고를 가리는 입자는 크기를 줄이고 수명은 예를 들어 500밀리초로 줄입니다.',
    verify:'같은 자리에서 별을 0.2초 간격으로 5번 얻어 활성 수가 상한 이내인지 봅니다. 경고가 읽히고 끊김이 줄었는지도 비교합니다.'
   },
   {
    symptom:'두 번째 별을 먹자 첫 번째 별에서 퍼지던 빛까지 새 자리로 순간 이동합니다',
    cause:'방출기 자체의 좌표를 옮겨 재사용했기 때문에 그 방출기에 속해 **살아 있던 입자**도 함께 끌려갔습니다.',
    fix:'방출기를 `(0, 0)`에 고정하고 `emitting: false`로 둔 뒤 `emitter.explode(count, x, y)`에 좌표를 넘깁니다.',
    verify:'왼쪽과 오른쪽 별을 0.2초 간격으로 먹었을 때 첫 번째 별의 빛이 제자리에서 사라지는지 봅니다.'
   },
   {
    symptom:'교사 PC에서는 잘 나오던 파티클이 구형 태블릿이나 크롬북에서 안 보이거나 끊깁니다',
    cause:'Godot의 그래픽 장치로 입자를 처리하는 `GPUParticles2D`는 일부 구형 기기에서 동작하지 않을 수 있습니다.',
    fix:'같은 장면의 사본에서 입자 수와 크기를 유지하고 `CPUParticles2D`로 바꿔 봅니다.',
    verify:'같은 기기에서 두 장면을 번갈아 실행해 효과가 나타나는지, 끊김이 줄었는지 비교합니다.'
   }
  ]
 },
 stateanim:{
  kind:'concept',
  depth:'B',
  quick:{scene:'대기·걷기·점프·공격 상태가 오갈 때',decide:'전환 시점, 발이 닿는 때, 중단 처리',myth:'모든 동작 끝에는 완료 이벤트가 온다는 생각'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'동작 전환 방식과 완료 이벤트 조건',
   rail:'전환 기준',
   intro:'입력 반응이 필요한 전환과 **발걸음·종료 처리**를 나누어 설정합니다.',
   cols:['전환 상황','고를 설정','잘못 두었을 때'],
   rows:[
    ['걷기에서 점프','점프 조건을 두고 Godot `Immediate`, Unity `Has Exit Time` 해제','종료 시점을 기다리면 입력보다 점프 자세가 늦게 시작될 수 있습니다.'],
    ['걷기와 달리기','두 동작에서 같은 발이 같은 때 닿으면 Godot `Sync`','발이 닿는 시점이 다르면 재생 위치를 이어도 발이 튈 수 있습니다.'],
    ['공격 뒤 복귀','Phaser `repeat: 0`, 완료와 중단 모두 처리','무한 반복하거나 도중에 멈추면 완료 이벤트만으로 입력을 다시 열 수 없습니다.'],
    ['매 프레임 이동','Phaser `sprite.play(\'run\', true)`(**`ignoreIfPlaying`**)','이동 동작을 매번 다시 시작하면 첫 자세에서 다음 자세로 넘어가지 못합니다.']
   ]
  },
  traps:[
   {
    symptom:'점프 키를 눌러도 걷는 자세가 잠시 이어집니다',
    cause:'Unity에서 `Has Exit Time`을 켜면 지정한 시점까지 점프 조건 확인을 미룹니다.',
    fix:'걷기에서 점프로 넘어가는 전환에 점프 입력 조건을 두고 `Has Exit Time`을 끕니다. 자세가 천천히 섞이면 `Transition Duration`도 확인합니다.',
    verify:'걷기 초반과 후반에 각각 점프해 같은 종료 지점을 기다리지 않고 자세가 바뀌기 시작하는지 봅니다.'
   },
   {
    symptom:'공격을 마치거나 도중에 끊었는데도 이동 키가 듣지 않습니다',
    cause:'Phaser에서 공격을 무한 반복하거나 도중에 멈추면 완료 이벤트가 오지 않습니다.',
    fix:'공격은 `repeat: 0`으로 재생합니다. `ANIMATION_COMPLETE`와 `ANIMATION_STOP`에서 끝난 동작이 공격인지 확인하고 공격 때문에 잠근 입력만 풉니다.',
    verify:'공격을 끝까지 재생한 뒤와 공격 도중 점프로 끊고 착지한 뒤에 각각 이동해 봅니다.'
   },
   {
    symptom:'이동 키를 누르고 있으면 캐릭터가 첫 자세로 굳은 채 바닥을 미끄러집니다',
    cause:'Phaser `update()`에서 이미 재생 중인 달리기를 매번 처음부터 시작했을 수 있습니다.',
    fix:'달리는 동안에만 `sprite.play(\'run\', true)`를 호출해 같은 동작의 재시작을 막습니다.',
    verify:'이동 키를 길게 눌러 달리기 자세가 차례로 바뀌는지 확인합니다.'
   }
  ]
 },
 audio:{
  kind:'concept',
  depth:'A',
  quick:{scene:'타격·정답 효과음과 반복 배경음 관리',decide:'소리 켜기, 재생 형식, 효과음 재사용',myth:'자동 재생 차단은 모바일에만 있다는 생각'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'오디오 형식별 용량과 재생 경로',
   rail:'형식과 방식',
   intro:'Godot 비교표에서 MP3와 Ogg Vorbis는 초당 데이터 양을 고정한 예입니다. 실제 파일의 크기는 저장 설정에 따라 달라집니다.',
   cols:['형식·방식','크기와 특징','알맞은 용도'],
   rows:[
    ['WAV (모노)','16비트 44kHz에서 초당 **88KB**','짧게 반복하는 효과음'],
    ['Ogg Vorbis','128kbps 스테레오에서 초당 **16KB**','지원 기기의 배경음. 구형 아이패드에는 MP3도 준비합니다.'],
    ['MP3','192kbps 스테레오에서 초당 **24KB**','아이패드와 크롬북에서 함께 쓸 배경음'],
    ['Web Audio 버퍼','미리 풀어 둔 소리 데이터 재사용','정답을 맞힐 때마다 반복해서 울리는 짧은 효과음'],
    ['HTML audio','스트리밍 지원','긴 배경음과 안내 음성']
   ]
  },
  clinic:{
   title:'게임 소리 요청 고치기',
   intro:'게임 소리가 차단된 경우와 같은 효과음을 연달아 재생하는 경우를 따로 시험합니다.',
   cases:[
    {
     label:'시작 배경음과 효과음',
     bad:'게임을 열면 배경음이 바로 흐르고 정답을 맞히면 .ogg 효과음을 재생합니다.',
     bugs:['재생 권한이 없으면 배경음의 `play()`가 **`NotAllowedError`**로 거절될 수 있습니다.','iPadOS 18.4 이전의 Safari에서는 Ogg Vorbis 효과음만 준비하면 소리가 나오지 않을 수 있습니다.'],
     good:'게임은 소리 없이 시작합니다. 소리 켜기를 누르면 같은 클릭 안에서 AudioContext 상태가 suspended라면 resume()을 호출하고 배경음 MP3의 play()도 요청해 주십시오. NotAllowedError가 나면 재생 버튼을 다시 보여 줍니다. 정답 효과음은 MP3를 미리 풀어 두고 매번 새 재생 노드에 같은 버퍼를 연결합니다. 기기의 무음 설정을 유지하고 게임 음소거로 두 소리를 모두 끕니다. 정답과 오답은 글자로도 표시합니다.',
     verify:['소리를 켠 뒤 정답 효과음을 5번 연속 재생해도 오류가 없는지 확인합니다.','재생이 거절된 경우와 음소거한 경우에도 글자를 보고 문제를 풀 수 있는지 봅니다.'],
     whyTitle:'왜 시작 버튼 클릭 안에서 resume()을 부릅니까?',
     whyBody:'재생이 제한된 경우에는 사용자가 소리를 요청할 때 정지된 오디오 처리를 다시 시작할 수 있습니다. 배경음의 재생 요청은 별도로 처리합니다.'
    },
    {
     label:'배경음 용량 줄이기',
     bad:'60초짜리 배경음과 효과음 10개를 전부 WAV 파일로 넣어 재생합니다.',
     bugs:['16비트 44kHz 모노 WAV 기준으로 배경음만 60초에 **5,280KB**입니다.','첫 화면 표시를 전체 음원 다운로드 뒤로 미루면 소리가 필요 없는 학생도 기다립니다.'],
     good:'짧은 효과음 10개만 메모리 버퍼에 준비합니다. 60초 배경음은 192kbps 고정 전송률의 스테레오 MP3로 만들고 <audio>로 재생해 주십시오. 첫 화면과 문제 풀기는 배경음 다운로드를 기다리지 않게 합니다.',
     verify:['배경음 크기를 계산값 1,440KB와 비교하고 차이가 크면 저장 설정을 확인합니다.','배경음이 아직 준비되지 않았을 때도 첫 문제를 풀 수 있는지 봅니다.'],
     whyTitle:'왜 배경음은 버퍼 대신 <audio> 스트리밍을 씁니까?',
     whyBody:'`<audio>`는 스트리밍을 지원하므로 긴 곡을 전부 풀어 메모리에 담기 전에 재생할 수 있습니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'브라우저가 자동 재생 등 소리 재생 권한을 제한하면 배경음 요소의 `play()` 요청이 거절될 수 있습니다.',
    fix:'`play()`의 거절을 처리해 `NotAllowedError`일 때 재생 버튼을 표시합니다. 버튼을 누르면 그 자리에서 다시 `play()`를 호출합니다.',
    verify:'재생이 거절된 상태에서 버튼이 남고 소리 없이 진행할 수 있는지 봅니다. 재생에 성공한 뒤에만 버튼이 재생 중으로 바뀌는지 확인합니다.'
   },
   {
    cause:'게임 소리가 켜져 있어도 아이폰이 무음이면 효과음이 들리지 않을 수 있습니다.',
    fix:'게임 안에 소리 상태를 표시하고 정답과 오답을 글자로도 보여 줍니다. 소리를 원하는 사용자가 기기의 무음 설정도 확인할 수 있게 안내합니다.',
    verify:'같은 아이폰에서 게임 소리를 켜 둔 채 기기의 무음 여부에 따라 효과음이 달라지는지 비교합니다. 어느 쪽이든 정답 표시가 남아야 합니다.'
   },
   {
    cause:'Safari는 iPadOS 18.4부터 Ogg에 담긴 Opus와 Vorbis를 지원합니다. 구형 아이패드에 이 형식만 제공하면 소리가 안 날 수 있습니다.',
    fix:'같은 효과음의 MP3 파일을 준비해 재생합니다. Ogg와 MP3를 둘 다 제공한다면 기기에서 지원하는 쪽을 선택합니다.',
    verify:'같은 아이패드에서 소리를 켠 뒤 Ogg 대신 MP3로 바꿨을 때 효과음이 들리는지 확인합니다.'
   },
   {
    cause:'`AudioBufferSourceNode`는 한 번만 시작할 수 있습니다. 효과음 데이터가 같아도 같은 노드를 다시 시작할 수 없습니다.',
    fix:'효과음이 필요할 때마다 `createBufferSource()`로 새 노드를 만듭니다. `buffer`에 준비한 소리를 넣고 출력에 연결해 `start()`를 부릅니다.',
    verify:'정답을 두 번 연속 맞혀 두 번째 소리도 나오는지 봅니다. 이어서 빠르게 5번 재생해도 오류가 없는지 확인합니다.'
   }
  ]
 },
 kenney:{
  kind:'service',
  depth:'A',
  quick:{free:'개별 에셋 팩 전부 무료 (CC0)',over:'itch.io 전체 묶음은 $19.99 이상',school:'출처 의무 없는 CC0 · 로고 별도 사용 금지'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'무료 이용 조건을 30명 수업에 대입하면',
   rail:'이용 조건',
   intro:'한 반 30명이 2D·UI·오디오 팩 3개를 내려받아 수업 게임을 만드는 경우를 기준으로 정리했습니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['개별 자료 팩','전부 무료 (기부 선택)','30명 × 3개 = 90회입니다. 기부 없이 받으면 자료비는 **$0**입니다.'],
    ['전체 묶음','All-in-1 $19.99 이상 (선택)','교사가 묶음 하나를 구매할 때 itch.io의 표시 가격은 최소 $19.99입니다.'],
    ['허가와 출처','**CC0 1.0** (출처 불필요 · 상업 허용)','게임 자료의 허가를 보조 앱이나 Kenney 로고에 적용하지 않습니다.'],
    ['오디오 형식','OGG 파일을 받은 경우','원본이 재생되지 않는 기기에서 MP3 변환본을 시험합니다.'],
    ['엔진 지원','개별 가져오기 문의 미지원','엔진 적용법은 Knowledge Base와 사용 중인 엔진 문서를 봅니다.']
   ]
  },
  clinic:{
   title:'Kenney 자료 적용 요청 고치기',
   mode:'request',
   cases:[
    {
     label:'오디오 호환',
     bad:'Kenney 에셋을 넣어서 2D 점프 게임을 만들어 주십시오.',
     bugs:['사용할 브라우저가 해당 OGG 형식을 지원하지 않으면 효과음이 들리지 않습니다.'],
     good:'assets/kenney/의 개별 PNG 스프라이트와 MP3로 변환한 효과음을 써서 점프 게임을 만들어 주십시오. 크레딧에는 텍스트 "Assets: Kenney (CC0)" 한 줄을 넣어 주십시오.',
     verify:['크롬북과 아이패드 브라우저에서 점프 효과음이 둘 다 들리는지 봅니다.'],
     whyTitle:'수업 기기에서 원본과 변환본을 비교합니다',
     whyBody:'같은 버튼으로 원본과 변환본을 차례로 시험하면 오디오 형식이 원인인지 가릴 수 있습니다.'
    },
    {
     label:'출처 분리',
     bad:'무료 게임 자료 사이트에서 아이콘과 효과음을 구했는데 출처 표시를 안 해도 됩니까?',
     bugs:['폴더 이름만으로는 각 파일의 허가나 필요한 표시 문구를 알 수 없습니다.'],
     good:'사용한 파일 경로를 credits.json과 대조해 주십시오. 폴더명으로 허가를 추정하지 마십시오. 원본 주소, 저작자, 작품명, 허가명과 링크, 수정 내역, 제공된 고지를 확인하고 필요한 문구를 크레딧에 표시합니다. 기록이 없거나 사용 조건을 확인하지 못한 파일은 제외하고 목록을 보여 주십시오.',
     verify:['출처가 없는 시험 파일이 게임에서 제외되는지 확인합니다.','파일별 원본 페이지와 크레딧의 문구와 링크를 대조합니다.'],
     whyTitle:'파일마다 원본 페이지를 대조합니다',
     whyBody:'다른 사이트에서도 CC0 자료를 받을 수 있습니다. 실제로 고른 허가와 사용 범위를 확인합니다.'
    }
   ]
  },
  trapsDetail:[
   {
    cause:'Impact Sounds의 기부 창에는 결제 없이 받는 선택지가 있습니다.',
    fix:'기부 창에서 Continue without donating...을 선택합니다.',
    verify:'브라우저의 다운로드 목록에서 해당 팩을 확인합니다.'
   },
   {
    cause:'브라우저가 해당 OGG 파일의 형식을 지원하지 않을 수 있습니다.',
    fix:'원본을 MP3로 변환해 같은 버튼에 연결합니다. 두 파일이 모두 들리지 않으면 경로와 음소거 상태를 확인합니다.',
    verify:'수업 기기에서 변환 파일을 직접 재생한 뒤 게임에서도 버튼을 눌러 같은 소리가 나는지 확인합니다.'
   },
   {
    cause:'Kenney는 에셋 페이지의 게임 자료와 별도로 홈페이지 상단 로고는 따로 사용하지 말라고 안내합니다.',
    fix:'상단 로고를 제거하고, 출처를 남기고 싶다면 텍스트 "Kenney" 또는 kenney.nl/badges에서 제공하는 공식 배지 파일로 바꿉니다.',
    verify:'시작·크레딧 화면에 공식 배지나 텍스트만 있고 홈페이지 로고나 공식 보증 표현이 없는지 봅니다.'
   },
   {
    cause:'Kenney는 모든 팩이 CC0지만 OpenGameArt는 CC-BY 3.0·4.0 등 출처 의무가 있는 라이선스가 섞여 있습니다.',
    fix:'이미 사용한 파일을 원본 페이지와 대조합니다. 선택한 허가와 필요한 표시 문구를 credits.json에 적고 출처를 찾지 못한 파일은 교체합니다.',
    verify:'파일마다 저작자와 원본 주소가 맞고 선택한 허가의 표시 조건이 실제 크레딧에 반영됐는지 봅니다.'
   }
  ]
 },
 freesound:{
  kind:'service',
  depth:'B',
  quick:{free:'계정 로그인 뒤 오디오 무료 내려받기',over:'CC BY-NC는 상업적 이용 불가',school:'만 18세 이상 가입 · 교사가 받아 배부'},
  meta:{
   checked:'2026-12-22',
   notice:{
    kind:'age',
    text:'약관상 **만 18세 이상**만 가입할 수 있고 내려받기에 로그인이 필요합니다. 초·중·고 수업에서는 교사가 내려받아 출처 목록과 함께 배부합니다.',
    src:'https://freesound.org/help/tos_web/'
   }
  },
  panel:{
   title:'허가 종류와 30명 수업 적용 기준',
   rail:'허가 기준',
   intro:'교사 1명이 만 18세 미만 학생 30명에게 같은 효과음 10개를 나누는 경우입니다.',
   cols:['항목','무료 한도','30명 수업에서는'],
   rows:[
    ['가입과 받기','무료 계정 · **만 18세 이상** · 로그인 필수','교사가 10개를 한 번씩 받고 공유 가능한 파일만 학생에게 배부합니다.'],
    ['CC0 (Zero)','상업 허용 · 출처 불필요','출처 표시 의무는 없지만 녹음에 다른 사람의 목소리가 있다면 권리를 따로 확인합니다.'],
    ['CC BY 4.0','상업 허용 · **출처·링크·수정 표시** 필수','공유하는 작품에 저작자와 소리 주소, 허가문 링크, 제공된 고지와 변경 내역을 표시합니다.'],
    ['CC BY-NC 4.0','비상업 전용 · 출처·링크·수정 표시 필수','게임 공개 여부와 별개로 주된 이용 목적을 봅니다. 유료 판매용이라면 교체합니다.'],
    ['구 Sampling+','원본 전체 배포는 비상업 목적에 한합니다.','창작적 변형은 상업 이용도 가능하지만 출처와 광고 제한을 따로 확인합니다.']
   ]
  },
  traps:[
   {
    symptom:'수업 중 학생들에게 Freesound에서 효과음을 직접 받으라고 했더니 가입과 다운로드에서 막혔습니다',
    cause:'다운로드에 로그인이 필요하며 이용약관상 만 18세 이상만 계정을 등록할 수 있습니다.',
    fix:'교사가 본인 계정으로 재배포할 수 있는 CC0·CC BY 효과음을 미리 받고 필요한 표시 문구와 함께 학교의 공유 폴더에 둡니다.',
    verify:'학생이 본인에게 허용된 폴더에서 Freesound 로그인 없이 소리와 출처 파일을 열 수 있는지 봅니다.'
   },
   {
    symptom:'내려받은 효과음의 출처를 적으려는데 어떤 작성자와 라이선스였는지 잊어버렸습니다',
    cause:'파일명만 보고는 CC0, CC BY 4.0, CC BY-NC 4.0과 원본 주소(freesound.org/s/번호/)를 구분하기 어렵습니다.',
    fix:'attribution list와 원본 페이지를 대조하고 파일별 허가문 링크와 제공된 고지, 수정 내역을 credits.txt에 넣습니다.',
    verify:'실제로 사용한 소리의 원본 주소와 허가문 링크를 각각 열고, 작성자와 편집 내역이 맞는지 확인합니다.'
   },
   {
    symptom:'유료로 배포할 게임의 효과음 목록에 CC BY-NC 4.0 파일이 있습니다',
    cause:'CC BY-NC는 상업적 이용을 허용하지 않습니다. 출처를 적어도 이 제한은 남습니다.',
    fix:'별도 이용 허락을 받지 않았다면 해당 소리를 상업적으로 쓸 수 있는 CC0나 CC BY 파일로 바꾸고 출처 목록을 갱신합니다.',
    verify:'배포할 파일과 게임이 실제로 불러오는 소리를 대조해 교체 전 음원이 남지 않았는지 봅니다.'
   }
  ]
 },
 hangulfont:{
  kind:'concept',
  depth:'B',
  quick:{scene:'OS마다 같은 한글 화면과 자체 호스팅',decide:'굵기 수, 서브셋 방식, 입력칸 폴백',myth:'요약표만 보고 원 허가문을 생략함'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'Pretendard WOFF2 방식별 용량과 선택',
   rail:'용량 비교',
   intro:'Pretendard v1.3.9의 파일 크기입니다. 30명이 캐시 없이 같은 파일을 한 번씩 받을 때를 가정하며 1 MB는 1,000,000바이트로 셉니다.',
   cols:['적용 방식','파일 크기','교실 웹앱에서는'],
   rows:[
    ['정적 전체','Regular 765,892바이트','Regular·Medium·Bold 합계는 2,335,480바이트입니다. 30명이 받으면 약 **70.06 MB**입니다.'],
    ['정적 부분 글꼴','Regular 267,096바이트','전체 Regular의 약 35%입니다. 자유 입력칸에는 빠진 글자를 표시할 대체 글꼴을 둡니다.'],
    ['가변 전체','**2.06 MB**','한 파일로 굵기를 바꿉니다. 정적 전체 세 굵기를 모두 받는 경우보다 작습니다.'],
    ['동적 서브셋','`unicode-range` 분할','글자 하나가 필요해도 해당 조각 전체를 받습니다. 미리 받도록 지정한 파일은 따로 요청될 수 있습니다.']
   ]
  },
  traps:[
   {
    symptom:'부분 글꼴을 적용한 퀴즈 앱의 이름 입력칸에 특정 한글을 치면 글자가 깨지거나 크기와 모양이 갑자기 바뀝니다',
    cause:'정적 부분 글꼴에서 자주 쓰지 않는 글리프를 제거했기 때문에, 입력된 음절이 글꼴 파일에 없으면 뒤쪽 폴백 글꼴이나 빈 네모로 떨어집니다.',
    fix:'입력칸에서 기기에 설치된 한글 글꼴을 우선 사용합니다. 기기에 맞게 "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif 등을 대체 후보로 둡니다.',
    verify:'수업 기기에서 입력칸에 한글과 뷁, 쀍, 햏을 섞어 입력하고 빈 네모나 눈에 띄는 크기 차이가 없는지 봅니다.'
   },
   {
    symptom:'여러 글꼴 조각에 preload를 붙인 뒤 쓰지 않는 파일까지 요청됩니다',
    cause:'preload는 unicode-range와 별개로 미리 받도록 지정한 파일을 요청합니다.',
    fix:'unicode-range로 조각난 동적 서브셋 파일에는 preload를 쓰지 말고, 정말 필요한 단일 핵심 WOFF2에만 제한적으로 씁니다.',
    verify:'개발자 도구 Network에서 캐시를 끄고 같은 첫 화면을 새로 엽니다. 사용하지 않는 조각의 요청이 사라졌는지 비교합니다.'
   },
   {
    symptom:'앱에 Pretendard를 넣었는데 배포본에서 저작권 표시와 허가문을 찾을 수 없습니다',
    cause:'눈누의 요약표만으로는 글꼴을 묶어 배포할 때의 고지 조건을 확인하기 어렵습니다.',
    fix:'사용한 판의 저작권 표시와 OFL 전문을 함께 둡니다. 별도 LICENSE 파일을 넣었다면 빌드 결과에도 포함되게 합니다.',
    verify:'배포 파일을 열어 저작권 표시와 허가문을 읽을 수 있는지 확인합니다. 직접 수정한 경우에는 예약 이름 사용 조건도 대조합니다.'
   }
  ]
 },
 canvas:{
  kind:'tool',
  depth:'A',
  quick:{pick:'격자 위에 점을 움직일 때',avoid:'키보드로 누를 단추는 HTML로',device:'픽셀 비율과 누른 위치를 함께 확인'},
  meta:{checked:'2026-12-22'},
  trapsDetail:[
   {
    cause:'화면에 표시할 크기에 비해 실제 그림을 담는 픽셀 수가 적습니다.',
    fix:'기기 픽셀 비율에 맞춰 내부 크기를 늘리고 그리기 단위도 맞춥니다.',
    verify:'같은 크기로 표시한 글자가 선명해지고 점의 위치는 그대로인지 봅니다.'
   },
   {
    cause:'같은 너비나 높이를 다시 넣어도 그림판의 내용과 설정이 초기화됩니다.',
    fix:'크기가 달라질 때만 너비와 높이를 바꾸고 배율을 다시 설정한 뒤 보관한 좌표로 점을 그립니다.',
    verify:'창을 줄였다 넓혀도 점이 남는지 봅니다.'
   },
   {
    cause:'이미 그리기 도구를 꺼낸 판이거나 앞서 권한을 넘긴 판입니다.',
    fix:'새 판에서 `getContext()`를 호출하기 전에 `transferControlToOffscreen()`을 한 번만 부릅니다. 돌려받은 판을 워커로 넘긴 뒤 워커 안에서 `getContext()`를 엽니다.',
    verify:'워커에서 그린 첫 점이 보이고 같은 오류가 사라지는지 확인합니다.'
   }
  ]
 },
 webgl:{
  kind:'tool',
  depth:'A',
  quick:{pick:'선택한 모형을 돌려 볼 때',avoid:'시작에 실패하면 사진과 설명 유지',device:'모형에 붙일 그림의 최대 너비 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'브라우저 소스에서 정한 기본값',
   rail:'동시 화면 수',
   intro:'설치된 브라우저의 버전과 기기 성능에 따라 실제로 열 수 있는 화면 수는 달라집니다.',
   cols:['브라우저 소스','기본 설정','수를 세는 기준'],
   rows:[
    ['Chromium','Android 8개, 그 외 16개','주 실행 흐름 기준입니다. 별도 작업 공간인 워커는 4개입니다.'],
    ['WebKit','주 실행 흐름 16개','워커에 적용하는 기본값은 4개입니다.'],
    ['Firefox','전체 1000개','같은 보안 주체로 묶이는 화면은 300개까지로 따로 제한합니다. 탭 수와는 다릅니다.']
   ]
  },
  trapsDetail:[
   {
    cause:'기기가 요청한 방식을 지원하지 않거나 같은 판에서 이미 다른 방식으로 그렸습니다.',
    fix:'아무것도 그리지 않은 새 판으로 시험합니다. 여기서도 실패하면 사진을 유지합니다.',
    verify:'새 판에서만 성공하는지 확인해 판 재사용 문제를 가려냅니다.'
   },
   {
    cause:'판마다 그리기 환경을 만들다가 활성 개수 제한을 넘으면 오래된 환경을 잃을 수 있습니다.',
    fix:'목록은 사진으로 두고 선택한 모형만 공용 판 하나에 그립니다.',
    verify:'처음 사라졌던 모형으로 돌아가도 정상적으로 회전하는지 확인합니다.'
   },
   {
    cause:'연결이 끊기기 전에 그래픽 장치에 올린 그림과 모양 데이터는 복원 뒤에 쓸 수 없습니다.',
    fix:'`webglcontextrestored`를 받으면 원본에서 그림과 모양을 다시 올리고 그리기를 시작합니다.',
    verify:'같은 모형을 복원 전후로 돌려 뒷면 무늬까지 비교합니다.'
   }
  ]
 },
 webgpu:{
  kind:'tool',
  depth:'C',
  quick:{pick:'입자의 운동을 계산하고 바로 그릴 때',avoid:'지원이 불확실하면 대체 화면 준비',device:'크롬북에서 그래픽 장치 요청까지 확인'},
  meta:{checked:'2026-12-22'},
  panel:{
   title:'수업 기기별 지원 시작점',
   rail:'브라우저 지원',
   intro:'기본 지원을 시작한 대표 조건입니다. 같은 운영체제에서도 그래픽 장치에 따라 달라집니다.',
   cols:['브라우저','운영체제와 시작 판','기기에서 확인할 조건'],
   rows:[
    ['Chrome','macOS·ChromeOS·Windows(x86/x64) 113','크롬북은 Vulkan, Windows는 Direct3D 12를 봅니다. Windows ARM64는 아직 기본 꺼짐입니다.'],
    ['모바일 Chrome','Android 12+ 121, Android 16+ 139','121은 ARM·Qualcomm·Intel, 139는 Imagination입니다. Samsung Xclipse 등은 미지원입니다.'],
    ['Linux Chrome','Intel은 144, NVIDIA는 147','Intel 그래픽은 Gen12 이상입니다. NVIDIA는 Wayland 환경과 드라이버 535.183.01 이상이 조건입니다.'],
    ['Firefox','Windows는 141, Apple 칩은 145부터','Mac은 Tahoe에서 시작해 147에서 이전 macOS까지 넓혔습니다. Intel Mac과 Linux, Android에서는 대체 화면을 준비합니다.'],
    ['Safari','운영체제 26과 Safari 26','Mac과 iPad 모두 운영체제 판을 함께 확인합니다.']
   ]
  },
  scope:'그래픽 장치에 계산까지 맡기고 대체 화면을 준비할 수 있을 때 고릅니다.',
  traps:[
   {
    symptom:'콘솔에 reading \'requestAdapter\' 오류가 뜹니다',
    cause:'브라우저가 `navigator.gpu`를 제공하지 않는데 곧바로 장치를 요청했습니다.',
    fix:'먼저 HTTPS 주소와 `navigator.gpu`의 존재를 확인합니다. 없으면 준비해 둔 WebGL 2 화면을 엽니다.',
    verify:'같은 주소에서 지원하지 않는 기기에도 대체 화면과 방식 이름이 뜨는지 봅니다.'
   },
   {
    symptom:'WebGPU 항목은 보이는데 requestAdapter()가 null을 돌려줍니다',
    cause:'브라우저에 기능이 있어도 조건에 맞는 그래픽 장치를 찾지 못할 수 있습니다.',
    fix:'`requestAdapter()`가 null을 돌려주면 대체 화면으로 전환합니다. 장치를 만드는 `requestDevice()`가 실패해도 같은 화면을 표시합니다.',
    verify:'두 단계에서 각각 실패한 경우를 시험해 시작 화면에서 멈추지 않는지 봅니다.'
   }
  ]
 },
 shader:{
  kind:'concept',
  depth:'C',
  quick:{scene:'같은 구에 맺히는 빛을 비교할 때',decide:'조명을 고정하고 거칠기만 조절',myth:'광택이 줄어도 광원은 그대로'},
  meta:{checked:'2026-12-22'},
  scope:'모양과 빛을 고정하고 표면에서 반사광이 퍼지는 모습만 비교합니다.',
  observe:[
   {control:'유광',see:'구 왼쪽 위에 흰빛이 좁게 맺히고 잘라 낸 모서리를 따라 밝은 선이 보입니다.'},
   {control:'반광',see:'왼쪽 위의 흰빛이 넓게 번지고 모서리의 날카로운 선이 사라집니다.'},
   {control:'무광',see:'또렷한 반사점이 사라지고 구의 밝은 쪽과 어두운 쪽이 완만하게 이어집니다.'}
  ],
  traps:[
   {
    symptom:'컴퓨터에서는 보이던 반사광이 휴대폰에서 깨집니다',
    cause:'빛이 오는 방향을 구할 때 중간 정밀도인 `mediump`로 처리할 수 있는 수의 범위를 넘었을 수 있습니다.',
    fix:'`GL_FRAGMENT_PRECISION_HIGH`로 지원 여부를 나눠 `highp`를 쓰고, 미지원 기기는 `mediump`로 내리면서 꼭짓점 셰이더에서 빛 방향의 길이를 1로 맞춥니다.',
    verify:'같은 기기에서 광원을 멀리 옮겨도 반사광이 나타나는지 봅니다. 광택의 모양도 원본과 비교합니다.'
   },
   {
    symptom:'셰이더 오류 기록에 undeclared identifier가 보입니다',
    cause:'코드가 그 자리에서 쓸 수 없는 이름을 가리킵니다.',
    fix:'오류가 난 줄의 이름과 선언한 이름을 대조합니다. 셰이더 언어인 GLSL 300 es에 옛 `gl_FragColor`를 썼다면 `out vec4`로 출력 변수를 선언해 그곳에 색을 씁니다.',
    verify:'다시 번역한 뒤 `COMPILE_STATUS`가 참이고 화면에 구의 색이 돌아오는지 확인합니다.'
   }
  ]
 }
}

// 탭 첫 화면의 증상 고르기: [글, 그 글의 함정 번호]. 문장은 글의 함정에서 읽어 한 곳에만 둡니다.
export const triage = [
  ['raster', 1],
  ['glb', 1],
  ['imageai', 1],
  ['audio', 0],
  ['kenney', 0],
  ['canvas', 0]
]
