import {termPicks} from './term-picks.mjs'
// 글마다 화면에 보일 용어를 빌드 때 고릅니다. 화면은 전체 용어 목록을 받지 않고도 핵심 용어를 그립니다.
const plain=x=>String(x??'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/`([^`\n]+)`/g,'$1')
const area={basics:'바이브코딩·AI',design:'게임 개발','design/view':'그래픽·렌더링','design/depth':'그래픽·렌더링',mechanics:'게임 개발','mechanics/speed':'그래픽·렌더링',art:'그래픽·렌더링','art/motion':'애니메이션·리깅',engine:'게임 개발',frontend:'프런트엔드',platform:'웹·앱 플랫폼',backend:'백엔드·데이터',deploy:'배포·인프라'}
const star=t=>t.star||3
// 직접 고른 목록이 있으면 그대로 씁니다. 없으면 글에 연결한 용어를 앞에 두고, 본문에 나온 용어를 분야와 중요도 순으로 다섯 개까지 고릅니다.
export function keyTerms(entry,terms){
 const picks=termPicks[entry.id]
 if(picks)return picks.map(name=>terms.find(t=>t.term===name)||(()=>{throw Error('핵심 용어 이름 오류 '+entry.id+' '+name)})())
 const matches=terms.filter(t=>t.id===entry.id)
 const context=plain([entry.lead,entry.fit,entry.risk,entry.essay?.flat().join(' '),entry.howto?.steps.flat().join(' '),entry.caseStudy?.decision].join(' '))
 // pass·static·let처럼 소문자 한 낱말인 문법 용어는 보통 낱말과 겹치므로, 글에서 코드로 적었을 때만 잇습니다.
 const raw=[entry.lead,entry.fit,entry.risk,entry.essay?.flat().join(' '),entry.howto?.steps.flat().join(' ')].join(' ')
 const keyword=t=>t.group==='프로그래밍 기초'&&/^[a-z]+$/.test(t.term)
 // '프레임워크' 안의 '프레임'을 게임 용어 Frame으로 잇지 않습니다.
 const korean=context.replace(/프레임워크/g,'')
 const named=t=>t.term.length>1&&(!keyword(t)||raw.includes('`'+t.term+'`'))&&(new RegExp('(^|[^A-Za-z])'+t.term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])','i').test(context)
  ||(t.ko.length>1&&korean.includes(t.ko)))
 const said=new Set(terms.filter(named))
 for(const t of said)if(t.id!==entry.id&&star(t)>=3)matches.push(t)
 const field=area[entry.cat+'/'+entry.slug]||area[entry.cat]
 // 글에 연결한 용어가 다섯 개를 넘으면 본문에 나온 것, 별이 많은 것부터 고릅니다. 다섯 개 이하면 모두 보입니다.
 const linked=matches.filter(t=>t.id===entry.id),crowded=linked.length>5
 const weight=t=>(t.id===entry.id?(!crowded||said.has(t)?8:4):0)+(field===t.group?2:0)+(entry.lead.includes(t.term)?1:0)+star(t)*.3
 return matches.sort((a,b)=>weight(b)-weight(a)).slice(0,5)
}
const inLead=(sentence,word)=>{
 const a=word.toLowerCase(),s=sentence.toLowerCase()
 if(!/[a-z]/.test(a))return s.includes(a)
 const k=s.indexOf(a)
 return k>=0&&!/[a-z]/.test(s.charAt(k-1)+s.charAt(k+a.length))
}
// 점수·속도·폴더처럼 풀이 없이도 읽히는 말은 그 글에 연결된 용어일 때만 제목 아래에서 풀이합니다.
const everyday=new Set(['Website','Directory','Score','Quiz Game','Strategy Game','Hyperlink','Dashboard','Real-time','Velocity / Acceleration','Hang','Surface Reflection'])
// 첫 문장에 나온 용어 두 개는 제목 아래에서 바로 풀이합니다.
export const leadTerms=(o,terms)=>terms.filter(t=>(t.id===o.id||!everyday.has(t.term))&&star(t)>=3&&!(t.group==='프로그래밍 기초'&&/^[a-z]+$/.test(t.term))&&[t.term,...t.aka].some(a=>a&&a.length>1&&a.length<32&&inLead(o.lead,a))&&t.term.toLowerCase()!==o.name.toLowerCase()).sort((a,b)=>(b.id===o.id)-(a.id===o.id)||(b.star||0)-(a.star||0)).slice(0,2).map(t=>[t.term,t.short])
