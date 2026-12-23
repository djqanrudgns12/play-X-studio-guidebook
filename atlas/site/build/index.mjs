import {compactCoast} from './coast.mjs'
import {BRAND_ICONS} from '../media/brand-icons.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {execFileSync,spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {build,transformSync} from 'esbuild'
import {assemble} from '../content/library.mjs'
import {buildChat} from './chat-index.mjs'
import {keyTerms,leadTerms} from '../content/term-links.mjs'
import {buildAtlas,chatSets} from '../content/v2/ui/index.mjs'
import {atlasFiles} from './ui-atlas.mjs'
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'))
const release=process.argv.includes('--public'),root=release?'../pages-v2':'../Play-X-Guide'
const FONT_SOURCE='variable'
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p))
const out=p=>root+'/'+p,write=(p,s)=>fs.writeFileSync(out(p),s),copy=(p,f)=>fs.copyFileSync(p,out(f))
if(release&&path.basename(path.resolve(root))==='pages-v2')fs.rmSync(root,{recursive:true,force:true})
const filenames=['entries','styles','fonts','engines','images','models','scripts','licenses','chat']
for(const folder of release?filenames:[...filenames,'offline'])fs.mkdirSync(out(folder),{recursive:true})
const preview=process.argv.includes('--draft')&&!release
const include=(p,def)=>preview&&!fs.existsSync(p)?def:read(p)
// 목록 줄에 붙일 이름표: 그 글에만 있는 부품(오해 풀이 · 요청 사례 · 이름 있는 비교표)만 적습니다.
const moduleTag=o=>o.extras?.clinic?(o.extras.clinic.mode==='myth'?'오해와 실제':'클리닉'):o.extras?.panel?.rail||''
const data=assemble(),icons={},art={},widths={},chapters=[],entries={},refs={}
const target='es2020',compiler={charset:'utf8',target,minify:true,legalComments:'inline'}
const ui=['load','catalog','visuals','media','viewer','exhibits','reading','v2/choice','v2/preview','v2/delivery','v2/lesson','v2/hybrid','v2/plates','v2/follow','v2/footer','v2/account','v2/shell','v2/atlas/open','app','v2/reading-state','v2/chat-store','v2/chat-search','v2/chat','v2/pet'].map(k=>read('site/ui/'+k+'.js')).join('\n;\n')
const extra=json('site/content/fieldnotes.json'),terms=JSON.parse(include('site/content/v2/terms.json',read('site/content/lexicon.json')))
const practice=JSON.parse(include('site/content/v2/practice.json','{}'))
const termGroups=JSON.parse(include('site/content/v2/lexicon-groups.json','[]'))
const creators=JSON.parse(include('site/content/v2/creators.json','[]'))
const errors=JSON.parse(include('site/content/v2/errors.json','[]'))
const conceptJs=include('site/ui/v2/concepts.js','window.PX_CONCEPTS={html(){return ""}}')
const mypageJs=read('site/ui/v2/mypage.js')
const communityJs=read('site/ui/v2/community.js')
if(!preview&&(terms.length<110||new Set(terms.map(t=>t.term)).size!==terms.length||terms.some(t=>!t.group||!t.example||!t.contrast)||Object.keys(practice).length<20))throw Error('용어 또는 실무 원고를 확인합니다.')

// 챗봇 지식은 화면용으로 가공하기 전 원고에서 뽑습니다. 원고를 고치면 함께 다시 만들어집니다.
const questionsFile='site/content/chat-questions.json'
const chat=await buildChat({atlas:chatSets(),assembled:data,terms,practice,fieldnotes:extra,errors,notes:fs.existsSync('site/content/chat-notes.json')?json('site/content/chat-notes.json'):[],questions:fs.existsSync(questionsFile)?json(questionsFile):undefined})
write('scripts/chat-index.js',chat.indexJs)
for(const [name,text] of [...chat.shards,...chat.find])write('chat/'+name,text)

const ids=new Set(data.items.map(o=>o.id))
const refsOK=([label,url])=>label&&url.startsWith('https://')
const stripMarkup=x=>String(x??'').replace(/\*\*([^*\n]+)\*\*/g,'$1').replace(/`([^`\n]+)`/g,'$1')
const BAD_GLYPH_RE=/[→←↔⇒⇐⚡💡🔥✅❌⚠️🎯📌👍👉⭐✨🚀💪🎉🙌]/
const NON_HAPSYO_RE=/[가-힣]+(?:해요|세요|할까요|볼까요|거든요|네요|아요|어요|예요|이에요|돼요|줘요|나요|군요|데요|잖아요|할게요|볼게요|을게요)[.?!]?(?:\s|$)/
for(const t of terms)if((t.id&&!ids.has(t.id))||!refsOK(t.ref))throw Error('용어 연결 오류 '+t.term)
if(!preview){
 const shelves=new Map(termGroups.map(g=>[g.name,new Set(g.subs)]))
 for(const t of terms){
  if(!shelves.get(t.group)?.has(t.sub))throw Error('용어 분류 오류 '+t.term+' · '+t.group+' / '+t.sub)
  if(!(Number.isInteger(t.star)&&t.star>=1&&t.star<=5)||!['legacy','core','trend'].includes(t.era)||!t.ko||!t.short||!t.meaning||!t.say||!Array.isArray(t.aka)||(t.code||'').length>240||(t.checked&&!/^\d{4}\.\d{2}\.\d{2}$/.test(t.checked)))throw Error('용어 원고 오류 '+t.term)
 }
 if(!Array.isArray(errors)||errors.length<60)throw Error('오류 사전 항목 수 부족 '+errors.length)
 const errIds=new Set()
 for(const e of errors){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.id||'')||errIds.has(e.id))throw Error('오류 사전 id 오류 '+e.id)
  errIds.add(e.id)
  if(!['message','symptom'].includes(e.kind))throw Error('오류 사전 kind 오류 '+e.id)
  if(!e.tool||!e.message||!e.where||!e.meaning||!e.ask||!e.dont||!e.done)throw Error('오류 사전 필수 칸 누락 '+e.id)
  if(!Array.isArray(e.causes)||e.causes.length<2||e.causes.some(c=>!c.cause||!c.tell||!c.fix))throw Error('오류 사전 causes 오류 '+e.id)
  if(e.link&&!ids.has(e.link))throw Error('오류 사전 link 오류 '+e.id+' -> '+e.link)
  if(!Array.isArray(e.refs)||!e.refs.length||!e.refs.every(refsOK))throw Error('오류 사전 refs 오류 '+e.id)
  const koFields=[e.where,e.meaning,e.ask,e.dont,e.done,...e.causes.flatMap(c=>[c.cause,c.tell,c.fix])].join('\n')
  if(BAD_GLYPH_RE.test(koFields))throw Error('오류 사전 금지 글리프 '+e.id)
  if(NON_HAPSYO_RE.test(koFields))throw Error('오류 사전 비합쇼체 '+e.id)
 }
}
// 화면 도감: 원고를 검사하고, 백과 항목마다 이어질 도감 그림을 적어 둡니다.
const atlas=buildAtlas({terms})
// 유래 그림은 내용이 바뀌면 이름도 바뀝니다. 실물 검사까지 여기서 끝내, 틀렸을 때 먼저 만든 공개본을 지우지 않습니다.
const atlasArt=[]
for(const pages of Object.values(atlas.text))for(const [id,t] of Object.entries(pages))if(t.origin?.art){
 const {art:file,...origin}=t.origin,from='site/media/ui/'+file,img='images/ui-'+id+'-'+createHash('sha256').update(fs.readFileSync(from)).digest('hex').slice(0,8)+'.webp'
 atlasArt.push([from,img]);t.origin={...origin,img}
}
const atlasOut=await atlasFiles(atlas)
const termCard=({term,ko,aka,id,group,sub,star,era,short})=>({term,ko,aka,id:id||'',group,sub,star,era,short,...(atlas.links[term]?{ui:atlas.links[term]}:{})})
for(const [k,f] of Object.entries(extra))if(!ids.has(k)||!f.refs.every(refsOK))throw Error('원고 참조 오류 '+k)
for(const o of data.items){
 const {id,name,cat,sub,slug,lead,signals,alias,en,demo,archived}=o
 if(practice[id]){
  o.practice=practice[id]
  if(!refsOK(o.practice.ref))throw Error('실무 근거 '+id)
  if(!o.refs.some(r=>r[1]===o.practice.ref[1]))o.refs.push(o.practice.ref)
 }
 if(extra[id]){
  o.caseStudy=extra[id]
  o.refs=[...new Map([...o.refs,...extra[id].refs].map(r=>[r[1],r])).values()]
 }
 if(!preview&&!o.archived&&!(o.practice?.prompt||o.prompt||o.project?.prompt))throw Error('요청 예시 누락 '+id)
 refs[id]=o.refs
 o.keyTerms=keyTerms(o,terms).map(termCard)
 o.leadTerms=leadTerms(o,terms)
 entries[id]=o
 write('entries/'+id+'.js','PX_PAGES.'+id+'='+JSON.stringify(o)+';')
 const topics=[...(o.essay||[]).map(s=>s[0]),o.caseStudy?.title,...(o.howto?.traps||[]).map(t=>t[0]),...(o.extras?.traps||[]).map(t=>t.symptom)].filter(Boolean)
 const flags=[]
 if(o.extras?.meta?.sunset)flags.push('sunset')
 if(o.extras?.meta?.notice?.kind)flags.push(o.extras.meta.notice.kind)
 const chap={id,name,cat,sub,slug,lead,signals,alias,en,demo,archived,topics,deep:!!o.essay,badge:o.extras?.badge||moduleTag(o)}
 if(o.extras?.depth)chap.depth=o.extras.depth
 const fact=['free','pick','decide'].find(k=>o.extras?.quick?.[k])
 if(fact)chap.fact=[fact,o.extras.quick[fact]]
 if(o.extras?.scope)chap.scope=o.extras.scope
 if(o.extras?.observe?.[0])chap.obs=o.extras.observe[0].control+' · '+stripMarkup(o.extras.observe[0].see)
 if(flags.length)chap.flags=flags
 chapters.push(chap)
}
data.items=chapters
// 서비스 글이 여럿인 분야는 무료 한도와 요금을 언제 확인했는지 탭 첫 화면에 적습니다.
for(const c of data.cats){
 const days=[...new Set(Object.values(entries).filter(o=>o.cat===c.id&&o.extras?.kind==='service').map(o=>o.extras.meta?.checked).filter(Boolean))].sort()
 if(days.length)c.checked=[days[0],days.at(-1)]
}
// 용어는 첫 화면에 싣지 않습니다. 글에 보일 용어는 글 파일에 넣고, 전체 요약(terms.js)은 백과·검색·질문을 열 때,
// 뜻·예시·차이·요청 문장은 용어를 펼칠 때 분야별 파일(lexicon-0.js부터)로 받습니다.
const termList=terms.map(termCard)
data.terms=[];data.termCount=terms.length;data.uiCount=atlas.index.terms.length
data.termGroups=termGroups.length?termGroups:undefined
data.creators=creators
const lexicon=termGroups.map(g=>Object.fromEntries(terms.filter(t=>t.group===g.name).map(t=>[t.term,[t.meaning,t.example||'',t.contrast||'',t.say||'',t.ref[0],t.ref[1],...(t.seen||t.code||t.checked?[t.seen||'',t.code||'',t.checked||'']:[])]])))
data.errorIndex=errors.map(({id,kind,tool,message,variants,meaning})=>({id,kind,tool,message,variants:variants||[],meaning}))
const errorDict=Object.fromEntries(errors.map(e=>[e.id,e]))
// Ubuntu 24.04의 ImageMagick 6은 convert를 제공합니다.
const imageCommand=process.platform==='linux'&&spawnSync('magick',['-version']).error?.code==='ENOENT'?'convert':'magick'
const image=(key,file,max=1500,quality=88,variants=[])=>{
 const dest='images/'+key+'.webp'
 const make=(size,name)=>execFileSync(imageCommand,[file,'-resize',size+'x>','-strip','-quality',String(quality),out(name)])
 make(max,dest)
 art[key]=dest
 if(variants.length){
  widths[key]=[...variants.map(w=>{const d='images/'+key+'-'+w+'.webp';make(w,d);return d+' '+w+'w'}),dest+' '+max+'w'].join(', ')
 }
}
for(const f of fs.readdirSync('assets').filter(f=>/\.(webp|png)$/.test(f))){
 const key=f.split('.')[0];if(['wide','orbit','keys','pad','shapes'].includes(key))continue
 if(f.endsWith('.webp')){art[key]='images/'+f;copy('assets/'+f,art[key])}
 else if(['server','cradle'].includes(key))image(key,'assets/'+f,580,87,[300])
 else image(key,'assets/'+f,1300,88,[600])
}
for(const key of ['station','arrival','platform'])image(key,'edition2/assets/'+key+'.png',1560,90,[480,900])
if(!release){
 for(const key of ['2d','3d'])image('godot'+key,'assets/manuals/godot-'+key+'.webp',1440,91,[720])
 for(const f of fs.readdirSync('edition2/assets/ref').filter(f=>f.endsWith('.webp'))){
  const key=f.split('.')[0];art[key]='images/'+f;copy('edition2/assets/ref/'+f,art[key])
 }
}else{
 image('engine','assets/shapes.png',560,88)
}
for(const model of ['station','coast','cat']){
 const src=model==='cat'?'site/media/pet/cat.glb':(model==='station'?'edition2/':'')+'assets/'+model+'.glb'
 const binary=model==='coast'?compactCoast(fs.readFileSync(src)):fs.readFileSync(src)
 if(binary.length>1000000)throw Error('모형 예산 초과 '+binary.length)
 write('models/'+model+'.glb',binary)
 if(!release)write('offline/'+model+'.js','PX_MODELS.'+model+"='"+binary.toString('base64')+"';")
}
for(const f of fs.readdirSync('../docs/evidence/licenses'))copy('../docs/evidence/licenses/'+f,'licenses/'+f)
for(const [key,name] of [['petIdle','pet-idle'],['petFace','pet-face'],['petHome','home'],['petHomeLit','home-lit'],['petHomeFront','home-front']]){art[key]='images/'+name+'.webp';copy('site/media/pet/'+name+'.webp',art[key])}
art.billboard='images/billboard.webp'
copy('site/media/posters/billboard.webp',art.billboard)
for(const name of ['pixi','excalibur','konva','rapier','babylon']){
 const pkg={babylon:'@babylonjs/core',pixi:'pixi.js',rapier:'@dimforge/rapier3d-compat'}[name]||name
 art[name]='images/'+name+'.webp'
 copy('site/media/posters/'+name+'.webp',art[name])
 copy('node_modules/'+pkg+'/'+(name==='excalibur'?'LICENSE.md':name==='babylon'?'license.md':'LICENSE'),'licenses/'+name+'.txt')
}
const licenses=fs.readdirSync(out('licenses')).map(n=>[n,'licenses/'+n])
// Tier-1 (144x144) · Tier-2 (480w) 3D 에셋 패키지: 원본 폴더는 assets/와 분리하고 파일명에 내용 해시 포함
const tierDir='site/media/tier'
if(fs.existsSync(tierDir)){
 for(const f of fs.readdirSync(tierDir).filter(f=>/^t[12]-[a-z0-9-]+\.png$/.test(f)).sort()){
  const key=f.slice(0,-4),src=path.join(tierDir,f)
  const hash8=createHash('sha256').update(fs.readFileSync(src)).digest('hex').slice(0,8)
  const dest='images/'+key+'-'+hash8+'.webp'
  const resize=key.startsWith('t1-')?'144x144':'480x>'
  execFileSync(imageCommand,[src,'-resize',resize,'-strip','-quality','82',out(dest)])
  art[key]=dest
 }
}
// 브랜드 마스터 아이콘 (Prism Play-X) 다규격 생성 및 Web App Manifest 출력
const brandDir='site/media/brand'
let brandHash=''
if(fs.existsSync(brandDir)){
 const lightMaster=path.join(brandDir,'master-light.png')
 const darkMaster=path.join(brandDir,'master-dark.png')
 const favSvg=path.join(brandDir,'favicon.svg')
 const ogImg=path.join(brandDir,'og-image.png')
 const lightBuf=fs.readFileSync(lightMaster)
 const darkBuf=fs.readFileSync(darkMaster)
 const svgBuf=fs.readFileSync(favSvg)
 const ogBuf=fs.readFileSync(ogImg)
 const lightHash8=createHash('sha256').update(lightBuf).digest('hex').slice(0,8)
 const darkHash8=createHash('sha256').update(darkBuf).digest('hex').slice(0,8)
 brandHash=createHash('sha256').update(lightBuf).update(darkBuf).update(svgBuf).update(ogBuf).digest('hex').slice(0,12)
 const markDest='images/brand-mark-'+lightHash8+'.webp'
 const darkMarkDest='images/brand-mark-dark-'+darkHash8+'.webp'
 execFileSync(imageCommand,[lightMaster,'-resize','144x144','-strip','-quality','88',out(markDest)])
 execFileSync(imageCommand,[darkMaster,'-resize','144x144','-strip','-quality','88',out(darkMarkDest)])
 art['brand-mark']=markDest
 art['brand-mark-dark']=darkMarkDest
 copy(favSvg,'favicon.svg')
 copy(ogImg,'og-image.png')
 execFileSync(imageCommand,[lightMaster,'-define','icon:auto-resize=48,32,16',out('favicon.ico')])
 for(const [sz,name] of [[16,'favicon-16x16.png'],[32,'favicon-32x32.png'],[180,'apple-touch-icon.png'],[192,'icon-192.png'],[512,'icon-512.png']]){
  execFileSync(imageCommand,[lightMaster,'-resize',`${sz}x${sz}`,'-unsharp','0x0.5+0.4+0.02','-strip',out(name)])
 }
 write('site.webmanifest',JSON.stringify({
  name:'Play-X Studio · 게임 제작 가이드북',
  short_name:'Play-X Studio',
  description:'School-X 교사를 위한 게임 제작 가이드북',
  start_url:'./',
  display:'standalone',
  background_color:'#ffffff',
  theme_color:'#f6f8fb',
  icons:[
   {src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},
   {src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}
  ]
 },null,2)+'\n')
}
const iconNames=new Set([...data.cats.flatMap(c=>[c.icon,...c.subs.map(s=>s[4])]),'users','square','flask-conical','arrow-left','chevron-right','layers','target','clock-3','list-ordered','square-stack','book-open','rotate-3d','chevron-down','book-open-check','pencil-ruler','play','pause','bookmark','bookmark-check','bookmark-plus','check','check-check','download','route','book-open-text','columns-2','house','search','panels-top-left','list-tree','info','folder-open','list','x','panel-left','move-horizontal','circle-check','a-large-small','rotate-ccw','circle-play','arrow-up-right','arrow-right','copy','box','link','external-link','library-big','text-search','chevron-left','arrow-up','list-filter','file-text','scan','arrow-down','maximize-2','check-check','expand','shrink','camera','eye','menu','image','compass','notebook-tabs','chart-no-axes-combined','globe','focus','printer','split','files','wrench','send','shield-check','circle-x','stethoscope','terminal','refresh-cw','sliders-horizontal','file-check','life-buoy','sparkles',...Array.from((ui+'\n'+mypageJs+'\n'+communityJs).matchAll(/icon\('([a-z0-9-]+)'/g),m=>m[1])])
for(const name of iconNames){
 const f='node_modules/lucide/dist/esm/icons/'+name+'.mjs'
 const list=(await import(pathToFileURL(path.resolve(f)).href)).default
 icons[name]=list.map(([tag,props])=>'<'+tag+' '+Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
}
// 엔진만 바뀌어도 새 주소로 받게 합니다.
const engineHash=createHash('sha256')
for(const mod of ['matter','planck','drawing','space','arcade','pixi','excalibur','konva','rapier','babylon','billboard','pet']){
 const contents=mod==='pet'?'import "./site/media/pet/stage.mjs"':mod==='space'?'import "./site/media/station.mjs";import "./site/media/shore.mjs"':'import "./site/media/'+mod+'.mjs"'
 const result=await build({stdin:{contents,resolveDir:process.cwd()},...compiler,bundle:true,write:false,platform:'browser',format:'iife'})
 write('engines/'+mod+'.js',result.outputFiles[0].contents)
 engineHash.update(result.outputFiles[0].contents)
}
copy('node_modules/phaser/dist/phaser-arcade-physics.min.js','engines/phaser.js')
const optics=read('site/ui/optics.js')
write('scripts/optics.js',transformSync(optics,compiler).code)
write('scripts/refs.js','window.PX_REFS='+JSON.stringify(refs)+';window.PX_LICENSES='+JSON.stringify(licenses))
write('scripts/concepts.js',transformSync(conceptJs,compiler).code)
write('scripts/terms.js','DATA.terms='+JSON.stringify(termList)+';')
lexicon.forEach((part,i)=>write('scripts/lexicon-'+i+'.js','Object.assign(window.PX_LEXICON=window.PX_LEXICON||{},'+JSON.stringify(part)+');'))
write('scripts/errors.js','window.PX_ERRORS='+JSON.stringify(errorDict)+';')
// 도감은 #ui를 처음 열 때만 받습니다.
for(const [from,to] of atlasArt)copy(from,to)
for(const [name,code] of atlasOut)write(name,name.endsWith('.css')?transformSync(code,{loader:'css',minify:true,charset:'utf8'}).code:transformSync(code,compiler).code)
write('scripts/mypage.js',transformSync(mypageJs,{...compiler,minifyIdentifiers:false}).code)
write('scripts/community.js',transformSync(communityJs,{...compiler,minifyIdentifiers:false}).code)
write('scripts/reader.js',transformSync(ui+';adapt();render()',{...compiler,minifyIdentifiers:false}).code)
const tokensCss=read('site/ui/tokens.css')
const baseCss=['style','edition','reading'].map(f=>read('site/ui/'+f+'.css')).join('\n')+'\n'+read('site/ui/v2/book.css')
const viewsCss=include('site/ui/v2/concepts.css','')
const demosCss=read('site/ui/optics.css')
const shellCss=include('site/ui/v2/shell.css','')
const componentsCss=include('site/ui/v2/components.css','')+'\n'+read('site/ui/v2/chat.css')
const indexTemplate=read('site/ui/index.html')
const notFoundTemplate=read('site/ui/not-found.html')
const privacyTemplate=read('site/ui/privacy.html')
const termsTemplate=read('site/ui/terms.html')
const metaDesc='School-X 교사를 위한 게임 제작 가이드북. 장르와 엔진, 시각 제작, 웹과 서버 도구를 실제 장면과 비교합니다.'
const corpus=JSON.stringify([data,atlasOut,termList,lexicon,errors,entries,refs,ui,mypageJs,communityJs,optics,conceptJs,shellCss,componentsCss,indexTemplate,notFoundTemplate,metaDesc])
execFileSync('uv',['run','--with','fonttools[woff]==4.69.1','--with','brotli==1.2.1','python','site/build/fonts.py',path.resolve(root),'--source',FONT_SOURCE],{input:corpus,stdio:['pipe','inherit','inherit']})
const hashFile=p=>createHash('sha256').update(fs.readFileSync(out(p))).digest('hex').slice(0,12)
const fontHash=hashFile('fonts/ui.woff2')
const assetHashes=[
 ...['images','models','engines','licenses'].flatMap(d=>fs.readdirSync(out(d)).sort().map(f=>d+'/'+f+':'+hashFile(d+'/'+f))),
 ...['scripts/optics.js','scripts/refs.js','scripts/concepts.js','scripts/terms.js',...lexicon.map((_,i)=>'scripts/lexicon-'+i+'.js'),'scripts/errors.js','scripts/mypage.js','scripts/community.js',...atlasOut.map(f=>f[0])].map(p=>p+':'+hashFile(p))
]
const version=createHash('sha256').update(JSON.stringify([release,chat.indexJs,[...chat.shards],data,termList,lexicon,errors,entries,ui,mypageJs,communityJs,privacyTemplate,termsTemplate,optics,conceptJs,tokensCss,baseCss,viewsCss,demosCss,shellCss,componentsCss,art,widths,icons,BRAND_ICONS,fontHash,brandHash,assetHashes,engineHash.digest('hex')])).digest('hex').slice(0,12)
const index={DATA:data,ART:art,SOURCES:widths,ICONS:icons,BRAND_ICONS,PX_VERSION:version,PX_RELEASE:release}
write('scripts/catalog.js','Object.assign(window,'+JSON.stringify(index)+')')
const layerOrder='@layer reset, tokens, base, shell, components, views, demos;'
const fontFace='@font-face{font-family:"PX Guide";src:url(../fonts/ui.woff2?v='+fontHash+') format("woff2");font-weight:400 700;font-display:swap}'
const baseLayer='body{font-synthesis-weight:none}'
const inputLayer='input,textarea,select,input::placeholder,textarea::placeholder,.chatLog{font-family:var(--px-font-input)}'
const styles=`${layerOrder}\n${fontFace}\n@layer tokens{\n${tokensCss}\n}\n@layer base{\n${baseLayer}\n${baseCss}\n}\n@layer shell{\n${shellCss}\n}\n@layer components{\n${componentsCss}\n${inputLayer}\n}\n@layer views{\n${viewsCss}\n}\n@layer demos{\n${demosCss}\n}`
write('styles/guide.css',transformSync(styles,{loader:'css',minify:true,charset:'utf8'}).code)
const fontPreload='<link rel="preload" as="font" type="font/woff2" href="fonts/ui.woff2?v='+fontHash+'" crossorigin>'
const tags=['catalog','reader'].map(k=>'<script src="scripts/'+k+'.js?v='+version+'" defer></script>').join('')
const html=indexTemplate.replace('<style>/*STYLE*/</style>','<meta name="description" content="'+metaDesc+'"><meta property="og:description" content="'+metaDesc+'">'+fontPreload+'<link rel="stylesheet" href="styles/guide.css?v='+version+'">'+tags).replace('<!--BUNDLE-->','')
write('index.html',html)
write('404.html',notFoundTemplate.replaceAll('{{HOME}}',release?'/':'index.html').replaceAll('{{BASE}}',release?'/':''))
write('privacy.html',privacyTemplate.replaceAll('{{HOME}}',release?'/':'index.html').replaceAll('{{BASE}}',release?'/':''))
write('terms.html',termsTemplate.replaceAll('{{HOME}}',release?'/':'index.html').replaceAll('{{BASE}}',release?'/':''))
copy('site/build/headers.txt','_headers')
write('robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\n')
console.log(JSON.stringify({root,version,articles:chapters.length,refs:new Set(Object.values(refs).flat().map(r=>r[1])).size,terms:terms.length,errors:errors.length,studies:Object.keys(extra).length,practice:Object.keys(practice).length,rankings:data.choices.length,icons:iconNames.size}))

if(!release){
 const ledger=['# 사이트 원고와 근거 대장','','2026.12.21 · [가이드북](../../Play-X-Guide/index.html) · 링크별 근거의 범위는 각 글과 조사 보고서에 기록합니다.','']
 for(const [group,a,b] of data.groups)for(const c of data.cats.slice(a,b)){
  ledger.push('## '+group+' / '+c.name,'')
  for(const [slug,sub] of c.subs){
   ledger.push('### '+sub,'')
   for(const o of Object.values(entries).filter(o=>o.cat===c.id&&o.slug===slug))ledger.push('- ['+o.name+'](../../Play-X-Guide/index.html#read/'+o.id+') · '+o.lead+'  ','  '+o.refs.map(([label,u])=>'['+label+']('+u+')').join(' · '))
   ledger.push('')
  }
 }
 ledger.push('## 용어의 원문','',...terms.map(t=>'- ['+t.term+' · '+t.ko+']('+t.ref[1]+') · '+t.meaning))
 fs.writeFileSync('../docs/v2/catalog.md',ledger.join('\n')+'\n')
}
