// node tone.mjs <남색 cat.glb> <파스텔 cat.glb>  (@gltf-transform/core, extensions, functions, sharp 필요)
// 모양·뼈대·표정 부품은 그대로 두고 색만 홈 그림의 점토 톤으로 바꿉니다. 남색 원본은 커밋 d99dbcc의 cat.glb입니다.
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {cloneDocument, dequantize} from '@gltf-transform/functions'
import sharp from 'sharp'
import {statSync} from 'node:fs'

// 남색 원본을 칠할 때 쓴 색 (body.py의 이전 값)
const OLD = {fur: [.205, .272, .400], white: [.972, .975, .982], ear: [.720, .800, .890], blush: [.990, .610, .600], sole: [.975, .640, .640], shade: [.10, .14, .26]}
export const NEW = {fur: [.560, .665, .770], white: [.985, .940, .875], ear: [.955, .690, .570], blush: [.970, .670, .590], sole: [.950, .680, .580], shade: [.52, .55, .64]}
const PARTS = {lid: NEW.fur, nose: [.930, .560, .450], tongue: [.925, .500, .480], ink: [.235, .225, .270], eye: [.105, .098, .120], heart: [.935, .430, .440],
  pad: [.290, .480, .800], KeyUp: [.925, .500, .410], KeyLeft: [.365, .680, .640], KeyRight: [.965, .770, .430], KeyDown: [.490, .690, .890]}
const lin = c => c.map(v => v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92)
const smooth = (a, b, x) => {const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const dim = (c, a, s) => c.map((v, i) => v * (a + (1 - a) * s[i]))

/** 두 색을 섞고 그늘을 넣은 표. 원본 화소와 가장 가까운 칸을 찾으면 섞인 비율과 그늘을 되찾습니다. */
const table = (a, b) => {const out = []; for (let w = 0; w <= 24; w++) for (let s = 0; s <= 24; s++) {const shade = .36 + .64 * s / 24; out.push([...dim(mix(OLD[a], OLD[b], w / 24), shade, OLD.shade), a, b, w / 24, shade])} return out}
const fur = table('fur', 'white'), SETS = [fur, table('fur', 'ear'), [...fur, ...table('white', 'blush')], [...fur, ...table('white', 'sole')]]
const seen = new Map()
function read(set, r, g, b) {
  const key = set << 24 | r << 16 | g << 8 | b; let hit = seen.get(key); if (hit) return hit
  let best = 9; for (const c of SETS[set]) {const d = (c[0] - r / 255) ** 2 + (c[1] - g / 255) ** 2 + (c[2] - b / 255) ** 2; if (d < best) {best = d; hit = c}}
  const base = mix(NEW[hit[3]], NEW[hit[4]], hit[5]); hit = dim(base, hit[6], NEW.shade); seen.set(key, hit); return hit
}

/** 귀 안쪽 삼각형까지의 거리 (shape.py의 hollow와 같은 자리) */
const EAR = [[.128, .872], [.196, .838], [.188, .932]]
function fromEar(x, z) {
  let d = 9, inside = true
  EAR.forEach((a, i) => {const b = EAR[(i + 1) % 3], ex = b[0] - a[0], ez = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); d = Math.min(d, Math.hypot(x - a[0] - t * ex, z - a[1] - t * ez)); if (ex * (z - a[1]) - ez * (x - a[0]) < 0) inside = false})
  return inside ? 0 : d
}

const [src, out] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), doc = await io.read(src), plain = cloneDocument(doc); await plain.transform(dequantize())
const body = plain.getRoot().listMeshes().find(m => m.getName() === 'Body').listPrimitives()[0], P = body.getAttribute('POSITION').getArray(), UV = body.getAttribute('TEXCOORD_0').getArray(), F = body.getIndices().getArray()
let lo = 9, hi = -9; for (let i = 1; i < P.length; i += 3) {lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i])}
const tex = doc.getRoot().listTextures()[0], {data, info} = await sharp(tex.getImage()).removeAlpha().raw().toBuffer({resolveWithObject: true}), n = info.width, at = new Float32Array(n * n * 3).fill(NaN)
for (let f = 0; f < F.length; f += 3) {
  const p = [0, 1, 2].map(k => {const i = F[f + k]; return [UV[i * 2] * n - .5, UV[i * 2 + 1] * n - .5, P[i * 3] / (hi - lo), (P[i * 3 + 1] - lo) / (hi - lo), P[i * 3 + 2] / (hi - lo)]})
  const [a, b, c] = p, det = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(det) < 1e-9) continue
  for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 1); y <= Math.min(n - 1, Math.max(a[1], b[1], c[1]) + 1); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 1); x <= Math.min(n - 1, Math.max(a[0], b[0], c[0]) + 1); x++) {
    const u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / det, v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / det
    if (u < -.05 || v < -.05 || u + v > 1.05) continue
    for (let k = 0; k < 3; k++) at[(y * n + x) * 3 + k] = a[2 + k] + u * (b[2 + k] - a[2 + k]) + v * (c[2 + k] - a[2 + k])
  }
}
// UV 조각 바깥 여백은 가장 가까운 조각의 위치를 이어받습니다.
for (let r = 0; r < 14; r++) {const old = at.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {const i = (y * n + x) * 3; if (!Number.isNaN(old[i])) continue
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {const X = x + dx, Y = y + dy, j = (Y * n + X) * 3; if (X < 0 || Y < 0 || X >= n || Y >= n || Number.isNaN(old[j])) continue; at[i] = old[j]; at[i + 1] = old[j + 1]; at[i + 2] = old[j + 2]; break}}}
const px = Buffer.alloc(n * n * 3)
for (let i = 0; i < n * n; i++) {
  const x = Math.abs(at[i * 3]), z = at[i * 3 + 1], f = at[i * 3 + 2]
  const cheek = Math.exp(-((((x - .150) / .032) ** 2 + ((z - .640) / .023) ** 2) ** 1.25)), set = z > .80 && x > .085 ? 1 : f > .05 && cheek > .02 ? 2 : z < .014 ? 3 : 0
  // 귀 가장자리와 뒤쪽에 남은 원본의 밝은 얼룩은 털색으로 덮습니다.
  if (set === 1 && (f < -.02 || fromEar(x, z) > .034)) {for (let k = 0; k < 3; k++) px[i * 3 + k] = Math.round(NEW.fur[k] * 255); continue}
  const c = read(set, data[i * 3], data[i * 3 + 1], data[i * 3 + 2]); for (let k = 0; k < 3; k++) px[i * 3 + k] = Math.round(Math.min(1, c[k]) * 255)
}
tex.setImage(await sharp(px, {raw: {width: n, height: n, channels: 3}}).webp({quality: 92, effort: 6}).toBuffer()).setMimeType('image/webp')
for (const m of doc.getRoot().listMaterials()) {const c = PARTS[m.getName()]; if (c) m.setBaseColorFactor([...lin(c), 1]); if (m.getName() !== 'eye') m.setRoughnessFactor(.9)}
await io.write(out, doc); console.log('파스텔', statSync(out).size, '바이트 · 무늬', tex.getImage().length)
