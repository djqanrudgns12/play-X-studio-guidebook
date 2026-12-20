// 위치와 인덱스를 보존하고, 법선만 KHR_mesh_quantization의 정규화된 int16으로 저장합니다.
export function compactCoast(source){
 const head=source.readUInt32LE(12),meta=JSON.parse(source.subarray(20,20+head)),bin=source.subarray(head+28)
 const normals=new Map()
 for(const mesh of meta.meshes)for(const prim of mesh.primitives){
  const a=meta.accessors[prim.attributes.NORMAL]
  if(a) normals.set(a.bufferView,a)
 }
 const parts=[]
 let offset=0
 meta.bufferViews.forEach((view,i)=>{
  const start=view.byteOffset||0,acc=normals.get(i)
  let chunk=bin.subarray(start,start+view.byteLength)
  if(acc){
   if(acc.componentType!==5126||acc.type!=='VEC3'||view.byteLength!==12*acc.count||acc.byteOffset)throw Error('법선 형식 불일치')
   const result=Buffer.alloc(acc.count*8)
   for(let k=0;k<acc.count;k++)for(let n=0;n<3;n++){
    const x=chunk.readFloatLE(12*k+4*n),q=Math.round(x*32767)
    if(!Number.isFinite(x)||Math.abs(q/32767-x)>.000016)throw Error('법선 허용 오차 초과')
    result.writeInt16LE(q,8*k+2*n)
   }
   acc.normalized=true;acc.componentType=5122;view.byteStride=8;chunk=result
  }
  view.byteOffset=offset;view.byteLength=chunk.length
  const pad=(4-chunk.length%4)%4
  parts.push(chunk,Buffer.alloc(pad));offset+=chunk.length+pad
 })
 for(const name of ['extensionsRequired','extensionsUsed'])meta[name]=[...new Set([...(meta[name]||[]),'KHR_mesh_quantization'])]
 meta.buffers[0].byteLength=offset
 const doc=Buffer.from(JSON.stringify(meta)),size=Math.ceil(doc.length/4)*4
 const header=Buffer.alloc(size+28,32)
 source.copy(header,0,0,20);header.writeUInt32LE(header.length+offset,8)
 header.writeUInt32LE(size,12);doc.copy(header,20)
 header.writeUInt32LE(offset,size+20);header.write('BIN\0',size+24)
 return Buffer.concat([header,...parts])
}
