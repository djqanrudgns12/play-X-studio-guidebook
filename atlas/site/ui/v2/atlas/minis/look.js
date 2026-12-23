// 모양과 글자: 목록에 쓰는 정지 그림
UIA.push(({mini,m})=>{
const {r,o,p,g,win,ph,bg,clip,lines}=m
mini('border-radius',win(r(50,36,44,64,2,'k2')+r(106,36,44,64,20,'ka')))
mini('pill-shape',win(r(52,54,96,28,14,'ka')+r(74,66,52,4,2,'k0')))
mini('drop-shadow',win(`<rect x="66" y="46" width="68" height="50" rx="8" class="ka" opacity=".22" transform="translate(4 9)"/>`+r(66,40,68,50,8,'k0')+`<rect x="66" y="40" width="68" height="50" rx="8" class="ll"/>`))
mini('text-truncation',win(r(46,44,108,5,2,'k2')+r(46,58,82,5,2,'k2')+o(136,61,2.4,'ka')+o(144,61,2.4,'ka')+o(152,61,2.4,'ka')))
mini('line-height',win([36,58,80,102].map(y=>r(60,y-3,92,5,2,'k2')).join('')+p('M46 38v19M42 42l4-4 4 4M42 53l4 4 4-4')))
mini('letter-spacing',win([54,84,114].map(x=>r(x,46,18,34,3,'k2')).join('')+p('M73 92h10M103 92h10')))
})
