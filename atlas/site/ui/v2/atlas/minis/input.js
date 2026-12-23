// 누르고 고르기: 목록에 쓰는 정지 그림
UIA.push(({mini,m})=>{
const {r,o,p,g,win,ph,bg,clip,lines}=m
mini('dropdown',win(r(58,28,84,18,5,'kb')+r(66,35,36,4,2,'ka')+p('M126 34l5 5 5-5')+g('fd',r(58,50,84,54,6,'ka')+r(66,59,40,4,2,'k0')+r(66,73,52,4,2,'k0')+r(66,87,34,4,2,'k0'))))
mini('context-menu',win(lines(40,32,110,3)+g('fd',r(92,58,56,48,6,'ka')+r(100,67,34,4,2,'k0')+r(100,80,26,4,2,'k0')+r(100,93,30,4,2,'k0'))+`<path d="M82 48l10 4-4 2-2 5z" class="k3"/>`))
mini('kebab-menu',win(r(40,34,120,30,6)+r(48,44,50,4,2,'k2')+[42,49,56].map(y=>o(150,y,2.4,'ka')).join('')+r(40,72,120,30,6)+r(48,82,50,4,2,'k2')+[80,87,94].map(y=>o(150,y,2.4,'k3')).join('')))
mini('cta-button',win(lines(52,34,96,2)+r(66,66,68,24,7,'ka')+r(82,76,36,4,2,'k0')))
mini('ghost-button',win(lines(52,34,96,2)+`<rect x="67" y="67" width="66" height="22" rx="7" class="la"/>`+r(82,76,36,4,2,'ka')))
mini('checkbox',win([34,58,82].map((y,i)=>(i<2?r(56,y,16,16,4,'ka')+`<path d="M60 ${y+8}l3 3 6-6" fill="none" stroke="var(--px-bg-canvas)" stroke-width="2.2" stroke-linecap="round"/>`:`<rect x="57" y="${y+1}" width="14" height="14" rx="4" class="ll"/>`)+r(80,y+6,56-i*8,4,2)).join('')))
mini('radio-button',win([34,58,82].map((y,i)=>(i===1?o(64,y+8,8,'ka')+o(64,y+8,3,'k0'):`<circle cx="64" cy="${y+8}" r="7" class="ll"/>`)+r(80,y+6,56-i*8,4,2)).join('')))
mini('toggle-switch',win(r(76,40,48,26,13,'ka')+o(111,53,10,'k0')+r(76,78,48,26,13,'k2')+o(89,91,10,'k0')))
mini('slider',win(r(48,66,104,5,2.5)+g('gx',r(48,66,62,5,2.5,'ka'))+o(110,68.5,9,'ka')+o(110,68.5,4,'k0')))
mini('segmented-control',win(r(48,54,104,26,8)+r(51,57,33,20,6,'ka')+r(58,65,19,4,2,'k0')+r(92,65,19,4,2,'k2')+r(126,65,17,4,2,'k2')))
mini('chip',win(r(44,52,40,18,9,'ka')+r(52,59,24,4,2,'k0')+r(90,52,34,18,9)+r(130,52,28,18,9)+r(44,76,30,18,9)+r(80,76,44,18,9)))
})
