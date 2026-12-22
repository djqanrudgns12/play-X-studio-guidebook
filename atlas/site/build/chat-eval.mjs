import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {buildChat,localSources,searchEngine} from './chat-index.mjs'

// 다른 평가집: --file=<경로>. 봉인한 시험지는 --quiet로 점수만 봅니다.
const file = process.argv.find(a=>a.startsWith('--file='))?.slice(7)
const quiet = process.argv.includes('--quiet')
const split = file ? 'all' : process.argv.includes('--final') ? 'test' : 'dev'
let cases
try {
  cases = JSON.parse(readFileSync(file || new URL('../content/chat-eval.json',import.meta.url))).cases
} catch (e) {
  if (e.code !== 'ENOENT' || split==='test') throw e
  console.log('평가 원고가 없어 임시 질문의 검색 결과만 확인합니다.')
  cases = [
    '게임을 링크로 애들한테 보내고 싶어요','AI가 자꾸 다른 코드까지 고쳐요',
    '윈도우 설치 파일로 만들려면','토큰이 뭐야','RAG 설명해줘'
  ].map(q=>({q,split,gold:[],smoke:true}))
}
const selected = cases.filter(row=>file || row.split===split)
if (!selected.length) throw Error('평가 질문 누락 '+split)
const {indexJs,stats} = await buildChat(localSources())
const index = runInNewContext(indexJs+'PX_CHAT_INDEX',{TextEncoder})
const engine = searchEngine().create(index)
const pages = new Map(index.meta.map(([id,,page])=>[id,page]))
const groups = new Map(), routes = {}, misses = [], times = [], evidence = {total:0,hit:0}
const cutoffs = [1,3,5]
// 낱말 뜻은 바로 답하거나 같은 이름 중에 고르게 하면 맞고, 범위 밖 질문은 안내나 거절이면 맞습니다.
const same = (want,got) => want===got || (want==='term' && ['direct','choose'].includes(got)) || (want==='outside' && got==='refuse')
for (const row of selected) {
  const {id,q,type,gold,route,history,page} = row
  const start = performance.now()
  const result = engine.search(q,{page,history})
  times.push(performance.now()-start)
  const hits = result.hits.map(h=>h.id)
  if (row.smoke) console.log(q,result.route,hits.slice(0,3))
  const rank = hits.findIndex(hit=>gold.includes(hit) || (pages.get(hit) && gold.includes(pages.get(hit))))
  if (gold.length) {
    for (const label of ['전체',type]) {
      if (!groups.has(label)) groups.set(label,{count:0,passed:[0,0,0]})
      const group = groups.get(label)
      group.count++
      cutoffs.forEach((k,i)=>{ if (rank>=0 && rank<k) group.passed[i]++ })
    }
  }
  if (gold.length && route!=='term') { evidence.total++; if (result.evidence?.some(hit=>gold.includes(hit) || (pages.get(hit) && gold.includes(pages.get(hit))))) evidence.hit++ }
  if (route) {
    const counts = routes[route] ||= {}
    counts[result.route] = (counts[result.route]||0)+1
  }
  if ((gold.length && (rank<0 || rank>=3)) || (route && !same(route,result.route))) {
    misses.push({id,type,q,gold,hits:hits.slice(0,5),route,actual:result.route})
  }
}
times.sort((a,b)=>a-b)
console.log(split,selected.length,'문항, 압축',stats.gzip,'바이트, 검색 평균',
  (times.reduce((sum,t)=>sum+t,0)/times.length).toFixed(3),'ms, p95',
  times[Math.floor(times.length*.95)].toFixed(3),'ms')
if (selected.every(row=>row.smoke)) process.exit(0)
console.log('정답이 있는 질문의 상위 1·3·5 적중률')
console.table(Object.fromEntries([...groups].map(([type,{count,passed}])=>[type,{
  문항:count,...Object.fromEntries(cutoffs.map((k,i)=>['상위 '+k,(100*passed[i]/count).toFixed(2)+'%']))
}])))
console.log('AI에 보내는 근거 묶음(최대 12조각)에 정답 포함',(100*evidence.hit/evidence.total).toFixed(2)+'%')
console.log('경로 혼동표 (행은 기대, 열은 실제)')
console.table(routes)
console.log('상위 3 또는 경로 불일치',misses.length)
if (!quiet) for (const miss of misses) console.log(JSON.stringify(miss))
