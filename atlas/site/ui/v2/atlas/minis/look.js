// 모양과 글자
UIA.push(({mini,m,ic})=>{
const {r,o,p,g,t,win,lines}=m
const fade=(opacity,shape)=>`<g opacity="${opacity}">${shape}</g>`
const text=(x,y,s,c='ka',size=14)=>t(x,y,s,c,size,'middle')
const tile=(id,body)=>mini(id,win(body))

tile('border-radius',r(50,36,44,64,2,'k2')+r(106,36,44,64,20,'ka'))
tile('pill-shape',r(52,54,96,28,14,'ka')+r(74,66,52,4,2,'k0'))
tile('border',r(49,34,102,68,6,'la')+lines(65,51,74,3,14,'k2'))
tile('hairline',[35,62,89].map(y=>r(48,y,46,5,2,'k2')+r(126,y,24,5,2,'k2')).join('')+r(46,50,108,1,0,'ka')+r(46,77,108,1,0,'ka'))
tile('drop-shadow',[10,7,4,1].map(d=>fade(.07,r(63-d,47-d,74+2*d,48+2*d,9+d,'ka'))).join('')+
 r(63,36,74,48,8,'k0')+r(63,36,74,48,8,'ll')+lines(73,51,54,2))
tile('elevation',p('M43 95h114','ll')+[0,1,2].map(i=>r(47+i*38,88-i*24,30,7,3,i===2?'ka':'k2')+r(47+i*38,95-i*24,30,24*i,1,'kb')).join('')+p('M149 50v36M145 54l4-4 4 4M145 82l4 4 4-4'))
tile('gradient',`<linearGradient id="ua-look-grad"><stop stop-color="var(--px-accent)"/><stop offset="1" stop-color="var(--px-tone-purple-soft)"/></linearGradient><rect x="43" y="37" width="114" height="62" rx="8" fill="url(#ua-look-grad)"/>`)
tile('glassmorphism',o(67,50,24,'ka')+r(109,58,43,49,9,'k3')+
 `<clipPath id="ua-look-pane">${r(56,43,88,50,6)}</clipPath><g clip-path="url(#ua-look-pane)"><g style="filter:blur(6px)">${o(67,50,24,'ka')+r(109,58,43,49,9,'k3')}</g></g>`+
 fade(.62,r(56,43,88,50,6,'k0'))+r(56,43,88,50,6,'ll')+lines(69,62,58,2,9,'ka'))
tile('flat-design',r(43,51,49,38,6,'k3')+r(43,46,49,36,6,'k2')+r(108,46,49,36,6,'ka')+r(53,62,29,4,2,'k0')+r(118,62,29,4,2,'k0'))
tile('opacity',Array.from({length:54},(_,i)=>r(46+i%9*12,32+Math.floor(i/9)*12,12,12,0,i%2?'k2':'k0')).join('')+
 [1,.6,.22].map((a,i)=>fade(a,r(50+i*35,38,30,60,5,'ka'))).join(''))

tile('letter-spacing',[58,100,142].map((x,i)=>text(x,75,'준비물'[i],'k3',26)).join('')+p('M70 84v8m18-8v8M70 88h18M112 84v8m18-8v8M112 88h18'))
tile('line-height',[36,58,80,102].map(y=>r(60,y-3,92,5,2,'k2')).join('')+p('M46 38v19M42 42l4-4 4 4M42 53l4 4 4-4'))
tile('font-weight',[400,500,600,700].map((n,i)=>text(55+i*30,79,'가',i===3?'ka':'k3',26).replace('700',n)).join(''))
tile('text-truncation',r(46,44,108,5,2,'k2')+r(46,58,82,5,2,'k2')+o(136,61,2.4,'ka')+o(144,61,2.4,'ka')+o(152,61,2.4,'ka'))
tile('word-break',r(48,34,56,6,2,'k2')+t(110,42,'체험','k3')+t(48,59,'학습','k3')+r(48,76,56,6,2,'k2')+t(48,101,'체험학습','ka')+p('M145 73v18h-27m6-5-6 5 6 5'))
tile('typographic-hierarchy',t(46,51,'급식표','ka',22)+r(46,63,94,6,2,'k3')+lines(46,80,108,2,9,'k2'))
tile('tabular-nums',[66,100,134].map((x,i)=>r(x-15,32,30,72,3,'kb')+text(x,60,'118'[i],'ka',22)+text(x,91,'881'[i],'ka',22)).join(''))
tile('serif-sans-serif',`<g font-family="Batang, AppleMyungjo, serif">${text(69,83,'가','ka',44)}</g>`+p('M100 39v58','ll')+text(131,83,'가','k3',44))

tile('color-contrast',text(67,82,'가','k2',38)+r(102,34,61,68,6,'ka')+text(132,82,'가','k0',38))
tile('semantic-color',['success','warning','danger'].map((v,i)=>`<g fill="var(--px-${v})"><circle cx="61" cy="${43+i*25}" r="7"/><text x="79" y="${48+i*25}" font-size="14">${['저장 성공','마감 임박','저장 오류'][i]}</text></g>`).join(''))
tile('accent-color',lines(46,32,108,3,10,'k2')+r(46,76,48,22,5)+g('fd',r(100,76,54,22,5,'ka'))+r(112,85,30,4,2,'k0'))
tile('dark-mode',`<rect x="34" y="22" width="132" height="92" rx="7" fill="var(--px-surface-stage)"/>`+
 ic('moon',24).replace('<svg ', '<svg x="122" y="34" style="width:24px;height:24px;color:var(--px-text-on-dark)" ')+r(48,43,48,6,3,'k0')+lines(48,67,96,2,10,'k2')+r(48,90,48,10,4,'ka'))
tile('high-contrast-mode',[0,1].map(i=>`<g stroke="var(--px-text-primary)" stroke-width="3" fill="none"><rect x="47" y="${33+i*40}" width="106" height="30" rx="4"/><path d="M59 ${48+i*40}h48"/></g>`+r(128,42+i*40,12,12,2,'ka')).join(''))
})
