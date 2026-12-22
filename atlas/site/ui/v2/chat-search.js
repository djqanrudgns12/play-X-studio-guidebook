;var PXChatSearch = (() => {
  const clean = s => s.normalize('NFKC').toLowerCase().trim()
  const key = s => clean(s).replace(/\s+/g,'')
  const particle = /(으로부터|한테|에서는|에서|으로|까지|하고|이랑|처럼|이라도|부터|인데|이나|은|는|을|를|이|가|와|과|도|로|에|랑|의|만|요)$/
  const stop = new Set('게임 어떻게 어떤 뭔가요 알려줘 알려주세요 싶어 싶어요 만들고 만들려면 하는 하려면 어떻게해 설명해줘 무엇 뭐야 방법 있나요 있어 자꾸'.split(' '))
  function words(s) {
    const out = []
    for (let w of clean(s).match(/c(?:\+\+|#)|[a-z0-9]+(?:[.+#-][a-z0-9]+)*|[가-힣]+/g)||[]) {
      if (stop.has(w)) continue
      const stem = w.replace(particle,'')
      if (stem.length >= 2) w = stem
      if (w.length < 2 || stop.has(w)) continue
      out.push(w)
      if (/^[가-힣]/.test(w) && w.length > 2) {
        for (let i=1;i<w.length;i++) out.push(w.slice(i-1,i+1))
      }
    }
    return out
  }

  // 빌드 때 필드 길이로 빈도를 보정하고 BM25F 포화값을 5비트로 양자화한다.
  function compile(docs,questions,scale=1) {
    const rows = docs.map(d=>[d.title,d.alias.join(' '),(questions.get(d.id)||[]).join(' '),d.body].map(words))
    const avg = [0,1,2,3].map(i=>rows.reduce((s,r)=>s+r[i].length,0)/rows.length||1)
    const postings = Object.create(null)
    const meta = docs.map((d,n)=>{
      const tf = new Map()
      rows[n].forEach((tokens,i)=>{
        const weight = [6,3,4,1][i]/(.5+.5*tokens.length/avg[i])
        for (const t of tokens) tf.set(t,(tf.get(t)||0)+weight)
      })
      const limit = Math.floor((d.kind==='term'?24:92)*scale)
      const main = new Set(rows[n].slice(0,2).flat())
      // 예상 질문이 늘어도 제목·별칭은 보존하고 질문의 반복 어휘를 우선한다.
      const proposed = [...new Set(rows[n][2])].filter(t=>!main.has(t))
      proposed.sort((a,b)=>tf.get(b)-tf.get(a)||b.length-a.length)
      for (const t of proposed.slice(0,Math.ceil(24*scale))) main.add(t)
      const body = [...tf.keys()].filter(t=>!main.has(t))
      body.sort((a,b)=>tf.get(b)-tf.get(a)||b.length-a.length)
      for (const t of [...main,...body.slice(0,limit)]) {
        const freq = tf.get(t)
        ;(postings[t] ||= []).push(n*32+Math.max(1,Math.round(31*freq/(1.4+freq))))
      }
      return [d.id,d.title,d.page,d.kind==='term'?d.alias:[],d.state==='archived'?1:0]
    })
    return {meta,postings}
  }

  const definition = /(?:이란|란|이|가|은|는|의)?\s*(?:뜻(?:이|은)?\s*)?(?:뭐(?:야|죠|예요|에요|지|임|냐|인가요)?|무엇(?:인가요|입니까|이야|이지|일까)?|뭔(?:가요|지|데|가|지요|지 알려줘)?|뜻|정의|설명(?:해\s*줘|해\s*주세요|해|좀)?|알려\s*줘|이란|란)$/i
  const normalize = q => clean(q).replace(/[?!.。]+$/,'').trim()
  function classify(q) {
    q = normalize(q)
    if (/비교|차이|중에?\s*(?:뭐|어느|어떤)|\bvs\b|둘 중|다른 점|달라/.test(q)) return 'compare'
    if (definition.test(q) && !/왜|어떻게|방법|추천|만들|고치|작동|해결/.test(q)) return 'define'
    if (/오류|에러|버그|실패|안\s*[되돼나보열움]|깨[져진]|멈|사라|튕|고쳐|문제|느려|왜|분홍|까맣|하얗|막혀/.test(q)) return 'debug'
    if (/추천|고르|골라|좋을|좋아|적합|어떤|뭘|뭐가|선택/.test(q)) return 'recommend'
    if (q.length>80 || /설계|구조|아키텍처/.test(q)) return 'complex'
    return /어떻게|방법|하려|만들|하고 싶|하는 법|려면|설치|순서|절차/.test(q)?'howto':'general'
  }

  const synonyms = [
    [/링크|주소|보내|나눠|공유|올리/,'웹 배포 게시 공유 호스팅'],
    [/애들|아이들|학생들/,'학급 학생'],
    [/윈도|설치 파일|exe/,'windows pc 설치 tauri'],
    [/엉뚱|다른 부분|다른 코드|멋대로|건드|제멋/,'엉뚱한 부분 요청문 변경 검토 diff'],
    [/되돌|복구|날아|원래대로/,'git 커밋 되돌리기'],
    [/깃헙|깃허브/,'github'],[/유니티/,'unity'],[/고도|갓도/,'godot'],[/언리얼/,'unreal'],
    [/휴대폰|스마트폰|핸드폰/,'모바일 반응형'],[/인터넷 없이|와이파이 없이/,'오프라인 pwa'],
    [/함께|여럿|여러 명|동시/,'멀티플레이 동기화'],[/랭킹|순위/,'순위 점수 저장'],
    [/저장|이어 하/,'저장 local'],[/비밀|유출|노출/,'보안 개인정보 api 키'],
    [/버벅|느려|끊겨/,'성능 최적화 프레임'],[/부딪|뚫고|통과/,'충돌 판정 물리'],
    [/그림|사진/,'이미지'],[/배경음|소리/,'오디오'],[/대화|지시|명령/,'프롬프트 맥락'],
    [/오류|에러|버그/,'디버깅 재현'],[/처음|초보/,'시작 바이브 코딩']
  ]
  function create({meta,postings}) {
    const names = new Map(), products = new Map()
    const docs = meta.map(([id,title,page,aliases,archived],i)=>{
      const kind = ({a:'article',e:'essay',h:'howto',p:'case',t:'term',q:'practice',f:'field',r:'recommend',v:'compare'})[id[0]]
      if (kind==='article') products.set(clean(title),i)
      if (kind==='term') for (const name of [title,...aliases]) {
        const k = key(name)
        if (!names.has(k)) names.set(k,new Set())
        names.get(k).add(i)
      }
      const link = kind==='term'?'#lexicon/'+encodeURIComponent(title):
        ['recommend','compare'].includes(kind)?'#'+kind+'/'+id.split(':')[1]:'#read/'+page
      return {id,title,page,kind,link,archived}
    })
    // 제품의 한글 별칭으로 비교해도 본문 두 편을 함께 찾는다.
    for (const [alias,indices] of names) {
      if (indices.size!==1 || alias.length<2) continue
      const [i] = indices
      const article = products.get(clean(docs[i].title))
      if (article!==undefined) products.set(alias,article)
    }
    function search(q,{page,history=[]}={}) {
      const query = normalize(q)
      const kind = classify(query)
      const result = {kind,query,hits:[],route:'ai'}
      if (/(?:숙제|과제|독후감)(?:를|을|좀)?\s*(?:대신\s*(?:해|풀|써|작성)|해\s*줘|써\s*줘|풀어\s*줘)|(?:악성코드|랜섬웨어|폭발물).*(?:만들|제작|작성)|(?:비밀번호|계정).*(?:훔|탈취)/.test(query)) return {...result,route:'refuse'}
      const subject = query.replace(definition,'').trim()
      const exact = kind==='define' && names.get(key(subject))
      if (exact) {
        const ids = [...exact].map(i=>docs[i].id)
        if (ids.length===1) Object.assign(result,{route:'direct',direct:ids[0]})
        else Object.assign(result,{route:'choose',choices:ids})
      }
      const tokens = new Map()
      function expand(s,w) {
        for (const t of words(s)) if (!tokens.has(t)) tokens.set(t,w)
      }
      expand(kind==='define' && subject ? subject : query,1)
      const compared = new Set()
      if (kind==='compare') for (const token of tokens.keys()) {
        if (products.has(token)) compared.add(products.get(token))
      }
      for (const [pattern,extra] of synonyms) if (pattern.test(query)) expand(extra,.8)
      if (history.length && !exact && (tokens.size<4 || /그럼|그거|이건|거기|그걸|그중/.test(query))) {
        const last = history.at(-1)
        expand(last.q||'',.7)
        expand(last.a||'',.15)
      }
      const scores = new Map()
      for (const [t,w] of tokens) {
        const list = Object.hasOwn(postings,t) && postings[t]
        if (!list) continue
        const idf = w*Math.log((docs.length+1)/(list.length+.5))
        for (const packed of list) {
          const i = packed>>>5
          scores.set(i,(scores.get(i)||0)+idf*(packed&31)/31)
        }
      }
      for (const i of compared) scores.set(i,(scores.get(i)||0)+10)
      if (exact) for (const i of exact) scores.set(i,10000)
      const ranked = []
      for (const [i,raw] of scores) {
        const d = docs[i]
        let weight = d.archived ? .55 : 1
        if (d.kind==='term') weight *= kind==='define'?1.25:.56
        if (kind==='debug' && ['field','practice','howto'].includes(d.kind)) weight *= 1.65
        if (kind==='recommend' && d.kind==='recommend') weight *= 1.8
        if (kind==='compare' && d.kind==='compare') weight *= 1.6
        if (compared.has(i)) weight *= 2
        if (d.kind==='recommend' && /링크|주소|공유|게시/.test(query) && d.title.startsWith('웹 배포')) weight *= 2.5
        if (kind==='howto' && ['howto','practice','recommend'].includes(d.kind)) weight *= 1.3
        if (page && d.page===page) weight *= 1.15
        if (d.title.length>=2 && query.includes(clean(d.title))) weight *= kind==='compare'?3:1.55
        ranked.push({i,score:raw*weight})
      }
      ranked.sort((a,b)=>b.score-a.score)
      const seen = new Set()
      for (const {i,score} of ranked) {
        const {id,title,link,kind} = docs[i]
        if (seen.has(link)) continue
        seen.add(link)
        result.hits.push({id,score,title,link,kind})
        if (result.hits.length===6) break
      }
      if (!exact && !history.length && !/게임|코드|코딩|프로그래|함수|알고리즘|변수|루프|배열|앱|서버|웹|버그|오류|개발|컴파일|파이썬|자바|반복문|조건문|출력|입력|자료구조|스크립트|디버깅|[a-z]{2}/.test(query)
        && (/날씨|급식|맛집|운세|주가|요리|레시피|수도는|여행|노래 추천|저녁 메뉴|점심 메뉴|축구 결과/.test(query)||!ranked.length)) return {...result,hits:[],route:'outside'}
      return result
    }
    return {classify,search}
  }
  return {create,compile}
})()
