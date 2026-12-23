// 상태와 알림: 목록에 쓰는 정지 그림
UIA.push(({mini,m,ic})=>{
const {r,o,p,g,t,win,bg,clip,lines}=m
const icon=(x,y,w,svg,ink='accent')=>`<g transform="translate(${x} ${y}) scale(${w/24})" fill="none" stroke="var(--px-${ink})" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svg.slice(svg.indexOf('>')+1,-6)}</g>`
mini('toast',clip('ct',bg+g('up',r(76,100,48,14,7,'ka')+r(84,105,32,4,2,'k0'))))
mini('snackbar',win(lines(42,32,112,3)+r(42,64,116,12,3)+g('up',r(34,82,132,31,5,'ka')+r(42,95,52,5,2,'k0')+r(104,87,56,21,4,'k0')+t(132,101,'되돌리기','ka',11,'middle'))))
mini('banner',win(`<path d="M36 16h128a8 8 0 0 1 8 8v18H28V24a8 8 0 0 1 8-8z" class="ka"/>`+icon(36,21,16,ic('info'),'bg-canvas')+r(58,27,70,4,2,'k0')+icon(148,21,16,ic('x'),'bg-canvas')+lines(40,54,110,3)+r(40,84,120,22,4)))
mini('badge',win(r(70,40,58,58,14)+icon(81,51,36,ic('bell'),'text-secondary')+g('fd',o(125,42,16,'k0')+o(125,42,13,'ka')+t(125,47,'3','k0',15,'middle'))))
mini('hover',win(r(62,50,76,28,8,'ka')+r(80,62,40,4,2,'k0')+`<path d="M122 70l16 7-7 3-3 7z" class="k3"/>`))
mini('focus',win(`<rect x="57" y="45" width="86" height="38" rx="11" class="la"/>`+r(62,50,76,28,8,'k2')+r(80,62,40,4,2,'k0')))
mini('pressed',win(r(56,46,88,40,10,'kb')+r(64,53,72,26,7,'ka')+r(76,64,34,4,2,'k0')+p('M114 49v-9M103 51l-6-7M125 51l6-7')+g('fd',r(102,60,12,24,6,'k0')+icon(97,57,39,ic('pointer'),'text-primary'))))
mini('disabled',win(`<rect x="52" y="34" width="16" height="16" rx="4" class="ll"/>`+lines(76,36,72,2)+`<g opacity=".35">${r(52,66,96,31,7,'ka')+t(100,86,'제출','k0',14,'middle')}</g>`))
mini('read-only',win(r(42,48,116,38,6,'kb')+r(50,55,73,24,3,'ka')+t(86,72,'482 165','k0',15,'middle')+icon(129,56,22,ic('lock-keyhole'))))
mini('selected',win([42,84,126].map((x,i)=>r(x,40,34,54,6,i===1?'k1':'kb')+r(x+7,78,20,4,2,i===1?'k2':'ka')+(i===1?o(x+17,58,8,'k2'):g('fd',o(x+17,58,10,'ka')+icon(x+10,51,14,ic('check'),'bg-canvas')))).join('')))
const result=mark=>win(mark+lines(64,76,72,2,8)+r(78,96,44,13,4,'ka'))
mini('error-state',result(icon(78,26,44,ic('triangle-exclamation-point'),'danger')))
mini('success-state',result(g('fd',icon(79,27,42,ic('circle-check-big'),'success'))))
mini('dragged-state',win(r(48,28,104,22,5)+r(48,86,104,22,5)+`<rect x="49" y="57" width="102" height="22" rx="5" class="la" stroke-dasharray="4 5"/>`+g('fd',`<g transform="rotate(-6 108 60)">${r(62,48,102,24,5,'ka')+icon(66,52,16,ic('grip-vertical'),'bg-canvas')+r(86,58,44,4,2,'k0')}</g>`)))
mini('empty-state',win(icon(78,25,44,ic('inbox'))+t(100,83,'과제가 없습니다','k3',11,'middle')+r(77,90,46,20,6,'kb')+icon(91,91,18,ic('plus'))))
mini('spinner',win(`<circle cx="100" cy="68" r="17" fill="none" stroke="var(--px-line-hairline)" stroke-width="5"/><path d="M100 51a17 17 0 0 1 17 17" fill="none" stroke="var(--px-accent-bright)" stroke-width="5" stroke-linecap="round" class="mv sp" style="transform-box:view-box;transform-origin:100px 68px"/>`))
mini('skeleton-screen',win(o(62,46,11,'ka')+r(80,38,62,6,3,'ka')+r(80,50,40,6,3,'ka')+r(50,70,100,34,6,'ka')).replaceAll('class="ka"','class="ka" opacity=".42"'))
mini('progress-bar',win(r(48,64,104,8,4)+g('gx',r(48,64,68,8,4,'ka'))))
})
