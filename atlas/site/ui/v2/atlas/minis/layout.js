// 간격과 배치: 목록에 쓰는 정지 그림
UIA.push(({mini,m})=>{
const {r,o,p,t,win,ph,lines}=m
mini('bento-grid',win(r(40,28,56,38,5,'ka')+r(102,28,58,16,5)+r(102,50,26,16,5)+r(134,50,26,16,5)+r(40,72,26,36,5)+r(72,72,88,36,5)))
mini('grid',win([0,1,2].flatMap(i=>[0,1].map(j=>r(44+i*40,32+j*38,32,30,4,'ka'))).join('')))
mini('sticky',win(r(40,28,120,16,4,'ka')+r(40,50,120,20,4)+r(40,76,120,20,4)+r(40,102,120,12,4)+p('M168 60v34M164 90l4 4 4-4','ll')))
mini('z-index',win(r(48,30,60,44,6,'k1')+r(70,46,60,44,6,'k2')+r(92,62,60,44,6,'ka')))

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const hatch=(x,y,w,h,fill,color)=>{
 const d=repeat(Math.floor((w+h-1)/6),i=>{
  const a=(i+1)*6,l=Math.max(0,a-h),end=Math.min(w,a)
  return `M${l} ${a-l}L${end} ${a-end}`
 })
 return r(x,y,w,h,0,fill)+`<path transform="translate(${x} ${y})" d="${d}" stroke="var(--px-${color})" fill="none"/>`
}
const out=(...args)=>hatch(...args,'kt','tone-orange')
const inside=(...args)=>hatch(...args,'kg','tone-teal')
const between=x=>hatch(x,44,14,48,'kb','accent-bright')
mini('margin',win(r(48,24,104,10)+out(48,34,104,68)+r(64,50,72,36,4,'ka')+r(76,66,48,4,2,'k0')+r(48,102,104,10)))
mini('padding',win(inside(50,32,100,72)+r(50,32,100,72,3,'la')+r(66,48,68,40,2,'k0')+lines(74,56,52,3,9,'k2')))
mini('gap',win(repeat(3,i=>r(38+46*i,44,32,48,2,'k2'))+between(70)+between(116)))

mini('flexbox',win(r(38,32,124,72,4,'ll')+p('M34 68H166')+r(44,52,26,32,4,'ka')+r(78,41,44,54,4,'ka')+r(130,56,26,24,4,'ka')))
mini('masonry',win([50,26,38].map((h,i)=>r(40+i*42,27,36,h,4,i===1?'k2':'ka')+r(40+i*42,33+h,36,76-h,4,i===1?'ka':'k2')).join('')))
mini('alignment',win(p('M100 24v88')+[68,106,82,48].map((w,i)=>r(100-w/2,34+i*18,w,i===3?16:7,3,i===3?'ka':'k2')).join('')))
mini('fixed-positioning',ph(repeat(5,i=>r(74,20+i*20,52,16))+o(116,102,15,'k0')+o(116,102,12,'ka')+r(110,100,12,3,1,'k0')+r(114.5,96,3,11,1,'k0')))
mini('overflow',win(r(56,30,88,48,4,'la')+repeat(5,i=>r(66,40+16*i,68-i%2*18,7,2,i<3?'k2':'ka'))))
mini('aspect-ratio',win(r(36,46,80,45,3,'kb')+r(36,46,80,45,3,'la')+r(122,48,41,41,3,'la')+t(76,73,'16:9','ka',15,'middle')+t(142,73,'1:1','ka',14,'middle')))
const mountain=`<path class="ka" d="M0 40V32L23 8L44 32L60 18L80 36V40Z"/>`+o(49,10,7,'ka')
mini('object-fit',win(r(36,36,60,64,3,'k1')+`<g transform="translate(36 53) scale(.75)">${mountain}</g>`+r(104,36,60,64,3,'kb')+`<g transform="translate(104 36) scale(.75 1.6)">${mountain}</g>`))
mini('print-layout',win(r(43,46,114,50,6,'k2')+r(65,24,70,36,2,'k0')+lines(73,32,54,2)+o(144,58,4,'ka')+r(60,73,80,8,3,'k3')+r(66,76,68,36,2,'ka')+lines(74,84,52,3,8,'k0')))
mini('breakpoint',win(p('M40 42H160M70 35V50M108 35V50M144 35V50','ll')+o(108,42,5,'ka')+t(108,31,'768','ka',12,'middle')+r(40,59,52,42,3)+r(100,59,60,42,3,'kb')+r(104,63,24,34,3,'ka')+r(132,63,24,34,3,'ka')))
mini('responsive-layout',r(14,44,42,76,7,'k0')+repeat(3,i=>r(20,52+i*20,30,15,3,'ka'))+r(64,24,122,80,6,'k0')+r(102,107,46,6,2,'k2')+repeat(3,i=>r(72+37*i,34,32,26,3,'ka')+r(72+37*i,66,32,26)))
mini('whitespace',win(lines(50,31,100,2,9,'k2')+r(48,50,104,36,4,'kb')+p('M100 55V81M94 55H106M94 81H106')+lines(50,92,100,2,9,'k2')))
mini('safe-area',ph(r(72,29,56,78,3,'kb')+r(72,29,56,78,3,'la')+r(87,14,26,6)+lines(78,40,44,4)+r(78,87,44,12,4,'ka')+r(86,114,28,4,2,'k3')))
mini('box-model',win(out(40,24,120,88)+r(51,35,98,66,0,'k3')+inside(58,42,84,52)+r(70,54,60,28,2,'ka')+r(84,66,32,4,2,'k0')))
mini('flex-wrap',win(r(43,38,38,19,10,'k2')+r(86,38,50,19,10,'k2')+p('M143 48h10v20H45l6-6M45 68l6 6')+r(43,80,50,19,10,'ka')+r(98,80,34,19,10,'ka')))
mini('max-width',win(r(35,28,26,80,1)+r(139,28,26,80,1)+p('M61 28v80M139 28v80')+lines(70,38,60,7,9,'k2')))
mini('spacing-scale',win([4,8,12,16,24,32].map((v,i)=>t(58,36+i*14,v,'k3',11,'end')+r(66,29+i*14,v*3,7,2,'ka')).join('')))
mini('viewport',win(r(43,24,40,88,4)+lines(49,32,28,9,8,'k2')+r(40,49,46,34,3,'la')+p('M86 49L103 34M86 83L103 101','ll')+r(103,34,56,67,5,'kb')+lines(110,45,42,4,12,'ka')))
})
