'use strict'
// 동일 경로는 한 번만 요청하고 실패(네트워크·등록 누락)한 항목은 캐시에서 지워 다음 진입·재시도 때 다시 요청합니다.
window.PX_MEDIA={}
window.PX_PAGES=Object.create(null)
window.PX_MODELS=Object.create(null)
window.PX_LOAD=(()=>{
 const scripts=new Map()
 const tags=new Map()
 const drop=file=>{scripts.delete(file);tags.get(file)?.remove();tags.delete(file)}
 const script=file=>{
  if(!/^[a-z0-9-]+\/[a-z0-9-]+\.js$/.test(file))return Promise.reject(Error('잘못된 파일 경로'))
  if(!scripts.has(file))scripts.set(file,new Promise((resolve,reject)=>{
   const el=document.createElement('script')
   tags.set(file,el)
   const fail=()=>{drop(file);clearTimeout(timer);reject(Error('자료를 불러올 수 없습니다.'))}
   const timer=setTimeout(fail,10000)
   el.onerror=fail;el.onload=()=>{clearTimeout(timer);resolve()}
   el.src=file+'?v='+PX_VERSION
   document.head.append(el)
  }))
  return scripts.get(file)
 }
 // 처음부터 필요하지 않은 화면의 스타일입니다. 받은 뒤에 화면을 그려야 꾸밈 없는 모습이 스치지 않습니다.
 const style=file=>{
  if(!/^styles\/[a-z0-9-]+\.css$/.test(file))return Promise.reject(Error('잘못된 파일 경로'))
  if(!scripts.has(file))scripts.set(file,new Promise((resolve,reject)=>{
   const el=document.createElement('link')
   tags.set(file,el)
   const fail=()=>{drop(file);clearTimeout(timer);reject(Error('자료를 불러올 수 없습니다.'))}
   const timer=setTimeout(fail,10000)
   el.onerror=fail;el.onload=()=>{clearTimeout(timer);resolve()}
   el.rel='stylesheet';el.href=file+'?v='+PX_VERSION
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
  const path='entries/'+id+'.js'
  await script(path)
  const loaded=PX_PAGES[id]
  if(!loaded||loaded.id!==id){
   drop(path)
   throw Error('본문 오류')
  }
  const target=item(id)
  Object.assign(target,loaded)
  return target
 }
 async function stage(id){
  const key=['island','station'].includes(id)?'space':['arcade','matter','planck'].includes(id)?id:'drawing'
  if(key==='arcade')await script('engines/phaser.js')
  await script('engines/'+key+'.js')
  const api=key==='space'?PX_MEDIA.island:PX_MEDIA[key]
  if(!api){drop('engines/'+key+'.js');throw Error('시연 모듈 오류')}
  return api
 }
 return {script,style,article,model,file,stage,drop}
})()
