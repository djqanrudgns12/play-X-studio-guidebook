// node pack.mjs <조립한.glb> <cat.glb>  (@gltf-transform/core, extensions, functions, sharp 필요)
// 꼭짓점은 정수로 줄이고 무늬는 WebP로 바꿉니다. 별도 해제기가 필요 없어 사이트 CSP와 맞습니다.
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {dedup, prune, quantize, textureCompress, weld} from '@gltf-transform/functions'
import sharp from 'sharp'
import {statSync} from 'node:fs'
const [src, out] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(src)
await doc.transform(dedup(), prune({keepLeaves: true, keepAttributes: false}), weld(), textureCompress({encoder: sharp, targetFormat: 'webp', quality: 92, effort: 100}),
  quantize({quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 13, quantizeWeight: 8}))
await io.write(out, doc)
let n = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) n += p.getIndices().getCount() / 3
console.log('압축', statSync(out).size, '바이트', n, '면', doc.getRoot().listTextures().map(t => t.getMimeType() + ' ' + t.getImage().length).join())
