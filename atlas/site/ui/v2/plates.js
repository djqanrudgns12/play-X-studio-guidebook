// 목차에 쓰는 작은 원리 삽화입니다. 실행 화면과 별도로 표시합니다.
const visualIndex=[
 ['astar','막힌 칸을 돌아가는 경로'],['pool','같은 물체 다시 쓰기'],['seed','같은 지형을 만드는 값'],['rig','관절을 따라 움직이는 표면'],['sprites','한 장에서 자세 바꾸기'],['particles','퍼지고 사라지는 입자'],['drawcall','같은 물체 여러 개 그리기'],['shader','빛의 방향과 표면 색'],['uv','상자와 펼친 그림'],['billboard','평면이 카메라를 향하는 방향']
]
function plate(id){
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const disc=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const bar=(x,y,w,h,c,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const line=(d,c='#fff',w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
 const blue='#165595',teal='#078577',sun='#ffb452',cream='#feeed3',ink='#233f5b',fog='#e6f1f6',dark='#182c49'
 const gem=(x,y,c=teal)=>`<g transform="translate(${x} ${y})"><path d="M0-10 14-3V9L0 16-14 9V-3Z" fill="${c}"/><path d="M0-10 14-3 0 4-14-3Z" fill="#fff" opacity=".36"/><path d="M0 4 14-3V9L0 16Z" fill="#15386a" opacity=".32"/></g>`
 const frames={
  astar:()=>many(45,i=>bar(24+i%9*26,11+Math.floor(i/9)*26,23,23,[5,14,20,21,23,26,29,35,38,41].includes(i)?'#58788e':'#ffffff'))+line('M35 100H61V48H139V100H219V48H243',teal,6)+disc(35,100,9,blue)+disc(243,48,9,'#f28245'),
  pool:()=>many(5,i=>disc(56+i*42,97,16,'#b2cad8')+disc(56+i*42,97,11,i===2?fog:blue))+line('M105 77C56 25 111 19 117 23M106 12L117 23 104 31',blue)+line('M172 23C227 26 206 62 160 77L164 66M160 77 174 80',blue)+gem(144,31,'#ec7930'),
  seed:()=>many(2,m=>`<g transform="translate(${22+m*128} 21)">${many(36,i=>bar((i%6)*18,Math.floor(i/6)*18,18.5,18.5,['#82c3d7','#ffda8d','#77b69a','#448873','#448873'][Math.min(4,Math.max(0,Math.round(5-Math.hypot(i%6-2.57,Math.floor(i/6)-2.8)*1.4+Math.cos(4*i)*.92)))],1))}${gem(53,42,ink)}</g>`),
  rig:()=>line('M51 106 116 52 191 88 239 43','#b4d7e5',40)+line('M51 106 116 52 191 88 239 43',blue,6)+[[51,106],[116,52],[191,88],[239,43]].map(([x,y])=>disc(x,y,10,ink)+disc(x,y,5,sun)).join(''),
  sprites:()=>many(4,i=>`<g transform="translate(${17+i*65},24)">${bar(0,0,60,98,i===2?blue:'#afc8db',9)}${bar(3,3,54,92,'#fff',6)}${bar(9,78,42,4,fog)}${disc(29,70-[4,26,44,13][i],10,'#ec8240')}${disc(26,67-[4,26,44,13][i],3,cream)}</g>`),
  particles:()=>many(100,i=>{const t=i*2.4,r=5+(i%21)*4.9;return disc(144+Math.cos(t)*r,72+Math.sin(t)*r*.63,1+(i%7)*.53,['#d7f8ff','#fab15c','#6fc1f4','#da7466'][i%4])})+disc(144,72,13,cream),
  drawcall:()=>many(24,i=>gem(47+i%6*36+(Math.floor(i/6)%2)*13,24+Math.floor(i/6)*31,i%6===2?'#e79441':teal)),
  shader:()=>many(3,i=>`<g transform="translate(${59+85*i},73)">${disc(0,0,39,blue)}${many(22,n=>disc((n+1)*(i-1)*.97,-(n+1)*.7,37-n*1.2,`hsl(${190-n},62%,${37+n*2}%)`))}${disc((i-1)*21,-17,5,'#e7fff8')}</g>`),
  uv:()=>gem(58,69,blue).replace('translate(58 69)','translate(58 66) scale(2.65)')+line('M107 71h23l-7-7m0 14 7-7',ink)+[[0,1],[1,1],[2,1],[3,1],[1,2],[1,0]].map(([x,y],i)=>bar(144+32*x,25+32*y,30,30,[teal,blue,'#618cbd',teal,'#e38c48',sun][i],2)).join(''),
  billboard:()=>line('M14 106l70-39h142l48 39ZM56 84h190M121 68l-24 38m96-38 31 38','#aac0cf',2)+many(3,i=>`<g transform="translate(${75+70*i},${62-i*6})">${bar(-25,-36,50,68,'#fff',4)}${bar(-3,0,6,24,'#ad763d')}<path d="M0-26 19 11H-19Z" fill="${i===1?teal:blue}"/></g>`)
 }
 return `<svg class="indexPlate" aria-hidden="true" viewBox="0 0 288 148">${bar(0,0,288,148,id==='particles'?dark:id==='shader'?'#d0e5ed':fog,12)}${frames[id]()}</svg>`
}
function atlasOfConcepts(){
 return `<section class="section">${subTitle('도해로 배우는 기법')}<div class="demoGrid">${visualIndex.map(([id,title])=>link('read/'+id,plate(id)+'<b>'+title+'</b><small>'+esc(item(id).name)+'</small>')).join('')}</div></section>`
}
function visualFallback(o){
 return `<figure class="plateFallback">${plate(o.id)}<figcaption>원리 삽화 · ${esc(visualIndex.find(v=>v[0]===o.id)[1])}</figcaption></figure>`
}
