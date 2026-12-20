'use strict'
// 동일 경로는 한 번만 요청하고 실패한 항목은 다음 진입 때 다시 시도합니다.
window.PX_MEDIA={}
window.PX_PAGES=Object.create(null)
window.PX_MODELS=Object.create(null)
window.PX_LOAD=(()=>{
 const scripts=new Map()
 const script=file=>{
  if(!/^[a-z0-9-]+\/[a-z0-9-]+\.js$/.test(file))return Promise.reject(Error('잘못된 파일 경로'))
  if(!scripts.has(file))scripts.set(file,new Promise((resolve,reject)=>{
   const el=document.createElement('script')
   const fail=()=>{scripts.delete(file);el.remove();clearTimeout(timer);reject(Error('자료를 불러올 수 없습니다.'))}
   const timer=setTimeout(fail,10000)
   el.onerror=fail;el.onload=()=>{clearTimeout(timer);resolve()}
   el.src=file+'?v='+PX_VERSION
   document.head.append(el)
  }))
  return scripts.get(file)
 }
 async function model(name,signal){
  if(location.protocol==='file:'){
   await script('offline/'+name+'.js')
   return Uint8Array.from(atob(PX_MODELS[name]),c=>c.charCodeAt(0)).buffer
  }
  const r=await fetch('models/'+name+'.glb',{signal})
  if(!r.ok)throw Error('모형 파일 오류')
  return r.arrayBuffer()
 }
 function file(name){
  const a=document.createElement('a')
  a.href='models/'+name+'.glb';a.download='Play-X-'+name+'.glb';a.click()
 }
 async function article(id){
  if(!item(id))throw Error('없는 항목')
  await script('entries/'+id+'.js')
  if(!PX_PAGES[id])throw Error('본문 오류')
  const target=item(id)
  Object.assign(target,PX_PAGES[id])
  return target
 }
 async function stage(id){
  const key=['island','station'].includes(id)?'space':['arcade','matter','planck'].includes(id)?id:'drawing'
  if(key==='arcade')await script('engines/phaser.js')
  await script('engines/'+key+'.js')
  return key==='space'?PX_MEDIA.island:PX_MEDIA[key]
 }
 return {script,article,model,file,stage}
})()
