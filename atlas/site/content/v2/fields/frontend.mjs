// 화면과 UI(frontend) 원고·확장 데이터 단일 출처 (ADR-0007)
export const body = {
 react:{
  lead:'점수판, 문제 창, 설정 화면처럼 값이 바뀌면 함께 바뀌어야 하는 부분을 부품으로 나눠 만드는 도구입니다. 게임 장면은 캔버스에 맡기고 그 둘레의 화면을 담당합니다.',
  fit:'여러 화면이 같은 점수를 보여 주고 창이 열리고 닫히는 게임에 맞습니다. Phaser 공식 템플릿처럼 게임과 화면을 나누면 각각 따로 고칠 수 있습니다.',
  risk:'버튼 두세 개와 캔버스 하나뿐이면 HTML과 JavaScript만으로 충분합니다. 빌드 없이 HTML 파일 하나를 조금씩 넓혀 가려면 Vue를 봅니다.',
  howto:{
   steps:[
    ['TypeScript 예제로 시작합니다','npm create vite@latest my-game -- --template react-ts로 폴더를 만듭니다. 그 안에서 npm install과 npm run dev를 차례로 실행합니다.'],
    ['게임이 들어갈 빈 상자를 둡니다','자식이 없는 div를 하나 만들고 게임은 그 안에만 그립니다. 점수판과 버튼은 그 상자의 **안이 아니라 옆**에 둡니다.'],
    ['시작과 정리를 한곳에 씁니다','useLayoutEffect에서 게임을 만들고, 같은 자리의 정리 함수에서 destroy(true)를 부른 뒤 ref를 비웁니다.'],
    ['점수만 화면으로 보냅니다','캐릭터의 좌표는 게임 안에서만 바꿉니다. 점수와 목숨처럼 **글자로 보여 줄 값**이 바뀔 때만 React 상태를 고칩니다.']
   ],
   done:'게임 화면에 들어가면 캔버스가 하나, 나가면 0개입니다. 여러 번 드나들어도 한 번 누른 점프가 한 번만 됩니다.',
   traps:[
    ['개발 중에 게임 화면을 열면 캔버스가 두 개 겹쳐 보입니다','먼저 만든 게임을 치우지 않은 채 하나를 더 만들었습니다.'],
    ['문제를 빠르게 넘기면 앞에서 고른 문제가 뒤늦게 나타납니다','먼저 보낸 요청의 답이 나중에 도착했습니다.'],
    ['캐릭터가 움직일 때마다 점수판까지 버벅거립니다','위치를 React 상태에 넣어 화면 전체가 매번 다시 그려집니다.']
   ]
  },
  essay:[
   ['두 번 실행되는 것은 검사입니다','개발 중에 앱을 StrictMode로 감싸 두면 React는 시작과 정리를 **한 번 더** 돌려 봅니다. 정리 함수가 빠진 게임은 이때 캔버스가 겹쳐 보입니다. 배포한 화면에서는 이 검사가 돌지 않으므로 문제가 없어진 것처럼 보일 수 있습니다. StrictMode를 끄거나 “한 번만 실행” 표시를 두면 방을 나갔다 들어올 때 연결이 남는 문제가 그대로입니다. 정리 함수를 고칩니다.'],
   ['음소거 버튼이 게임을 처음부터 시작시킬 때','게임을 만드는 코드가 음소거 값을 함께 지켜보면, 버튼을 누를 때마다 게임을 없애고 새로 만듭니다. **게임을 만드는 코드와 소리를 바꾸는 코드**를 따로 둡니다. 서버 연결도 마찬가지입니다. 연결은 그대로 두고 받은 순간의 최신 음소거 값만 읽으려면 useEffectEvent를 씁니다.'],
   ['느리다고 느끼면 먼저 재 봅니다','모든 함수를 useMemo로 감싸 달라고 하면 코드만 늘어날 수 있습니다. 개발 화면에서 점수판을 Profiler로 감싸 이동만 할 때도 다시 그려지는지 봅니다. React Compiler는 화면 부품과 훅을 자동으로 최적화하지만 **게임 엔진의 일반 함수**까지 바꾸지는 않습니다.'],
   ['옛 예제는 시작하는 줄부터 다릅니다','ReactDOM.render로 시작하는 코드는 19판에서 실행되지 않습니다. react-dom/client의 **createRoot**로 바꿉니다. script 태그로 불러오던 UMD 파일도 19판부터 나오지 않으므로 예전 수업용 HTML을 다시 쓸 때 주소를 확인합니다.']
  ],
  prompt:'React 19와 Vite로 캔버스 게임과 점수판을 나눠 만들어 주십시오. 게임은 자식이 없는 div에 붙이고 좌표는 게임 안에서만 바꿉니다. 점수와 목숨만 React 상태로 보냅니다. 정리 함수에서 반복 실행과 입력 이벤트를 멈추고 만든 캔버스를 지웁니다. 음소거를 바꿔도 게임이 다시 시작하지 않아야 합니다. StrictMode를 켠 개발 화면에서 세 번 드나든 뒤 캔버스 수와 점프 횟수가 맞는지 확인해 주십시오.',
  refs:[
   ['React: 19.3.1 릴리스 (영어)','https://github.com/react/react/releases/tag/v19.3.1'],
   ['React: 시작과 정리를 맞추기 (영어)','https://react.dev/learn/synchronizing-with-effects'],
   ['React: 개발 중 두 번 실행하는 검사 (영어)','https://react.dev/reference/react/StrictMode'],
   ['Phaser: React와 연결하는 공식 예제 (영어)','https://github.com/phaserjs/template-react/blob/main/src/PhaserGame.jsx'],
   ['React: 연결은 두고 최신 값 읽기 (영어)','https://react.dev/blog/2025/10/01/react-19-2'],
   ['React: 다시 그린 횟수 재기 (영어)','https://react.dev/reference/react/Profiler'],
   ['React: 컴파일러가 최적화하는 범위 (영어)','https://react.dev/learn/react-compiler/introduction'],
   ['React: 19판으로 옮길 때 바뀐 점 (영어)','https://react.dev/blog/2024/04/25/react-19-upgrade-guide'],
   ['Vite: 프로젝트 만들기 (영어)','https://vite.dev/guide/']
  ],
  next:['vite','phaser','vue']
 },
 vite:{
  lead:'웹 게임을 고치는 즉시 화면에 보여 주고, 다 만들면 인터넷에 올릴 파일 묶음(dist)으로 정리하는 도구입니다. AI가 만든 웹 프로젝트에서 npm run dev가 여는 것이 대개 이 도구입니다.',
  fit:'TypeScript나 이미지, 소리 파일을 나눠 쓰는 웹 게임에 맞습니다. 학생 기기에는 완성된 파일만 전달되므로 아무것도 설치하지 않습니다.',
  risk:'비밀 키를 숨겨 주지는 않습니다. 화면 코드가 읽은 값은 배포 파일에 들어갑니다. HTML 파일 하나로 끝나는 활동이라면 Vite 없이 만들어도 됩니다.',
  howto:{
   steps:[
    ['Node.js 판부터 봅니다','node -v를 실행해 **20.19 이상**인 20판, 또는 22.12 이상인지 확인합니다.'],
    ['예제 폴더를 만들고 켭니다','npm create vite@latest my-game -- --template vanilla-ts로 만들고, 그 폴더에서 npm install과 npm run dev를 실행합니다.'],
    ['올릴 주소에 맞게 base를 적습니다','주소가 아이디.github.io/class-quiz/라면 vite.config.js의 base를 **/class-quiz/**로 둡니다. 도메인 바로 아래에 올리면 바꾸지 않습니다.'],
    ['올리기 전에 완성본을 열어 봅니다','npm run build로 dist를 만들고 npm run preview로 엽니다. 개발 화면과 달리 실제로 올라갈 파일을 보여 줍니다.']
   ],
   done:'preview가 알려 준 주소의 /class-quiz/에서 퀴즈를 끝까지 풀 수 있고, 개발자 도구에 404가 없습니다.',
   traps:[
    ['내 컴퓨터에서는 되던 게임이 GitHub Pages에 올리면 흰 화면만 나옵니다','파일을 한 단계 위 주소에서 찾고 있습니다.'],
    ['배포했더니 public에 넣은 그림만 나오지 않습니다','코드에 적은 그림 주소가 /로 시작합니다.'],
    ['틀린 글자를 넣은 TypeScript 코드인데도 빌드가 성공합니다','빌드 명령에 타입 검사가 빠져 있습니다.']
   ]
  },
  essay:[
   ['VITE_를 붙인 값은 공개되는 값입니다','.env 파일을 Git에서 빼도 화면 코드가 읽은 VITE_ 값은 배포한 JavaScript 안에 들어갑니다. 누구나 개발자 도구에서 볼 수 있습니다. AI가 VITE_OPENAI_API_KEY 같은 이름을 만들었다면 **비밀 키를 공개**하려는 것입니다. 이미 올렸다면 키를 지우고 새로 받은 다음, AI를 부르는 일은 서버로 옮깁니다. 서버를 둘 수 없으면 문제를 수업 전에 만들어 파일로 넣습니다.'],
   ['그림을 넣는 자리가 두 곳입니다','코드에서 **import한 그림**은 이름 뒤에 임의의 글자가 붙어 나옵니다. 그림을 바꾸면 이름도 바뀌므로 학생 브라우저가 옛 그림을 계속 쓰는 일이 줄어듭니다. public 폴더의 파일은 이름 그대로 복사됩니다. 이름이 고정돼야 할 때만 public을 쓰고, 코드에서는 import.meta.env.BASE_URL 뒤에 파일 이름을 붙입니다.'],
   ['설정에 적은 숫자는 글자로 읽힙니다','.env에 VITE_MAX_TRY=3을 적고 1을 더하면 4가 아니라 **31**이 됩니다. Number()로 바꾼 뒤 계산하고, 비어 있거나 숫자가 아니면 시작할 때 알려 달라고 합니다.'],
   ['오래된 학교 브라우저는 완성본으로 시험합니다','Vite 8이 기본으로 맞추는 브라우저는 Chrome과 Edge 111, Firefox 114, Safari 16.4 이상입니다. 개발 화면이 열렸다고 완성본도 열리는 것은 아니므로 **가장 오래된 학생 기기**에서 배포 주소를 엽니다. 대상을 낮춰도 그 브라우저에 아예 없는 기능까지 생기지는 않습니다.']
  ],
  prompt:'이 Vite 프로젝트를 GitHub Pages의 /class-quiz/ 아래에 올릴 수 있게 해 주십시오. 기존 플러그인은 그대로 두고 base만 맞춥니다. 그림과 효과음은 import한 주소를 쓰고, public의 파일은 import.meta.env.BASE_URL 뒤에 이름을 붙여 읽습니다. package.json의 build에 타입 검사가 없으면 tsc --noEmit을 먼저 실행하게 하십시오. VITE_로 시작하는 이름에 비밀 키가 있으면 멈추고 알려 주십시오. 빌드한 뒤 미리보기에서 404가 없는지 확인해 주십시오.',
  refs:[
   ['Vite: 8.4.5까지 바뀐 점 (영어)','https://github.com/vitejs/vite/blob/main/packages/vite/CHANGELOG.md'],
   ['Vite: 시작하기 (영어)','https://vite.dev/guide/'],
   ['Vite: GitHub Pages 등에 올리기 (영어)','https://vite.dev/guide/static-deploy.html'],
   ['Vite: 하위 주소와 완성본 만들기 (영어)','https://vite.dev/guide/build.html'],
   ['Vite: 공개되는 환경 변수 (영어)','https://vite.dev/guide/env-and-mode.html'],
   ['Vite: import한 그림과 public 폴더 (영어)','https://vite.dev/guide/assets.html'],
   ['Vite: TypeScript는 변환만 합니다 (영어)','https://vite.dev/guide/features.html'],
   ['Vite: 기본으로 맞추는 브라우저 (영어)','https://vite.dev/config/build-options.html'],
   ['OpenAI: 노출된 키 다루기 (영어)','https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety']
  ],
  next:['typescript','githubpages','react']
 }
}

export const extras = {
 react:{
  kind:'tool',
  depth:'A',
  quick:{pick:'점수판과 창이 여러 개인 게임',avoid:'버튼 두세 개뿐인 한 장짜리 앱',device:'만드는 PC에 Node.js가 필요'},
  meta:{
   checked:'2026-12-22',
   version:{value:'19.3.1',released:'2026-10-14',src:'https://github.com/react/react/releases/tag/v19.3.1'}
  },
  trapsDetail:[
   {
    cause:'개발 화면의 **StrictMode**가 시작과 정리를 한 번 더 실행했는데, 정리할 때 첫 게임을 없애지 않았습니다.',
    fix:'게임을 만든 자리의 정리 함수에서 게임, 반복 실행, 입력 이벤트를 모두 치웁니다.',
    verify:'화면을 세 번 드나들며 캔버스가 들어가면 하나, 나가면 0개인지 봅니다.'
   },
   {
    cause:'요청 두 개가 **보낸 순서와 다르게** 끝나 옛 답이 새 답을 덮었습니다.',
    fix:'요청마다 ignore 표시를 두고, 정리될 때 켭니다. 켜진 요청은 성공, 실패, 불러오는 중 표시를 모두 무시합니다.',
    verify:'개발자 도구에서 속도를 Slow 3G로 낮추고 1, 2, 3번을 빠르게 눌러 3번만 남는지 확인합니다.'
   },
   {
    cause:'매 순간 바뀌는 좌표를 **useState**에 넣어 점수판까지 함께 다시 그립니다.',
    fix:'좌표는 ref나 게임 객체에서 바꾸고, 점수가 바뀐 순간에만 상태를 고칩니다.',
    verify:'Profiler로 이동만 할 때와 점수를 얻을 때 점수판이 그려지는 횟수를 비교합니다.'
   }
  ],
  clinic:{
   title:'게임과 화면을 함께 부탁할 때',
   mode:'request',
   cases:[
    {
     label:'게임과 점수판',
     bad:'React로 캔버스 슈팅 게임이랑 점수판을 같이 만들어 주십시오.',
     bugs:['화면을 나갔다 오면 게임이 **두 개 돌아** 총알이 두 발씩 나갑니다.','좌표를 상태에 넣으면 움직일 때마다 점수판까지 다시 그립니다.'],
     good:'빈 div에 캔버스를 붙이고 좌표는 게임 객체에서 바꿔 주십시오. 점수와 목숨만 상태로 보냅니다. 정리할 때 반복 실행과 입력 이벤트를 멈추고 캔버스를 없앱니다.',
     verify:['나갔다 다시 들어와 한 번 눌러 한 발만 나갑니다.','이동만 할 때 점수판이 다시 그려지지 않습니다.'],
     whyTitle:'만든 자리에서 치웁니다',
     whyBody:'React가 모르는 캔버스와 반복 실행은 화면이 바뀌어도 저절로 없어지지 않습니다. **만든 코드 바로 옆**에 없애는 코드를 두면 빠뜨렸는지 한눈에 보입니다.'
    },
    {
     label:'문제 불러오기',
     bad:'스테이지를 바꾸면 문제를 불러오고 음소거 버튼도 붙여 주십시오.',
     bugs:['빠르게 넘기면 먼저 고른 문제가 **나중에 덮어씁니다**.','음소거를 누를 때마다 게임이 처음부터 시작될 수 있습니다.'],
     good:'스테이지 번호가 바뀔 때 문제를 불러오고, 이미 지나간 요청의 결과는 모두 무시해 주십시오. 게임을 만드는 코드와 소리를 바꾸는 코드는 따로 두십시오.',
     verify:['느린 연결에서 1, 2, 3번을 빠르게 눌러 3번 문제만 나옵니다.','게임 도중 음소거를 켜고 꺼도 점수가 그대로입니다.'],
     whyTitle:'지켜보는 값이 재시작을 정합니다',
     whyBody:'React는 코드가 읽는 값이 바뀌면 그 코드를 **정리하고 다시 실행**합니다. 게임을 만드는 코드가 무엇을 읽고 있는지 보면 언제 다시 시작되는지 알 수 있습니다.'
    }
   ]
  }
 },
 vite:{
  kind:'tool',
  depth:'A',
  quick:{pick:'파일을 나눠 만드는 웹 게임',avoid:'HTML 한 장으로 끝나는 활동',device:'만드는 PC에 Node.js 20.19 이상'},
  meta:{
   checked:'2026-12-22',
   version:{
    value:'8.4.5',
    released:'2026-12-21',
    src:'https://github.com/vitejs/vite/blob/main/packages/vite/CHANGELOG.md'
   }
  },
  trapsDetail:[
   {
    cause:'저장소 이름이 주소에 붙는데 **base**가 처음 값인 /로 남아 있습니다.',
    fix:'base를 /class-quiz/처럼 실제 주소에 맞추고 다시 빌드해 dist 전체를 올립니다.',
    verify:'배포한 주소의 Network에서 JavaScript를 /class-quiz/assets/ 아래에서 받는지 봅니다.'
   },
   {
    cause:'/hero.png는 **도메인 맨 위**를 가리킵니다. 코드 속 글자까지 Vite가 고쳐 주지는 않습니다.',
    fix:'그림을 src/assets로 옮겨 import하거나, import.meta.env.BASE_URL 뒤에 hero.png를 붙입니다.',
    verify:'배포한 주소에서 그림이 보이고 요청 주소에 /class-quiz/가 들어 있는지 확인합니다.'
   },
   {
    cause:'Vite는 TypeScript를 JavaScript로 **바꾸기만 하고** 틀린 타입은 검사하지 않습니다.',
    fix:'package.json의 build가 tsc로 시작하지 않으면 tsc --noEmit && vite build로 바꿉니다.',
    verify:'복사본에 const n: number = "오답"을 넣어 빌드가 멈추는지 본 뒤 지웁니다.'
   }
  ],
  panel:{
   title:'어디에 두면 어떻게 나갑니까',
   intro:'파일과 값을 두는 자리에 따라 학생에게 전달되는 모습이 달라집니다.',
   cols:['둔 곳','배포한 뒤','쓰는 방법'],
   rows:[
    ['src/assets','이름에 임의의 글자가 붙습니다. 작은 그림은 코드 안에 들어가기도 합니다','`import hero from "./assets/hero.png"`'],
    ['public','이름과 폴더가 **그대로** 복사됩니다','`import.meta.env.BASE_URL + "hero.png"`'],
    ['VITE_ 값','JavaScript 안에 **글자로 공개**됩니다','공개해도 되는 설정만 둡니다'],
    ['그 밖의 .env','화면 코드에서는 읽히지 않습니다','서버에서 쓸 값만 둡니다']
   ]
  }
 }
}

export const triage = []
