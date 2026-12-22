import {AmbientLight, CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {I, Motion, RIG, reach, clamp} from './motion.mjs'

const AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]
const q1 = new Quaternion(), q2 = new Quaternion(), v1 = new Vector3(), v2 = new Vector3()
const turn = (out, x, y, z) => out.setFromAxisAngle(AXES[1], y).multiply(q1.setFromAxisAngle(AXES[0], x)).multiply(q2.setFromAxisAngle(AXES[2], z))
export const VIEW = 1.62 // 캔버스 한 변에 들어가는 키의 배수. 점프와 팔 들기까지 담습니다.

function shadow() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(25,31,40,.34)'); r.addColorStop(.45, 'rgba(25,31,40,.17)'); r.addColorStop(1, 'rgba(25,31,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({map: new CanvasTexture(c), transparent: true, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.position.y = .002; return m
}

export async function createPet(canvas, {data, random} = {}) {
  const renderer = new WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'}); renderer.outputColorSpace = SRGBColorSpace; renderer.setClearColor(0, 0)
  const scene = new Scene(), root = new Group(), camera = new PerspectiveCamera(14, 1, .5, 20); scene.add(root)
  const far = VIEW / 2 / Math.tan(7 * Math.PI / 180); camera.position.set(0, VIEW * .43 + far * .085, far); camera.lookAt(0, VIEW * .43, 0)
  scene.add(new HemisphereLight(0xffffff, 0xaeb9cc, 1.75), new AmbientLight(0xffffff, .35))
  for (const [x, y, z, k] of [[-1.6, 2.6, 2.6, 1.55], [2.4, 1.4, .6, .70], [.4, 1.8, -2.6, 1.15]]) {const l = new DirectionalLight(0xffffff, k); l.position.set(x, y, z); scene.add(l)}
  const floor = shadow(); scene.add(floor)
  // 사이트 CSP는 blob을 이미지로만 허용합니다. fetch를 쓰는 ImageBitmapLoader 대신 <img>로 무늬를 읽습니다.
  const loader = new GLTFLoader().register(parser => {parser.textureLoader = new TextureLoader(parser.options.manager); return {name: 'PX_image_texture'}})
  const gltf = await loader.parseAsync(data, ''), model = gltf.scene; root.add(model); root.updateMatrixWorld(true)
  const node = {}; model.traverse(o => {node[o.name.replace(/^mixamorig:?/, '')] = o; if (o.isMesh) {o.frustumCulled = false; if (o.isSkinnedMesh) o.normalizeSkinWeights()}})
  const bone = {}
  for (const [name, o] of Object.entries(node)) if (o.isBone) {o.parent.getWorldQuaternion(q1); bone[name] = {o, rest: o.quaternion.clone(), up: q1.clone(), down: q1.clone().invert(), at: o.position.clone(), delta: new Quaternion()}}
  for (const need of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'Tail1', 'Tail5', 'LeftEar1', 'RightEar1']) if (!bone[need]) throw Error('뼈 누락 ' + need)
  // 자동 리깅마다 뼈의 자체 축이 달라, 캐릭터 기준 회전을 각 뼈의 축으로 옮겨 적용합니다.
  const set = (name, d) => {const b = bone[name]; if (b) {b.delta.copy(d); b.o.quaternion.copy(b.down).multiply(d).multiply(b.up).multiply(b.rest)}}
  const part = {}; for (const k of ['EyeL', 'EyeR', 'HappyL', 'HappyR', 'MouthSmile', 'MouthSad', 'MouthOpen', 'MouthLine', 'Pad', 'KeyUp', 'KeyLeft', 'KeyRight', 'KeyDown']) if (node[k]) part[k] = {o: node[k], scale: node[k].scale.clone(), at: node[k].position.clone(), out: v1.set(0, 1, 0).applyQuaternion(node[k].quaternion).clone()}
  // Blender의 부품은 z가 바깥이고 glTF로 나오면 y가 바깥입니다.
  const light = {}; for (const k of ['Pad', 'KeyUp', 'KeyLeft', 'KeyRight', 'KeyDown']) {const m = part[k].o.material = part[k].o.material.clone(); m.emissive.copy(m.color); light[k] = m}
  const d = new Quaternion(), e = new Quaternion(), f = new Quaternion(), hipQ = new Quaternion(), REST = {1: new Vector3(...RIG.arm), [-1]: new Vector3(-RIG.arm[0], RIG.arm[1], 0)}, DOWN = {}
  for (const k of [1, -1]) {DOWN[k] = [new Vector3(k * .002, -.098, .004).normalize(), new Vector3(k * .002, -.075, -.004).normalize()]}
  const motion = new Motion(random)

  function apply(p, lid = 1) {
    turn(d, p[I.hrx], p[I.hry], p[I.hrz]); set('Hips', d); hipQ.copy(d)
    const h = bone.Hips; h.o.position.copy(h.at).add(v1.set(p[I.hx], p[I.hy], p[I.hz]).applyQuaternion(h.down))
    for (const [n, w] of [['Spine', .30], ['Spine1', .35], ['Spine2', .35]]) set(n, turn(d, p[I.srx] * w, p[I.sry] * w, p[I.srz] * w))
    const [gx, gy] = motion.head.map(s => s.x), nx = clamp(p[I.nrx] + gy * .22, -.45, .5), ny = clamp(p[I.nry] + gx * .52, -.62, .62), nz = p[I.nrz]
    set('Neck', turn(d, nx * .3, ny * .3, nz * .35)); set('Head', turn(d, nx * .7, ny * .7, nz * .65))
    for (const k of [1, -1]) {
      const side = k > 0 ? 'Left' : 'Right', o = k > 0 ? I.lx : I.rx, lift = k * p[k > 0 ? I.cl : I.cr] * .9
      turn(d, 0, 0, lift); set(side + 'Shoulder', d); f.copy(d).invert()
      const cl = v1.set(k * RIG.clav[0], RIG.clav[1], 0), sh = v2.set(k * RIG.shoulder[0], RIG.shoulder[1], 0).sub(cl).applyQuaternion(d).add(cl).toArray()
      const {up, low} = reach(sh, [p[o], p[o + 1], p[o + 2]], RIG.l1, RIG.l2, [k * .55, -.75, -.45])
      // 아래 마디는 위 마디를 기준으로 굽혀 팔꿈치와 무릎이 비틀리지 않습니다.
      d.setFromUnitVectors(REST[k], v1.set(...up)); e.copy(d).invert()
      set(side + 'Arm', q1.copy(f).multiply(d)); set(side + 'ForeArm', d.setFromUnitVectors(REST[k], v1.set(...low).applyQuaternion(e)))
      const g = k > 0 ? I.flx : I.frx; f.copy(hipQ).invert()
      const at = v1.set(k * RIG.hip[0], RIG.hip[1] - RIG.hips, 0).applyQuaternion(hipQ).add(v2.set(p[I.hx], p[I.hy] + RIG.hips, p[I.hz])).toArray()
      const leg = reach(at, [p[g], p[g + 1], p[g + 2]], RIG.t1, RIG.t2, [k * .10, 0, 1])
      d.setFromUnitVectors(DOWN[k][0], v1.set(...leg.up)); e.copy(d).invert(); set(side + 'UpLeg', q1.copy(f).multiply(d)); f.copy(d)
      d.setFromUnitVectors(DOWN[k][1], v1.set(...leg.low).applyQuaternion(e)); set(side + 'Leg', d); f.multiply(d).invert(); set(side + 'Foot', d.copy(f).multiply(q1.setFromAxisAngle(AXES[0], p[g + 3])))
      const ear = motion.ear[k > 0 ? 0 : 1].x; set(side + 'Ear1', turn(d, -ear * .35, k * ear * .30, -k * ear * -.55)); set(side + 'Ear2', turn(d, -ear * .25, 0, k * ear * .35))
    }
    motion.tail.forEach(([x, y], i) => set('Tail' + (i + 1), turn(d, y.x * .55, x.x * .55, x.x * .18)))
    const happy = p[I.happy] > .5, eye = clamp(p[I.eye] * lid, .07, 1.1)
    for (const k of ['L', 'R']) {const v = part['Eye' + k]; v.o.visible = !happy; v.o.scale.set(v.scale.x * (1 + (1 - eye) * .10), v.scale.y, v.scale.z * eye); v.o.position.copy(v.at); v.o.position.x += motion.gaze[0].x * .0045; v.o.position.y -= 0; part['Happy' + k].o.visible = happy}
    const open = clamp(p[I.open], 0, 1), sad = p[I.sad] > .5, wide = open > .12
    part.MouthSmile.o.visible = !sad; part.MouthSad.o.visible = sad; part.MouthLine.o.visible = !sad; part.MouthOpen.o.visible = wide && !sad; part.MouthOpen.o.scale.set(part.MouthOpen.scale.x * (.72 + .28 * open), part.MouthOpen.scale.y, part.MouthOpen.scale.z * (.25 + .75 * open))
    ;['KeyUp', 'KeyLeft', 'KeyRight', 'KeyDown', 'Pad'].forEach((k, i) => {const push = i < 4 ? p[I.p0 + i] : p[I.pp], g = i < 4 ? p[I.k0 + i] : p[I.pad]; part[k].o.position.copy(part[k].at).addScaledVector(part[k].out, -.0062 * clamp(push, 0, 1)); light[k].emissiveIntensity = clamp(g, 0, 1) * .85})
    const s = 1 + p[I.squash]; root.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); root.position.y = p[I.up]; root.rotation.y = p[I.yaw]
    const near = clamp(1 - p[I.up] * 2.6, .35, 1); floor.scale.set(.52 * (.7 + .3 * near), .30 * (.7 + .3 * near), 1); floor.material.opacity = near; floor.position.x = p[I.hx] * .6; floor.position.z = p[I.hz] * .5 + .02
  }
  const foot = side => node[side + 'Foot'].getWorldPosition(new Vector3())
  let size = 0
  return {
    motion, renderer, foot, node, camera,
    resize(px, ratio = Math.min(devicePixelRatio || 1, 2)) {if (size === px * ratio) return; size = px * ratio; renderer.setPixelRatio(ratio); renderer.setSize(px, px, false)},
    frame(dt, moved = 0) {const p = motion.advance(dt, moved); apply(p, motion.lid ?? 1); renderer.render(scene, camera)},
    dispose() {scene.traverse(o => {o.geometry?.dispose(); if (o.material) {o.material.map?.dispose(); o.material.dispose()}}); renderer.dispose()},
  }
}
if (typeof window !== 'undefined') (window.PX_MEDIA ??= {}).pet = createPet
