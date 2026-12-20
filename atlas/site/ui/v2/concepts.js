'use strict'
;(function () {
 const VALID_IDS = ['astar', 'pool', 'seed', 'rig', 'sprites', 'particles']
 const CAPTION_BASE = '원리 시연 · Play-X Studio · 2026.12.21'

 const ICONS = {
  astar: '<path d="M5 18h4v-5h6V6h4"/><circle cx="5" cy="18" r="2.2" fill="currentColor" stroke="none"/><path d="M16.5 3.5L20 6l-3.5 2.5"/>',
  pool: '<path d="M20 11a8 8 0 0 0-14.6-4.5"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.5"/><path d="M20 20v-4h-4"/><circle cx="12" cy="12" r="2.2"/>',
  seed: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  rig: '<circle cx="6" cy="17" r="2.4"/><circle cx="13" cy="9" r="2.4"/><circle cx="19" cy="14" r="2"/><path d="M7.6 15.1L11.4 10.9M14.8 10.6L17.4 12.7"/>',
  sprites: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16M3 12h18"/>',
  particles: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/>',
  play: '<polygon points="7,5 19,12 7,19" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',
  step: '<polygon points="5,5 14,12 5,19" fill="currentColor" stroke="none"/><rect x="16" y="5" width="3" height="14" rx="1" fill="currentColor" stroke="none"/>',
  prev: '<polygon points="19,5 10,12 19,19" fill="currentColor" stroke="none"/><rect x="5" y="5" width="3" height="14" rx="1" fill="currentColor" stroke="none"/>',
  spark: '<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9Z"/>',
  wall: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v6M15 10v5M9 15v5"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.2" fill="currentColor" stroke="none"/>'
 }

 function ico(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>'
 }

 function esc(str) {
  return String(str).replace(/[&<>"']/g, function (c) {
   return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  })
 }

 function tabButtons(attr, entries, activeKey) {
  return entries
   .map(function (entry) {
    const key = entry[0]
    const label = entry[1]
    return '<button type="button" ' + attr + '="' + key + '" aria-pressed="' + (key === activeKey ? 'true' : 'false') + '">' + esc(label) + '</button>'
   })
   .join('')
 }

 function setField(root, name, value) {
  const nodes = root.querySelectorAll('[data-pxc-field="' + name + '"]')
  for (let i = 0; i < nodes.length; i++) nodes[i].textContent = value
 }

 function setTone(root, name, tone) {
  const nodes = root.querySelectorAll('[data-pxc-tone="' + name + '"]')
  for (let i = 0; i < nodes.length; i++) {
   if (tone) nodes[i].setAttribute('data-tone', tone)
   else nodes[i].removeAttribute('data-tone')
  }
 }

 function setPressed(root, attr, activeKey) {
  const nodes = root.querySelectorAll('[' + attr + ']')
  for (let i = 0; i < nodes.length; i++) {
   const n = nodes[i]
   n.setAttribute('aria-pressed', n.getAttribute(attr) === activeKey ? 'true' : 'false')
  }
 }

 function setButtonLabel(btn, iconName, text) {
  if (!btn) return
  btn.innerHTML = ico(iconName) + '<span>' + esc(text) + '</span>'
 }

 function createLifecycle(host, onAutoPause) {
  let disposed = false
  let rafId = 0
  const listeners = []
  let observer = null

  function addEvent(target, type, fn, opts) {
   target.addEventListener(type, fn, opts)
   listeners.push([target, type, fn, opts])
  }

  function cancelFrame() {
   if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
   }
  }

  function scheduleFrame(fn) {
   if (disposed) return
   cancelFrame()
   rafId = requestAnimationFrame(function (now) {
    rafId = 0
    if (!disposed) fn(now)
   })
  }

  if (typeof onAutoPause === 'function') {
   addEvent(document, 'visibilitychange', function () {
    if (document.hidden && !disposed) onAutoPause()
   })
   if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(function (entries) {
     if (!disposed && entries[0] && !entries[0].isIntersecting) onAutoPause()
    }, { threshold: 0.02 })
    observer.observe(host)
   }
  }

  return {
   isDisposed: function () { return disposed },
   addEvent: addEvent,
   scheduleFrame: scheduleFrame,
   cancelFrame: cancelFrame,
   cleanup: function () {
    if (disposed) return
    disposed = true
    cancelFrame()
    if (observer) {
     observer.disconnect()
     observer = null
    }
    for (let i = 0; i < listeners.length; i++) {
     const item = listeners[i]
     item[0].removeEventListener(item[1], item[2], item[3])
    }
    listeners.length = 0
   }
  }
 }

 /* =========================================================================
    1. A* 길 찾기 (astar) — 실제 A* vs BFS(너비 우선 탐색) + 벽 직접 배치
    ========================================================================= */
 const ASTAR_COLS = 9
 const ASTAR_ROWS = 6
 const ASTAR_START = [1, 3]
 const ASTAR_GOAL = [7, 1]
 const ASTAR_DEFAULT_WALLS = ['4,1', '4,2', '4,3', '4,4', '2,4']

 function astarKey(c, r) { return c + ',' + r }

 function solveGrid(wallsSet, algo) {
  const startK = astarKey(ASTAR_START[0], ASTAR_START[1])
  const goalK = astarKey(ASTAR_GOAL[0], ASTAR_GOAL[1])
  const hFn = function (c, r) {
   return algo === 'bfs' ? 0 : Math.abs(c - ASTAR_GOAL[0]) + Math.abs(r - ASTAR_GOAL[1])
  }
  const open = [{ c: ASTAR_START[0], r: ASTAR_START[1], k: startK, g: 0, h: hFn(ASTAR_START[0], ASTAR_START[1]), f: hFn(ASTAR_START[0], ASTAR_START[1]), seq: 0 }]
  const bestG = {}
  bestG[startK] = 0
  const cameFrom = {}
  const closed = new Set()
  const closedList = []
  const scores = {}
  scores[startK] = { g: 0, h: hFn(ASTAR_START[0], ASTAR_START[1]), f: hFn(ASTAR_START[0], ASTAR_START[1]) }
  const steps = []
  let seq = 1
  const dirs = [[1, 0], [0, -1], [0, 1], [-1, 0]]
  let found = false

  while (open.length > 0) {
   let bestIdx = 0
   for (let i = 1; i < open.length; i++) {
    const a = open[i]
    const b = open[bestIdx]
    if (algo === 'bfs') {
     if (a.g < b.g || (a.g === b.g && a.seq < b.seq)) bestIdx = i
    } else {
     if (a.f < b.f || (a.f === b.f && a.h < b.h) || (a.f === b.f && a.h === b.h && a.seq < b.seq)) bestIdx = i
    }
   }
   const cur = open.splice(bestIdx, 1)[0]
   if (closed.has(cur.k)) continue
   closed.add(cur.k)
   closedList.push(cur.k)

   const frontierKeys = []
   if (cur.k === goalK) {
    found = true
    steps.push({ active: cur, closed: closedList.slice(), frontier: [] })
    break
   }

   for (let d = 0; d < dirs.length; d++) {
    const nc = cur.c + dirs[d][0]
    const nr = cur.r + dirs[d][1]
    if (nc < 0 || nc >= ASTAR_COLS || nr < 0 || nr >= ASTAR_ROWS) continue
    const nk = astarKey(nc, nr)
    if (wallsSet.has(nk) || closed.has(nk)) continue
    const ng = cur.g + 1
    if (bestG[nk] === undefined || ng < bestG[nk]) {
     bestG[nk] = ng
     cameFrom[nk] = cur.k
     const nh = hFn(nc, nr)
     const nf = ng + nh
     scores[nk] = { g: ng, h: nh, f: nf }
     open.push({ c: nc, r: nr, k: nk, g: ng, h: nh, f: nf, seq: seq++ })
    }
   }
   for (let j = 0; j < open.length; j++) {
    if (!closed.has(open[j].k) && frontierKeys.indexOf(open[j].k) === -1) frontierKeys.push(open[j].k)
   }
   steps.push({ active: cur, closed: closedList.slice(), frontier: frontierKeys })
  }

  const path = []
  if (found) {
   let p = goalK
   while (p) {
    const parts = p.split(',')
    path.unshift([+parts[0], +parts[1]])
    p = cameFrom[p]
   }
  }
  return { found: found, path: path, steps: steps, explored: closedList, scores: scores }
 }

 function renderAstarGridMarkup(wallsSet, algo, result, stepLimit) {
  const showAll = stepLimit < 0 || stepLimit >= result.steps.length
  const stepObj = !showAll && result.steps.length ? result.steps[stepLimit] : null
  const closedSet = new Set(showAll ? result.explored : (stepObj ? stepObj.closed : []))
  const frontierSet = new Set(showAll ? [] : (stepObj ? stepObj.frontier : []))
  const activeKey = stepObj ? stepObj.active.k : ''
  const pathKeys = new Set()
  if (showAll && result.found) {
   for (let i = 0; i < result.path.length; i++) pathKeys.add(astarKey(result.path[i][0], result.path[i][1]))
  }

  const startK = astarKey(ASTAR_START[0], ASTAR_START[1])
  const goalK = astarKey(ASTAR_GOAL[0], ASTAR_GOAL[1])
  const tileW = 42
  const gap = 3
  const step = tileW + gap
  const ox = 15
  const oy = 12

  let tiles = ''
  let fgMarkers = ''
  for (let r = 0; r < ASTAR_ROWS; r++) {
   for (let c = 0; c < ASTAR_COLS; c++) {
    const k = astarKey(c, r)
    const x = ox + c * step
    const y = oy + r * step
    const isStart = k === startK
    const isGoal = k === goalK
    const isWall = wallsSet.has(k)
    const isPath = pathKeys.has(k)
    const isClosed = closedSet.has(k)
    const isFrontier = frontierSet.has(k)
    const isActive = k === activeKey

    if (isWall) {
     tiles +=
      '<g class="pxc-cell-btn" data-astar-cell="' + k + '" role="button" tabindex="0" aria-label="가로 ' + (c + 1) + ' 세로 ' + (r + 1) + ' 벽 칸, 누르면 벽을 지웁니다">' +
      '<rect x="' + x + '" y="' + (y + 4) + '" width="' + tileW + '" height="' + (tileW - 4) + '" rx="7" fill="#1e344e"/>' +
      '<rect class="pxc-tile-top" x="' + x + '" y="' + y + '" width="' + tileW + '" height="' + (tileW - 7) + '" rx="6" fill="url(#pxc-as-wall)" stroke="#2c496b" stroke-width="1.2"/>' +
      '<path d="M' + (x + 7) + ' ' + (y + 11) + 'L' + (x + 15) + ' ' + (y + 19) + 'M' + (x + 18) + ' ' + (y + 8) + 'L' + (x + 31) + ' ' + (y + 21) + 'M' + (x + 29) + ' ' + (y + 8) + 'L' + (x + 36) + ' ' + (y + 15) + '" stroke="#7fa2c9" stroke-opacity="0.34" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect class="pxc-focus-outline" x="' + (x - 1.5) + '" y="' + (y - 1.5) + '" width="' + (tileW + 3) + '" height="' + (tileW + 3) + '" rx="8" fill="none" stroke="none"/>' +
      '</g>'
     continue
    }

    let topFill = '#ffffff'
    let baseFill = '#dce7f4'
    let stroke = '#cddced'
    if (isStart) {
     topFill = '#e6f1ff'; baseFill = '#b9d6fa'; stroke = '#62a0ef'
    } else if (isGoal) {
     topFill = '#fff3e8'; baseFill = '#f3cba9'; stroke = '#e4965b'
    } else if (isActive) {
     topFill = '#c7f1eb'; baseFill = '#7ad2c7'; stroke = '#0a8278'
    } else if (isPath) {
     topFill = '#daf5f0'; baseFill = '#9fdcd3'; stroke = '#2aa499'
    } else if (isFrontier) {
     topFill = '#ebf8f6'; baseFill = '#b7e2dc'; stroke = '#179b8f'
    } else if (isClosed) {
     topFill = algo === 'astar' ? '#e3f0ff' : '#e6eef7'
     baseFill = algo === 'astar' ? '#bed8f8' : '#c6d5e6'
     stroke = algo === 'astar' ? '#8dbaf2' : '#9fb4cb'
    }

    const interactive = !isStart && !isGoal
    const sc = result.scores[k]
    const stateDesc = isPath ? '최단 경로 칸' : (isClosed || isFrontier ? '탐색된 칸' : '빈 칸')
    const scoreDesc = (isClosed || isFrontier) && sc
     ? (algo === 'astar' ? (', 점수 ' + sc.f) : (', 거리 ' + sc.g))
     : ''
    const openTag = interactive
     ? '<g class="pxc-cell-btn" data-astar-cell="' + k + '" role="button" tabindex="0" aria-label="가로 ' + (c + 1) + ' 세로 ' + (r + 1) + ' ' + stateDesc + scoreDesc + ', 누르면 벽을 놓습니다">'
     : '<g>'

    if (isStart) {
     fgMarkers +=
      '<g pointer-events="none">' +
      '<circle cx="' + (x + 21) + '" cy="' + (y + 19) + '" r="14" fill="url(#pxc-as-start)" stroke="#ffffff" stroke-width="2"/>' +
      '<text x="' + (x + 21) + '" y="' + (y + 23) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">출발</text>' +
      '</g>'
    } else if (isGoal) {
     fgMarkers +=
      '<g pointer-events="none">' +
      '<polygon points="' + (x + 21) + ',' + (y + 4) + ' ' + (x + 36) + ',' + (y + 19) + ' ' + (x + 21) + ',' + (y + 34) + ' ' + (x + 6) + ',' + (y + 19) + '" fill="url(#pxc-as-goal)" stroke="#ffffff" stroke-width="1.8"/>' +
      '<text x="' + (x + 21) + '" y="' + (y + 23) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">목표</text>' +
      '</g>'
    } else if ((isClosed || isFrontier) && sc) {
     const val = algo === 'astar' ? sc.f : sc.g
     if (isPath) {
      // 경로 선 위에 깔끔한 흰색 캡슐 배지로 숫자를 올려 겹침을 완전히 없앱니다
      fgMarkers +=
       '<g pointer-events="none" aria-hidden="true">' +
       '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="30" height="' + (algo === 'astar' ? '25' : '18') + '" rx="6" fill="#ffffff" fill-opacity="0.92" stroke="#0b7e74" stroke-width="1"/>' +
       '<text x="' + (x + 21) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#075a53">' + val + '</text>' +
       (algo === 'astar' ? '<text x="' + (x + 21) + '" y="' + (y + 28) + '" text-anchor="middle" font-size="8" font-weight="600" fill="#3a5f78">' + sc.g + '+' + sc.h + '</text>' : '') +
       '</g>'
     } else {
      fgMarkers +=
       '<g pointer-events="none" aria-hidden="true">' +
       '<text x="' + (x + 21) + '" y="' + (y + 21) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (isActive ? '#075a53' : '#284a75') + '">' + val + '</text>' +
       (algo === 'astar' ? '<text x="' + (x + 21) + '" y="' + (y + 31.5) + '" text-anchor="middle" font-size="8.5" font-weight="600" fill="#4f6b8e">' + sc.g + '+' + sc.h + '</text>' : '') +
       '</g>'
     }
    }

    tiles +=
     openTag +
     '<rect x="' + x + '" y="' + (y + 4) + '" width="' + tileW + '" height="' + (tileW - 4) + '" rx="7" fill="' + baseFill + '"/>' +
     '<rect class="pxc-tile-top" x="' + x + '" y="' + y + '" width="' + tileW + '" height="' + (tileW - 4) + '" rx="6.5" fill="' + topFill + '" stroke="' + stroke + '" stroke-width="' + (isActive ? '2.2' : '1.2') + '"/>' +
     (interactive ? '<rect class="pxc-focus-outline" x="' + (x - 1.5) + '" y="' + (y - 1.5) + '" width="' + (tileW + 3) + '" height="' + (tileW + 3) + '" rx="8" fill="none" stroke="none"/>' : '') +
     '</g>'
   }
  }

  let routeMarkup = ''
  if (showAll && result.found && result.path.length > 1) {
   const pts = result.path.map(function (pt) {
    return (ox + pt[0] * step + 21) + ',' + (oy + pt[1] * step + 19)
   })
   routeMarkup =
    '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#0b7e74" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.82" pointer-events="none"/>' +
    '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#e4fffb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 7" pointer-events="none"/>'
  } else if (showAll && !result.found) {
   routeMarkup =
    '<g pointer-events="none">' +
    '<rect x="116" y="120" width="200" height="44" rx="11" fill="#fff3ea" stroke="#d96426" stroke-width="1.8"/>' +
    '<text x="216" y="147" text-anchor="middle" font-size="14" font-weight="700" fill="#a13f0f">통로 막힘 · 도달 경로 없음</text>' +
    '</g>'
  }

  const legend =
   '<g transform="translate(15 289)" font-size="11" font-weight="600" fill="#465c77">' +
   '<rect x="0" y="0" width="12" height="12" rx="3" fill="#e3f0ff" stroke="#8dbaf2"/>' +
   '<text x="17" y="10">탐색한 칸</text>' +
   '<rect x="82" y="0" width="12" height="12" rx="3" fill="#daf5f0" stroke="#0b7e74"/>' +
   '<text x="99" y="10">최단 경로</text>' +
   '<rect x="166" y="0" width="12" height="12" rx="3" fill="#325073"/>' +
   '<text x="183" y="10">벽 (칸 클릭으로 변경)</text>' +
   '<text x="402" y="10" text-anchor="end" fill="#0d54b8">' + (algo === 'astar' ? '칸 숫자: f (g+h)' : '칸 숫자: g (거리)') + '</text>' +
   '</g>'

  return tiles + routeMarkup + fgMarkers + legend
 }

 function renderAstarFormulaMarkup(algo, astarRes, bfsRes, currentRes, stepLimit) {
  const showAll = stepLimit < 0 || stepLimit >= currentRes.steps.length
  let inspect = null
  if (!showAll && currentRes.steps[stepLimit]) {
   inspect = currentRes.steps[stepLimit].active
  } else if (currentRes.found && currentRes.path.length > 2) {
   const midPt = currentRes.path[Math.floor(currentRes.path.length / 2)]
   const mk = astarKey(midPt[0], midPt[1])
   const sc = currentRes.scores[mk] || { g: 0, h: 0, f: 0 }
   inspect = { c: midPt[0], r: midPt[1], g: sc.g, h: sc.h, f: sc.f }
  } else {
   inspect = { c: ASTAR_START[0], r: ASTAR_START[1], g: 0, h: algo === 'bfs' ? 0 : 8, f: algo === 'bfs' ? 0 : 8 }
  }

  const maxScore = 14
  const gW = Math.min(126, Math.round((inspect.g / maxScore) * 126))
  const hW = Math.min(126, Math.round((inspect.h / maxScore) * 126))
  const totalCells = ASTAR_COLS * ASTAR_ROWS
  const aCount = astarRes.explored.length
  const bCount = bfsRes.explored.length
  const aBar = Math.max(18, Math.round((aCount / totalCells) * 214))
  const bBar = Math.max(18, Math.round((bCount / totalCells) * 214))
  const diff = bCount - aCount

  return [
   '<rect x="0" y="0" width="300" height="312" fill="#f7fbff"/>',
   // 상단 공식 카드
   '<rect x="14" y="14" width="272" height="76" rx="11" fill="#ffffff" stroke="#d8e5f3" stroke-width="1.2"/>',
   '<text x="26" y="34" font-size="12.5" font-weight="700" fill="#182c49">탐색 우선순위 점수</text>',
   '<rect x="206" y="20" width="68" height="21" rx="999" fill="' + (algo === 'astar' ? '#e6f1ff' : '#edf2f8') + '"/>',
   '<text x="240" y="34.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (algo === 'astar' ? '#0d54b8' : '#405673') + '">' + (algo === 'astar' ? 'f = g + h' : 'g만 사용') + '</text>',
   '<text x="26" y="56" font-size="11.5" font-weight="600" fill="#0d54b8">g: 출발에서 온 거리</text>',
   '<text x="150" y="56" font-size="11.5" font-weight="600" fill="' + (algo === 'astar' ? '#096f66' : '#65778f') + '">h: 목표까지 예상 거리</text>',
   '<text x="26" y="76" font-size="11.2" font-weight="500" fill="#485d78">' + (algo === 'astar' ? '합계 f가 작은 칸부터 골라 목표 쪽으로 집중합니다.' : 'BFS(너비 우선 탐색)는 h 없이 사방으로 펼칩니다.') + '</text>',

   // 중단 현재 칸 점수 분해 (막대와 숫자를 한 줄에 깔끔하게 정렬)
   '<rect x="14" y="102" width="272" height="98" rx="11" fill="#ffffff" stroke="#d8e5f3" stroke-width="1.2"/>',
   '<text x="26" y="124" font-size="12.5" font-weight="700" fill="#182c49">확인 중인 칸 (' + (inspect.c + 1) + ', ' + (inspect.r + 1) + ')</text>',
   '<text x="274" y="124" text-anchor="end" font-size="12.5" font-weight="700" fill="#0d54b8">f = ' + inspect.f + '</text>',
   '<text x="26" y="152" font-size="11.5" font-weight="600" fill="#3a4f6b">g (온 거리)</text>',
   '<rect x="104" y="141" width="124" height="13" rx="6.5" fill="#edf3fa"/>',
   '<rect x="104" y="141" width="' + Math.max(8, gW) + '" height="13" rx="6.5" fill="#196ee8"/>',
   '<text x="274" y="152" text-anchor="end" font-size="11.5" font-weight="700" fill="#0d54b8">' + inspect.g + '칸</text>',
   '<text x="26" y="182" font-size="11.5" font-weight="600" fill="#3a4f6b">h (남은 예상)</text>',
   '<rect x="104" y="171" width="124" height="13" rx="6.5" fill="#edf3fa"/>',
   '<rect x="104" y="171" width="' + (algo === 'astar' ? Math.max(8, hW) : 0) + '" height="13" rx="6.5" fill="#0d8a7e"/>',
   '<text x="274" y="182" text-anchor="end" font-size="11.5" font-weight="700" fill="' + (algo === 'astar' ? '#086c63' : '#5e718a') + '">' + (algo === 'astar' ? inspect.h + '칸' : '미사용') + '</text>',

   // 하단 같은 지도 A* vs BFS 실시간 비교
   '<rect x="14" y="212" width="272" height="88" rx="11" fill="#ffffff" stroke="#d8e5f3" stroke-width="1.2"/>',
   '<text x="26" y="233" font-size="12.5" font-weight="700" fill="#182c49">같은 지도 탐색 칸 수 비교</text>',
   '<text x="274" y="233" text-anchor="end" font-size="11.5" font-weight="700" fill="' + (diff > 0 ? '#086c63' : '#485d78') + '">' + (diff > 0 ? 'A*가 ' + diff + '칸 절약' : '동일 탐색') + '</text>',
   '<text x="26" y="257" font-size="11.5" font-weight="700" fill="#0d54b8">A*</text>',
   '<rect x="58" y="246" width="216" height="15" rx="7.5" fill="#edf3fa"/>',
   '<rect x="58" y="246" width="' + aBar + '" height="15" rx="7.5" fill="' + (algo === 'astar' ? '#196ee8' : '#7baef2') + '"/>',
   '<text x="268" y="258" text-anchor="end" font-size="11" font-weight="700" fill="' + (aBar > 175 ? '#ffffff' : '#183863') + '">' + aCount + '칸</text>',
   '<text x="26" y="284" font-size="11.5" font-weight="700" fill="#465c77">BFS</text>',
   '<rect x="58" y="273" width="216" height="15" rx="7.5" fill="#edf3fa"/>',
   '<rect x="58" y="273" width="' + bBar + '" height="15" rx="7.5" fill="' + (algo === 'bfs' ? '#496588' : '#9ab0ca') + '"/>',
   '<text x="268" y="285" text-anchor="end" font-size="11" font-weight="700" fill="' + (bBar > 175 ? '#ffffff' : '#2a3e59') + '">' + bCount + '칸</text>'
  ].join('')
 }

 function astarNote(algo, astarRes, bfsRes, currentRes, playing) {
  if (playing) {
   return algo === 'astar'
    ? 'A*(에이스타)가 온 거리(g)와 목표 예상 거리(h)를 합쳐 목표 쪽 칸부터 차례로 확인합니다.'
    : 'BFS(너비 우선 탐색)가 방향 추정 없이 출발 주변 칸부터 사방으로 고르게 확인합니다.'
  }
  if (!currentRes.found) {
   return '목표까지 이어지는 길이 없습니다. 벽을 한 칸씩 지우면 어느 지점에서 길이 열리는지 확인할 수 있습니다.'
  }
  const saved = bfsRes.explored.length - astarRes.explored.length
  if (algo === 'astar') {
   return '두 방식 모두 최단 거리는 ' + (currentRes.path.length - 1) + '칸입니다. ' + (saved > 0 ? 'A*는 목표까지 남은 거리도 계산해 BFS보다 ' + saved + '칸 덜 살폈습니다.' : saved === 0 ? '이 지도에서는 살펴본 칸 수도 같습니다.' : '이 지도에서는 BFS가 ' + (-saved) + '칸 덜 살폈습니다.')
  }
  return 'BFS(너비 우선 탐색)는 예상 거리(h)를 쓰지 않아 반대쪽 빈 칸까지 ' + currentRes.explored.length + '칸을 고르게 훑은 뒤 최단 ' + (currentRes.path.length - 1) + '칸 경로를 찾습니다.'
 }

 function buildAstarHTML() {
  const walls = new Set(ASTAR_DEFAULT_WALLS)
  const aRes = solveGrid(walls, 'astar')
  const bRes = solveGrid(walls, 'bfs')
  return [
   '<figure class="principle" data-id="astar">',
   '<div class="pxc-inner">',
   '<div class="pxc-head">',
   '<div class="pxc-title"><span class="pxc-badge">' + ico('astar') + '</span><div class="pxc-title-text"><strong>A* 길 찾기와 탐색 범위 비교</strong><span>예상 거리(h) 반영 여부와 벽 배치에 따른 경로 변화</span></div></div>',
   '<div class="pxc-tabs" role="group" aria-label="길 찾기 방식 선택">',
   tabButtons('data-astar-algo', [['astar', 'A* (예상 거리 반영)'], ['bfs', 'BFS (너비 우선 탐색)']], 'astar'),
   '</div>',
   '</div>',

   '<div class="pxc-toolbar">',
   '<div class="pxc-actions">',
   '<button type="button" data-kind="teal" data-astar-act="play">' + ico('play') + '<span>탐색 재생</span></button>',
   '<button type="button" data-astar-act="block">' + ico('wall') + '<span>위 통로 막기</span></button>',
   '<button type="button" data-astar-act="clear"><span>벽 비우기</span></button>',
   '<button type="button" data-astar-act="reset">' + ico('reset') + '<span>처음으로</span></button>',
   '</div>',
   '<span class="pxc-hint">격자 칸을 눌러 벽을 직접 놓거나 지울 수 있습니다.</span>',
   '</div>',

   '<div class="pxc-stage">',
   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">9×6 격자 지도 · 4방향 이동</span><span class="pxc-tag" data-pxc-field="gridTag" data-pxc-tone="gridTag">A* · ' + aRes.explored.length + '칸 탐색</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 432 312" role="group" aria-label="A* 길 찾기 9곱하기6 격자 지도. 빈 칸이나 벽 칸을 눌러 장애물을 바꿀 수 있습니다.">',
   '<defs>',
   '<linearGradient id="pxc-as-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4e6e94"/><stop offset="100%" stop-color="#314c6e"/></linearGradient>',
   '<linearGradient id="pxc-as-start" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2b84f5"/><stop offset="100%" stop-color="#0f57bf"/></linearGradient>',
   '<linearGradient id="pxc-as-goal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ef8a3a"/><stop offset="100%" stop-color="#cc5218"/></linearGradient>',
   '</defs>',
   '<rect x="0" y="0" width="432" height="312" fill="#f6fafe"/>',
   '<g data-astar-grid>' + renderAstarGridMarkup(walls, 'astar', aRes, -1) + '</g>',
   '</svg>',
   '</div>',

   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">점수 계산 (f = g + h)</span><span class="pxc-tag" data-tone="teal" data-pxc-field="formulaTag" data-pxc-tone="formulaTag">최단 ' + (aRes.path.length - 1) + '칸</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 300 312" role="img" aria-label="출발 거리 g와 목표 예상 거리 h의 합계 f와 A* 대 BFS 탐색 칸 수 비교">',
   '<g data-astar-formula>' + renderAstarFormulaMarkup('astar', aRes, bRes, aRes, -1) + '</g>',
   '</svg>',
   '</div>',
   '</div>',

   '<dl class="pxc-metrics">',
   '<div class="pxc-card" data-tone="accent" data-pxc-tone="mExplored"><dt>탐색한 칸 수</dt><dd data-pxc-field="explored">' + aRes.explored.length + '칸</dd><dd class="pxc-sub" data-pxc-field="exploredSub">BFS는 같은 지도에서 ' + bRes.explored.length + '칸 탐색합니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mPath"><dt>최단 경로 길이</dt><dd data-pxc-field="pathLen">' + (aRes.path.length - 1) + '칸</dd><dd class="pxc-sub" data-pxc-field="pathSub">상하좌우 4방향 기준 최단 이동입니다</dd></div>',
   '<div class="pxc-card"><dt>선택 기준</dt><dd data-pxc-field="rule">f = g + h</dd><dd class="pxc-sub" data-pxc-field="ruleSub">g(온 거리)와 h(목표 예상 거리) 합산</dd></div>',
   '</dl>',

   '<p class="pxc-note" aria-live="polite" data-pxc-field="note" data-pxc-tone="note">' + astarNote('astar', aRes, bRes, aRes, false) + '</p>',
   '<figcaption>' + CAPTION_BASE + ' · 목표까지 가로와 세로의 칸 수를 더한 값을 맨해튼 거리라고 합니다.</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function mountAstar(host) {
  let algo = 'astar'
  let walls = new Set(ASTAR_DEFAULT_WALLS)
  let playing = false
  let stepIdx = -1
  let lastTick = 0
  let aRes = solveGrid(walls, 'astar')
  let bRes = solveGrid(walls, 'bfs')

  const gridSlot = host.querySelector('[data-astar-grid]')
  const formulaSlot = host.querySelector('[data-astar-formula]')
  const playBtn = host.querySelector('[data-astar-act="play"]')
  const blockBtn = host.querySelector('[data-astar-act="block"]')

  const life = createLifecycle(host, function () {
   if (playing) stopPlay(false)
  })

  function recompute() {
   aRes = solveGrid(walls, 'astar')
   bRes = solveGrid(walls, 'bfs')
  }

  function currentRes() {
   return algo === 'astar' ? aRes : bRes
  }

  function draw(focusKey) {
   const res = currentRes()
   const activeCell = focusKey || (document.activeElement && host.contains(document.activeElement) ? document.activeElement.getAttribute('data-astar-cell') : null)
   gridSlot.innerHTML = renderAstarGridMarkup(walls, algo, res, playing ? stepIdx : -1)
   formulaSlot.innerHTML = renderAstarFormulaMarkup(algo, aRes, bRes, res, playing ? stepIdx : -1)
   if (activeCell) {
    const restore = gridSlot.querySelector('[data-astar-cell="' + activeCell + '"]')
    if (restore && typeof restore.focus === 'function') restore.focus({ preventScroll: true })
   }
   setPressed(host, 'data-astar-algo', algo)

   const shownCount = playing && res.steps[stepIdx] ? res.steps[stepIdx].closed.length : res.explored.length
   const algoLabel = algo === 'astar' ? 'A*' : 'BFS'
   setField(host, 'gridTag', algoLabel + ' · ' + shownCount + '칸 탐색')
   setTone(host, 'gridTag', algo === 'astar' ? '' : 'slate')
   setField(host, 'formulaTag', res.found ? ('최단 ' + (res.path.length - 1) + '칸') : '경로 없음')
   setTone(host, 'formulaTag', res.found ? 'teal' : 'warm')

   setField(host, 'explored', shownCount + '칸')
   setField(host, 'exploredSub', algo === 'astar'
    ? 'BFS는 같은 지도에서 ' + bRes.explored.length + '칸 탐색합니다'
    : 'A*는 같은 지도에서 ' + aRes.explored.length + '칸만 탐색합니다')
   setTone(host, 'mExplored', algo === 'astar' ? 'accent' : 'warm')

   setField(host, 'pathLen', res.found ? ((res.path.length - 1) + '칸') : '도달 불가')
   setField(host, 'pathSub', res.found ? '상하좌우 4방향 기준 최단 이동입니다' : '벽에 막혀 출발과 목표가 끊겼습니다')
   setTone(host, 'mPath', res.found ? 'teal' : 'warm')

   setField(host, 'rule', algo === 'astar' ? 'f = g + h' : 'g (거리만 사용)')
   setField(host, 'ruleSub', algo === 'astar' ? 'g(온 거리)와 h(목표 예상 거리) 합산' : 'BFS(너비 우선 탐색) · 방향 추정 없음')

   setField(host, 'note', astarNote(algo, aRes, bRes, res, playing))
   setTone(host, 'note', res.found ? (algo === 'astar' ? '' : 'teal') : 'warm')

   setButtonLabel(playBtn, playing ? 'pause' : 'play', playing ? '정지' : '탐색 재생')
   if (blockBtn) {
    const blockedTop = walls.has('4,0')
    setButtonLabel(blockBtn, 'wall', blockedTop ? '위 통로 열기' : '위 통로 막기')
   }
  }

  function stopPlay(showSolved) {
   playing = false
   life.cancelFrame()
   if (showSolved) stepIdx = -1
   draw()
  }

  function tick(now) {
   if (!playing || life.isDisposed()) return
   const res = currentRes()
   if (now - lastTick >= 135) {
    lastTick = now
    stepIdx += 1
    if (stepIdx >= res.steps.length) {
     stopPlay(true)
     return
    }
    draw()
   }
   life.scheduleFrame(tick)
  }

  function toggleCell(cellKey) {
   if (!cellKey || cellKey === astarKey(ASTAR_START[0], ASTAR_START[1]) || cellKey === astarKey(ASTAR_GOAL[0], ASTAR_GOAL[1])) return
   if (playing) { playing = false; life.cancelFrame() }
   stepIdx = -1
   if (walls.has(cellKey)) walls.delete(cellKey)
   else walls.add(cellKey)
   recompute()
   draw()
  }

  life.addEvent(host, 'click', function (e) {
   const algoBtn = e.target.closest('[data-astar-algo]')
   if (algoBtn && host.contains(algoBtn)) {
    const next = algoBtn.getAttribute('data-astar-algo')
    if (next && next !== algo) {
     algo = next
     playing = false
     life.cancelFrame()
     stepIdx = -1
     draw()
    }
    return
   }
   const actBtn = e.target.closest('[data-astar-act]')
   if (actBtn && host.contains(actBtn)) {
    const act = actBtn.getAttribute('data-astar-act')
    if (act === 'play') {
     if (playing) {
      stopPlay(false)
     } else {
      playing = true
      stepIdx = 0
      lastTick = performance.now()
      draw()
      life.scheduleFrame(tick)
     }
    } else if (act === 'block') {
     playing = false; life.cancelFrame(); stepIdx = -1
     if (walls.has('4,0')) walls.delete('4,0')
     else walls.add('4,0')
     recompute(); draw()
    } else if (act === 'clear') {
     playing = false; life.cancelFrame(); stepIdx = -1
     walls.clear()
     recompute(); draw()
    } else if (act === 'reset') {
     playing = false; life.cancelFrame(); stepIdx = -1
     walls = new Set(ASTAR_DEFAULT_WALLS)
     recompute(); draw()
    }
    return
   }
   const cell = e.target.closest('[data-astar-cell]')
   if (cell && host.contains(cell)) {
    toggleCell(cell.getAttribute('data-astar-cell'))
   }
  })

  life.addEvent(host, 'keydown', function (e) {
   const cell = e.target.closest('[data-astar-cell]')
   if (!cell || !host.contains(cell)) return
   const curKey = cell.getAttribute('data-astar-cell')
   if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    toggleCell(curKey)
    return
   }
   const move = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
   if (move && curKey) {
    e.preventDefault()
    const parts = curKey.split(',')
    let nc = +parts[0] + move[0]
    let nr = +parts[1] + move[1]
    while (nc >= 0 && nc < ASTAR_COLS && nr >= 0 && nr < ASTAR_ROWS) {
     const nextEl = gridSlot.querySelector('[data-astar-cell="' + nc + ',' + nr + '"]')
     if (nextEl) { nextEl.focus({ preventScroll: true }); break }
     nc += move[0]; nr += move[1]
    }
   }
  })

  draw()
  return life.cleanup
 }

 /* =========================================================================
    2. 오브젝트 풀 (pool) — 풀 재사용 vs 매번 생성·삭제 vs 초기화 누락 버그
    ========================================================================= */
 const POOL_SLOTS = 6

 function createPoolState(mode) {
  const slots = []
  for (let i = 0; i < POOL_SLOTS; i++) {
   slots.push({ id: i + 1, active: false, x: 76, y: 138, vx: 215, vy: 0, hit: false, dirty: false })
  }
  const st = {
   mode: mode,
   slots: slots,
   freeItems: [],
   nextId: mode === 'nopool' ? 1 : POOL_SLOTS + 1,
   created: mode === 'nopool' ? 0 : POOL_SLOTS,
   reused: 0,
   garbage: 0,
   gcCount: 0,
   gcFlash: 0,
   dirtyShots: 0
  }

  // 초기 정지 상태부터 전후 차이를 한눈에 볼 수 있는 실제 스냅샷 구성
  if (mode === 'clean') {
   st.reused = 4
   st.slots[0].active = true; st.slots[0].x = 294; st.slots[0].y = 178; st.slots[0].vy = 92; st.slots[0].hit = true
   st.slots[1].active = true; st.slots[1].x = 152; st.slots[1].y = 138; st.slots[1].vy = 0; st.slots[1].hit = false
  } else if (mode === 'nopool') {
   st.created = 9
   st.nextId = 10
   st.garbage = 4
   st.gcCount = 1
   st.freeItems = [
    { id: 8, x: 294, y: 178, vx: 215, vy: 92, hit: true, dirty: false },
    { id: 9, x: 152, y: 138, vx: 215, vy: 0, hit: false, dirty: false }
   ]
  } else if (mode === 'dirty') {
   st.reused = 4
   st.dirtyShots = 2
   st.slots[0].active = true; st.slots[0].x = 166; st.slots[0].y = 186; st.slots[0].vy = 92; st.slots[0].hit = true; st.slots[0].dirty = true
   st.slots[1].active = true; st.slots[1].x = 286; st.slots[1].y = 222; st.slots[1].vy = 92; st.slots[1].hit = true; st.slots[1].dirty = true
   st.slots[2].vy = 92; st.slots[2].hit = true; st.slots[2].dirty = true
   st.slots[3].vy = 92; st.slots[3].hit = true; st.slots[3].dirty = true
  }
  return st
 }

 function poolLaunchOne(st) {
  if (st.mode === 'nopool') {
   st.created += 1
   st.freeItems.push({ id: st.nextId++, x: 76, y: 138, vx: 215, vy: 0, hit: false, dirty: false })
   return true
  }
  let chosen = null
  for (let i = 0; i < st.slots.length; i++) {
   if (!st.slots[i].active) { chosen = st.slots[i]; break }
  }
  if (!chosen) return false
  chosen.active = true
  chosen.x = 76
  chosen.y = 138
  chosen.vx = 215
  st.reused += 1
  if (st.mode === 'clean') {
   chosen.vy = 0
   chosen.hit = false
   chosen.dirty = false
  } else {
   // 초기화 누락: 이전 vy와 hit 상태를 지우지 않고 그대로 재사용합니다
   if (chosen.hit || chosen.vy !== 0) {
    chosen.dirty = true
    st.dirtyShots += 1
   }
  }
  return true
 }

 function poolStep(st, dt) {
  if (st.gcFlash > 0) st.gcFlash = Math.max(0, st.gcFlash - dt)
  const list = st.mode === 'nopool' ? st.freeItems : st.slots.filter(function (s) { return s.active })
  const keepFree = []
  for (let i = 0; i < list.length; i++) {
   const p = list[i]
   p.x += p.vx * dt
   p.y += p.vy * dt
   // 중앙 경사 반사판(x: 204..228, y: 112..164) 충돌 판정
   if (!p.hit && p.x >= 202 && p.x <= 230 && p.y >= 112 && p.y <= 164) {
    p.hit = true
    p.vy = 92
   }
   const out = p.x > 362 || p.y > 252 || p.y < 26
   if (out) {
    if (st.mode === 'nopool') {
     st.garbage += 1
     if (st.garbage >= 6) {
      st.garbage = 0
      st.gcCount += 1
      st.gcFlash = 0.65
     }
    } else {
     p.active = false
     if (st.mode === 'clean') {
      p.vy = 0
      p.hit = false
      p.dirty = false
     } else {
      p.dirty = p.hit || p.vy !== 0
     }
    }
   } else if (st.mode === 'nopool') {
    keepFree.push(p)
   }
  }
  if (st.mode === 'nopool') st.freeItems = keepFree
 }

 function renderPoolArenaMarkup(st) {
  const active = st.mode === 'nopool' ? st.freeItems : st.slots.filter(function (s) { return s.active })
  let bullets = ''
  for (let i = 0; i < active.length; i++) {
   const b = active[i]
   const fill = b.dirty ? '#d9581a' : (b.hit ? '#0d8a7e' : '#196ee8')
   const ring = b.dirty ? '#ffd9c2' : (b.hit ? '#c8f4ee' : '#cfe3ff')
   bullets +=
    '<g transform="translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ')">' +
    '<circle r="13" fill="' + ring + '" fill-opacity="0.72"/>' +
    '<circle r="9.5" fill="' + fill + '" stroke="#ffffff" stroke-width="1.6"/>' +
    '<text y="3.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ffffff">#' + b.id + '</text>' +
    (b.dirty ? '<text x="14" y="-10" font-size="10" font-weight="700" fill="#a83e0e">이전 방향 남음</text>' : '') +
    '</g>'
  }

  const returnHint = st.mode === 'nopool'
   ? '<path d="M358 228H382" stroke="#c7541c" stroke-width="2" stroke-dasharray="4 3"/><text x="348" y="250" text-anchor="end" font-size="10.5" font-weight="700" fill="#a13f0f">경계 밖 → 객체 폐기</text>'
   : '<path d="M356 214C348 256 250 258 214 252" fill="none" stroke="' + (st.mode === 'clean' ? '#0b8278' : '#c7541c') + '" stroke-width="2" stroke-dasharray="5 3.5" marker-end="url(#' + (st.mode === 'clean' ? 'pxc-pl-arr-teal' : 'pxc-pl-arr-warm') + ')"/><text x="205" y="256" text-anchor="end" font-size="10.5" font-weight="700" fill="' + (st.mode === 'clean' ? '#086b62' : '#a13f0f') + '">' + (st.mode === 'clean' ? '회수 시 속도·충돌 초기화' : '회수 시 이전 상태 미초기화') + '</text>'

  return [
   '<rect x="0" y="0" width="392" height="272" fill="#f5fafe"/>',
   // 배경 안내선
   '<line x1="76" y1="138" x2="352" y2="138" stroke="#c8daf0" stroke-width="1.5" stroke-dasharray="5 4"/>',
   '<line x1="76" y1="138" x2="296" y2="230" stroke="' + (st.mode === 'dirty' ? '#ebaa84' : '#e1ebf6') + '" stroke-width="1.3" stroke-dasharray="4 4"/>',
   // 오른쪽 회수/폐기 경계선
   '<rect x="352" y="16" width="26" height="218" rx="7" fill="' + (st.mode === 'nopool' ? '#fff0e6' : '#e6f6f4') + '" stroke="' + (st.mode === 'nopool' ? '#e7ad89' : '#9ed9d1') + '"/>',
   '<text x="365" y="125" text-anchor="middle" font-size="11" font-weight="700" fill="' + (st.mode === 'nopool' ? '#a13f0f' : '#08655d') + '" transform="rotate(90 365 125)">' + (st.mode === 'nopool' ? '화면 밖 폐기선' : '화면 밖 회수선') + '</text>',
   // 중앙 경사 반사판
   '<g transform="translate(216 138)">',
   '<line x1="-14" y1="-22" x2="14" y2="22" stroke="#0b7d72" stroke-width="7" stroke-linecap="round"/>',
   '<line x1="-14" y1="-22" x2="14" y2="22" stroke="#85e0d6" stroke-width="2" stroke-linecap="round"/>',
   '<text x="0" y="-31" text-anchor="middle" font-size="10.5" font-weight="700" fill="#086159">경사 표적 (방향 꺾임)</text>',
   '</g>',
   // 왼쪽 발사기
   '<g transform="translate(18 112)">',
   '<rect x="0" y="6" width="44" height="40" rx="10" fill="url(#pxc-pl-turret)" stroke="#0f4fa8" stroke-width="1.4"/>',
   '<rect x="38" y="17" width="22" height="18" rx="4" fill="#2c7be8" stroke="#0f4fa8" stroke-width="1.2"/>',
   '<circle cx="22" cy="26" r="8" fill="#e6f2ff" fill-opacity="0.9"/>',
   '<text x="22" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="#213c60">발사기</text>',
   '</g>',
   bullets,
   returnHint,
   st.gcFlash > 0
    ? '<rect x="108" y="16" width="184" height="28" rx="8" fill="#fff0e4" stroke="#d9581a" stroke-width="1.6"/><text x="200" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#a13f0f">모형에서 메모리 정리 중</text>'
    : ''
  ].join('')
 }

 function renderPoolMemoryMarkup(st) {
  if (st.mode === 'nopool') {
   let trash = ''
   for (let i = 0; i < 6; i++) {
    const filled = i < st.garbage
    const bx = 26 + i * 44
    trash +=
     '<rect x="' + bx + '" y="166" width="36" height="32" rx="7" fill="' + (filled ? '#ffe3cf' : '#f1f5fa') + '" stroke="' + (filled ? '#dc7941' : '#d2dfee') + '" stroke-width="1.3"/>' +
     '<text x="' + (bx + 18) + '" y="186" text-anchor="middle" font-size="11" font-weight="700" fill="' + (filled ? '#a13f0f' : '#6c8099') + '">' + (filled ? '폐기' : '비움') + '</text>'
   }
   return [
    '<rect x="0" y="0" width="316" height="272" fill="#f7fbff"/>',
    '<rect x="14" y="14" width="288" height="108" rx="11" fill="#ffffff" stroke="#d9e5f2"/>',
    '<text x="26" y="36" font-size="12.5" font-weight="700" fill="#182c49">새 객체 누적 생성 (재사용 없음)</text>',
    '<text x="26" y="68" font-size="24" font-weight="700" fill="#a84110">누적 ' + st.created + '개 생성</text>',
    '<text x="26" y="92" font-size="11.5" font-weight="500" fill="#495e79">발사할 때마다 새 메모리를 할당하고 번호를 늘립니다.</text>',
    '<text x="26" y="110" font-size="11.5" font-weight="600" fill="#0d54b8">현재 비행 중: ' + st.freeItems.length + '개 · 다음 번호: #' + st.nextId + '</text>',

    '<rect x="14" y="134" width="288" height="124" rx="11" fill="#ffffff" stroke="' + (st.gcFlash > 0 ? '#d9581a' : '#d9e5f2') + '" stroke-width="' + (st.gcFlash > 0 ? '2' : '1') + '"/>',
    '<text x="26" y="156" font-size="12.5" font-weight="700" fill="#182c49">폐기 대기 메모리 (' + st.garbage + ' / 6)</text>',
    '<text x="290" y="156" text-anchor="end" font-size="11.5" font-weight="700" fill="#a13f0f">GC ' + st.gcCount + '회</text>',
    trash,
    '<text x="26" y="220" font-size="11.5" font-weight="600" fill="#465c77">이 모형은 6개마다 메모리를 정리합니다.</text>',
    '<text x="26" y="236" font-size="11.5" font-weight="600" fill="#465c77">실제 정리 시점은 실행 환경마다 다릅니다.</text>'
   ].join('')
  }

  let cards = ''
  for (let i = 0; i < POOL_SLOTS; i++) {
   const s = st.slots[i]
   const col = i % 2
   const row = Math.floor(i / 2)
   const x = 16 + col * 146
   const y = 46 + row * 70
   const isDirty = st.mode === 'dirty' && (s.dirty || s.hit || s.vy !== 0)
   const bg = isDirty ? '#fff3ea' : (s.active ? '#ebf3ff' : '#f4fbfa')
   const bd = isDirty ? '#dc7237' : (s.active ? '#5394ee' : '#96d2cb')
   const stateTxt = isDirty ? (s.active ? '오류 비행 ⚠' : '잔여 남음 ⚠') : (s.active ? '사용 중 ▶' : '대기 ○')
   const stateClr = isDirty ? '#a13f0f' : (s.active ? '#0d54b8' : '#08665e')
   const vecTxt = isDirty ? '방향 ↘ (이전 충돌)' : '방향 → (초기화됨)'
   cards +=
    '<rect x="' + x + '" y="' + y + '" width="138" height="60" rx="10" fill="' + bg + '" stroke="' + bd + '" stroke-width="1.3"/>' +
    '<text x="' + (x + 10) + '" y="' + (y + 21) + '" font-size="13" font-weight="700" fill="#182c49">슬롯 #' + s.id + '</text>' +
    '<text x="' + (x + 128) + '" y="' + (y + 21) + '" text-anchor="end" font-size="11" font-weight="700" fill="' + stateClr + '">' + stateTxt + '</text>' +
    '<text x="' + (x + 10) + '" y="' + (y + 43) + '" font-size="11" font-weight="600" fill="' + (isDirty ? '#a13f0f' : '#4a5f7a') + '">' + vecTxt + '</text>'
  }

  return [
   '<rect x="0" y="0" width="316" height="272" fill="#f7fbff"/>',
   '<text x="16" y="30" font-size="12.5" font-weight="700" fill="#182c49">미리 만든 풀 슬롯 6개 (고정 재사용)</text>',
   '<text x="300" y="30" text-anchor="end" font-size="11.5" font-weight="700" fill="' + (st.mode === 'clean' ? '#086b62' : '#a13f0f') + '">' + (st.mode === 'clean' ? 'GC 0회' : '초기화 빠짐') + '</text>',
   cards
  ].join('')
 }

 function poolNote(st) {
  if (st.mode === 'clean') {
   return '여섯 발을 미리 만들어 돌려 씁니다. 다시 쓸 때 방향과 충돌 기록을 지워야 다음 발도 곧게 나갑니다. GC는 쓰지 않는 메모리를 회수하는 과정입니다.'
  }
  if (st.mode === 'nopool') {
   return '발사할 때마다 새 객체를 만들고 경계 밖에서 버립니다. 폐기 메모리가 쌓여 GC(가비지 컬렉션)가 반복되면 게임 화면이 순간적으로 끊길 수 있습니다.'
  }
  return '풀에서 꺼낼 때 이전 방향과 충돌 상태를 초기화하지 않은 상태입니다. 직전에 꺾인 슬롯을 다시 쓰면 발사 직후부터 엉뚱한 아래쪽으로 날아갑니다.'
 }

 function buildPoolHTML() {
  const st = createPoolState('clean')
  return [
   '<figure class="principle" data-id="pool">',
   '<div class="pxc-inner">',
   '<div class="pxc-head">',
   '<div class="pxc-title"><span class="pxc-badge">' + ico('pool') + '</span><div class="pxc-title-text"><strong>오브젝트 풀과 초기화 검증</strong><span>매번 생성·삭제, 풀 재사용, 초기화 누락 오류의 차이</span></div></div>',
   '<div class="pxc-tabs" role="group" aria-label="객체 관리 방식 선택">',
   tabButtons('data-pool-mode', [['clean', '풀 재사용 (정상)'], ['nopool', '매번 생성·삭제'], ['dirty', '초기화 누락 (오류)']], 'clean'),
   '</div>',
   '</div>',

   '<div class="pxc-toolbar">',
   '<div class="pxc-actions">',
   '<button type="button" data-kind="primary" data-pool-act="fire">' + ico('step') + '<span>1발 발사</span></button>',
   '<button type="button" data-kind="teal" data-pool-act="play">' + ico('play') + '<span>연속 발사</span></button>',
   '<button type="button" data-pool-act="reset">' + ico('reset') + '<span>처음으로</span></button>',
   '</div>',
   '<span class="pxc-hint">표적에 닿아 꺾인 공이 회수된 뒤 다음 발사에서 어떻게 달라지는지 확인합니다.</span>',
   '</div>',

   '<div class="pxc-stage">',
   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">발사 무대 · 경사 표적 통과</span><span class="pxc-tag" data-tone="teal" data-pxc-field="arenaTag" data-pxc-tone="arenaTag">풀 재사용 정상</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 392 272" role="img" aria-label="왼쪽 발사기에서 나간 공이 중앙 경사 표적에 부딪힌 뒤 오른쪽 경계에서 회수되거나 폐기되는 장면">',
   '<defs>',
   '<linearGradient id="pxc-pl-turret" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2c84f0"/><stop offset="100%" stop-color="#1154b8"/></linearGradient>',
   '<marker id="pxc-pl-arr-teal" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L9 5L1 9Z" fill="#0b8278"/></marker>',
   '<marker id="pxc-pl-arr-warm" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L9 5L1 9Z" fill="#c7541c"/></marker>',
   '</defs>',
   '<g data-pool-arena>' + renderPoolArenaMarkup(st) + '</g>',
   '</svg>',
   '</div>',

   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">슬롯 · 메모리 상태</span><span class="pxc-tag" data-pxc-field="memTag" data-pxc-tone="memTag">6개 고정</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 316 272" role="img" aria-label="6개 풀 슬롯의 사용 중, 대기, 초기화 상태 또는 누적 생성과 폐기 대기량">',
   '<g data-pool-mem>' + renderPoolMemoryMarkup(st) + '</g>',
   '</svg>',
   '</div>',
   '</div>',

   '<dl class="pxc-metrics">',
   '<div class="pxc-card" data-tone="accent" data-pxc-tone="mCreated"><dt>누적 객체 생성</dt><dd data-pxc-field="created">6개 고정</dd><dd class="pxc-sub" data-pxc-field="createdSub">처음 6개만 만들어 재사용합니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mReuse"><dt>재사용 / GC(정리)</dt><dd data-pxc-field="reuse">재사용 4회 · GC 0회</dd><dd class="pxc-sub" data-pxc-field="reuseSub">불필요한 메모리 정리가 없습니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mReset"><dt>초기화 상태</dt><dd data-pxc-field="resetState">정상 초기화</dd><dd class="pxc-sub" data-pxc-field="resetSub">속도와 충돌 기록을 매번 비웁니다</dd></div>',
   '</dl>',

   '<p class="pxc-note" aria-live="polite" data-pxc-field="note" data-pxc-tone="note">' + poolNote(st) + '</p>',
   '<figcaption>' + CAPTION_BASE + ' · 정리 횟수와 멈춤은 원리를 설명하기 위해 정한 값입니다. 기기의 성능을 측정하지 않습니다.</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function mountPool(host) {
  let st = createPoolState('clean')
  let continuous = false
  let animating = false
  let lastNow = 0
  let fireCooldown = 0

  const arenaSlot = host.querySelector('[data-pool-arena]')
  const memSlot = host.querySelector('[data-pool-mem]')
  const playBtn = host.querySelector('[data-pool-act="play"]')

  const life = createLifecycle(host, function () {
   if (continuous || animating) stopAll()
  })

  function hasActive() {
   if (st.mode === 'nopool') return st.freeItems.length > 0 || st.gcFlash > 0
   return st.slots.some(function (s) { return s.active })
  }

  function draw() {
   arenaSlot.innerHTML = renderPoolArenaMarkup(st)
   memSlot.innerHTML = renderPoolMemoryMarkup(st)
   setPressed(host, 'data-pool-mode', st.mode)

   if (st.mode === 'clean') {
    setField(host, 'arenaTag', '풀 재사용 정상')
    setTone(host, 'arenaTag', 'teal')
    setField(host, 'memTag', '6개 고정')
    setTone(host, 'memTag', '')
    setField(host, 'created', '6개 고정')
    setField(host, 'createdSub', '처음 6개만 만들어 재사용합니다')
    setTone(host, 'mCreated', 'accent')
    setField(host, 'reuse', '재사용 ' + st.reused + '회 · GC 0회')
    setField(host, 'reuseSub', '폐기 객체 없이 메모리가 안정적입니다')
    setTone(host, 'mReuse', 'teal')
    setField(host, 'resetState', '정상 초기화')
    setField(host, 'resetSub', '속도와 충돌 기록을 매번 비웁니다')
    setTone(host, 'mReset', 'teal')
    setTone(host, 'note', 'teal')
   } else if (st.mode === 'nopool') {
    setField(host, 'arenaTag', '매번 새 객체 생성')
    setTone(host, 'arenaTag', 'warm')
    setField(host, 'memTag', '폐기 대기 ' + st.garbage + '/6')
    setTone(host, 'memTag', 'warm')
    setField(host, 'created', st.created + '개 (계속 증가)')
    setField(host, 'createdSub', '발사할 때마다 메모리를 새로 잡습니다')
    setTone(host, 'mCreated', 'warm')
    setField(host, 'reuse', '재사용 0회 · GC ' + st.gcCount + '회')
    setField(host, 'reuseSub', 'GC(가비지 컬렉션) 정리가 반복됩니다')
    setTone(host, 'mReuse', 'warm')
    setField(host, 'resetState', '새 객체 초기화')
    setField(host, 'resetSub', '오류는 없지만 할당 부담이 쌓입니다')
    setTone(host, 'mReset', '')
    setTone(host, 'note', 'warm')
   } else {
    setField(host, 'arenaTag', '이전 방향이 남았습니다')
    setTone(host, 'arenaTag', 'warm')
    setField(host, 'memTag', '오류 발사 ' + st.dirtyShots + '회')
    setTone(host, 'memTag', 'warm')
    setField(host, 'created', '6개 고정')
    setField(host, 'createdSub', '생성은 줄었지만 상태 정리가 빠졌습니다')
    setTone(host, 'mCreated', 'accent')
    setField(host, 'reuse', '재사용 ' + st.reused + '회')
    setField(host, 'reuseSub', '이전 충돌 흔적이 다음 발사로 번집니다')
    setTone(host, 'mReuse', 'warm')
    setField(host, 'resetState', '초기화 누락 ⚠')
    setField(host, 'resetSub', '꺾인 속도(vy)가 그대로 남아 있습니다')
    setTone(host, 'mReset', 'warm')
    setTone(host, 'note', 'warm')
   }
   setField(host, 'note', poolNote(st))
   setButtonLabel(playBtn, continuous ? 'pause' : 'play', continuous ? '정지' : '연속 발사')
  }

  function stopAll() {
   continuous = false
   animating = false
   life.cancelFrame()
   draw()
  }

  function loop(now) {
   if ((!continuous && !animating) || life.isDisposed()) return
   const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000))
   lastNow = now

   if (continuous) {
    fireCooldown -= dt
    if (fireCooldown <= 0) {
     poolLaunchOne(st)
     fireCooldown = 0.44
    }
   }
   poolStep(st, dt)
   draw()

   if (!continuous && !hasActive()) {
    animating = false
    life.cancelFrame()
    return
   }
   life.scheduleFrame(loop)
  }

  function startLoop() {
   lastNow = performance.now()
   animating = true
   life.scheduleFrame(loop)
  }

  life.addEvent(host, 'click', function (e) {
   const mBtn = e.target.closest('[data-pool-mode]')
   if (mBtn && host.contains(mBtn)) {
    const next = mBtn.getAttribute('data-pool-mode')
    if (next && next !== st.mode) {
     continuous = false; animating = false; life.cancelFrame()
     st = createPoolState(next)
     draw()
    }
    return
   }
   const actBtn = e.target.closest('[data-pool-act]')
   if (actBtn && host.contains(actBtn)) {
    const act = actBtn.getAttribute('data-pool-act')
    if (act === 'fire') {
     poolLaunchOne(st)
     draw()
     if (!animating && !continuous) startLoop()
    } else if (act === 'play') {
     if (continuous) {
      stopAll()
     } else {
      continuous = true
      fireCooldown = 0
      draw()
      startLoop()
     }
    } else if (act === 'reset') {
     continuous = false; animating = false; life.cancelFrame()
     st = createPoolState(st.mode)
     draw()
    }
   }
  })

  draw()
  return life.cleanup
 }

 /* =========================================================================
    3. 절차적 생성과 시드 (seed) — 결정론적 PRNG(Mulberry32) + 도달 검증
    ========================================================================= */
 const SEED_COLS = 7
 const SEED_ROWS = 5

 function mulberry32(seed) {
  let a = (seed >>> 0) || 1
  return function () {
   a = (a + 0x6D2B79F5) >>> 0
   let t = Math.imul(a ^ (a >>> 15), 1 | a)
   t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
   return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
 }

 function bfsSeedPath(grid, start, goal) {
  const q = [[start[0], start[1]]]
  const prev = {}
  const sk = start[0] + ',' + start[1]
  const gk = goal[0] + ',' + goal[1]
  prev[sk] = null
  const dirs = [[1, 0], [0, 1], [0, -1], [-1, 0]]
  while (q.length) {
   const cur = q.shift()
   const ck = cur[0] + ',' + cur[1]
   if (ck === gk) {
    const path = []
    let p = gk
    while (p) {
     const sp = p.split(',')
     path.unshift([+sp[0], +sp[1]])
     p = prev[p]
    }
    return path
   }
   for (let i = 0; i < dirs.length; i++) {
    const nc = cur[0] + dirs[i][0]
    const nr = cur[1] + dirs[i][1]
    if (nc < 0 || nc >= SEED_COLS || nr < 0 || nr >= SEED_ROWS) continue
    if (grid[nr][nc] === 'rock') continue
    const nk = nc + ',' + nr
    if (prev[nk] !== undefined) continue
    prev[nk] = ck
    q.push([nc, nr])
   }
  }
  return null
 }

 function generateSeedMap(seedNum, enforceReachable) {
  const rng = mulberry32(seedNum)
  const start = [0, Math.floor(rng() * 3) + 1]
  const exit = [SEED_COLS - 1, Math.floor(rng() * SEED_ROWS)]
  const grid = []
  for (let r = 0; r < SEED_ROWS; r++) {
   const row = []
   for (let c = 0; c < SEED_COLS; c++) {
    const v = rng()
    if ((c === start[0] && r === start[1]) || (c === exit[0] && r === exit[1])) {
     row.push('grass')
    } else if (v < 0.44) {
     row.push('rock')
    } else if (v < 0.60) {
     row.push('water')
    } else {
     row.push('grass')
    }
   }
   grid.push(row)
  }

  let carved = 0
  let path = bfsSeedPath(grid, start, exit)
  if (!path && enforceReachable) {
   // 결정론적 연결 통로 개통 (같은 시드면 항상 같은 칸을 개통합니다)
   let cx = start[0]
   let cy = start[1]
   while (cx !== exit[0] || cy !== exit[1]) {
    const stepX = cx < exit[0] && (cy === exit[1] || rng() < 0.62)
    if (stepX) cx += 1
    else if (cy < exit[1]) cy += 1
    else if (cy > exit[1]) cy -= 1
    if (grid[cy][cx] === 'rock') {
     grid[cy][cx] = 'bridge'
     carved += 1
    }
   }
   path = bfsSeedPath(grid, start, exit)
  }

  // 보물 위치 선정 (도달 가능한 칸 또는 빈 칸 중 결정론적 선택)
  let treasure = [3, 2]
  if (path && path.length > 2) {
   treasure = path[Math.floor(path.length / 2)]
  } else {
   const open = []
   for (let r = 0; r < SEED_ROWS; r++) {
    for (let c = 1; c < SEED_COLS - 1; c++) {
     if (grid[r][c] !== 'rock') open.push([c, r])
    }
   }
   if (open.length) treasure = open[Math.floor(rng() * open.length)]
  }

  return { seed: seedNum, grid: grid, start: start, exit: exit, treasure: treasure, path: path, carved: carved }
 }

 function mapsEqual(a, b) {
  if (a.start[1] !== b.start[1] || a.exit[1] !== b.exit[1]) return false
  if (a.treasure[0] !== b.treasure[0] || a.treasure[1] !== b.treasure[1]) return false
  for (let r = 0; r < SEED_ROWS; r++) {
   for (let c = 0; c < SEED_COLS; c++) {
    if (a.grid[r][c] !== b.grid[r][c]) return false
   }
  }
  return true
 }

 function renderSeedMapMarkup(map, idPrefix) {
  const tw = 39
  const gap = 3
  const step = tw + gap
  const ox = 15
  const oy = 14
  let out = '<rect x="0" y="0" width="320" height="248" fill="#f5fafe"/>'

  for (let r = 0; r < SEED_ROWS; r++) {
   for (let c = 0; c < SEED_COLS; c++) {
    const x = ox + c * step
    const y = oy + r * step
    const t = map.grid[r][c]
    if (t === 'rock') {
     out +=
      '<rect x="' + x + '" y="' + (y + 4) + '" width="' + tw + '" height="' + (tw - 4) + '" rx="6" fill="#203752"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + tw + '" height="' + (tw - 7) + '" rx="5.5" fill="url(#' + idPrefix + '-rock)" stroke="#2e4c70" stroke-width="1"/>' +
      '<line x1="' + (x + 8) + '" y1="' + (y + 11) + '" x2="' + (x + 22) + '" y2="' + (y + 11) + '" stroke="#89acd4" stroke-opacity="0.38" stroke-width="1.6" stroke-linecap="round"/>'
    } else if (t === 'water') {
     out +=
      '<rect x="' + x + '" y="' + (y + 3) + '" width="' + tw + '" height="' + (tw - 3) + '" rx="6" fill="#9bd2eb"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + tw + '" height="' + (tw - 4) + '" rx="5.5" fill="#d3eefc" stroke="#9ecfe9" stroke-width="1"/>' +
      '<path d="M' + (x + 8) + ' ' + (y + 18) + 'q5-3 10 0t10 0" fill="none" stroke="#4ba5d6" stroke-width="1.4" stroke-linecap="round"/>'
    } else if (t === 'bridge') {
     out +=
      '<rect x="' + x + '" y="' + (y + 3) + '" width="' + tw + '" height="' + (tw - 3) + '" rx="6" fill="#a8ded6"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + tw + '" height="' + (tw - 4) + '" rx="5.5" fill="#def6f2" stroke="#5ec2b6" stroke-width="1.2"/>'
    } else {
     out +=
      '<rect x="' + x + '" y="' + (y + 3) + '" width="' + tw + '" height="' + (tw - 3) + '" rx="6" fill="#cde6dc"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + tw + '" height="' + (tw - 4) + '" rx="5.5" fill="#edf8f3" stroke="#cbe3d9" stroke-width="1"/>'
    }
   }
  }

  // 연결 확인 점선 경로
  if (map.path && map.path.length > 1) {
   const pts = map.path.map(function (p) {
    return (ox + p[0] * step + tw / 2) + ',' + (oy + p[1] * step + tw / 2 - 1)
   })
   out += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#0b7f74" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 4"/>'
  }

  // 출발, 보물, 출구 표식
  const sx = ox + map.start[0] * step + tw / 2
  const sy = oy + map.start[1] * step + tw / 2 - 1
  const tx = ox + map.treasure[0] * step + tw / 2
  const ty = oy + map.treasure[1] * step + tw / 2 - 1
  const ex = ox + map.exit[0] * step + tw / 2
  const ey = oy + map.exit[1] * step + tw / 2 - 1

  out +=
   '<circle cx="' + sx + '" cy="' + sy + '" r="12" fill="#1260cc" stroke="#ffffff" stroke-width="1.8"/>' +
   '<text x="' + sx + '" y="' + (sy + 3.8) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">출발</text>' +
   '<polygon points="' + tx + ',' + (ty - 10) + ' ' + (tx + 10) + ',' + ty + ' ' + tx + ',' + (ty + 10) + ' ' + (tx - 10) + ',' + ty + '" fill="#ec8b26" stroke="#ffffff" stroke-width="1.5"/>' +
   '<rect x="' + (ex - 13) + '" y="' + (ey - 12) + '" width="26" height="24" rx="6" fill="' + (map.path ? '#0a7f74' : '#c65018') + '" stroke="#ffffff" stroke-width="1.6"/>' +
   '<text x="' + ex + '" y="' + (ey + 3.8) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">출구</text>'

  if (!map.path) {
   out +=
    '<rect x="64" y="98" width="192" height="36" rx="9" fill="#fff3ea" stroke="#d9581a" stroke-width="1.6"/>' +
    '<text x="160" y="121" text-anchor="middle" font-size="12.5" font-weight="700" fill="#a13f0f">출구 막힘 · 도달 불가 ✕</text>'
  }

  out +=
   '<text x="16" y="236" font-size="10.5" font-weight="600" fill="#465c77">보물 (' + (map.treasure[0] + 1) + ',' + (map.treasure[1] + 1) + ') · 출구 (' + (map.exit[0] + 1) + ',' + (map.exit[1] + 1) + ')</text>' +
   '<text x="304" y="236" text-anchor="end" font-size="10.5" font-weight="700" fill="' + (map.path ? '#086b62' : '#a13f0f') + '">' + (map.path ? ('연결 확인 (' + (map.path.length - 1) + '칸)') : '연결 끊김') + '</text>'

  return out
 }

 function seedNote(mode, seedNum, enforce, mapA, mapB) {
  if (!mapA.path || !mapB.path) {
   return '도달 가능성 검사를 끄면 무작위 벽이 출구를 완전히 막아 깰 수 없는 판이 생깁니다. 출구 연결 검사를 켜면 규칙에 따라 통로를 보장합니다.'
  }
  if (mode === 'fixed') {
   return '지도 생성 규칙과 실행 순서가 같으면 시드 ' + seedNum + '로 같은 지도를 다시 만들 수 있습니다. 오류가 난 판을 함께 살필 때 유용합니다.'
  }
  return '시드를 고정하지 않으면 매번 다른 난수가 나와 기기 A와 기기 B의 배치가 달라집니다. 학생 화면에 생긴 특이한 맵을 교사 기기에서 그대로 재현하기 어렵습니다.'
 }

 function buildSeedHTML() {
  const mA = generateSeedMap(27, true)
  const mB = generateSeedMap(27, true)
  return [
   '<figure class="principle" data-id="seed">',
   '<div class="pxc-inner">',
   '<div class="pxc-head">',
   '<div class="pxc-title"><span class="pxc-badge">' + ico('seed') + '</span><div class="pxc-title-text"><strong>절차적 생성과 시드 재현</strong><span>같은 시드 번호로 두 기기가 동일한 지도를 만드는 규칙</span></div></div>',
   '<div class="pxc-tabs" role="group" aria-label="시드 사용 방식 선택">',
   tabButtons('data-seed-mode', [['fixed', '시드 고정 (같은 번호)'], ['random', '서로 다른 시드']], 'fixed'),
   '</div>',
   '</div>',

   '<div class="pxc-toolbar">',
   '<div class="pxc-actions">',
   tabButtons('data-seed-num', [['27', '시드 27'], ['104', '시드 104'], ['2026', '시드 2026']], '27'),
   '<button type="button" data-seed-act="reroll">' + ico('dice') + '<span>다시 생성</span></button>',
   '<button type="button" data-kind="chip" data-seed-act="verify" aria-pressed="true"><span>출구 연결 검사</span></button>',
   '</div>',
   '</div>',

   '<div class="pxc-banner" data-pxc-tone="banner" data-pxc-field="banner">두 기기 지도 일치 · RNG(난수 생성기) 시드 #27로 동일한 맵을 재현합니다.</div>',

   '<div class="pxc-stage pxc-stage-even">',
   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">기기 A · 교사 화면</span><span class="pxc-tag" data-pxc-field="tagA" data-pxc-tone="tagA">시드 #27</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 320 248" role="img" aria-label="기기 A에서 시드 번호로 생성한 7곱하기5 지형 지도">',
   '<defs><linearGradient id="pxc-sdA-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#537499"/><stop offset="100%" stop-color="#345072"/></linearGradient></defs>',
   '<g data-seed-a>' + renderSeedMapMarkup(mA, 'pxc-sdA') + '</g>',
   '</svg>',
   '</div>',

   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">기기 B · 학생 기기</span><span class="pxc-tag" data-tone="teal" data-pxc-field="tagB" data-pxc-tone="tagB">시드 #27 (동일)</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 320 248" role="img" aria-label="기기 B에서 재생성한 7곱하기5 지형 지도 비교">',
   '<defs><linearGradient id="pxc-sdB-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#537499"/><stop offset="100%" stop-color="#345072"/></linearGradient></defs>',
   '<g data-seed-b>' + renderSeedMapMarkup(mB, 'pxc-sdB') + '</g>',
   '</svg>',
   '</div>',
   '</div>',

   '<dl class="pxc-metrics">',
   '<div class="pxc-card" data-tone="accent" data-pxc-tone="mSeed"><dt>RNG(난수 생성기) 출발값</dt><dd data-pxc-field="seedVal">시드 #27</dd><dd class="pxc-sub" data-pxc-field="seedSub">같은 수열이 순서대로 나옵니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mMatch"><dt>두 기기 배치 일치</dt><dd data-pxc-field="matchVal">일치</dd><dd class="pxc-sub" data-pxc-field="matchSub">벽·보물·출구 좌표가 같습니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mReach"><dt>출구 도달 검사</dt><dd data-pxc-field="reachVal">통과 (' + (mA.path.length - 1) + '칸)</dd><dd class="pxc-sub" data-pxc-field="reachSub">출발에서 출구까지 이어집니다</dd></div>',
   '</dl>',

   '<p class="pxc-note" aria-live="polite" data-pxc-field="note" data-pxc-tone="note">' + seedNote('fixed', 27, true, mA, mB) + '</p>',
   '<figcaption>' + CAPTION_BASE + ' · 시드 기반 난수 함수(Mulberry32)와 연결 경로 검사를 브라우저에서 직접 실행합니다.</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function mountSeed(host) {
  let mode = 'fixed'
  let seedNum = 27
  let enforce = true
  let randSalt = 411
  let mapA = generateSeedMap(seedNum, enforce)
  let mapB = generateSeedMap(seedNum, enforce)

  const slotA = host.querySelector('[data-seed-a]')
  const slotB = host.querySelector('[data-seed-b]')
  const verifyBtn = host.querySelector('[data-seed-act="verify"]')
  const life = createLifecycle(host)

  function rebuild() {
   if (mode === 'fixed') {
    mapA = generateSeedMap(seedNum, enforce)
    mapB = generateSeedMap(seedNum, enforce)
   } else {
    mapA = generateSeedMap(randSalt, enforce)
    mapB = generateSeedMap(randSalt + 7919, enforce)
   }
  }

  function draw() {
   slotA.innerHTML = renderSeedMapMarkup(mapA, 'pxc-sdA')
   slotB.innerHTML = renderSeedMapMarkup(mapB, 'pxc-sdB')
   setPressed(host, 'data-seed-mode', mode)
   setPressed(host, 'data-seed-num', mode === 'fixed' ? String(seedNum) : '')
   if (verifyBtn) verifyBtn.setAttribute('aria-pressed', enforce ? 'true' : 'false')

   const same = mapsEqual(mapA, mapB)
   const bothOk = !!(mapA.path && mapB.path)

   if (!bothOk) {
    setField(host, 'banner', '출구가 벽에 막힌 지도가 나왔습니다 · 무작위 생성 뒤 도달 가능성 검사가 필요합니다.')
    setTone(host, 'banner', 'warm')
   } else if (same) {
    setField(host, 'banner', '두 기기 지도 일치 · RNG(난수 생성기) 시드 #' + seedNum + '로 동일한 맵을 재현합니다.')
    setTone(host, 'banner', '')
   } else {
    setField(host, 'banner', '두 기기 지도가 다릅니다 · 같은 판을 다시 열려면 시드와 생성 규칙을 함께 기록합니다.')
    setTone(host, 'banner', 'warm')
   }

   setField(host, 'tagA', mode === 'fixed' ? ('시드 #' + seedNum) : ('임의 #' + mapA.seed))
   setTone(host, 'tagA', mode === 'fixed' ? '' : 'slate')
   setField(host, 'tagB', mode === 'fixed' ? ('시드 #' + seedNum + ' (동일)') : ('임의 #' + mapB.seed + ' (다름)'))
   setTone(host, 'tagB', mode === 'fixed' ? 'teal' : 'warm')

   setField(host, 'seedVal', mode === 'fixed' ? ('시드 #' + seedNum) : '시드 미고정')
   setField(host, 'seedSub', mode === 'fixed' ? '같은 출발값으로 같은 수열이 나옵니다' : '실행마다 다른 난수 출발값을 씁니다')
   setTone(host, 'mSeed', mode === 'fixed' ? 'accent' : 'warm')

   setField(host, 'matchVal', same ? '일치' : '배치 불일치')
   setField(host, 'matchSub', same ? '벽·보물·출구 좌표가 같습니다' : '기기마다 벽과 출구 자리가 다릅니다')
   setTone(host, 'mMatch', same ? 'teal' : 'warm')

   setField(host, 'reachVal', bothOk ? ('통과 (' + (mapA.path.length - 1) + '칸)') : '출구 막힘 ✕')
   setField(host, 'reachSub', bothOk ? (enforce ? '막히면 통로를 열어 도달을 보장합니다' : '우연히 열린 통로가 생겼습니다') : '벽에 갇혀 목표에 닿지 못합니다')
   setTone(host, 'mReach', bothOk ? 'teal' : 'warm')

   setField(host, 'note', seedNote(mode, seedNum, enforce, mapA, mapB))
   setTone(host, 'note', (!bothOk || !same) ? 'warm' : 'teal')
  }

  life.addEvent(host, 'click', function (e) {
   const mBtn = e.target.closest('[data-seed-mode]')
   if (mBtn && host.contains(mBtn)) {
    const next = mBtn.getAttribute('data-seed-mode')
    if (next && next !== mode) {
     mode = next
     if (mode === 'random') randSalt = ((randSalt * 1664525 + 1013904223) >>> 0) % 9000 + 100
     rebuild(); draw()
    }
    return
   }
   const nBtn = e.target.closest('[data-seed-num]')
   if (nBtn && host.contains(nBtn)) {
    seedNum = +nBtn.getAttribute('data-seed-num')
    mode = 'fixed'
    rebuild(); draw()
    return
   }
   const actBtn = e.target.closest('[data-seed-act]')
   if (actBtn && host.contains(actBtn)) {
    const act = actBtn.getAttribute('data-seed-act')
    if (act === 'reroll') {
     if (mode === 'random') {
      randSalt = ((randSalt * 1664525 + 1013904223) >>> 0) % 9000 + 100
     }
     rebuild(); draw()
    } else if (act === 'verify') {
     enforce = !enforce
     // 검사 끔 체험 시 확실히 막힌 시드 사례를 즉시 확인할 수 있게 기본 27이 열려 있으면 막히는 시드(104)로 안내 없이 자연 검증
     if (!enforce && mode === 'fixed') {
      const checkCur = generateSeedMap(seedNum, false)
      if (checkCur.path) {
       // 결정론적으로 막힘이 발생하는 시드 후보 중 하나 선택
       const blockedSeed = [27, 104, 2026, 31, 42, 58, 73].find(function (s) { return !generateSeedMap(s, false).path })
       if (blockedSeed !== undefined) seedNum = blockedSeed
      }
     }
     rebuild(); draw()
    }
   }
  })

  draw()
  return life.cleanup
 }

 /* =========================================================================
    4. 리깅과 스키닝 (rig) — 실제 2관절 FK(순기구학) + LBS 가중치 변형
    ========================================================================= */
 const RIG_S = { x: 96, y: 174 }
 const RIG_L1 = 108
 const RIG_L2 = 96

 function computeRigPose(mode, shoulderDeg, elbowDeg) {
  const effElbow = mode === 'norig' ? 0 : elbowDeg
  const a1 = (shoulderDeg * Math.PI) / 180
  const a2 = ((shoulderDeg - effElbow) * Math.PI) / 180
  const c1 = Math.cos(a1), s1 = Math.sin(a1)
  const c2 = Math.cos(a2), s2 = Math.sin(a2)

  const E = { x: RIG_S.x + RIG_L1 * c1, y: RIG_S.y + RIG_L1 * s1 }
  const H = { x: E.x + RIG_L2 * c2, y: E.y + RIG_L2 * s2 }

  const stations = 13
  const smoothW = [0, 0, 0, 0, 0.12, 0.30, 0.50, 0.70, 0.88, 1, 1, 1, 1]
  const rigidW = [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]

  const topPts = []
  const botPts = []
  const weights = []

  for (let i = 0; i < stations; i++) {
   const u = i / (stations - 1)
   const rx = u * (RIG_L1 + RIG_L2)
   const rad = 22 - u * 8.5
   const w2 = mode === 'norig' ? 0 : (mode === 'smooth' ? smoothW[i] : rigidW[i])
   const w1 = 1 - w2
   weights.push(w2)

   const calcPt = function (ry) {
    const p1x = RIG_S.x + rx * c1 - ry * s1
    const p1y = RIG_S.y + rx * s1 + ry * c1
    const dx = rx - RIG_L1
    const p2x = E.x + dx * c2 - ry * s2
    const p2y = E.y + dx * s2 + ry * c2
    if (mode === 'smooth' && w2 > 0 && w2 < 1) {
     // 부드러운 가중치 보간 + 외측 원호 볼륨 보정
     const mixA = a1 * w1 + a2 * w2
     const cx = p1x * w1 + p2x * w2
     const cy = p1y * w1 + p2y * w2
     const boost = (ry > 0 ? 1 : 0.4) * Math.sin(Math.PI * w2) * (effElbow / 120) * 5.2
     return { x: cx - Math.sin(mixA) * boost, y: cy + Math.cos(mixA) * boost }
    }
    return { x: p1x * w1 + p2x * w2, y: p1y * w1 + p2y * w2 }
   }
   topPts.push(calcPt(-rad))
   botPts.push(calcPt(rad))
  }

  return { S: RIG_S, E: E, H: H, a1: a1, a2: a2, effElbow: effElbow, topPts: topPts, botPts: botPts, weights: weights }
 }

 function renderRigArmMarkup(mode, shoulderDeg, elbowDeg, showBones) {
  const p = computeRigPose(mode, shoulderDeg, elbowDeg)
  const polyPts = p.topPts.concat(p.botPts.slice().reverse()).map(function (pt) {
   return pt.x.toFixed(1) + ',' + pt.y.toFixed(1)
  }).join(' ')

  let ribs = ''
  for (let i = 1; i < p.topPts.length - 1; i++) {
   const t = p.topPts[i]
   const b = p.botPts[i]
   const isSeam = i >= 5 && i <= 7
   ribs += '<line x1="' + t.x.toFixed(1) + '" y1="' + t.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="' + (isSeam && mode === 'rigid' ? '#d9581a' : '#2d79dc') + '" stroke-opacity="' + (isSeam ? '0.68' : '0.26') + '" stroke-width="' + (isSeam ? '1.6' : '1') + '" stroke-dasharray="' + (isSeam ? '' : '3 2.5') + '"/>'
  }

  // 손 도형 (손목 각도 a2에 맞춰 자동 추종)
  const handAngle = (p.a2 * 180) / Math.PI
  const hand =
   '<g transform="translate(' + p.H.x.toFixed(1) + ' ' + p.H.y.toFixed(1) + ') rotate(' + handAngle.toFixed(1) + ')">' +
   '<rect x="-2" y="-13" width="24" height="26" rx="10" fill="#dff0ff" stroke="#1866d0" stroke-width="1.8"/>' +
   '<rect x="14" y="-11" width="16" height="6" rx="3" fill="#cfe6ff" stroke="#1866d0" stroke-width="1.4"/>' +
   '<rect x="15" y="-3" width="18" height="6" rx="3" fill="#cfe6ff" stroke="#1866d0" stroke-width="1.4"/>' +
   '<rect x="13" y="5" width="15" height="6" rx="3" fill="#cfe6ff" stroke="#1866d0" stroke-width="1.4"/>' +
   '</g>'

  // 내부 뼈대 계층 (다이아몬드 본 + 관절축)
  const drawBone = function (from, to, fill, stroke) {
   const dx = to.x - from.x, dy = to.y - from.y
   const len = Math.hypot(dx, dy) || 1
   const ux = dx / len, uy = dy / len
   const px = -uy, py = ux
   const k = Math.min(22, len * 0.24)
   const w = 9
   const p1 = from.x + ux * k + px * w, p1y = from.y + uy * k + py * w
   const p2 = from.x + ux * k - px * w, p2y = from.y + uy * k - py * w
   return '<polygon points="' + from.x.toFixed(1) + ',' + from.y.toFixed(1) + ' ' + p1.toFixed(1) + ',' + p1y.toFixed(1) + ' ' + to.x.toFixed(1) + ',' + to.y.toFixed(1) + ' ' + p2.toFixed(1) + ',' + p2y.toFixed(1) + '" fill="' + fill + '" fill-opacity="0.82" stroke="' + stroke + '" stroke-width="1.6"/>'
  }

  let bones = ''
  if (showBones && mode !== 'norig') {
   bones =
    drawBone(p.S, p.E, '#196ee8', '#0c47a1') +
    drawBone(p.E, p.H, '#0d8a7e', '#075c54') +
    '<circle cx="' + p.S.x.toFixed(1) + '" cy="' + p.S.y.toFixed(1) + '" r="8" fill="#ffffff" stroke="#0c47a1" stroke-width="2.6"/>' +
    '<circle cx="' + p.E.x.toFixed(1) + '" cy="' + p.E.y.toFixed(1) + '" r="7.5" fill="#ffffff" stroke="#0a746a" stroke-width="2.6"/>' +
    '<circle cx="' + p.H.x.toFixed(1) + '" cy="' + p.H.y.toFixed(1) + '" r="5" fill="#ffffff" stroke="#0a746a" stroke-width="2.2"/>'
  } else if (showBones && mode === 'norig') {
   bones =
    '<line x1="' + p.S.x.toFixed(1) + '" y1="' + p.S.y.toFixed(1) + '" x2="' + p.H.x.toFixed(1) + '" y2="' + p.H.y.toFixed(1) + '" stroke="#5d728e" stroke-width="3" stroke-dasharray="6 4"/>' +
    '<circle cx="' + p.S.x.toFixed(1) + '" cy="' + p.S.y.toFixed(1) + '" r="8" fill="#ffffff" stroke="#455b78" stroke-width="2.6"/>' +
    '<text x="' + ((p.S.x + p.H.x) / 2).toFixed(1) + '" y="' + ((p.S.y + p.H.y) / 2 - 26).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#a13f0f">관절 없음 · 통째 회전</text>'
  }

  // 가중치 미분배 시 깊은 굽힘에서 찌그러짐 경고 표식
  let pinchMark = ''
  if (mode === 'rigid' && elbowDeg >= 55) {
   pinchMark =
    '<g transform="translate(' + p.E.x.toFixed(1) + ' ' + p.E.y.toFixed(1) + ')">' +
    '<circle r="24" fill="none" stroke="#d9581a" stroke-width="2" stroke-dasharray="4 3"/>' +
    '<rect x="-52" y="28" width="104" height="22" rx="6" fill="#fff1e6" stroke="#d9581a" stroke-width="1.2"/>' +
    '<text x="0" y="42.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#a13f0f">이음새 급격히 꺾임</text>' +
    '</g>'
  }

  return [
   '<rect x="0" y="0" width="404" height="292" fill="#f5fafe"/>',
   // 배경 좌표 격자
   '<g stroke="#e3edf7" stroke-width="1">',
   '<line x1="96" y1="12" x2="96" y2="278"/><line x1="196" y1="12" x2="196" y2="278"/><line x1="296" y1="12" x2="296" y2="278"/>',
   '<line x1="16" y1="74" x2="388" y2="74"/><line x1="16" y1="174" x2="388" y2="174"/><line x1="16" y1="244" x2="388" y2="244"/>',
   '</g>',
   // 고정 어깨 축 받침
   '<rect x="26" y="130" width="52" height="88" rx="13" fill="#e6eff9" stroke="#bfd3e9" stroke-width="1.4"/>',
   '<text x="52" y="234" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3a5272">어깨 고정축</text>',
   // 팔 길이 유지 보조 치수
   '<text x="20" y="27" font-size="11" font-weight="600" fill="#465c77">위팔 ' + RIG_L1 + ' · 아래팔 ' + RIG_L2 + ' 길이 유지</text>',
   '<text x="386" y="27" text-anchor="end" font-size="11" font-weight="700" fill="#0d54b8">어깨 ' + shoulderDeg + '° · 팔꿈치 ' + p.effElbow + '°</text>',
   // 겉면 메시 슬리브
   '<polygon points="' + polyPts + '" fill="url(#pxc-rg-skin)" fill-opacity="0.88" stroke="' + (mode === 'rigid' && elbowDeg >= 55 ? '#c65018' : '#1866d0') + '" stroke-width="2" stroke-linejoin="' + (mode === 'rigid' ? 'miter' : 'round') + '"/>',
   ribs,
   hand,
   bones,
   pinchMark
  ].join('')
 }

 function renderRigWeightMarkup(mode, elbowDeg) {
  const sampleIdx = [4, 5, 6, 7, 8]
  const labels = ['V1 위팔쪽', 'V2 관절 앞', 'V3 팔꿈치 축', 'V4 관절 뒤', 'V5 아래팔쪽']
  const smoothW = [0.12, 0.30, 0.50, 0.70, 0.88]
  const rigidW = [0, 0, 0, 1, 1]

  let bars = ''
  const barX = 88
  const barMax = 132
  for (let i = 0; i < sampleIdx.length; i++) {
   const y = 66 + i * 32
   const w2 = mode === 'norig' ? 0 : (mode === 'smooth' ? smoothW[i] : rigidW[i])
   const w1 = 1 - w2
   const p1 = Math.round(w1 * 100)
   const p2 = Math.round(w2 * 100)
   const w1Px = Math.round(w1 * barMax)
   const w2Px = barMax - w1Px
   bars +=
    '<text x="16" y="' + (y + 12) + '" font-size="11" font-weight="600" fill="#2c415e">' + labels[i] + '</text>' +
    '<rect x="' + barX + '" y="' + y + '" width="' + barMax + '" height="16" rx="5" fill="#eaf1f9"/>' +
    (w1Px > 0 ? '<rect x="' + barX + '" y="' + y + '" width="' + w1Px + '" height="16" rx="' + (w2Px === 0 ? '5' : '3') + '" fill="' + (mode === 'norig' ? '#7a92b0' : '#196ee8') + '"/>' : '') +
    (w2Px > 0 ? '<rect x="' + (barX + w1Px) + '" y="' + y + '" width="' + w2Px + '" height="16" rx="' + (w1Px === 0 ? '5' : '3') + '" fill="#0d8a7e"/>' : '') +
    '<text x="276" y="' + (y + 12) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#2e4463">' + (mode === 'norig' ? '고정' : (p1 + ':' + p2)) + '</text>'
  }

  const deepCheck = mode !== 'norig' && elbowDeg >= 95
  const statusBg = mode === 'norig' ? '#edf2f8' : (mode === 'rigid' && elbowDeg >= 55 ? '#fff1e6' : '#e6f7f5')
  const statusBd = mode === 'norig' ? '#c8d6e6' : (mode === 'rigid' && elbowDeg >= 55 ? '#e4986d' : '#96d5cc')
  const statusClr = mode === 'norig' ? '#3a506b' : (mode === 'rigid' && elbowDeg >= 55 ? '#a13f0f' : '#086058')
  const statusMsg = mode === 'norig'
   ? '관절이 없어 팔꿈치가 굽혀지지 않습니다.'
   : (mode === 'rigid'
    ? (elbowDeg >= 55 ? '100:0 급변 경계에서 표면이 꺾이고 겹칩니다.' : '팔꿈치를 90° 이상 굽혀 꺾임을 확인합니다.')
    : (deepCheck ? '최대 굽힘(95°+)에서도 표면이 매끄럽게 접힙니다.' : '인접한 두 뼈에 가중치를 나눠 표면을 구부립니다.'))

  return [
   '<rect x="0" y="0" width="292" height="292" fill="#f7fbff"/>',
   '<text x="18" y="28" font-size="12.5" font-weight="700" fill="#182c49">팔꿈치 꼭짓점 가중치 (위팔 : 아래팔)</text>',
   '<rect x="18" y="38" width="10" height="10" rx="2.5" fill="#196ee8"/><text x="33" y="47" font-size="10.5" font-weight="600" fill="#354d6d">위팔 뼈 영향</text>',
   '<rect x="112" y="38" width="10" height="10" rx="2.5" fill="#0d8a7e"/><text x="127" y="47" font-size="10.5" font-weight="600" fill="#354d6d">아래팔 뼈 영향</text>',
   bars,
   mode === 'rigid' ? '<line x1="88" y1="158" x2="220" y2="158" stroke="#d9581a" stroke-width="1.8" stroke-dasharray="4 3"/>' : '',
   '<rect x="16" y="232" width="260" height="44" rx="10" fill="' + statusBg + '" stroke="' + statusBd + '"/>',
   '<text x="146" y="258" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + statusClr + '">' + statusMsg + '</text>'
  ].join('')
 }

 function rigNote(mode, elbowDeg) {
  if (mode === 'smooth') {
   return 'FK(순기구학 · 위 관절 회전이 아래로 이어지는 방식)로 어깨와 팔꿈치를 움직이면 손이 팔 길이를 유지하며 따라갑니다. 팔꿈치 가중치를 부드럽게 나누어 최대 굽힘에서도 표면이 자연스럽게 휘어집니다.'
  }
  if (mode === 'rigid') {
   return '팔꿈치 꼭짓점 가중치를 한쪽 뼈에 100% 몰아 준 상태입니다. 팔을 ' + elbowDeg + '°로 굽히면 위팔과 아래팔 경계가 꺾이고 안쪽 표면이 찌그러집니다.'
  }
  return '뼈대(리깅)가 없는 모델은 팔꿈치를 구부릴 수 없고 어깨 축을 중심으로 통째로만 기울어집니다. 관절 계층을 심어야 손과 팔이 따로 움직입니다.'
 }

 function buildRigHTML() {
  return [
   '<figure class="principle" data-id="rig">',
   '<div class="pxc-inner">',
   '<div class="pxc-head">',
   '<div class="pxc-title"><span class="pxc-badge">' + ico('rig') + '</span><div class="pxc-title-text"><strong>리깅(뼈대)과 스키닝(표면 가중치)</strong><span>어깨를 돌리고 팔꿈치를 굽힐 때의 변화 비교</span></div></div>',
   '<div class="pxc-tabs" role="group" aria-label="리깅과 스키닝 방식 선택">',
   tabButtons('data-rig-mode', [['smooth', '부드러운 스키닝'], ['rigid', '한쪽 뼈에만 연결'], ['norig', '뼈대 없음']], 'smooth'),
   '</div>',
   '</div>',

   '<div class="pxc-sliders">',
   '<label class="pxc-slider"><span class="pxc-slider-top"><span>어깨 각도 (FK · 상위 관절)</span><output data-pxc-field="shOut">-18°</output></span><input type="range" data-rig-range="shoulder" min="-55" max="30" value="-18" aria-label="어깨 각도 조절"></label>',
   '<label class="pxc-slider"><span class="pxc-slider-top"><span>팔꿈치 굽힘 (하위 관절)</span><output data-pxc-field="elOut">95°</output></span><input type="range" data-rig-range="elbow" min="0" max="120" value="95" aria-label="팔꿈치 굽힘 각도 조절"></label>',
   '</div>',

   '<div class="pxc-toolbar">',
   '<div class="pxc-actions">',
   '<button type="button" data-kind="teal" data-rig-act="play">' + ico('play') + '<span>인사 재생</span></button>',
   '<button type="button" data-rig-pose="straight"><span>팔 펴기 (15°)</span></button>',
   '<button type="button" data-rig-pose="maxbend"><span>최대 굽힘 (115°)</span></button>',
   '<button type="button" data-kind="chip" data-rig-act="bones" aria-pressed="true"><span>뼈대 표시</span></button>',
   '<button type="button" data-rig-act="reset">' + ico('reset') + '<span>처음으로</span></button>',
   '</div>',
   '</div>',

   '<div class="pxc-stage">',
   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">2관절 팔 모형 · 겉면 메시</span><span class="pxc-tag" data-tone="teal" data-pxc-field="armTag" data-pxc-tone="armTag">부드러운 스키닝</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 404 292" role="img" aria-label="고정된 어깨 축에서 위팔과 아래팔 관절이 회전하며 겉면 메시가 구부러지는 도해">',
   '<defs><linearGradient id="pxc-rg-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbeeff"/><stop offset="100%" stop-color="#c3e7e5"/></linearGradient></defs>',
   '<g data-rig-arm>' + renderRigArmMarkup('smooth', -18, 95, true) + '</g>',
   '</svg>',
   '</div>',

   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">가중치(웨이트) 분배표</span><span class="pxc-tag" data-pxc-field="wtTag" data-pxc-tone="wtTag">50:50 완만 전환</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 292 292" role="img" aria-label="팔꿈치 주변 5개 꼭짓점에 배분된 위팔 뼈와 아래팔 뼈의 영향력 비율">',
   '<g data-rig-wt>' + renderRigWeightMarkup('smooth', 95) + '</g>',
   '</svg>',
   '</div>',
   '</div>',

   '<dl class="pxc-metrics">',
   '<div class="pxc-card" data-tone="accent"><dt>현재 관절 각도</dt><dd data-pxc-field="angles">어깨 -18° · 팔꿈치 95°</dd><dd class="pxc-sub">어깨가 돌면 아래팔과 손이 함께 이동합니다</dd></div>',
   '<div class="pxc-card"><dt>팔 길이 제약</dt><dd>위팔 108 · 아래팔 96</dd><dd class="pxc-sub">굽혀도 어깨 위치와 뼈 길이가 유지됩니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mSurface"><dt>관절 표면 점검</dt><dd data-pxc-field="surface">매끄러운 굽힘</dd><dd class="pxc-sub" data-pxc-field="surfaceSub">팔꿈치 가중치를 두 뼈에 나눴습니다</dd></div>',
   '</dl>',

   '<p class="pxc-note" aria-live="polite" data-pxc-field="note" data-pxc-tone="note">' + rigNote('smooth', 95) + '</p>',
   '<figcaption>' + CAPTION_BASE + ' · 관절 회전각으로 겉면 꼭짓점 좌표를 실시간 계산합니다.</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function mountRig(host) {
  let mode = 'smooth'
  let shoulderDeg = -18
  let elbowDeg = 95
  let showBones = true
  let playing = false
  let phase = 0
  let lastNow = 0

  const armSlot = host.querySelector('[data-rig-arm]')
  const wtSlot = host.querySelector('[data-rig-wt]')
  const shRange = host.querySelector('[data-rig-range="shoulder"]')
  const elRange = host.querySelector('[data-rig-range="elbow"]')
  const playBtn = host.querySelector('[data-rig-act="play"]')
  const boneBtn = host.querySelector('[data-rig-act="bones"]')

  const life = createLifecycle(host, function () {
   if (playing) stopPlay()
  })

  function draw() {
   const effEl = mode === 'norig' ? 0 : elbowDeg
   armSlot.innerHTML = renderRigArmMarkup(mode, shoulderDeg, elbowDeg, showBones)
   wtSlot.innerHTML = renderRigWeightMarkup(mode, elbowDeg)
   setPressed(host, 'data-rig-mode', mode)
   if (boneBtn) boneBtn.setAttribute('aria-pressed', showBones ? 'true' : 'false')
   if (shRange) shRange.value = String(Math.round(shoulderDeg))
   if (elRange) {
    elRange.value = String(Math.round(elbowDeg))
    elRange.disabled = mode === 'norig'
   }
   setField(host, 'shOut', Math.round(shoulderDeg) + '°')
   setField(host, 'elOut', mode === 'norig' ? '0° (고정)' : (Math.round(elbowDeg) + '°'))
   setField(host, 'angles', '어깨 ' + Math.round(shoulderDeg) + '° · 팔꿈치 ' + Math.round(effEl) + '°')

   if (mode === 'smooth') {
    setField(host, 'armTag', '부드러운 스키닝')
    setTone(host, 'armTag', 'teal')
    setField(host, 'wtTag', '50:50 완만 전환')
    setTone(host, 'wtTag', '')
    setField(host, 'surface', '매끄러운 굽힘')
    setField(host, 'surfaceSub', '팔꿈치 가중치를 두 뼈에 나눴습니다')
    setTone(host, 'mSurface', 'teal')
    setTone(host, 'note', 'teal')
   } else if (mode === 'rigid') {
    setField(host, 'armTag', elbowDeg >= 55 ? '이음새 꺾임 발생' : '가중치 100:0 분할')
    setTone(host, 'armTag', 'warm')
    setField(host, 'wtTag', '100:0 급변 경계')
    setTone(host, 'wtTag', 'warm')
    setField(host, 'surface', elbowDeg >= 55 ? '표면 꺾임·겹침 ⚠' : '경계 급변 대기')
    setField(host, 'surfaceSub', '90° 이상 굽히면 찌그러짐이 커집니다')
    setTone(host, 'mSurface', 'warm')
    setTone(host, 'note', 'warm')
   } else {
    setField(host, 'armTag', '뼈대 없음 · 단일 강체')
    setTone(host, 'armTag', 'slate')
    setField(host, 'wtTag', '관절 계층 없음')
    setTone(host, 'wtTag', 'slate')
    setField(host, 'surface', '팔꿈치 굽힘 불가')
    setField(host, 'surfaceSub', '어깨 축으로 팔 전체만 기울어집니다')
    setTone(host, 'mSurface', 'warm')
    setTone(host, 'note', 'warm')
   }
   setField(host, 'note', rigNote(mode, Math.round(effEl)))
   setButtonLabel(playBtn, playing ? 'pause' : 'play', playing ? '정지' : '인사 재생')
  }

  function stopPlay() {
   playing = false
   life.cancelFrame()
   draw()
  }

  function loop(now) {
   if (!playing || life.isDisposed()) return
   const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000))
   lastNow = now
   phase += dt * 2.4
   shoulderDeg = Math.round(-22 + Math.sin(phase * 0.7) * 20)
   if (mode !== 'norig') {
    elbowDeg = Math.round(62 + Math.sin(phase * 1.4) * 52)
   }
   draw()
   life.scheduleFrame(loop)
  }

  life.addEvent(host, 'click', function (e) {
   const mBtn = e.target.closest('[data-rig-mode]')
   if (mBtn && host.contains(mBtn)) {
    const next = mBtn.getAttribute('data-rig-mode')
    if (next && next !== mode) { mode = next; draw() }
    return
   }
   const poseBtn = e.target.closest('[data-rig-pose]')
   if (poseBtn && host.contains(poseBtn)) {
    if (playing) stopPlay()
    const pose = poseBtn.getAttribute('data-rig-pose')
    if (pose === 'straight') { shoulderDeg = -5; elbowDeg = 15 }
    else if (pose === 'maxbend') { shoulderDeg = -28; elbowDeg = 115 }
    draw()
    return
   }
   const actBtn = e.target.closest('[data-rig-act]')
   if (actBtn && host.contains(actBtn)) {
    const act = actBtn.getAttribute('data-rig-act')
    if (act === 'play') {
     if (playing) stopPlay()
     else { playing = true; lastNow = performance.now(); draw(); life.scheduleFrame(loop) }
    } else if (act === 'bones') {
     showBones = !showBones; draw()
    } else if (act === 'reset') {
     playing = false; life.cancelFrame(); phase = 0
     shoulderDeg = -18; elbowDeg = 95; showBones = true
     draw()
    }
   }
  })

  if (shRange) {
   life.addEvent(shRange, 'input', function () {
    if (playing) { playing = false; life.cancelFrame() }
    shoulderDeg = +shRange.value
    draw()
   })
  }
  if (elRange) {
   life.addEvent(elRange, 'input', function () {
    if (playing) { playing = false; life.cancelFrame() }
    elbowDeg = +elRange.value
    draw()
   })
  }

  draw()
  return life.cleanup
 }

 /* =========================================================================
    5. 스프라이트 시트 (sprites) — 6프레임 걷기 아틀라스 + 발밑 기준점 비교
    ========================================================================= */
 const SPRITE_POSES = [
  { label: 'F1', name: '오른발 딛기', bob: 1.5, lHip: -34, lKnee: 10, rHip: 30, rKnee: -18, lArm: 28, rArm: -30, driftX: 0, driftY: 0 },
  { label: 'F2', name: '오른발 실림', bob: 4.0, lHip: -16, lKnee: 22, rHip: 16, rKnee: -28, lArm: 14, rArm: -16, driftX: 8, driftY: -11 },
  { label: 'F3', name: '왼발 교차', bob: -2.5, lHip: 8, lKnee: -4, rHip: -26, rKnee: 46, lArm: -20, rArm: 20, driftX: -7, driftY: 6 },
  { label: 'F4', name: '왼발 딛기', bob: 1.5, lHip: 30, lKnee: -18, rHip: -34, rKnee: 10, lArm: -30, rArm: 28, driftX: 6, driftY: -9 },
  { label: 'F5', name: '왼발 실림', bob: 4.0, lHip: 16, lKnee: -28, rHip: -16, rKnee: 22, lArm: -16, rArm: 14, driftX: -9, driftY: -4 },
  { label: 'F6', name: '오른발 교차', bob: -2.5, lHip: -26, lKnee: 46, rHip: 8, rKnee: -4, lArm: 20, rArm: -20, driftX: 5, driftY: 7 }
 ]

 function drawExplorer(pose, aligned) {
  // 기준점 (0, 0)이 정확히 바닥에 닿는 발밑 중심이 되도록 계산합니다
  const hipY = -30 + pose.bob
  const legLen1 = 15, legLen2 = 14
  const calcFoot = function (hipDeg, kneeDeg) {
   const a1 = ((90 + hipDeg) * Math.PI) / 180
   const kx = Math.cos(a1) * legLen1
   const ky = hipY + Math.sin(a1) * legLen1
   const a2 = ((90 + hipDeg + kneeDeg) * Math.PI) / 180
   const fx = kx + Math.cos(a2) * legLen2
   const fy = ky + Math.sin(a2) * legLen2
   return { kx: kx, ky: ky, fx: fx, fy: fy }
  }
  const L = calcFoot(pose.lHip, pose.lKnee)
  const R = calcFoot(pose.rHip, pose.rKnee)
  const lowestFoot = Math.max(L.fy, R.fy)
  // 정상 정렬 시 가장 낮은 발바닥이 정확히 y = 0에 오도록 보정
  const groundFix = -lowestFoot
  const dx = aligned ? 0 : pose.driftX
  const dy = aligned ? groundFix : (groundFix + pose.driftY)

  const armEnd = function (deg) {
   const a = ((90 + deg) * Math.PI) / 180
   return { x: Math.cos(a) * 19, y: (hipY - 21) + Math.sin(a) * 19 }
  }
  const lA = armEnd(pose.lArm)
  const rA = armEnd(pose.rArm)

  return [
   '<g transform="translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ')">',
   // 뒤팔 & 뒤다리
   '<line x1="0" y1="' + (hipY - 21).toFixed(1) + '" x2="' + lA.x.toFixed(1) + '" y2="' + lA.y.toFixed(1) + '" stroke="#0c53b5" stroke-width="5.5" stroke-linecap="round"/>',
   '<path d="M0 ' + hipY.toFixed(1) + 'L' + L.kx.toFixed(1) + ' ' + L.ky.toFixed(1) + 'L' + L.fx.toFixed(1) + ' ' + L.fy.toFixed(1) + '" fill="none" stroke="#22446e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
   '<ellipse cx="' + (L.fx + 3).toFixed(1) + '" cy="' + (L.fy - 1).toFixed(1) + '" rx="6" ry="3" fill="#172c48"/>',
   // 청록 배낭
   '<rect x="-16" y="' + (hipY - 25).toFixed(1) + '" width="11" height="20" rx="4.5" fill="#0d8a7e" stroke="#086058" stroke-width="1.2"/>',
   // 몸통
   '<rect x="-9" y="' + (hipY - 27).toFixed(1) + '" width="18" height="27" rx="8" fill="#196ee8" stroke="#0d4fa8" stroke-width="1.3"/>',
   // 앞다리
   '<path d="M0 ' + hipY.toFixed(1) + 'L' + R.kx.toFixed(1) + ' ' + R.ky.toFixed(1) + 'L' + R.fx.toFixed(1) + ' ' + R.fy.toFixed(1) + '" fill="none" stroke="#2e5c94" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>',
   '<ellipse cx="' + (R.fx + 3).toFixed(1) + '" cy="' + (R.fy - 1).toFixed(1) + '" rx="6.5" ry="3.2" fill="#0e4ea8"/>',
   // 앞팔
   '<line x1="1" y1="' + (hipY - 21).toFixed(1) + '" x2="' + rA.x.toFixed(1) + '" y2="' + rA.y.toFixed(1) + '" stroke="#52a4ff" stroke-width="5.5" stroke-linecap="round"/>',
   // 머리 & 모자
   '<circle cx="1" cy="' + (hipY - 38).toFixed(1) + '" r="12" fill="#ffe9d6" stroke="#c99f7e" stroke-width="1.2"/>',
   '<circle cx="6.5" cy="' + (hipY - 39).toFixed(1) + '" r="1.7" fill="#17253a"/>',
   '<path d="M-11 ' + (hipY - 41).toFixed(1) + 'C-11 ' + (hipY - 53).toFixed(1) + ' 11 ' + (hipY - 53).toFixed(1) + ' 12 ' + (hipY - 41).toFixed(1) + 'Z" fill="#0d8a7e"/>',
   '<path d="M3 ' + (hipY - 41).toFixed(1) + 'H17" stroke="#08635a" stroke-width="3.2" stroke-linecap="round"/>',
   '</g>'
  ].join('')
 }

 function renderSpriteSheetMarkup(frameIdx, aligned) {
  const cw = 110, ch = 104, gap = 8, ox = 13, oy = 32
  let cells = ''
  for (let i = 0; i < 6; i++) {
   const col = i % 3
   const row = Math.floor(i / 3)
   const x = ox + col * (cw + gap)
   const y = oy + row * (ch + gap)
   const active = i === frameIdx
   const p = SPRITE_POSES[i]
   const baseX = x + cw / 2
   const baseY = y + ch - 14
   const drifted = !aligned && (p.driftX !== 0 || p.driftY !== 0)

   cells +=
    '<g class="pxc-frame-btn" data-sprite-frame="' + i + '" role="button" tabindex="0" aria-label="' + p.label + ' ' + p.name + ' 프레임 보기">' +
    '<rect class="pxc-cell-frame" x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" rx="9" fill="' + (active ? '#edf5ff' : '#ffffff') + '" stroke="' + (active ? '#1260cc' : '#d2dfee') + '" stroke-width="' + (active ? '2.4' : '1.2') + '"/>' +
    '<line x1="' + (x + 8) + '" y1="' + baseY + '" x2="' + (x + cw - 8) + '" y2="' + baseY + '" stroke="' + (drifted ? '#e59a6e' : '#85cec6') + '" stroke-width="1.2" stroke-dasharray="3.5 2.5"/>' +
    '<g transform="translate(' + baseX + ' ' + baseY + ') scale(0.9)">' + drawExplorer(p, aligned) + '</g>' +
    '<circle cx="' + baseX + '" cy="' + baseY + '" r="2.6" fill="' + (drifted ? '#d9581a' : '#0a7f74') + '"/>' +
    '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="26" height="17" rx="5" fill="' + (active ? '#1260cc' : '#edf2f8') + '"/>' +
    '<text aria-hidden="true" x="' + (x + 19) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + (active ? '#ffffff' : '#3a506d') + '">' + p.label + '</text>' +
    (drifted ? '<text aria-hidden="true" x="' + (x + cw - 6) + '" y="' + (y + 18) + '" text-anchor="end" font-size="9.5" font-weight="700" fill="#a13f0f">' + (p.driftY > 0 ? '+' : '') + p.driftY + 'px</text>' : '') +
    '<rect class="pxc-focus-outline" x="' + (x - 1.5) + '" y="' + (y - 1.5) + '" width="' + (cw + 3) + '" height="' + (ch + 3) + '" rx="10" fill="none" stroke="none"/>' +
    '</g>'
  }

  // 활성 칸 뷰파인더 모서리 브래킷
  const ac = frameIdx % 3
  const ar = Math.floor(frameIdx / 3)
  const ax = ox + ac * (cw + gap)
  const ay = oy + ar * (ch + gap)
  const bracket =
   '<g pointer-events="none" stroke="#1260cc" stroke-width="3" fill="none" stroke-linecap="round">' +
   '<path d="M' + (ax + 1) + ' ' + (ay + 14) + 'V' + (ay + 1) + 'H' + (ax + 14) + '"/>' +
   '<path d="M' + (ax + cw - 14) + ' ' + (ay + 1) + 'H' + (ax + cw - 1) + 'V' + (ay + 14) + '"/>' +
   '<path d="M' + (ax + 1) + ' ' + (ay + ch - 14) + 'V' + (ay + ch - 1) + 'H' + (ax + 14) + '"/>' +
   '<path d="M' + (ax + cw - 14) + ' ' + (ay + ch - 1) + 'H' + (ax + cw - 1) + 'V' + (ay + ch - 14) + '"/>' +
   '</g>'

  return [
   '<rect x="0" y="0" width="372" height="262" fill="#f5fafe"/>',
   '<text x="15" y="21" font-size="11.5" font-weight="700" fill="#2c4463">walk_sheet.png · 한 장에 6칸 배치 (칸 클릭으로 선택)</text>',
   '<text x="357" y="21" text-anchor="end" font-size="11" font-weight="700" fill="#0d54b8">X ' + (ac * 128) + ', Y ' + (ar * 128) + '</text>',
   cells,
   bracket
  ].join('')
 }

 function renderSpriteStageMarkup(frameIdx, aligned) {
  const p = SPRITE_POSES[frameIdx]
  const bx = 148
  const by = 204
  const drifted = !aligned && (p.driftX !== 0 || p.driftY !== 0)
  const footX = bx + (aligned ? 0 : p.driftX * 1.65)
  const footY = by + (aligned ? 0 : p.driftY * 1.65)

  let driftGuide = ''
  if (drifted) {
   driftGuide =
    '<line x1="' + bx + '" y1="' + by + '" x2="' + footX.toFixed(1) + '" y2="' + footY.toFixed(1) + '" stroke="#d9581a" stroke-width="2.4" stroke-dasharray="3.5 2.5"/>' +
    '<circle cx="' + footX.toFixed(1) + '" cy="' + footY.toFixed(1) + '" r="4" fill="#d9581a"/>' +
    '<rect x="52" y="18" width="192" height="26" rx="8" fill="#fff0e4" stroke="#d9581a" stroke-width="1.3"/>' +
    '<text x="148" y="35" text-anchor="middle" font-size="11.5" font-weight="700" fill="#a13f0f">기준점 어긋남 (X ' + (p.driftX >= 0 ? '+' : '') + p.driftX + ', Y ' + (p.driftY >= 0 ? '+' : '') + p.driftY + 'px)</text>'
  } else {
   driftGuide =
    '<rect x="66" y="18" width="164" height="26" rx="8" fill="#e5f7f5" stroke="#85cec6" stroke-width="1.2"/>' +
    '<text x="148" y="35" text-anchor="middle" font-size="11.5" font-weight="700" fill="#086159">발밑 기준점(피벗) 일치</text>'
  }

  return [
   '<rect x="0" y="0" width="296" height="262" fill="#f7fbff"/>',
   // 눈금 배경
   '<line x1="' + bx + '" y1="54" x2="' + bx + '" y2="232" stroke="#dce7f4" stroke-width="1.2" stroke-dasharray="4 4"/>',
   // 바닥 면
   '<rect x="18" y="' + by + '" width="260" height="36" rx="8" fill="#eaf2fa"/>',
   '<line x1="18" y1="' + by + '" x2="278" y2="' + by + '" stroke="#0b7f74" stroke-width="2.2"/>',
   '<text x="272" y="' + (by + 18) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#08665e">바닥 기준선 (Y=0)</text>',
   // 바닥 그림자
   '<ellipse cx="' + footX.toFixed(1) + '" cy="' + (by + 2) + '" rx="22" ry="5" fill="#1b3556" fill-opacity="0.16"/>',
   // 확대 캐릭터
   '<g transform="translate(' + bx + ' ' + by + ') scale(1.65)">' + drawExplorer(p, aligned) + '</g>',
   // 기준점 십자
   '<circle cx="' + bx + '" cy="' + by + '" r="6" fill="none" stroke="#1260cc" stroke-width="2"/>',
   '<line x1="' + (bx - 9) + '" y1="' + by + '" x2="' + (bx + 9) + '" y2="' + by + '" stroke="#1260cc" stroke-width="1.5"/>',
   '<line x1="' + bx + '" y1="' + (by - 9) + '" x2="' + bx + '" y2="' + (by + 9) + '" stroke="#1260cc" stroke-width="1.5"/>',
   driftGuide,
   '<text x="24" y="222" font-size="11" font-weight="700" fill="#2c4463">표시 중: ' + p.label + ' · ' + p.name + '</text>'
  ].join('')
 }

 function spritesNote(aligned, fps) {
  if (aligned) {
   return '한 장의 시트에서 지정한 칸 좌표만 순서대로 잘라 ' + fps + ' FPS(초당 ' + fps + '장)로 바꿉니다. 여섯 칸 모두 발밑 기준점(피벗)을 바닥선에 맞춰 발이 흔들리지 않습니다.'
  }
  return '프레임마다 발밑 기준점(피벗)이 조금씩 어긋난 상태입니다. 그림을 이어 재생하면 캐릭터가 공중으로 들썩이거나 좌우로 미끄러집니다.'
 }

 function buildSpritesHTML() {
  return [
   '<figure class="principle" data-id="sprites">',
   '<div class="pxc-inner">',
   '<div class="pxc-head">',
   '<div class="pxc-title"><span class="pxc-badge">' + ico('sprites') + '</span><div class="pxc-title-text"><strong>스프라이트 시트와 발밑 기준점</strong><span>한 장의 6칸 그림을 순서대로 잘라 재생하는 원리</span></div></div>',
   '<div class="pxc-tabs" role="group" aria-label="기준점 정렬 상태 선택">',
   tabButtons('data-sprite-align', [['aligned', '기준점 정렬 (정상)'], ['misaligned', '기준점 어긋남 (떨림)']], 'aligned'),
   '</div>',
   '</div>',

   '<div class="pxc-toolbar">',
   '<div class="pxc-actions">',
   '<button type="button" data-kind="teal" data-sprite-act="play">' + ico('play') + '<span>걷기 재생</span></button>',
   '<button type="button" data-sprite-act="prev" aria-label="이전 프레임">' + ico('prev') + '<span>이전</span></button>',
   '<button type="button" data-sprite-act="next" aria-label="다음 프레임">' + ico('step') + '<span>다음</span></button>',
   tabButtons('data-sprite-fps', [['4', '4 FPS'], ['8', '8 FPS'], ['12', '12 FPS']], '8'),
   '<button type="button" data-sprite-act="reset">' + ico('reset') + '<span>처음으로</span></button>',
   '</div>',
   '</div>',

   '<div class="pxc-stage">',
   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">스프라이트 시트 (1장 · 6칸)</span><span class="pxc-tag" data-pxc-field="sheetTag">F1 선택</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 372 262" role="group" aria-label="6개 걷기 프레임이 모인 스프라이트 시트. 칸을 눌러 해당 프레임을 바로 확인할 수 있습니다.">',
   '<g data-sprite-sheet>' + renderSpriteSheetMarkup(0, true) + '</g>',
   '</svg>',
   '</div>',

   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">잘라낸 1칸 재생 화면</span><span class="pxc-tag" data-tone="teal" data-pxc-field="stageTag" data-pxc-tone="stageTag">바닥 고정</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 296 262" role="img" aria-label="선택된 1개 프레임을 바닥 기준선에 맞춰 출력한 결과">',
   '<g data-sprite-stage>' + renderSpriteStageMarkup(0, true) + '</g>',
   '</svg>',
   '</div>',
   '</div>',

   '<dl class="pxc-metrics">',
   '<div class="pxc-card" data-tone="accent"><dt>현재 잘라낸 칸</dt><dd data-pxc-field="frameInfo">F1 / 6칸</dd><dd class="pxc-sub" data-pxc-field="coordInfo">좌표 X 0, Y 0 (128×128)</dd></div>',
   '<div class="pxc-card"><dt>FPS(초당 프레임 수)</dt><dd data-pxc-field="fpsVal">8 FPS</dd><dd class="pxc-sub" data-pxc-field="fpsSub">1초에 8칸씩 자세를 바꿉니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mPivot"><dt>발밑 기준점(피벗) 편차</dt><dd data-pxc-field="pivotVal">0 px (일치)</dd><dd class="pxc-sub" data-pxc-field="pivotSub">모든 프레임의 발 높이가 같습니다</dd></div>',
   '</dl>',

   '<p class="pxc-note" aria-live="polite" data-pxc-field="note" data-pxc-tone="note">' + spritesNote(true, 8) + '</p>',
   '<figcaption>' + CAPTION_BASE + ' · 6개 자세를 단일 격자 좌표로 자르고 바닥 기준선을 비교합니다.</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function mountSprites(host) {
  let aligned = true
  let frameIdx = 0
  let fps = 8
  let playing = false
  let lastTick = 0

  const sheetSlot = host.querySelector('[data-sprite-sheet]')
  const stageSlot = host.querySelector('[data-sprite-stage]')
  const playBtn = host.querySelector('[data-sprite-act="play"]')

  const life = createLifecycle(host, function () {
   if (playing) stopPlay()
  })

  function draw(focusFrame) {
   const p = SPRITE_POSES[frameIdx]
   const col = frameIdx % 3
   const row = Math.floor(frameIdx / 3)
   const activeFrame = focusFrame !== undefined ? focusFrame : (document.activeElement && host.contains(document.activeElement) ? document.activeElement.getAttribute('data-sprite-frame') : null)
   sheetSlot.innerHTML = renderSpriteSheetMarkup(frameIdx, aligned)
   stageSlot.innerHTML = renderSpriteStageMarkup(frameIdx, aligned)
   if (activeFrame !== null && activeFrame !== '') {
    const restore = sheetSlot.querySelector('[data-sprite-frame="' + activeFrame + '"]')
    if (restore && typeof restore.focus === 'function') restore.focus({ preventScroll: true })
   }
   setPressed(host, 'data-sprite-align', aligned ? 'aligned' : 'misaligned')
   setPressed(host, 'data-sprite-fps', String(fps))

   setField(host, 'sheetTag', p.label + ' · ' + p.name)
   setField(host, 'stageTag', aligned ? '바닥 고정' : '발 떨림 발생')
   setTone(host, 'stageTag', aligned ? 'teal' : 'warm')
   setField(host, 'frameInfo', p.label + ' / 6칸')
   setField(host, 'coordInfo', '좌표 X ' + (col * 128) + ', Y ' + (row * 128) + ' (128×128)')
   setField(host, 'fpsVal', fps + ' FPS')
   setField(host, 'fpsSub', '1초에 ' + fps + '칸씩 자세를 바꿉니다')

   if (aligned) {
    setField(host, 'pivotVal', '0 px (일치)')
    setField(host, 'pivotSub', '모든 프레임의 발 높이가 같습니다')
    setTone(host, 'mPivot', 'teal')
    setTone(host, 'note', 'teal')
   } else {
    setField(host, 'pivotVal', 'X ' + (p.driftX >= 0 ? '+' : '') + p.driftX + ' · Y ' + (p.driftY >= 0 ? '+' : '') + p.driftY + ' px')
    setField(host, 'pivotSub', '칸마다 기준점이 달라 발이 들썩입니다')
    setTone(host, 'mPivot', 'warm')
    setTone(host, 'note', 'warm')
   }
   setField(host, 'note', spritesNote(aligned, fps))
   setButtonLabel(playBtn, playing ? 'pause' : 'play', playing ? '정지' : '걷기 재생')
  }

  function stopPlay() {
   playing = false
   life.cancelFrame()
   draw()
  }

  function loop(now) {
   if (!playing || life.isDisposed()) return
   const interval = 1000 / fps
   if (now - lastTick >= interval) {
    lastTick = now
    frameIdx = (frameIdx + 1) % 6
    draw()
   }
   life.scheduleFrame(loop)
  }

  life.addEvent(host, 'click', function (e) {
   const aBtn = e.target.closest('[data-sprite-align]')
   if (aBtn && host.contains(aBtn)) {
    const next = aBtn.getAttribute('data-sprite-align') === 'aligned'
    if (next !== aligned) {
     aligned = next
     // 어긋남 모드로 전환 시 편차가 가장 뚜렷한 F2 프레임으로 맞추면 전후 차이가 즉시 보입니다
     if (!aligned && frameIdx === 0) frameIdx = 1
     draw()
    }
    return
   }
   const fBtn = e.target.closest('[data-sprite-fps]')
   if (fBtn && host.contains(fBtn)) {
    fps = +fBtn.getAttribute('data-sprite-fps')
    draw()
    return
   }
   const cell = e.target.closest('[data-sprite-frame]')
   if (cell && host.contains(cell)) {
    if (playing) { playing = false; life.cancelFrame() }
    frameIdx = +cell.getAttribute('data-sprite-frame')
    draw()
    return
   }
   const actBtn = e.target.closest('[data-sprite-act]')
   if (actBtn && host.contains(actBtn)) {
    const act = actBtn.getAttribute('data-sprite-act')
    if (act === 'play') {
     if (playing) stopPlay()
     else { playing = true; lastTick = performance.now(); draw(); life.scheduleFrame(loop) }
    } else if (act === 'prev') {
     if (playing) { playing = false; life.cancelFrame() }
     frameIdx = (frameIdx + 5) % 6; draw()
    } else if (act === 'next') {
     if (playing) { playing = false; life.cancelFrame() }
     frameIdx = (frameIdx + 1) % 6; draw()
    } else if (act === 'reset') {
     playing = false; life.cancelFrame(); frameIdx = 0; fps = 8; draw()
    }
   }
  })

  life.addEvent(host, 'keydown', function (e) {
   const cell = e.target.closest('[data-sprite-frame]')
   if (!cell || !host.contains(cell)) return
   const idx = +cell.getAttribute('data-sprite-frame')
   if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (playing) { playing = false; life.cancelFrame() }
    frameIdx = idx
    draw(String(idx))
    return
   }
   const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]
   if (delta !== undefined) {
    e.preventDefault()
    const nextIdx = (idx + delta + 6) % 6
    const nextEl = sheetSlot.querySelector('[data-sprite-frame="' + nextIdx + '"]')
    if (nextEl) nextEl.focus({ preventScroll: true })
   }
  })

  draw()
  return life.cleanup
 }

 /* =========================================================================
    6. 파티클 (particles) — 실제 입자 수명·속도·중력 + 과다 겹침(오버드로) 체험
    ========================================================================= */
 const PARTICLE_PRESETS = {
  burst: {
   label: '별 획득 (짧은 빛)',
   life: 0.65,
   count: 18,
   ox: 196, oy: 186,
   snapTime: 0.24,
   overdrawText: '낮음 · 단서 선명',
   note: '별 위치에서 작은 빛 입자 18개가 0.65초 동안 퍼졌다가 완전히 사라집니다. 입자가 짧고 작아 위쪽 함정 경고 표시가 가려지지 않습니다.'
  },
  dust: {
   label: '착지 먼지 (방향성)',
   life: 0.80,
   count: 14,
   ox: 196, oy: 222,
   snapTime: 0.28,
   overdrawText: '낮음 · 바닥 집중',
   note: '같은 파티클 규칙이라도 방출 위치와 속도 방향을 양옆 바닥으로 잡으면 착지 먼지가 됩니다. 수명이 끝나면 0개로 비워집니다.'
  },
  overdraw: {
   label: '시야를 가리는 입자',
   life: 2.35,
   count: 46,
   ox: 196, oy: 110,
   snapTime: 1.05,
   overdrawText: '높음 · 단서 가려짐',
   note: '수명이 길고 큰 반투명 입자가 46개 겹치면 뒤쪽 함정 경고 표시가 흐려집니다. 오버드로(같은 화면 픽셀을 여러 번 덮어 그리는 비용)도 커집니다.'
  }
 }

 function spawnParticleBatch(presetKey, seed) {
  const cfg = PARTICLE_PRESETS[presetKey]
  const rng = mulberry32(seed)
  const list = []
  for (let i = 0; i < cfg.count; i++) {
   if (presetKey === 'burst') {
    const ang = (Math.PI * 2 * i) / cfg.count + (rng() - 0.5) * 0.26
    const spd = 85 + rng() * 110
    list.push({
     x: cfg.ox, y: cfg.oy,
     vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 20,
     gravity: 130, drag: 0.94,
     r0: 5.5 + rng() * 3.5, r1: 1.2,
     age: 0, life: cfg.life * (0.76 + rng() * 0.32),
     alpha0: 0.96,
     shape: i % 2 === 0 ? 'diamond' : 'dot',
     color: ['#7ee8ff', '#ffe28a', '#ffffff', '#39d1c2'][i % 4]
    })
   } else if (presetKey === 'dust') {
    const side = i % 2 === 0 ? 1 : -1
    const spdX = side * (40 + rng() * 115)
    const spdY = -(18 + rng() * 68)
    list.push({
     x: cfg.ox + side * (4 + rng() * 10), y: cfg.oy,
     vx: spdX, vy: spdY,
     gravity: -18, drag: 0.90,
     r0: 6.5 + rng() * 4.5, r1: 13 + rng() * 4,
     age: 0, life: cfg.life * (0.72 + rng() * 0.35),
     alpha0: 0.72,
     shape: 'dot',
     color: ['#bfeef2', '#d7f4ff', '#8ad6d0'][i % 3]
    })
   } else {
    const ang = rng() * Math.PI * 2
    const spd = 8 + rng() * 42
    list.push({
     x: cfg.ox + (rng() - 0.5) * 74, y: cfg.oy + (rng() - 0.5) * 44,
     vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 10,
     gravity: -6, drag: 0.96,
     r0: 24 + rng() * 18, r1: 42 + rng() * 16,
     age: rng() * 0.55, life: cfg.life * (0.78 + rng() * 0.3),
     alpha0: 0.38,
     shape: 'haze',
     color: ['#9fd7ff', '#d6f0ff', '#78dcd2', '#ffe0b3'][i % 4]
    })
   }
  }
  return list
 }

 function stepParticles(list, dt) {
  const next = []
  for (let i = 0; i < list.length; i++) {
   const p = list[i]
   p.age += dt
   if (p.age >= p.life) continue
   const damp = Math.pow(p.drag, dt * 60)
   p.vx *= damp
   p.vy = p.vy * damp + p.gravity * dt
   p.x += p.vx * dt
   p.y += p.vy * dt
   next.push(p)
  }
  return next
 }

 function createParticleSnapshot(presetKey) {
  let list = spawnParticleBatch(presetKey, 2026)
  const target = PARTICLE_PRESETS[presetKey].snapTime
  const steps = Math.max(1, Math.round(target / 0.02))
  for (let i = 0; i < steps; i++) list = stepParticles(list, 0.02)
  return list
 }

 function estimateOverdraw(list) {
  let overlap = 0
  for (let i = 0; i < list.length; i++) {
   const p = list[i]
   const t = Math.min(1, p.age / p.life)
   const r = p.r0 + (p.r1 - p.r0) * t
   const dist = Math.hypot(p.x - 196, p.y - 84)
   if (dist < r + 52) overlap += Math.max(0.25, (r / 18) * (1 - t * 0.65))
  }
  return Math.min(20, Math.round(overlap))
 }

 function renderParticleStageMarkup(presetKey, list) {
  const isDust = presetKey === 'dust'
  let pMarkup = ''
  for (let i = 0; i < list.length; i++) {
   const p = list[i]
   const t = Math.max(0, Math.min(1, p.age / p.life))
   const r = Math.max(0.8, p.r0 + (p.r1 - p.r0) * t)
   const op = Math.max(0, p.alpha0 * (1 - t * t))
   if (p.shape === 'diamond') {
    pMarkup += '<polygon points="' + p.x.toFixed(1) + ',' + (p.y - r * 1.35).toFixed(1) + ' ' + (p.x + r).toFixed(1) + ',' + p.y.toFixed(1) + ' ' + p.x.toFixed(1) + ',' + (p.y + r * 1.35).toFixed(1) + ' ' + (p.x - r).toFixed(1) + ',' + p.y.toFixed(1) + '" fill="' + p.color + '" fill-opacity="' + op.toFixed(2) + '"/>'
   } else {
    pMarkup += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + p.color + '" fill-opacity="' + op.toFixed(2) + '"/>'
   }
  }

  const cue =
   '<g>' +
   '<rect x="108" y="54" width="176" height="58" rx="10" fill="#17385f" stroke="#5cc4f5" stroke-width="1.5"/>' +
   '<text x="196" y="77" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffe38c">⚠ 함정 경고 구역</text>' +
   '<text x="196" y="97" text-anchor="middle" font-size="11" font-weight="600" fill="#d9f0ff">오른쪽 발판으로 이동</text>' +
   '</g>'

  const emitter = isDust
   ? '<rect x="128" y="224" width="136" height="14" rx="5" fill="#2c6b96" stroke="#7dd4e8" stroke-width="1.2"/><text x="196" y="253" text-anchor="middle" font-size="11" font-weight="600" fill="#b7daf5">착지 지점 (방출기)</text>'
   : '<g><polygon points="196,168 201,180 214,181 204,189 207,202 196,195 185,202 188,189 178,181 191,180" fill="#ffcf5c" stroke="#ffffff" stroke-width="1.2" opacity="0.95"/><text x="196" y="220" text-anchor="middle" font-size="10.5" font-weight="600" fill="#b7daf5">별 획득 지점 (방출기)</text></g>'

  return [
   '<rect x="0" y="0" width="392" height="272" fill="url(#pxc-pt-bg)"/>',
   // 미세 도면 격자
   '<g stroke="#7bc3f7" stroke-opacity="0.11" stroke-width="1">',
   '<line x1="98" y1="0" x2="98" y2="272"/><line x1="196" y1="0" x2="196" y2="272"/><line x1="294" y1="0" x2="294" y2="272"/>',
   '<line x1="0" y1="68" x2="392" y2="68"/><line x1="0" y1="136" x2="392" y2="136"/><line x1="0" y1="204" x2="392" y2="204"/>',
   '</g>',
   '<text x="14" y="22" font-size="11" font-weight="600" fill="#b8daf5">방출기(Emitter) · 뒤쪽 게임 단서 가시성 확인</text>',
   '<text x="378" y="22" text-anchor="end" font-size="11" font-weight="700" fill="#7ee8ff">활성 ' + list.length + '개</text>',
   cue,
   emitter,
   pMarkup,
   list.length === 0
    ? '<text x="196" y="200" text-anchor="middle" font-size="12" font-weight="600" fill="#8fd6cb">모든 입자 수명 종료 · 화면 비워짐 (0개)</text>'
    : ''
  ].join('')
 }

 function renderParticleCurveMarkup(presetKey, list) {
  const cfg = PARTICLE_PRESETS[presetKey]
  const overlap = estimateOverdraw(list)
  const avgAge = list.length
   ? list.reduce(function (acc, p) { return acc + Math.min(1, p.age / p.life) }, 0) / list.length
   : 1
  const cursorX = Math.round(32 + avgAge * 236)
  const overPct = Math.min(100, Math.round((overlap / 14) * 100))
  const overW = Math.round((overPct / 100) * 244)
  const overColor = overlap >= 8 ? '#d9581a' : (overlap >= 4 ? '#196ee8' : '#0d8a7e')

  const sizePath = presetKey === 'burst'
   ? 'M32 68 Q128 84 268 142'
   : 'M32 118 Q138 72 268 62'

  return [
   '<rect x="0" y="0" width="296" height="272" fill="#f7fbff"/>',
   '<text x="18" y="26" font-size="12.5" font-weight="700" fill="#182c49">입자 수명 곡선 (생성 → 소멸)</text>',
   '<rect x="18" y="38" width="260" height="122" rx="10" fill="#ffffff" stroke="#d8e5f2"/>',
   '<line x1="32" y1="146" x2="268" y2="146" stroke="#cfdceb" stroke-width="1.2"/>',
   '<line x1="32" y1="54" x2="32" y2="146" stroke="#cfdceb" stroke-width="1.2"/>',
   // 투명도 감쇠 곡선 (청록)
   '<path d="M32 62 Q150 66 268 144" fill="none" stroke="#0d8a7e" stroke-width="2.6" stroke-linecap="round"/>',
   // 크기 변화 곡선 (코발트)
   '<path d="' + sizePath + '" fill="none" stroke="#196ee8" stroke-width="2.4" stroke-dasharray="5 3.5" stroke-linecap="round"/>',
   // 현재 수명 진행선
   '<line x1="' + cursorX + '" y1="50" x2="' + cursorX + '" y2="148" stroke="#c7541c" stroke-width="1.6" stroke-dasharray="3 2.5"/>',
   '<circle cx="' + cursorX + '" cy="' + Math.round(62 + avgAge * avgAge * 82) + '" r="4" fill="#c7541c"/>',
   '<text x="34" y="156" font-size="9.5" font-weight="600" fill="#4f647f">0초</text>',
   '<text x="268" y="156" text-anchor="end" font-size="9.5" font-weight="600" fill="#4f647f">' + cfg.life.toFixed(2) + '초 (소멸)</text>',
   '<line x1="42" y1="50" x2="58" y2="50" stroke="#0d8a7e" stroke-width="2.5"/><text x="63" y="53" font-size="10" font-weight="600" fill="#086159">투명도</text>',
   '<line x1="112" y1="50" x2="128" y2="50" stroke="#196ee8" stroke-width="2.2" stroke-dasharray="4 2"/><text x="133" y="53" font-size="10" font-weight="600" fill="#0d54b8">입자 크기</text>',

   // 하단 오버드로(반투명 겹침) 계기
   '<rect x="18" y="172" width="260" height="86" rx="10" fill="#ffffff" stroke="' + (overlap >= 8 ? '#e6a079' : '#d8e5f2') + '"/>',
   '<text x="28" y="194" font-size="12" font-weight="700" fill="#182c49">반투명 겹침 (오버드로)</text>',
   '<text x="266" y="194" text-anchor="end" font-size="11.5" font-weight="700" fill="' + overColor + '">' + (overlap >= 8 ? '높음 · ' + overlap + '겹+' : '안정 · ' + overlap + '겹') + '</text>',
   '<rect x="28" y="206" width="240" height="14" rx="7" fill="#edf3fa"/>',
   '<rect x="28" y="206" width="' + Math.max(6, Math.min(240, overW)) + '" height="14" rx="7" fill="' + overColor + '"/>',
   '<text x="28" y="238" font-size="10.5" font-weight="600" fill="#495f7a">' + (overlap >= 8 ? '같은 픽셀을 여러 번 덮어 그려 단서가 가려집니다.' : '입자 겹침이 적어 배경 단서가 뚜렷합니다.') + '</text>'
  ].join('')
 }

 function buildParticlesHTML() {
  const snap = createParticleSnapshot('burst')
  const cfg = PARTICLE_PRESETS.burst
  return [
   '<figure class="principle" data-id="particles">',
   '<div class="pxc-inner">',
   '<div class="pxc-head">',
   '<div class="pxc-title"><span class="pxc-badge">' + ico('particles') + '</span><div class="pxc-title-text"><strong>파티클 수명과 과다 겹침(오버드로)</strong><span>속도·수명 변화와 반투명 입자가 시야를 가리는 기준 비교</span></div></div>',
   '<div class="pxc-tabs" role="group" aria-label="파티클 효과 선택">',
   tabButtons('data-pt-mode', [['burst', '별 획득 (짧은 빛)'], ['dust', '착지 먼지'], ['overdraw', '시야를 가리는 입자']], 'burst'),
   '</div>',
   '</div>',

   '<div class="pxc-toolbar">',
   '<div class="pxc-actions">',
   '<button type="button" data-kind="primary" data-pt-act="once">' + ico('spark') + '<span>1회 방출</span></button>',
   '<button type="button" data-kind="teal" data-pt-act="play">' + ico('play') + '<span>연속 방출</span></button>',
   '<button type="button" data-pt-act="reset">' + ico('reset') + '<span>처음으로</span></button>',
   '</div>',
   '<span class="pxc-hint">1회 방출을 누르면 입자가 퍼진 뒤 0개로 사라지는 과정을 확인합니다.</span>',
   '</div>',

   '<div class="pxc-stage">',
   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">입자 방출 무대</span><span class="pxc-tag" data-tone="teal" data-pxc-field="stageTag" data-pxc-tone="stageTag">단서 선명</span></div>',
   '<svg class="pxc-svg pxc-svg-dark" viewBox="0 0 392 272" role="img" aria-label="별 획득 빛, 착지 먼지, 과다 겹침 입자가 뒤쪽 함정 경고 구역 위에 퍼지는 장면">',
   '<defs><radialGradient id="pxc-pt-bg" cx="50%" cy="46%" r="64%"><stop offset="0%" stop-color="#1c446f"/><stop offset="100%" stop-color="#0e223d"/></radialGradient></defs>',
   '<g data-pt-stage>' + renderParticleStageMarkup('burst', snap) + '</g>',
   '</svg>',
   '</div>',

   '<div class="pxc-panel">',
   '<div class="pxc-panel-head"><span class="pxc-panel-label">수명 곡선 · 오버드로 계기</span><span class="pxc-tag" data-pxc-field="curveTag" data-pxc-tone="curveTag">수명 0.65초</span></div>',
   '<svg class="pxc-svg" viewBox="0 0 296 272" role="img" aria-label="입자의 생성부터 소멸까지 크기와 투명도 곡선 및 반투명 겹침 수치">',
   '<g data-pt-curve>' + renderParticleCurveMarkup('burst', snap) + '</g>',
   '</svg>',
   '</div>',
   '</div>',

   '<dl class="pxc-metrics">',
   '<div class="pxc-card" data-tone="accent"><dt>활성 입자 수</dt><dd data-pxc-field="activeCnt">' + snap.length + '개</dd><dd class="pxc-sub" data-pxc-field="activeSub">수명이 끝나면 자동으로 0개가 됩니다</dd></div>',
   '<div class="pxc-card"><dt>입자 수명 (Lifetime)</dt><dd data-pxc-field="lifeVal">0.65초</dd><dd class="pxc-sub" data-pxc-field="lifeSub">짧은 수명으로 잔상이 남지 않습니다</dd></div>',
   '<div class="pxc-card" data-tone="teal" data-pxc-tone="mOver"><dt>오버드로 (반투명 겹침)</dt><dd data-pxc-field="overVal">' + cfg.overdrawText + '</dd><dd class="pxc-sub" data-pxc-field="overSub">같은 화면 자리를 덧그리는 부담입니다</dd></div>',
   '</dl>',

   '<p class="pxc-note" aria-live="polite" data-pxc-field="note" data-pxc-tone="note">' + cfg.note + '</p>',
   '<figcaption>' + CAPTION_BASE + ' · 각 입자의 위치, 속도, 중력, 수명 감쇠를 직접 계산합니다.</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function mountParticles(host) {
  let preset = 'burst'
  let list = createParticleSnapshot('burst')
  let continuous = false
  let animating = false
  let lastNow = 0
  let emitTimer = 0
  let batchSeed = 100

  const stageSlot = host.querySelector('[data-pt-stage]')
  const curveSlot = host.querySelector('[data-pt-curve]')
  const playBtn = host.querySelector('[data-pt-act="play"]')

  const life = createLifecycle(host, function () {
   if (continuous || animating) stopAll()
  })

  function draw() {
   const cfg = PARTICLE_PRESETS[preset]
   const overlap = estimateOverdraw(list)
   stageSlot.innerHTML = renderParticleStageMarkup(preset, list)
   curveSlot.innerHTML = renderParticleCurveMarkup(preset, list)
   setPressed(host, 'data-pt-mode', preset)

   const highOver = preset === 'overdraw' && overlap >= 7
   setField(host, 'stageTag', highOver ? '단서 가려짐 ⚠' : '단서 선명')
   setTone(host, 'stageTag', highOver ? 'warm' : 'teal')
   setField(host, 'curveTag', '수명 ' + cfg.life.toFixed(2) + '초')
   setTone(host, 'curveTag', preset === 'overdraw' ? 'warm' : '')

   setField(host, 'activeCnt', list.length + '개')
   setField(host, 'activeSub', list.length === 0 ? '모든 입자가 수명을 마치고 사라졌습니다' : '수명이 끝나면 자동으로 0개가 됩니다')
   setField(host, 'lifeVal', cfg.life.toFixed(2) + '초')
   setField(host, 'lifeSub', preset === 'overdraw' ? '긴 수명 탓에 화면에 오래 겹쳐 남습니다' : '짧은 수명으로 잔상이 남지 않습니다')
   setField(host, 'overVal', highOver ? ('높음 (' + overlap + '겹+)') : cfg.overdrawText)
   setField(host, 'overSub', highOver ? '중요한 경고 문구가 흐려집니다' : '같은 화면 자리를 덧그리는 부담입니다')
   setTone(host, 'mOver', highOver ? 'warm' : 'teal')

   setField(host, 'note', cfg.note)
   setTone(host, 'note', preset === 'overdraw' ? 'warm' : 'teal')
   setButtonLabel(playBtn, continuous ? 'pause' : 'play', continuous ? '정지' : '연속 방출')
  }

  function stopAll() {
   continuous = false
   animating = false
   life.cancelFrame()
   draw()
  }

  function loop(now) {
   if ((!continuous && !animating) || life.isDisposed()) return
   const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000))
   lastNow = now

   if (continuous) {
    emitTimer -= dt
    if (emitTimer <= 0) {
     batchSeed += 37
     const fresh = spawnParticleBatch(preset, batchSeed)
     list = list.concat(fresh).slice(-64)
     emitTimer = preset === 'overdraw' ? 0.52 : 0.72
    }
   }

   list = stepParticles(list, dt)
   draw()

   if (!continuous && list.length === 0) {
    animating = false
    life.cancelFrame()
    return
   }
   life.scheduleFrame(loop)
  }

  function startLoop() {
   lastNow = performance.now()
   animating = true
   life.scheduleFrame(loop)
  }

  life.addEvent(host, 'click', function (e) {
   const mBtn = e.target.closest('[data-pt-mode]')
   if (mBtn && host.contains(mBtn)) {
    const next = mBtn.getAttribute('data-pt-mode')
    if (next && PARTICLE_PRESETS[next] && next !== preset) {
     continuous = false; animating = false; life.cancelFrame()
     preset = next
     list = createParticleSnapshot(preset)
     draw()
    }
    return
   }
   const actBtn = e.target.closest('[data-pt-act]')
   if (actBtn && host.contains(actBtn)) {
    const act = actBtn.getAttribute('data-pt-act')
    if (act === 'once') {
     continuous = false
     batchSeed += 37
     list = spawnParticleBatch(preset, batchSeed)
     draw()
     startLoop()
    } else if (act === 'play') {
     if (continuous) {
      stopAll()
     } else {
      continuous = true
      emitTimer = 0
      draw()
      startLoop()
     }
    } else if (act === 'reset') {
     continuous = false; animating = false; life.cancelFrame()
     list = createParticleSnapshot(preset)
     draw()
    }
   }
  })

  draw()
  return life.cleanup
 }

 /* =========================================================================
    공개 인터페이스: window.PX_CONCEPTS = { html(id), mount(host) }
    ========================================================================= */
 const BUILDERS = {
  astar: buildAstarHTML,
  pool: buildPoolHTML,
  seed: buildSeedHTML,
  rig: buildRigHTML,
  sprites: buildSpritesHTML,
  particles: buildParticlesHTML
 }

 const MOUNTERS = {
  astar: mountAstar,
  pool: mountPool,
  seed: mountSeed,
  rig: mountRig,
  sprites: mountSprites,
  particles: mountParticles
 }

 function html(id) {
  if (typeof id !== 'string' || VALID_IDS.indexOf(id) === -1) return ''
  return BUILDERS[id]()
 }

 function mount(host) {
  if (!host || typeof host.getAttribute !== 'function') {
   return function () {}
  }
  const id = host.getAttribute('data-id')
  if (!id || !MOUNTERS[id]) {
   return function () {}
  }
  return MOUNTERS[id](host)
 }

 window.PX_CONCEPTS = {
  html: html,
  mount: mount
 }
})()
