// 상태와 알림: 목록에 쓰는 정지 그림
UIA.push(({mini,m})=>{
const {r,o,p,g,win,ph,bg,clip,lines}=m
mini('toast',clip('ct',bg+g('up',r(76,100,48,14,7,'ka')+r(84,105,32,4,2,'k0'))))
mini('snackbar',clip('cb',bg+g('up',r(71,100,58,16,4,'ka')+r(77,106,24,4,2,'k0')+r(108,105,15,6,3,'k0'))))
mini('banner',win(`<path d="M36 16h128a8 8 0 0 1 8 8v12H28V24a8 8 0 0 1 8-8z" class="ka"/>`+r(40,24,70,4,2,'k0')+lines(40,52,110,3)+r(40,84,120,22,4)))
mini('badge',win(r(74,42,50,50,12)+o(124,44,11,'ka')+r(121,40,5,8,2,'k0')))
mini('hover',win(r(62,50,76,28,8,'ka')+r(80,62,40,4,2,'k0')+`<path d="M122 70l16 7-7 3-3 7z" class="k3"/>`))
mini('focus',win(`<rect x="57" y="45" width="86" height="38" rx="11" class="la"/>`+r(62,50,76,28,8,'k2')+r(80,62,40,4,2,'k0')))
mini('spinner',win(`<circle cx="100" cy="68" r="17" fill="none" stroke="var(--px-line-hairline)" stroke-width="5"/><path d="M100 51a17 17 0 0 1 17 17" fill="none" stroke="var(--px-accent-bright)" stroke-width="5" stroke-linecap="round" class="mv sp" style="transform-box:view-box;transform-origin:100px 68px"/>`))
mini('skeleton-screen',win(o(62,46,11,'ka')+r(80,38,62,6,3,'ka')+r(80,50,40,6,3,'ka')+r(50,70,100,34,6,'ka')).replaceAll('class="ka"','class="ka" opacity=".42"'))
mini('progress-bar',win(r(48,64,104,8,4)+g('gx',r(48,64,68,8,4,'ka'))))
})
