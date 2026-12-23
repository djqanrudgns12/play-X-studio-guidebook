// 정지 그림(200×136) 도우미. 알려 주는 부품만 파랑(ka, kb, la), 나머지는 회색(k0~k3, ll)입니다.
// 그림은 정지 상태로 완성해 두고, 포인터를 올리면 mv 묶음만 한 번 움직입니다. up 아래에서, lt 왼쪽에서, rt 오른쪽에서, fd 나타남, sp 한 바퀴, gx 가로로 늘어남.
;(()=>{
const r=(x,y,w,h,q=3,c='k1',mv='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" class="${c}${mv?' mv '+mv:''}"/>`
const o=(x,y,q,c='k2')=>`<circle cx="${x}" cy="${y}" r="${q}" class="${c}"/>`
const p=(d,c='la')=>`<path d="${d}" class="${c}"/>`
const g=(mv,s)=>`<g class="mv ${mv}">${s}</g>`
const t=(x,y,s,c='k3',size=14,at='start')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="${at}" class="${c}">${s}</text>`
const win=s=>r(28,16,144,104,8,'k0')+s
const ph=s=>r(66,10,68,116,10,'k0')+s
const lines=(x,y,w,n,gap=9,c='k1')=>Array.from({length:n},(_,i)=>r(x,y+i*gap,i===n-1?w*.6:w,4,2,c)).join('')
const bg=ph(r(74,20,30,5,2,'k2')+r(74,34,52,20,4)+r(74,60,52,20,4)+r(74,86,52,20,4))
// 같은 그림이 한 화면에 두 번 나와도 되도록 이름은 그림 id로 짓습니다.
const clip=(id,s)=>`<clipPath id="ua-m-${id}"><rect x="66" y="10" width="68" height="116" rx="10"/></clipPath><g clip-path="url(#ua-m-${id})">${s}</g>`
window.PX_UI.kit.m={r,o,p,g,t,win,ph,lines,bg,clip}
})()
