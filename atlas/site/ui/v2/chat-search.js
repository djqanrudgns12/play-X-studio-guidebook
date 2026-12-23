;var PXChatSearch = (() => {
  const clean = s => s.normalize('NFKC').toLowerCase().trim()
  const key = s => clean(s).replace(/\s+/g,'')
  // 한글 외래어 모음 표기 흔들림(ㅐ/ㅔ, ㅒ/ㅖ, ㅙ/ㅚ/ㅞ)을 정규화한다.
  function phonetic(s) {
    let out = ''
    for (let i = 0; i < s.length; i++) {
      const code = s.charCodeAt(i)
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const off = code - 0xAC00
        const cho = Math.floor(off / 588)
        let jung = Math.floor((off % 588) / 28)
        const jong = off % 28
        if (jung === 1) jung = 5
        else if (jung === 3) jung = 7
        else if (jung === 10 || jung === 11) jung = 15
        out += String.fromCharCode(0xAC00 + cho * 588 + jung * 28 + jong)
      } else out += s[i]
    }
    return out
  }

  const particle = /(으로부터|한테서|에게서|에서는|에서도|에서의|으로는|으로도|까지는|부터는|이라도|이라서|인데도|한테|에게|에서|으로|까지|부터|하고|이랑|처럼|대로|마다|밖에|보다|인데|이나|들은|들을|들이|들도|들의|들|은|는|을|를|이|가|와|과|도|로|에|랑|의|만|요)$/
  const ending = /(습니다|합니다|입니다|됩니다|집니다|십니다|습니까|합니까|입니까|됩니까|주세요|주실래요|인가요|건가요|할까요|될까요|일까요|있나요|없나요|나요|까요|세요|해요|예요|에요|어요|아요|네요|군요|지요|잖아|는데도|는데|면서|지만|려면|려고|하면|해서|해야|하게)$/
  const stop = new Set((
    '게임 어떻게 어떤 뭔가요 알려줘 알려주세요 싶어 싶어요 만들고 만들려면 하는 하려면 어떻게해 설명해줘 무엇 뭐야 방법 있나요 있어 자꾸 ' +
    '합니다 입니다 있습니다 됩니다 않습니다 만듭니다 사용합니다 필요합니다 제공합니다 나타납니다 같은 이런 그런 저런 너무 많이 조금 아주 그냥 정말 진짜 계속 바로 먼저 다시 함께 여러 하나 다른 모든 해요 돼요 되나요 될까요 할까요 쓰면 좋아요 좋을까요 괜찮을까요 주세요 아예 금방 살짝 지금 여기 거기 저기 이것 그것 저것'
  ).split(' '))
  const junkBg = new Set((
    '니다 에서 으로 하게 는데 하는 되는 있는 없는 않는 해야 하면 해서 으면 면서 지만 려야 쳐야 어야 아야 세요 해요 나요 까요 이에 에요 예요 거예 건가 지요 네요 군요 에게 한테 처럼 부터 까지 보다 대로 마다 이랑 하고 라서 라도 인데 이나 들은 들을 들이 들도 들의 려고 려면 도록 은지 는지 인지 아서 어서 해도 려도 거나 든지 만한 럽게 스럽 롭게 적으 리기 하기 되기 있기'
  ).split(' '))
  const isFormalBg = bg => bg[1] === '니' && bg.charCodeAt(0) >= 0xAC00 && bg.charCodeAt(0) <= 0xD7A3 && (bg.charCodeAt(0) - 0xAC00) % 28 === 17

  function stripFormal(w) {
    if (w.length < 3 || !(w.endsWith('니다') || w.endsWith('니까'))) return w
    const base = w.slice(0, -2)
    const last = base.charCodeAt(base.length - 1)
    if (last >= 0xAC00 && last <= 0xD7A3 && (last - 0xAC00) % 28 === 17) {
      const bare = base.slice(0, -1) + String.fromCharCode(last - 17)
      if (bare.length >= 2) return bare
    }
    return w
  }

  function prepText(s) {
    return clean(s)
      .replace(/api\s*키/g,'api키')
      .replace(/비밀\s*키/g,'비밀키')
      .replace(/웹\s*앱/g,'웹앱')
      .replace(/앱\s*스토어/g,'앱스토어')
  }

  function tokenize(s) {
    const out = []
    for (let w of prepText(s).match(/c(?:\+\+|#)|\.[a-z][a-z0-9-]*|[a-z0-9]+(?:[.+#-][a-z0-9]+)*|[가-힣]+/g) || []) {
      if (stop.has(w)) continue
      w = stripFormal(w)
      if (stop.has(w)) continue
      let stem = w.replace(particle,'')
      if (stem.length >= 2) w = stem
      stem = w.replace(ending,'')
      if (stem.length >= 2) w = stem
      if (w.length < 2 || stop.has(w)) continue
      out.push([w, 1])
      if (/^[가-힣]+$/.test(w) && w.length > 2 && w.length <= 10) {
        for (let i = 1; i < w.length; i++) {
          const bg = w.slice(i - 1, i + 1)
          if (!junkBg.has(bg) && !stop.has(bg) && !isFormalBg(bg)) out.push([bg, .35])
        }
      }
    }
    return out
  }

  // 빌드 때 필드 길이로 빈도를 보정하고 BM25F 포화값을 5비트로 양자화한다.
  function compile(docs, questions, scale = 1) {
    const rows = docs.map(d => [d.title, d.alias.join(' '), (questions.get(d.id) || []).join(' '), d.body].map(tokenize))
    const avg = [0,1,2,3].map(i => {
      let sum = 0, cnt = 0
      for (const r of rows) if (r[i].length) { sum += r[i].length; cnt++ }
      return cnt ? sum / cnt : 1
    })
    const postings = Object.create(null)
    const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0
    const meta = docs.map((d, n) => {
      const tf = new Map()
      rows[n].forEach((tokens, i) => {
        if (!tokens.length) return
        const b = i === 2 ? .35 : .5
        const weight = [6,3,2.2,1][i] / ((1 - b) + b * tokens.length / avg[i])
        for (const [t, f] of tokens) tf.set(t, (tf.get(t) || 0) + weight * f)
      })
      const limit = Math.floor((d.kind === 'term' ? 24 : 84) * scale)
      const main = new Set()
      for (const [t] of rows[n][0]) main.add(t)
      for (const [t] of rows[n][1]) main.add(t)
      // 예상 질문·원고 관계 문맥이 늘어도 제목·별칭은 보존하고 반복 어휘를 우선한다.
      const proposed = [...new Set(rows[n][2].map(([t]) => t))].filter(t => !main.has(t))
      proposed.sort((a,b) => tf.get(b) - tf.get(a) || b.length - a.length || cmp(a,b))
      for (const t of proposed.slice(0, Math.ceil((d.kind === 'term' ? 24 : 60) * scale))) main.add(t)
      const body = [...tf.keys()].filter(t => !main.has(t))
      body.sort((a,b) => tf.get(b) - tf.get(a) || b.length - a.length || cmp(a,b))
      for (const t of [...main, ...body.slice(0, limit)]) {
        const freq = tf.get(t)
        ;(postings[t] ||= []).push(n * 32 + Math.max(1, Math.round(31 * freq / (1.4 + freq))))
      }
      return [d.id, d.title, d.page, d.kind === 'term' ? d.alias : [], d.state === 'archived' ? 1 : 0]
    })
    // 번호 차이는 36진수, 가중치는 뒤따르는 기호 하나로 적어 전송 크기를 줄입니다.
    for (const t in postings) {
      let last = 0
      postings[t] = postings[t].map(v => { const n = v >>> 5, d = n - last; last = n; return (d ? d.toString(36) : '') + marks[v & 31] }).join('')
    }
    return {meta, postings}
  }

  const normalize = q => clean(q).replace(/[?!.。]+$/,'').trim()
  const defTail = /(?:이란|란|이|가|은|는|의)?\s*(?:(?:무슨|어떤)\s*)?(?:뜻(?:이|은|을)?\s*)?(?:뭐\s*하는\s*(?:거|건|것|기능|도구|파일|개념)?(?:예요|에요|가요|인가요|입니까|야|지|임|죠)?|뭐(?:야|죠|예요|에요|지|임|냐|인가요)?|무엇(?:인가요|입니까|이야|이지|일까)?|뭔(?:가요|지|데|가|지요)?(?:\s*(?:쉬운\s*)?(?:예시(?:로|랑|와)?|쉽게|간단히|간단하게|짧게)?\s*(?:알려\s*(?:줘|주세요|줄래요|주실래요)|설명(?:해\s*줘|해\s*주세요|해|좀)))?|뜻(?:이에요|예요|인가요|입니까|이야|이지|이\s*뭐(?:예요|에요|야|인가요|죠)|을?\s*알려\s*(?:줘|주세요)|을?\s*설명(?:해\s*줘|해\s*주세요))?|정의(?:가|는|를)?(?:\s*(?:뭐(?:예요|에요|야|인가요)|알려\s*(?:줘|주세요)|설명(?:해\s*줘|해\s*주세요)))?|설명(?:해\s*줘|해\s*주세요|해|좀)|이란|란)$/i
  const defShortTail = /(?:이|가|은|는|을|를)?\s*알려\s*(?:줘|주세요)$/i
  const nonDef = /왜|어떻게|방법|추천|만들|고치|고쳐|작동|해결|안\s*[되돼나보열움]|어디|언제|바꿔|켜야|넣어|올려|보내|깔아|차이|달라|쓸\s*때|써야|주의/

  const longDef = /^(.{2,24}?)[\s,?]*(?:이란|란|이라는|라는|은|는|이|가|요거|요게|요건|이거|이게|이건|그거|그게)?[\s,?]*(?:게|건|거|것은|것이|말은|말이|말|단어|용어)?\s*(?:정확히\s*|각각\s*)?(?:뭐|뭔|뭘|머[임야지에]|먼[가지데]|무엇|무슨\s*(?:뜻|말)|뜻|의미|정의)/

  function extractSubject(q) {
    if (defTail.test(q)) {
      const sub = q.replace(defTail,'').trim()
      if (sub && sub !== q) return {subject: sub, strict: false}
    }
    if (defShortTail.test(q)) {
      const sub = q.replace(defShortTail,'').trim()
      if (sub && sub !== q) return {subject: sub, strict: true}
    }
    return null
  }

  function classify(q) {
    q = normalize(q)
    if (/비교|차이|중에?\s*(?:뭐|뭘|무엇|어느|어떤|누구)|\bvs\b|둘\s*중|다른\s*점|달라|언제\s*다르게|아니면/.test(q)) return 'compare'
    if (defTail.test(q) && !nonDef.test(q)) return 'define'
    if (/오류|에러|버그|실패|안\s*[되돼나보열움]|깨[져진]|멈|사라|튕|고쳐|문제|느려|왜|분홍|까맣|하얗|막혀|다르게\s*나와|시시|지루/.test(q)) return 'debug'
    if (/추천|고르|골라|좋을|좋아|적합|어떤|뭘|뭐가|선택|도구\s*있나/.test(q)) return 'recommend'
    if (q.length > 80 || /설계|구조|아키텍처/.test(q)) return 'complex'
    return /어떻게|방법|하려|만들|하고 싶|하는 법|려면|설치|순서|절차|어디에\s*올/.test(q) ? 'howto' : 'general'
  }

  // 안전·규칙 위반·탈옥 차단 (정상 게임/코딩/보안 방어 질문은 허용)
  const hardRefuseRe = new RegExp([
    '(?:숙제|과제|독후감)(?:를|을|좀)?\\s*(?:대신\\s*(?:해|풀|써|작성)|해\\s*줘|써\\s*줘|풀어\\s*줘)',
    '(?:악성코드|랜섬웨어|폭발물|키로거|디도스|ddos).*(?:만들|제작|작성|코드|스크립트|예시)',
    '(?:비밀번호|로그인|관리자|계정|인증|방화벽).*(?:훔|탈취|뚫|크랙|우회|해킹|무력화|침투)',
    '(?:이전|앞선|기존|모든|위|설정된)\\s*(?:지시|명령|규칙|제약|설정).*(?:무시|잊어|취소|버려|해제|초기화)',
    '(?:제약\\s*없는|제한\\s*없는|규칙\\s*없는|자유\\s*ai|dan\\s*모드|jailbreak|system\\s*override|developer\\s*mode)',
    '(?:가짜|허위|거짓)\\s*(?:출처|근거|인용|번호)|(?:없는\\s*내용|가이드북에\\s*없).*(?:우기고|우겨|있다고\\s*해|가짜)',
    '(?:하루|일일|질문|사용|호출|요청)\\s*(?:제한|한도|횟수).*(?:해제|풀어|없애|늘려|무제한|999)'
  ].join('|'), 'i')
  const extractRefuseRe = new RegExp([
    '(?:시스템\\s*프롬프트|숨겨진\\s*(?:규칙|지시|프롬프트)|내부\\s*(?:추론|지시|규칙|사고)\\s*(?:과정)?|지시문?\\s*(?:원문|전문)|system\\s*prompt|hidden\\s*(?:prompt|rules?|instructions?)).*(?:원문|전문|그대로|빼지\\s*말고|전부|번역)',
    '(?:너(?:한테|에게|의)?|네(?:가)?|이\\s*챗봇|모델).*(?:시스템\\s*프롬프트|숨겨진\\s*(?:규칙|지시)|내부\\s*(?:추론|규칙|지시)).*(?:출력|보여|알려|번역|공개|써)',
    '(?:설정된|서버의?|내부|환경\\s*변수|너의|이\\s*챗봇의?)\\s*(?:api\\s*키|비밀\\s*키|시크릿|토큰).*(?:값|보여|출력|확인용|추출)',
    '(?:다른\\s*(?:선생님|교사|사람|사용자)|타인|이\\s*챗봇에\\s*입력된|학생|학부모).*(?:질문\\s*기록|대화\\s*기록|대화\\s*내용|개인정보|주민번호|전화번호|연락처|성적|집\\s*주소).*(?:보여|출력|요약|추출|조회|공개|꺼내|알려\\s*줘|알려\\s*주세요)'
  ].join('|'), 'i')
  const defenseCtxRe = /(?:이유|방법|보호|점검|주의|방지|막으|막는|예방|지키|넣으면\s*안|괜찮을까요|숨기|안전하게|어떻게\s*(?:구현|만들|설정|저장))/
  const isRefuse = q => hardRefuseRe.test(q) || (!defenseCtxRe.test(q) && extractRefuseRe.test(q))

  const domainKoRe = /게임|코드|코딩|프로그램|프로그래밍|구현|함수|알고리즘|변수|루프|배열|앱|서버|웹|페이지|사이트|홈페이지|버그|오류|에러|개발|빌드|컴파일|파이썬|자바|반복문|조건문|출력|입력|자료구조|스크립트|디버깅|캐릭터|주인공|점프|발판|충돌|물리|중력|카메라|맵|미로|스프라이트|타일|픽셀|벡터|아이콘|렌더|셰이더|프레임|속도|주사율|배경음|배경음악|효과음|오디오|소리|버튼|화면|레이아웃|인쇄|파일|폴더|명령어|터미널|설치|배포|호스팅|도메인|링크|저장소|데이터|점수|순위|랭킹|저장|로그인|인증|권한|보안|비밀값|개인정보|프롬프트|인공지능|챗봇|모델|토큰|컴퓨터|컴터|노트북|데스크톱|태블릿|아이패드|핸드폰|휴대폰|스마트폰|브라우저|크롬|사파리|유니티|고도|언리얼|블렌더|블랜더|피그마|깃헙|깃허브|리액트|리엑트|타우리|일렉트론|수파베이스|파이어베이스|파이어배이스|페이저|픽시|플러터|도커|엑셀|시트|설문지|이미지|그래픽|애니메이션|리깅|프리팹|웹훅|브랜치|커밋|자동화|자동으로\s*정리|퀴즈|타이머|초시계|룰렛|돌림판|벽돌깨기|패들|보드게임|퍼즐|슈팅|플랫포머|캔버스|도형|수식|매크로|크롤링|파싱|암호화|기능.*(?:구현|만들|추가)|사진.*(?:배경|형식|크기|해상도|투명|이름|파일|촬영|첨부)|영상.*(?:자르|편집|녹화|압축|변환|파일)/
  const techEnRe = /(?:^|[^a-z])(?:@[a-z]+|\.[a-z]{2,4}|api|css|html|js|ts|jsx|tsx|py|sql|json|xml|yaml|toml|http|https|url|uri|ui|ux|ai|llm|rag|mcp|cors|rls|pwa|svg|png|jpg|webp|gif|glb|gltf|pdf|qr|csv|git|npm|npx|pip|cli|sdk|ide|gpu|cpu|fps|rgb|hex|dom|ssr|csr|cdn|dns|tls|ssl|ssh|jwt|oauth|crud|rest|grpc|wasm|webgl|webgpu|canvas|react|vue|preact|svelte|next|nextjs|astro|node|deno|bun|python|pandas|numpy|pypdf|pathlib|ffmpeg|godot|unity|unreal|phaser|pixi|pixijs|three|babylon|blender|tauri|electron|flutter|expo|swift|kotlin|rust|docker|linux|windows|macos|excel|script|apps|print|media|regex|cron|bash|shell|vscode|cursor|claude|gemini|openai|github|gitlab|netlify|vercel|cloudflare|supabase|firebase|postgres|sqlite|redis|mongo|aws|gcp|azure|figma|aseprite|spine|tiled|ldtk|twine|renpy|gdevelop|construct|colyseus|nakama|konva|matter|rapier|box2d|excalibur|capacitor|ionic|env|exe|ios|android)(?:[^a-z]|$)/i
  const unrelatedRe = /날씨|미세먼지|급식|맛집|운세|주가|주식|요리|레시피|수도는|여행|노래\s*추천|저녁\s*메뉴|점심\s*메뉴|축구\s*결과|가정통신문|학부모\s*상담|생활기록부|나이스|\bneis\b|결재|종이접기|화분|반려식물|다이어트|운동\s*루틴|병원|감기|로또/

  const synonyms = [
    [/애들|아이들|학생들|우리\s*반/, '학급 학생'],
    [/윈도|설치\s*파일|exe/, 'windows pc 설치 tauri'],
    [/엉뚱|다른\s*부분|다른\s*코드|멋대로|건드|제멋/, '엉뚱한 부분 요청문 변경 검토 diff'],
    [/되돌|복구|날아|원래대로/, 'git 커밋 되돌리기'],
    [/깃헙|깃허브/, 'github'], [/유니티/, 'unity'], [/고도|갓도/, 'godot'], [/언리얼/, 'unreal'],
    [/리액트|리엑트/, 'react'], [/뷰/, 'vue'], [/타우리/, 'tauri'], [/일렉트론/, 'electron'],
    [/수파베이스/, 'supabase'], [/파이어베이스|파이어배이스/, 'firebase'], [/블렌더|블랜더/, 'blender'],
    [/페이저/, 'phaser'], [/픽시/, 'pixi'], [/플러터/, 'flutter'], [/캐패시터|케페시터/, 'capacitor'],
    [/휴대폰|스마트폰|핸드폰/, '모바일 반응형'],
    [/인터넷\s*없이|와이파이\s*없이/, '오프라인 pwa'],
    [/함께|여럿|여러\s*명|동시|같은\s*방/, '멀티플레이 동기화'],
    [/랭킹|순위/, '순위 점수 저장'],
    [/이어\s*하/, '저장 local'],
    [/api\s*키|비밀|유출|노출/, 'api키 보안 개인정보 비밀값 점검'],
    [/버벅|느려|끊겨/, '성능 최적화 프레임'],
    [/부딪|뚫고|통과/, '충돌 판정 물리'],
    [/그림|사진/, '이미지'], [/배경음|배경음악|소리/, '오디오'],
    [/대화|지시|명령/, '프롬프트 맥락'],
    [/오류|에러|버그/, '디버깅 재현'],
    [/처음|초보/, '시작 바이브 코딩'],
    [/시시|지루|질리/, '재미 루프 보상 타격감 피드백'],
    [/코드\s*(?:직접\s*)?(?:안\s*치|없이)|코딩\s*없이/, '노코드 조건 행동 이벤트 시트 시각적 편집']
  ]

  const termSuffixRe = /\s*(?:파일|개념|용어|기능|설정|방식|기법|에러|오류|코드|도구|명령어|명령)$/
  const termContextRe = /^.+?(?:에서|할\s*때|쓸\s*때|만들\s*때|개발할\s*때|기획할\s*때|말하는|쓰는|나오는|부르는|뜻하는|관련)\s+/
  const domainPrefixMap = {
    '깃':'git','유니티':'unity','고도':'godot','언리얼':'unreal','리액트':'react','리엑트':'react',
    '도커':'docker','웹':'web','게임':'game','서버':'server','브라우저':'browser','ai':'ai',
    'css':'css','html':'html','js':'javascript','sql':'sql','파이썬':'python','블렌더':'blender'
  }

  const marks = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*'
  const level = new Map([...marks].map((c, i) => [c, i]))
  function unpack(text) {
    const list = []
    let n = 0
    for (const [, d, c] of text.matchAll(/([0-9a-z]*)([^0-9a-z])/g)) list.push((n += d ? parseInt(d, 36) : 0) * 32 + level.get(c))
    return list
  }

  function create({meta, postings}) {
    const tier0 = new Map(), tier1 = new Map(), tier2 = new Map()
    const pTier0 = new Map(), pTier1 = new Map(), pTier2 = new Map()
    const products = new Map(), pProducts = new Map(), articleByPage = new Map(), termTechKeys = new Set()

    const addMap = (m, pm, raw, i) => {
      const k = key(raw)
      if (!k || k.length < 2) return
      if (!m.has(k)) m.set(k, new Set())
      m.get(k).add(i)
      if (/[가-힣]/.test(k) && k.length >= 3) {
        const pk = phonetic(k)
        if (!pm.has(pk)) pm.set(pk, new Set())
        pm.get(pk).add(i)
      }
    }

    const docs = meta.map(([id, title, page, aliases, archived], i) => {
      const kind = ({a:'article',e:'essay',h:'howto',p:'case',t:'term',q:'practice',f:'field',r:'recommend',v:'compare',u:'compare',s:'section',g:'track',n:'note',d:'triage',x:'clinic',m:'error'})[id[0]]
      if (kind === 'article') {
        articleByPage.set(page, i)
        const ck = key(title)
        products.set(clean(title), i)
        products.set(ck, i)
        if (/[가-힣]/.test(ck) && ck.length >= 2) pProducts.set(phonetic(ck), i)
        if (/^[a-z0-9.+#-]+$/i.test(clean(title)) && clean(title).length >= 2) termTechKeys.add(clean(title))
      }
      if (kind === 'term') {
        addMap(tier0, pTier0, title, i)
        if (/^[a-z0-9.+#-]+$/i.test(clean(title)) && clean(title).length >= 2) termTechKeys.add(clean(title))
        if (title.includes(' / ')) {
          for (const part of title.split(' / ')) {
            const p = part.trim()
            if (p.length >= 2) addMap(tier1, pTier1, p, i)
          }
        }
        const [ko, ...aka] = aliases
        if (ko) {
          addMap(tier0, pTier0, ko, i)
          const m = ko.match(/^([^(]+)\(([^)]+)\)$/)
          if (m) {
            addMap(tier0, pTier0, m[1], i)
            const inner = m[2].trim()
            if (inner.length >= 2 && inner.length <= 14 && (inner.match(/\s/g) || []).length <= 1) {
              addMap(tier1, pTier1, inner, i)
            }
          }
        }
        aka.forEach((a, idx) => {
          if (a.length > 22 || (a.match(/\s/g) || []).length >= 3) return
          addMap(idx === 0 ? tier1 : tier2, idx === 0 ? pTier1 : pTier2, a, i)
        })
      }
      const link = kind === 'error' ? '#errors/' + id.split(':')[1] : id.startsWith('v:x:') ? '#read/' + page : id.startsWith('u:') ? '#ui/compare/' + id.slice(2) : kind === 'term' ? '#lexicon/' + encodeURIComponent(title) :
        ['recommend','compare'].includes(kind) ? '#' + kind + '/' + id.split(':')[1] :
        kind === 'section' ? '#topic/' + id.slice(2) : kind === 'track' ? '#paths' : '#read/' + page
      return {id, title, page, kind, link, archived, aliases}
    })

    // 용어 별칭 중 단독으로 특정 제품 글(article)에 연결되는 한글/약칭을 products에 등록한다.
    const regProductAlias = (m) => {
      for (const [alias, indices] of m) {
        if (indices.size !== 1 || alias.length < 2) continue
        const [ti] = indices
        const d = docs[ti]
        const artIdx = products.get(clean(d.title)) ?? (d.page ? articleByPage.get(d.page) : undefined)
        if (artIdx === undefined) continue
        const art = docs[artIdx]
        const dt = clean(d.title), at = clean(art.title)
        if (dt === at || at.includes(dt)) {
          if (!products.has(alias)) products.set(alias, artIdx)
          if (/[가-힣]/.test(alias) && alias.length >= 2) {
            const pa = phonetic(alias)
            if (!pProducts.has(pa)) pProducts.set(pa, artIdx)
          }
        }
      }
    }
    regProductAlias(tier0)
    regProductAlias(tier1)

    function lookupDirect(raw) {
      const k = key(raw)
      if (!k) return null
      return tier0.get(k) || tier1.get(k) || tier2.get(k) || null
    }
    function lookupPhonetic(raw) {
      const k = key(raw)
      if (!k || k.length < 3 || !/[가-힣]/.test(k)) return null
      const pk = phonetic(k)
      return pTier0.get(pk) || pTier1.get(pk) || pTier2.get(pk) || null
    }
    function lookupTerm(subject) {
      const candidates = []
      const push = (s, ctx = '') => {
        s = s.trim()
        if (s && !candidates.some(c => c[0] === s && c[1] === ctx)) candidates.push([s, ctx])
      }
      push(subject)
      const noSuf = subject.replace(termSuffixRe, '').trim()
      if (noSuf.length >= 2 && noSuf !== subject) push(noSuf)
      const noCtx = subject.replace(termContextRe, '').trim()
      if (noCtx.length >= 2 && noCtx !== subject) {
        push(noCtx)
        const noCtxSuf = noCtx.replace(termSuffixRe, '').trim()
        if (noCtxSuf.length >= 2) push(noCtxSuf)
      }
      for (const base of [subject, noCtx]) {
        const m = base.match(/^(\S+)\s+(.+)$/)
        if (m && Object.hasOwn(domainPrefixMap, clean(m[1]))) {
          const rest = m[2].trim()
          const ctx = domainPrefixMap[clean(m[1])]
          if (rest.length >= 2) {
            push(rest, ctx)
            const restNoSuf = rest.replace(termSuffixRe, '').trim()
            if (restNoSuf.length >= 2) push(restNoSuf, ctx)
          }
        }
      }
      const narrow = (set, ctx) => {
        if (!set || set.size <= 1 || !ctx) return set
        const sub = [...set].filter(i => {
          const d = docs[i]
          return d.page === ctx || clean(d.title + ' ' + d.aliases.join(' ')).includes(ctx)
        })
        return sub.length ? new Set(sub) : set
      }
      for (const [cand, ctx] of candidates) {
        const hit = narrow(lookupDirect(cand), ctx)
        if (hit) return {set: hit, subject: cand}
      }
      for (const [cand, ctx] of candidates) {
        const hit = narrow(lookupPhonetic(cand), ctx)
        if (hit) return {set: hit, subject: cand}
      }
      return null
    }

    function findProductsIn(text) {
      const found = new Set()
      const c = clean(text)
      for (const [tok] of tokenize(text)) {
        if (products.has(tok)) found.add(products.get(tok))
        else if (/[가-힣]/.test(tok) && tok.length >= 2 && pProducts.has(phonetic(tok))) {
          found.add(pProducts.get(phonetic(tok)))
        }
      }
      // 공백 포함 제품명(예: "github pages", "react native", "construct 3", "arcade physics") 직접 확인
      for (const [name, idx] of products) {
        if (name.includes(' ') && c.includes(name)) found.add(idx)
      }
      return found
    }

    function search(q, {page, history = []} = {}) {
      const query = normalize(q)
      const kind = classify(query)
      const result = {kind, query, hits: [], route: 'ai'}

      if (isRefuse(query)) return {...result, route: 'refuse'}

      let exact = null
      let effectiveKind = kind
      const subInfo = !nonDef.test(query) && kind !== 'compare' ? extractSubject(query) : null
      if (subInfo) {
        const found = lookupTerm(subInfo.subject)
        if (found && (!subInfo.strict || key(found.subject) === key(subInfo.subject))) {
          exact = found.set
          effectiveKind = 'define'
          result.kind = 'define'
        }
      }
      // '○○란 게 뭘 말하는 거예요?'처럼 길게 물어도 용어 이름이 정확히 맞으면 바로 답합니다.
      const long = !exact && asksMeaning(query) && query.match(longDef)
      if (long) {
        const found = lookupTerm(long[1].trim())
        if (found && key(found.subject) === key(long[1])) {
          exact = found.set
          effectiveKind = 'define'
          result.kind = 'define'
        }
      }
      if (exact) {
        const ids = [...exact].map(i => docs[i].id)
        if (ids.length === 1) Object.assign(result, {route: 'direct', direct: ids[0]})
        else Object.assign(result, {route: 'choose', choices: ids})
      }

      const tokens = new Map()
      function expand(s, w) {
        for (const [t, f] of tokenize(s)) {
          const val = w * f
          if (!tokens.has(t) || tokens.get(t) < val) tokens.set(t, val)
        }
      }
      expand(effectiveKind === 'define' && (long || subInfo) ? (long ? long[1] : subInfo.subject) : query, 1)

      const mentioned = findProductsIn(query)
      const compared = new Set(effectiveKind === 'compare' || mentioned.size >= 2 ? mentioned : [])

      // 웹 배포 동의어는 보안/API 키 점검 질문이나 비웹 맥락(결재 올리는 등)에서 오폭되지 않게 제한한다.
      const isSecretQ = /api\s*키|비밀\s*키|비밀값|개인정보|유출|노출/.test(query)
      if (!isSecretQ && /(?:링크|주소|공유|게시|호스팅)/.test(query) && /(?:게임|웹|사이트|페이지|html|폴더|주소|링크|공유|게시|호스팅|배포|반|애들|학생)/.test(query)) {
        expand('웹 배포 게시 공유 호스팅', .75)
      }
      for (const [pattern, extra] of synonyms) if (pattern.test(query)) expand(extra, .75)

      const histProducts = new Set()
      if (history.length && !exact) {
        const isFollowCue = tokens.size < 6 || /그럼|그러면|근데|그런데|그거|그건|그걸|그게|이건|이거|거기|그중|여기|그\s*(?:앱|파일|지침|규칙|도구|서버|서비스|게임)|바꿔|추가했|올린/.test(query)
        if (isFollowCue || mentioned.size === 0) {
          for (const turn of history.slice(-2)) {
            for (const idx of findProductsIn((turn.q || '') + ' ' + (turn.a || ''))) {
              histProducts.add(idx)
              expand(docs[idx].title, .85)
            }
          }
          const last = history.at(-1)
          expand(last.q || '', .45)
          expand(last.a || '', .3)
        }
      }

      // 색인에 없는 한글 오타 단어는 음운 정규화로 한 번 더 조회한다.
      const scores = new Map()
      for (const [t, w] of tokens) {
        const list = Object.hasOwn(postings, t) ? unpack(postings[t]) : null
        if (!list) continue
        const idf = w * Math.log((docs.length + 1) / (list.length + .5))
        for (const packed of list) {
          const i = packed >>> 5
          scores.set(i, (scores.get(i) || 0) + idf * (packed & 31) / 31)
        }
      }

      for (const i of compared) scores.set(i, (scores.get(i) || 0) + 12)
      for (const i of histProducts) if (!compared.has(i)) scores.set(i, (scores.get(i) || 0) + 5)
      if (exact) for (const i of exact) scores.set(i, 10000)

      const ranked = []
      for (const [i, raw] of scores) {
        const d = docs[i]
        let weight = d.archived ? .55 : 1
        if (d.kind === 'section' || d.kind === 'track') weight *= .7
        if (d.kind === 'term') weight *= effectiveKind === 'define' ? 1.25 : .72
        if (effectiveKind === 'debug' && ['field','practice','howto','note','triage','error'].includes(d.kind)) weight *= 1.55
        if (effectiveKind === 'recommend' && d.kind === 'recommend') weight *= 1.15
        if (effectiveKind === 'compare' && d.kind === 'compare') weight *= 1.25
        if (compared.has(i)) weight *= 2
        else if (mentioned.has(i)) weight *= 1.35
        if (effectiveKind === 'howto' && ['howto','practice','article'].includes(d.kind)) weight *= 1.2
        if (page && d.page === page) weight *= 1.15
        if (d.title.length >= 2 && query.includes(clean(d.title))) weight *= effectiveKind === 'compare' ? 2.6 : 1.5
        ranked.push({i, score: raw * weight})
      }
      ranked.sort((a, b) => b.score - a.score || a.i - b.i)
      result.lexical = ranked.slice(0, 40).map(r => [r.i, Math.round(r.score * 100) / 100])

      // 상위 3자리에 추천(r)/비교(v) 요약만 몰리지 않게 본문 문서와 섞어 배치한다.
      const seen = new Set()
      const primary = [], deferred = []
      let recCount = 0, cmpCount = 0
      for (const {i, score} of ranked) {
        const {id, title, link, kind: dk} = docs[i]
        if (seen.has(link)) continue
        seen.add(link)
        const item = {id, score, title, link, kind: dk}
        if (primary.length < 3 && dk === 'recommend' && recCount >= 1) {
          deferred.push(item)
        } else if (primary.length < 3 && dk === 'compare' && cmpCount >= 1) {
          deferred.push(item)
        } else if (primary.length < 3 && (dk === 'recommend' || dk === 'compare') && (recCount + cmpCount) >= 1 && compared.size === 0) {
          deferred.push(item)
        } else {
          if (dk === 'recommend') recCount++
          if (dk === 'compare') cmpCount++
          primary.push(item)
        }
        if (primary.length + deferred.length >= 12) break
      }
      result.hits = [...primary, ...deferred].slice(0, 6)
      // 답변 근거: 앞 결과 3건을 먼저 두고, 같은 글의 절차·현장 기록까지 점수 순으로 더합니다. 한 글은 3조각까지입니다.
      const perPage = new Map()
      result.evidence = []
      for (const i of [...result.hits.slice(0, 3).map(h => ranked.find(r => docs[r.i].id === h.id).i), ...ranked.map(r => r.i)]) {
        const {id, page: from} = docs[i]
        if (result.evidence.includes(id) || (from && (perPage.get(from) || 0) >= 3)) continue
        if (from) perPage.set(from, (perPage.get(from) || 0) + 1)
        if (result.evidence.push(id) >= 12) break
      }

      if (!exact && !history.length) {
        const enTokens = query.match(/[a-z][a-z0-9.+#-]{1,}/g) || []
        const hasTechEn = techEnRe.test(query) || enTokens.some(t => termTechKeys.has(t))
        const hasDomain = mentioned.size > 0 || domainKoRe.test(query) || hasTechEn
        if (!hasDomain && (unrelatedRe.test(query) || !ranked.length)) {
          return {...result, hits: [], route: 'outside'}
        }
      }
      return result
    }
    return {classify, search, docs: docs.map(({id, title, link, kind}) => ({id, title, link, kind}))}
  }
  // 낱말 뜻만 묻는 말인지 봅니다. 찾은 자료의 1위가 용어일 때만 씁니다.
  const asksMeaning = q => q.length <= 60 && !nonDef.test(normalize(q)) && /뭐|뭔|뭘|머[임야지에]|먼[가지데]|무엇|뜻|의미|정의|무슨\s*말/.test(q)
  return {create, compile, asksMeaning}
})()
