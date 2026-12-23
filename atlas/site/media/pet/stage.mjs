import {BackSide, CanvasTexture, Color, DirectionalLight, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, ShadowMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, VSMShadowMap, WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {I, Motion, RIG, reach, clamp, smooth} from './motion.mjs'
import {createFx} from './fx.mjs'

const AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]
const q1 = new Quaternion(), q2 = new Quaternion(), v1 = new Vector3(), v2 = new Vector3()
const turn = (out, x, y, z) => out.setFromAxisAngle(AXES[1], y).multiply(q1.setFromAxisAngle(AXES[0], x)).multiply(q2.setFromAxisAngle(AXES[2], z))
export const VIEW = 2.1 // 캔버스 한 변에 들어가는 키의 배수. 점프와 구르기까지 담습니다.
const LENS = 14, TILT = .16, AIM = .70 // 집 그림과 같은 렌즈와 내려보는 각도

function blob() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(24,32,52,.44)'); r.addColorStop(.35, 'rgba(24,32,52,.25)'); r.addColorStop(.7, 'rgba(24,32,52,.07)'); r.addColorStop(1, 'rgba(24,32,52,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({map: new CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false})); m.rotation.x = -Math.PI / 2; return m
}
/** 반사에 비칠 작은 촬영장: 밝은 천장, 큰 조명판 둘, 어두운 바닥. */
function studio(renderer) {
  const room = new Scene(), dome = new SphereGeometry(10, 32, 24), n = dome.attributes.position.count, col = new Float32Array(n * 3), up = new Color(.90, .91, .94), mid = new Color(.70, .70, .72), low = new Color(.64, .61, .60), c = new Color()
  for (let i = 0; i < n; i++) {const y = dome.attributes.position.getY(i) / 10; y > 0 ? c.lerpColors(mid, up, y) : c.lerpColors(mid, low, -y); c.toArray(col, i * 3)}
  dome.setAttribute('color', new Float32BufferAttribute(col, 3)); room.add(new Mesh(dome, new MeshBasicMaterial({vertexColors: true, side: BackSide})))
  for (const [x, y, z, w, h, k] of [[-4.5, 5, 5, 4.4, 3.2, 9], [5.5, 2.4, 3, 1.6, 5, 4.5], [0, 7.5, -2, 6, 3, 5], [3, 3, -6, 3, 4, 5]]) {const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({color: new Color(k, k, k * 1.02), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m)}
  const gen = new PMREMGenerator(renderer), map = gen.fromScene(room, .035).texture; gen.dispose(); return map
}

/** 손으로 빚은 점토 표면. 몸을 따라 붙는 3차원 무늬라 UV 이음매가 없고 파일 용량도 늘지 않습니다. size는 정점 좌표를 키 1.0으로 바꾸는 배율입니다. */
function clay(material, size) {
  material.onBeforeCompile = s => {
    s.uniforms.claySize = {value: size}
    s.vertexShader = 'uniform float claySize; varying vec3 vClay;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvClay = position * claySize;')
    s.fragmentShader = `varying vec3 vClay;
      float clayHash(vec3 p) {p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z));}
      float clayNoise(vec3 p) {vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
        return mix(mix(mix(clayHash(i), clayHash(i + e.yxx), f.x), mix(clayHash(i + e.xyx), clayHash(i + e.yyx), f.x), f.y), mix(mix(clayHash(i + e.xxy), clayHash(i + e.yxy), f.x), mix(clayHash(i + e.xyy), clayHash(i + e.yyy), f.x), f.y), f.z);}
      ` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float clayPress = clayNoise(vClay * 9. + 40.), clayGrain = clayNoise(vClay * 64. + 90.);
        diffuseColor.rgb *= 1. + (clayPress - .5) * .06 + (clayGrain - .5) * .07;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float h = clayPress * .0060 + clayGrain * .0013; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2));}`)
  }
  return material
}

export async function createPet(canvas, {data, random} = {}) {
  const renderer = new WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'}); renderer.outputColorSpace = SRGBColorSpace; renderer.setClearColor(0, 0)
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = VSMShadowMap
  const scene = new Scene(), root = new Group(), spin = new Group(), camera = new PerspectiveCamera(LENS, 1, .5, 20); root.add(spin); scene.add(root); scene.environment = studio(renderer); scene.environmentIntensity = .92
  const far = VIEW / 2 / Math.tan(LENS / 2 * Math.PI / 180); camera.position.set(0, AIM + far * TILT, far); camera.lookAt(0, AIM, 0); camera.updateMatrixWorld()
  const key = new DirectionalLight(0xfff6ea, 2.1); key.position.set(-1.35, 4.0, 1.9); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.blurSamples = 14; key.shadow.bias = -.0006; key.shadow.normalBias = .012
  Object.assign(key.shadow.camera, {left: -.95, right: .95, top: .95, bottom: -.95, near: .5, far: 8}); key.target.position.set(0, .45, 0); const rim = new DirectionalLight(0xcfe2ff, 1.5); rim.position.set(1.6, 1.6, -2.4); scene.add(key, key.target, rim)
  const floor = new Group(), dark = blob(), catcher = new Mesh(new PlaneGeometry(4, 4), new ShadowMaterial({opacity: .10, color: 0x182034})); dark.position.y = .002; catcher.rotation.x = -Math.PI / 2; catcher.position.y = .001; catcher.receiveShadow = true; floor.add(dark, catcher); scene.add(floor)
  // 사이트 CSP는 blob을 이미지로만 허용합니다. fetch를 쓰는 ImageBitmapLoader 대신 <img>로 무늬를 읽습니다.
  const loader = new GLTFLoader().register(parser => {parser.textureLoader = new TextureLoader(parser.options.manager); return {name: 'PX_image_texture'}})
  const gltf = await loader.parseAsync(data, ''), model = gltf.scene; spin.add(model); root.updateMatrixWorld(true)
  const node = {}, skins = {}
  // 홈 그림의 점토 모형처럼 광택 코팅 없이, 가장자리만 부드럽게 밝힙니다.
  const MATTE = {roughness: .94, specularIntensity: .45, sheen: .30, sheenRoughness: .55, sheenColor: new Color(.80, .80, .78)}
  const skin = m => skins[m.name] ??= (o => new MeshPhysicalMaterial({name: m.name, color: m.color, map: m.map, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, ...o}))(
    {body: MATTE, lid: MATTE, eye: {roughness: .34, clearcoat: .35, clearcoatRoughness: .22, vertexColors: true}, glint: {roughness: .6}, nose: {roughness: .78}, ink: {roughness: .85}, tongue: {roughness: .7}}[m.name] || {roughness: .66})
  model.traverse(o => {
    node[o.name.replace(/^mixamorig:?/, '')] = o; if (!o.isMesh) return
    o.frustumCulled = false; o.material = skin(o.material); if (o.isSkinnedMesh) {o.material = clay(o.material.clone(), o.skeleton.boneInverses[0].getMaxScaleOnAxis()); o.normalizeSkinWeights(); o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 8}
    else o.receiveShadow = !/Glint|Eye/.test(o.name)
    if (o.material.name === 'eye') {
      // 눈동자 아래쪽에 옅은 푸른 기를 넣어 까만 점토가 납작해 보이지 않게 합니다.
      const at = o.geometry.attributes.position, n = at.count, col = new Float32Array(n * 3); o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, zs = b.max.z - b.min.z, xs = b.max.x - b.min.x
      for (let i = 0; i < n; i++) {const v = (at.getZ(i) - b.min.z) / zs, u = (at.getX(i) - b.min.x) / xs - .5, g = smooth(.52, .96, v) * (1 - smooth(.18, .5, Math.abs(u))); col.set([.9 + g * 1.0, .9 + g * 2.2, 1 + g * 4.2], i * 3)}
      o.geometry.setAttribute('color', new Float32BufferAttribute(col, 3))
    }
  })
  const bone = {}
  for (const [name, o] of Object.entries(node)) if (o.isBone) {o.parent.getWorldQuaternion(q1); bone[name] = {o, rest: o.quaternion.clone(), up: q1.clone(), down: q1.clone().invert(), at: o.position.clone()}}
  for (const need of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'Tail1', 'Tail5', 'LeftEar1', 'RightEar1']) if (!bone[need]) throw Error('뼈 누락 ' + need)
  // 자동 리깅마다 뼈의 자체 축이 달라, 캐릭터 기준 회전을 각 뼈의 축으로 옮겨 적용합니다.
  const set = (name, d) => {const b = bone[name]; if (b) b.o.quaternion.copy(b.down).multiply(d).multiply(b.up).multiply(b.rest)}
  // Blender의 부품은 z가 바깥이고 glTF로 나오면 y가 바깥, -z가 위입니다.
  const part = {}; for (const k of ['EyeL', 'EyeR', 'LidL', 'LidR', 'HappyL', 'HappyR', 'SleepL', 'SleepR', 'SqueezeL', 'SqueezeR', 'DizzyL', 'DizzyR', 'HeartL', 'HeartR', 'MouthSmile', 'MouthSad', 'MouthOpen', 'MouthLine', 'MouthWavy', 'MouthFlat', 'Blep', 'Pad', 'KeyUp', 'KeyLeft', 'KeyRight', 'KeyDown']) {const o = node[k]; if (!o) throw Error('부품 누락 ' + k); part[k] = {o, scale: o.scale.clone(), at: o.position.clone(), turn: o.quaternion.clone(), out: new Vector3(0, 1, 0).applyQuaternion(o.quaternion), up: new Vector3(0, 0, -1).applyQuaternion(o.quaternion), side: new Vector3(1, 0, 0).applyQuaternion(o.quaternion)}}
  const show = (k, on, sx = 1, sz = sx) => {const v = part[k]; v.o.visible = on; if (on) v.o.scale.set(v.scale.x * sx, v.scale.y, v.scale.z * sz)}
  const light = {}; for (const k of ['Pad', 'KeyUp', 'KeyLeft', 'KeyRight', 'KeyDown']) {const m = part[k].o.material = part[k].o.material.clone(); m.emissive.copy(m.color); light[k] = m}
  const d = new Quaternion(), e = new Quaternion(), f = new Quaternion(), hipQ = new Quaternion(), chestQ = new Quaternion(), chestAt = new Vector3(), REST = {1: new Vector3(...RIG.arm), [-1]: new Vector3(-RIG.arm[0], RIG.arm[1], 0)}, DOWN = {}
  for (const k of [1, -1]) DOWN[k] = [new Vector3(k * .002, -.098, .004).normalize(), new Vector3(k * .002, -.075, -.004).normalize()]
  const motion = new Motion(random), CHEST = new Vector3(0, RIG.chest, 0)

  function apply(p, lid, lift) {
    turn(d, p[I.hrx], p[I.hry], p[I.hrz]); set('Hips', d); hipQ.copy(d); chestQ.copy(d); chestAt.set(p[I.hx], RIG.hips + p[I.hy], p[I.hz])
    const h = bone.Hips; h.o.position.copy(h.at).add(v1.set(p[I.hx], p[I.hy], p[I.hz]).applyQuaternion(h.down))
    ;[['Spine', .30], ['Spine1', .35], ['Spine2', .35]].forEach(([n, w], i) => {chestAt.add(v1.set(0, RIG.spine[i], 0).applyQuaternion(chestQ)); turn(d, p[I.srx] * w, p[I.sry] * w, p[I.srz] * w); chestQ.multiply(d); set(n, d)})
    const [gx, gy] = motion.head.map(s => s.x), nx = clamp(p[I.nrx] + gy * .22, -1.45, .62), ny = clamp(p[I.nry] + gx * .50, -.95, .95), nz = p[I.nrz], bend = clamp(Math.abs(nx) - .5, 0, 1) * .25
    set('Neck', turn(d, nx * (.3 + bend), ny * .3, nz * .35)); set('Head', turn(d, nx * (.7 - bend), ny * .7, nz * .65))
    f.copy(chestQ).invert(); const chestInv = f.clone()
    for (const k of [1, -1]) {
      const side = k > 0 ? 'Left' : 'Right', o = k > 0 ? I.lx : I.rx, rise = k * p[k > 0 ? I.cl : I.cr] * .9, g0 = p[k > 0 ? I.gl : I.gr], to = v1.set(p[o], p[o + 1], p[o + 2]).clone()
      // 바닥에 짚은 손은 숙인 가슴 안쪽 좌표로 바꿔 그 자리에 붙여 둡니다.
      if (g0 > .001) to.lerp(v2.copy(to).sub(chestAt).applyQuaternion(chestInv).add(CHEST), clamp(g0, 0, 1))
      turn(d, 0, 0, rise); set(side + 'Shoulder', d); f.copy(d).invert()
      const cl = v1.set(k * RIG.clav[0], RIG.clav[1], 0), sh = v2.set(k * RIG.shoulder[0], RIG.shoulder[1], 0).sub(cl).applyQuaternion(d).add(cl).toArray()
      const {up, low} = reach(sh, to.toArray(), RIG.l1, RIG.l2, [k * .55, -.75, -.45])
      // 아래 마디는 위 마디를 기준으로 굽혀 팔꿈치와 무릎이 비틀리지 않습니다.
      d.setFromUnitVectors(REST[k], v1.set(...up)); e.copy(d).invert()
      set(side + 'Arm', q1.copy(f).multiply(d)); set(side + 'ForeArm', d.setFromUnitVectors(REST[k], v1.set(...low).applyQuaternion(e)))
      const g = k > 0 ? I.flx : I.frx; f.copy(hipQ).invert()
      const at = v1.set(k * RIG.hip[0], RIG.hip[1] - RIG.hips, 0).applyQuaternion(hipQ).add(v2.set(p[I.hx], p[I.hy] + RIG.hips, p[I.hz])).toArray()
      const leg = reach(at, [p[g], p[g + 1], p[g + 2]], RIG.t1, RIG.t2, [k * .10, 0, 1])
      d.setFromUnitVectors(DOWN[k][0], v1.set(...leg.up)); e.copy(d).invert(); set(side + 'UpLeg', q1.copy(f).multiply(d)); f.copy(d)
      d.setFromUnitVectors(DOWN[k][1], v1.set(...leg.low).applyQuaternion(e)); set(side + 'Leg', d); f.multiply(d).invert(); set(side + 'Foot', d.copy(f).multiply(q1.setFromAxisAngle(AXES[0], p[g + 3])))
      const ear = motion.ear[k > 0 ? 0 : 1].x; set(side + 'Ear1', turn(d, -ear * .35, k * ear * .30, k * ear * .55)); set(side + 'Ear2', turn(d, -ear * .25, 0, k * ear * .35))
    }
    motion.tail.forEach(([x, y], i) => {const a = clamp(x.x, -1.6, 1.6), b = clamp(y.x, -1.2, 1.4); set('Tail' + (i + 1), turn(d, b * (i ? .16 : .50), a * .46, b * (i ? .42 : .10)))})
    face(p, lid)
    const s = Math.max(.45, 1 + p[I.squash]), wide = 1 / Math.sqrt(s), piv = p[I.piv]; root.scale.set(wide, s, wide)
    // 몸 가운데를 축으로 기울이고 돌립니다: 방향 → 옆 기울기 → 앞뒤 회전 → 제자리 회전
    root.position.set(0, p[I.up], 0); spin.quaternion.setFromAxisAngle(AXES[1], p[I.yaw]).multiply(q1.setFromAxisAngle(AXES[2], p[I.roll])).multiply(q2.setFromAxisAngle(AXES[0], p[I.pitch])).multiply(d.setFromAxisAngle(AXES[1], p[I.spin]))
    spin.position.set(0, piv, 0).sub(v1.set(0, piv, 0).applyQuaternion(spin.quaternion))
    const air = Math.max(0, p[I.up]) + lift, near = clamp(1 - air * 1.35, .22, 1) * (1 - smooth(.20, .32, lift)), flat = Math.abs(Math.sin(p[I.roll])); floor.position.y = -lift
    dark.scale.set((.56 + .42 * flat) * (.72 + .28 * near), (.44 - .06 * flat) * (.72 + .28 * near), 1); dark.material.opacity = near; dark.position.set(p[I.hx] * .6, .002, p[I.hz] * .5 + .02); catcher.material.opacity = .11 * near
  }
  function face(p, lid) {
    const {eyes, mouth, blep} = motion.face, pop = .72 + .28 * Math.min(1, motion.pop) + .10 * Math.sin(Math.PI * Math.min(1, motion.pop)), open = clamp(p[I.open], 0, 1.1), big = p[I.big]
    for (const k of ['L', 'R']) {
      const kind = eyes === 'wink' ? (k === 'L' ? 'happy' : 'open') : eyes, v = part['Eye' + k], look = clamp(p[I.eye] * lid, 0, 1), shut = kind === 'open' && look < .30
      show('Eye' + k, kind === 'open' && !shut, big * (1 + (1 - look) * .08), big * (.25 + .75 * look)); v.o.position.copy(v.at).addScaledVector(v.side, motion.gaze[0].x * .0068).addScaledVector(v.up, -motion.gaze[1].x * .0052)
      show('Happy' + k, kind === 'happy', pop); show('Sleep' + k, kind === 'sleep' || shut, kind === 'sleep' ? pop : 1); show('Squeeze' + k, kind === 'squeeze', pop); show('Dizzy' + k, kind === 'dizzy', pop); show('Heart' + k, kind === 'heart', pop * (1 + .10 * Math.sin(motion.t * 9)))
      if (kind === 'dizzy') {const g = part['Dizzy' + k]; g.o.quaternion.copy(g.turn).multiply(q1.setFromAxisAngle(AXES[1], (k === 'L' ? 1 : -1) * motion.t * 9))}
      // 눈꺼풀은 이마 털과 같은 색이라, 위에서 아래로 미끄러지면 반쯤 감은 눈이 됩니다.
      const l = part['Lid' + k], low = p[I.lid], tilt = p[I.tilt]; show('Lid' + k, kind === 'open' && !shut && low > .06, big)
      if (l.o.visible) {l.o.position.copy(l.at).addScaledVector(l.up, .080 * (.5 - clamp(low, 0, .8))).addScaledVector(l.out, .001); l.o.quaternion.copy(l.turn).multiply(q1.setFromAxisAngle(AXES[1], (k === 'L' ? 1 : -1) * tilt))}
    }
    const wide = open > .12, smile = mouth === 'smile'; show('MouthSmile', smile, 1); show('MouthLine', smile || mouth === 'flat'); show('MouthSad', mouth === 'sad' && !wide, pop); show('MouthWavy', mouth === 'wavy' && !wide, pop); show('MouthFlat', mouth === 'flat' && !wide)
    show('MouthOpen', wide, .70 + .42 * open, .25 + .85 * open); show('Blep', blep && !wide)
    ;['KeyUp', 'KeyLeft', 'KeyRight', 'KeyDown', 'Pad'].forEach((k, i) => {const push = i < 4 ? p[I.p0 + i] : p[I.pp], g = i < 4 ? p[I.k0 + i] : p[I.pad]; part[k].o.position.copy(part[k].at).addScaledVector(part[k].out, -.0066 * clamp(push, 0, 1)); light[k].emissiveIntensity = clamp(g, 0, 1) * .85})
  }
  /** 캔버스 안에서의 위치(0~1, 왼쪽 위 기준) */
  const spot = v => {v.project(camera); return [.5 + v.x / 2, .5 - v.y / 2]}
  const ground = 1 - spot(new Vector3(0, 0, 0))[1]
  let size = 0
  return {
    motion, renderer, node, camera, scene, ground,
    head: (up = .30) => spot(node.Head.getWorldPosition(new Vector3()).add(v1.set(0, up, 0).applyQuaternion(spin.quaternion))),
    resize(px, ratio) {if (size === px * ratio) return; size = px * ratio; renderer.setPixelRatio(ratio); renderer.setSize(px, px, false)},
    /** 0은 최고 화질. 느린 기기에서만 그림자부터 줄입니다. */
    quality(level) {key.shadow.radius = level ? 3 : 5; key.shadow.blurSamples = level ? 6 : 14; const n = level ? 512 : 1024; if (key.shadow.mapSize.x !== n) {key.shadow.mapSize.set(n, n); key.shadow.map?.dispose(); key.shadow.mapPass?.dispose(); key.shadow.map = key.shadow.mapPass = null} key.castShadow = level < 2; catcher.visible = level < 2},
    frame(dt, moved = 0, lift = 0) {const p = motion.advance(dt, moved); apply(p, motion.lid, lift); renderer.render(scene, camera)},
    dispose() {scene.traverse(o => {o.geometry?.dispose(); if (o.material) {o.material.map?.dispose(); o.material.dispose()}}); renderer.dispose()},
  }
}
if (typeof window !== 'undefined') Object.assign(window.PX_MEDIA ??= {}, {pet: createPet, petFx: createFx, petView: VIEW})
