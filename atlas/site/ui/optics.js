'use strict'
;(function () {
 const CAPTION = '개념도 · Play-X Studio · 2026.12.21'

 const SHADER_STATES = {
  glossy: {
   label: '유광',
   roughness: '0.12',
   tag: '거칠기 0.12 · 유광',
   reflect: '정반사 집중',
   reflectSub: '반사각이 한 방향으로 모입니다',
   highlight: '좁고 선명한 광택',
   highlightSub: '주변 빛과 모서리 반사가 또렷합니다',
   callout: '좁은 정반사 광택',
   note: '같은 절삭 구형 샘플과 같은 조명에서 거칠기만 낮춘 상태입니다. 미세 표면이 매끈해 빛이 한 방향으로 모이므로 좁고 선명한 광택과 절삭 모서리 반사가 맺힙니다.'
  },
  satin: {
   label: '반광',
   roughness: '0.45',
   tag: '거칠기 0.45 · 반광',
   reflect: '정반사·난반사 혼합',
   reflectSub: '반사광이 완만한 폭으로 퍼집니다',
   highlight: '부드럽게 번진 띠',
   highlightSub: '표면 색과 은은한 광택이 함께 보입니다',
   callout: '부드러운 반광 띠',
   note: '같은 형상에서 거칠기를 중간으로 높인 상태입니다. 미세 굴곡이 반사광을 완만하게 퍼뜨려 날카로운 반사점은 줄고 부드러운 광택 띠가 남습니다.'
  },
  matte: {
   label: '무광',
   roughness: '0.88',
   tag: '거칠기 0.88 · 무광',
   reflect: '난반사 분산',
   reflectSub: '빛이 사방으로 고르게 흩어집니다',
   highlight: '넓고 차분한 명암',
   highlightSub: '광택 점 없이 빛 방향만 부드럽게 드러납니다',
   callout: '넓은 난반사 명암',
   note: '같은 형상과 같은 조명에서 거칠기만 높인 상태입니다. 미세 요철이 빛을 사방으로 흩어 뚜렷한 반사점 없이 차분한 초벌 도자기 같은 표면이 됩니다.'
  }
 }

 const DRAWCALL_STATES = {
  individual: {
   label: '개별 그리기',
   tag: '객체 24개 · 개별 설정',
   pipeTag: '이론적 호출 24회',
   materialSwitch: '최대 24회',
   materialSub: '가로등마다 재질 상태를 따로 지정합니다',
   drawCalls: '24회',
   drawCallsTone: 'warm',
   drawCallsSub: '가로등 1개당 그리기 요청 1회입니다',
   note: '같은 모양의 가로등 24개라도 각각 별도 재질과 상태로 처리하면 CPU가 매번 상태를 바꾸고 그리기를 따로 요청합니다. 이론적 그리기 호출은 24회입니다.'
  },
  shared: {
   label: '같은 재질 공유',
   tag: '공유 재질 1개 · 개별 호출',
   pipeTag: '이론적 호출 24회',
   materialSwitch: '1회',
   materialSub: '공유 재질과 형상을 처음 한 번만 설정합니다',
   drawCalls: '24회',
   drawCallsTone: 'teal',
   drawCallsSub: '위치마다 그리기 요청은 여전히 24회입니다',
   note: '24개 가로등이 하나의 재질과 형상을 공유하면 재질 전환은 1회로 줄어듭니다. 다만 각 위치를 따로 부르는 구조라면 이론적 그리기 호출 횟수는 여전히 24회입니다.'
  },
  instanced: {
   label: '인스턴싱',
   tag: '공유 형상 · 위치 24개 묶음',
   pipeTag: '이론적 호출 1회',
   materialSwitch: '1회',
   materialSub: '공유 재질과 형상을 한 번만 연결합니다',
   drawCalls: '1회',
   drawCallsTone: 'accent',
   drawCallsSub: '위치 배열 24개를 한 번에 묶어 요청합니다',
   note: '같은 형상 1개와 공유 재질 1개에 24개의 위치 목록을 함께 묶어 GPU에 전달합니다. 구조상 이론적 그리기 호출을 1회로 합쳐 요청하는 방식입니다.'
  }
 }

 const UV_STATES = {
  top: {
   label: '윗면',
   full: '윗면 · 운송장 라벨',
   tag2d: '윗면 칸 강조',
   tag3d: '상자 윗면 대응',
   coord: 'U 0.31, V 0.63',
   coordSub: '운송장 라벨 중심 좌표입니다',
   range: 'U 0.25~0.50 · V 0.50~0.75',
   rangeSub: '십자 전개도 위쪽 칸입니다',
   note: '2D 전개도 위쪽 칸(U 0.31, V 0.63)에 그린 파란 운송장 라벨이 입체 상자의 윗면 테이프 왼쪽에 같은 방향과 비율로 나타납니다.'
  },
  front: {
   label: '앞면',
   full: '앞면 · 취급주의 라벨',
   tag2d: '앞면 칸 강조',
   tag3d: '상자 앞면 대응',
   coord: 'U 0.34, V 0.35',
   coordSub: '취급주의 라벨 중심 좌표입니다',
   range: 'U 0.25~0.50 · V 0.25~0.50',
   rangeSub: '십자 전개도 가운데 칸입니다',
   note: '2D 전개도 가운데 칸(U 0.34, V 0.35)에 그린 주황 취급주의 라벨이 입체 상자의 앞면 아래쪽에 그대로 붙습니다. 윗면에서 내려온 테이프도 접힘 선을 따라 이어집니다.'
  },
  right: {
   label: '옆면',
   full: '옆면 · 품목 코드 라벨',
   tag2d: '옆면 칸 강조',
   tag3d: '상자 옆면 대응',
   coord: 'U 0.66, V 0.40',
   coordSub: '품목 코드 라벨 중심 좌표입니다',
   range: 'U 0.50~0.75 · V 0.25~0.50',
   rangeSub: '십자 전개도 오른쪽 칸입니다',
   note: '2D 전개도 오른쪽 칸(U 0.66, V 0.40)에 그린 청록 품목 코드 라벨이 입체 상자의 오른쪽 옆면에 나타납니다. 주황 점선으로 표시한 잘린 변은 접으면 윗면과 한 모서리에서 만납니다.'
  }
 }

 function tabButtons(entries, activeKey) {
  return entries
   .map(function (entry) {
    const key = entry[0]
    const text = entry[1]
    return '<button type="button" data-opt-btn="' + key + '" aria-pressed="' + (key === activeKey ? 'true' : 'false') + '">' + text + '</button>'
   })
   .join('')
 }

 function buildShaderHTML() {
  const s = SHADER_STATES.glossy
  return [
   '<figure class="optics" data-optics="shader" data-state="glossy">',
   '<div class="optics-inner">',
   '<div class="optics-head">',
   '<div class="optics-title"><strong>거칠기와 광택 비교</strong><span>같은 절삭 구형 샘플 · 고정 조명</span></div>',
   '<div class="optics-tabs" role="group" aria-label="표면 거칠기 선택">',
   tabButtons([['glossy', '유광'], ['satin', '반광'], ['matte', '무광']], 'glossy'),
   '</div>',
   '</div>',

   '<div class="optics-stage">',

   // 패널 A: 고급 절삭 셰이더 구형 샘플 SVG
   '<div class="optics-panel">',
   '<div class="optics-panel-head">',
   '<span class="optics-panel-label">절삭 구형 샘플 (동일 형상)</span>',
   '<span class="optics-panel-tag" data-opt-field="tag">' + s.tag + '</span>',
   '</div>',
   '<svg class="optics-svg" viewBox="0 0 420 330" role="img" aria-label="같은 조명 아래 절삭 구형 샘플의 유광, 반광, 무광 표면 반사 비교">',
   '<defs>',
   '<linearGradient id="pxo-sh-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaf1fa"/><stop offset="68%" stop-color="#f7fafe"/><stop offset="100%" stop-color="#eff4fb"/></linearGradient>',
   '<linearGradient id="pxo-sh-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dfe8f3"/><stop offset="45%" stop-color="#edf2f9"/><stop offset="100%" stop-color="#f7f9fd"/></linearGradient>',
   '<linearGradient id="pxo-sh-plinth" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#cdd8e7"/><stop offset="35%" stop-color="#f4f7fc"/><stop offset="70%" stop-color="#dde6f2"/><stop offset="100%" stop-color="#c6d3e3"/></linearGradient>',
   '<radialGradient id="pxo-sh-lampglow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff4c8" stop-opacity="0.95"/><stop offset="45%" stop-color="#ffe599" stop-opacity="0.45"/><stop offset="100%" stop-color="#ffe599" stop-opacity="0"/></radialGradient>',
   '<radialGradient id="pxo-sh-ao" cx="46%" cy="50%" r="50%"><stop offset="0%" stop-color="#172742" stop-opacity="0.34"/><stop offset="55%" stop-color="#1e3558" stop-opacity="0.16"/><stop offset="100%" stop-color="#1e3558" stop-opacity="0"/></radialGradient>',
   '<radialGradient id="pxo-sh-caustic" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#7eb9ff" stop-opacity="0.42"/><stop offset="55%" stop-color="#a8d2ff" stop-opacity="0.18"/><stop offset="100%" stop-color="#a8d2ff" stop-opacity="0"/></radialGradient>',

   // 유광 구면 & 코어 그라데이션
   '<radialGradient id="pxo-sh-gloss-base" cx="32%" cy="27%" r="72%" fx="30%" fy="25%"><stop offset="0%" stop-color="#4e8de0"/><stop offset="32%" stop-color="#2860b4"/><stop offset="66%" stop-color="#143772"/><stop offset="88%" stop-color="#102956"/><stop offset="100%" stop-color="#28589a"/></radialGradient>',
   '<radialGradient id="pxo-sh-gloss-spec" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="1"/><stop offset="32%" stop-color="#f4f9ff" stop-opacity="0.88"/><stop offset="68%" stop-color="#9bcaff" stop-opacity="0.22"/><stop offset="100%" stop-color="#9bcaff" stop-opacity="0"/></radialGradient>',
   '<linearGradient id="pxo-sh-envband" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0%" stop-color="#9ec9ff" stop-opacity="0.06"/><stop offset="28%" stop-color="#e5f2ff" stop-opacity="0.48"/><stop offset="52%" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="78%" stop-color="#8cbdff" stop-opacity="0.38"/><stop offset="100%" stop-color="#8cbdff" stop-opacity="0.04"/></linearGradient>',
   '<linearGradient id="pxo-sh-gloss-bevel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d7ecff"/><stop offset="28%" stop-color="#5a97e4"/><stop offset="62%" stop-color="#1f498b"/><stop offset="100%" stop-color="#69a5ea"/></linearGradient>',

   // 반광 구면 & 코어 그라데이션
   '<radialGradient id="pxo-sh-satin-base" cx="34%" cy="28%" r="72%" fx="33%" fy="27%"><stop offset="0%" stop-color="#5d94d6"/><stop offset="38%" stop-color="#3165ad"/><stop offset="74%" stop-color="#1d4279"/><stop offset="93%" stop-color="#1a3765"/><stop offset="100%" stop-color="#335e97"/></radialGradient>',
   '<radialGradient id="pxo-sh-satin-spec" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f4f9ff" stop-opacity="0.72"/><stop offset="46%" stop-color="#b5d6ff" stop-opacity="0.32"/><stop offset="100%" stop-color="#b5d6ff" stop-opacity="0"/></radialGradient>',
   '<linearGradient id="pxo-sh-satin-bevel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9cc6f4"/><stop offset="45%" stop-color="#4578bd"/><stop offset="82%" stop-color="#224a82"/><stop offset="100%" stop-color="#4e7ec0"/></linearGradient>',

   // 무광 구면 & 코어 그라데이션
   '<radialGradient id="pxo-sh-matte-base" cx="35%" cy="30%" r="74%" fx="36%" fy="30%"><stop offset="0%" stop-color="#6c96c9"/><stop offset="42%" stop-color="#4672ab"/><stop offset="78%" stop-color="#2b4f82"/><stop offset="100%" stop-color="#24436e"/></radialGradient>',
   '<linearGradient id="pxo-sh-matte-bevel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7ca2cf"/><stop offset="50%" stop-color="#4d75a8"/><stop offset="100%" stop-color="#2f5282"/></linearGradient>',
   '<pattern id="pxo-sh-grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.65" fill="#ffffff" fill-opacity="0.09"/><circle cx="4.5" cy="4.2" r="0.6" fill="#0d1e38" fill-opacity="0.1"/></pattern>',

   // 오목 내부 공간 음영
   '<radialGradient id="pxo-sh-cavity" cx="62%" cy="62%" r="65%"><stop offset="0%" stop-color="#193b6b"/><stop offset="58%" stop-color="#0e2444"/><stop offset="100%" stop-color="#09182f"/></radialGradient>',

   // 클립 패스 (외구 및 절삭 내벽)
   '<clipPath id="pxo-sh-clip-outer"><circle cx="208" cy="154" r="94"/></clipPath>',
   '<clipPath id="pxo-sh-clip-inner"><ellipse cx="234" cy="172" rx="37" ry="49" transform="rotate(-24 234 172)"/></clipPath>',
   '<marker id="pxo-sh-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#d97706"/></marker>',
   '</defs>',

   // 스튜디오 배경 + 바닥
   '<rect x="0" y="0" width="420" height="236" fill="url(#pxo-sh-wall)"/>',
   '<rect x="0" y="236" width="420" height="94" fill="url(#pxo-sh-floor)"/>',
   '<line x1="0" y1="236" x2="420" y2="236" stroke="#d5e0ee" stroke-width="1"/>',

   // 좌상단 고정 광원 (소프트박스 + 입사광선)
   '<circle cx="58" cy="54" r="40" fill="url(#pxo-sh-lampglow)"/>',
   '<g transform="translate(54 50) rotate(-34)">',
   '<rect x="-18" y="-11" width="36" height="14" rx="4" fill="#324663"/>',
   '<rect x="-14" y="1" width="28" height="7" rx="2.5" fill="#fff6d4" stroke="#f59e0b" stroke-width="1.2"/>',
   '</g>',
   '<g stroke="#d97706" stroke-width="1.6" stroke-dasharray="4 3.5" stroke-linecap="round" marker-end="url(#pxo-sh-arr)">',
   '<line x1="76" y1="68" x2="119" y2="95"/>',
   '<line x1="66" y1="81" x2="108" y2="108"/>',
   '<line x1="87" y1="57" x2="131" y2="83"/>',
   '</g>',
   '<text x="16" y="24" font-size="13.5" font-weight="700" fill="#2c4362">고정 광원</text>',

   // 턴테이블 받침 + 접지 그림자
   '<ellipse cx="208" cy="260" rx="116" ry="26" fill="url(#pxo-sh-plinth)" stroke="#c7d4e4" stroke-width="1.1"/>',
   '<ellipse cx="208" cy="255" rx="110" ry="22" fill="#f3f7fc" stroke="#d5e0ee" stroke-width="1"/>',
   '<ellipse cx="222" cy="253" rx="82" ry="16" fill="url(#pxo-sh-ao)"/>',
   '<ellipse cx="208" cy="250" rx="42" ry="8" fill="#132542" fill-opacity="0.28"/>',
   '<ellipse class="sh-layer sh-glossy" cx="176" cy="257" rx="34" ry="7" fill="url(#pxo-sh-caustic)"/>',

   // ── 절삭 구형 샘플 본체 (3개 상태가 공유하는 동일 형상) ──
   '<g clip-path="url(#pxo-sh-clip-outer)">',

   // 1) 유광 레이어
   '<g class="sh-layer sh-glossy">',
   '<circle cx="208" cy="154" r="94" fill="url(#pxo-sh-gloss-base)"/>',
   // 곡면 환경 반사 띠
   '<path d="M110 176 Q178 214 298 168 L308 190 Q180 232 108 196 Z" fill="url(#pxo-sh-envband)"/>',
   // 스튜디오 소프트박스 창문 반사 (곡면 왜곡 사각형)
   '<path d="M148 92 Q169 78 192 84 Q188 106 168 122 Q148 112 148 92 Z" fill="#ffffff" fill-opacity="0.82"/>',
   '<path d="M153 96 Q168 85 186 89 Q182 104 168 116 Q154 109 153 96 Z" fill="#ffffff" fill-opacity="0.96"/>',
   // 날카로운 주 스페큘러 코어
   '<ellipse cx="166" cy="100" rx="18" ry="12" transform="rotate(-32 166 100)" fill="url(#pxo-sh-gloss-spec)"/>',
   // 림 프레넬 하이라이트 (우측 상단과 하단 바운스)
   '<path d="M126 196 A89 89 0 0 0 264 222" fill="none" stroke="#93c5fd" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>',
   '<path d="M146 80 A88 88 0 0 1 256 79" fill="none" stroke="#dceeff" stroke-opacity="0.4" stroke-width="2.2" stroke-linecap="round"/>',
   '</g>',

   // 2) 반광 레이어
   '<g class="sh-layer sh-satin">',
   '<circle cx="208" cy="154" r="94" fill="url(#pxo-sh-satin-base)"/>',
   '<path d="M110 182 Q178 216 298 174 L306 202 Q180 238 110 206 Z" fill="url(#pxo-sh-envband)" fill-opacity="0.34"/>',
   '<ellipse cx="171" cy="105" rx="44" ry="30" transform="rotate(-30 171 105)" fill="url(#pxo-sh-satin-spec)"/>',
   '<path d="M132 198 A88 88 0 0 0 258 222" fill="none" stroke="#9ec5f2" stroke-opacity="0.22" stroke-width="3" stroke-linecap="round"/>',
   '</g>',

   // 3) 무광 레이어
   '<g class="sh-layer sh-matte">',
   '<circle cx="208" cy="154" r="94" fill="url(#pxo-sh-matte-base)"/>',
   '<circle cx="208" cy="154" r="94" fill="url(#pxo-sh-grain)"/>',
   '</g>',

   // 형상 동일성을 보여 주는 정밀 위도·경도 참조선
   '<ellipse cx="208" cy="154" rx="94" ry="30" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1"/>',
   '<ellipse cx="208" cy="154" rx="34" ry="94" transform="rotate(-14 208 154)" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>',

   // ── 정밀 절삭 단면 (외벽 베벨 + 오목 내부 + 내부 코어 구) ──
   // 외벽 베벨 도넛
   '<ellipse class="sh-layer sh-glossy" cx="241" cy="169" rx="50" ry="63" transform="rotate(-24 241 169)" fill="url(#pxo-sh-gloss-bevel)" stroke="#e6f3ff" stroke-opacity="0.88" stroke-width="1.8"/>',
   '<ellipse class="sh-layer sh-satin" cx="241" cy="169" rx="50" ry="63" transform="rotate(-24 241 169)" fill="url(#pxo-sh-satin-bevel)" stroke="#b8d7fa" stroke-opacity="0.52" stroke-width="1.4"/>',
   '<ellipse class="sh-layer sh-matte" cx="241" cy="169" rx="50" ry="63" transform="rotate(-24 241 169)" fill="url(#pxo-sh-matte-bevel)" stroke="#88acd5" stroke-opacity="0.34" stroke-width="1.1"/>',

   // 유광 시 절삭 모서리 상단 턱의 날카로운 스페큘러 글린트
   '<path class="sh-layer sh-glossy" d="M196 150 Q206 116 244 109" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-opacity="0.92"/>',

   // 오목 내부 공간 + 내부 코어 구 (동일 재질 동기화)
   '<ellipse cx="234" cy="172" rx="37" ry="49" transform="rotate(-24 234 172)" fill="url(#pxo-sh-cavity)"/>',
   '<g clip-path="url(#pxo-sh-clip-inner)">',
   '<g class="sh-layer sh-glossy">',
   '<circle cx="222" cy="166" r="40" fill="url(#pxo-sh-gloss-base)"/>',
   '<ellipse cx="208" cy="147" rx="10" ry="6.5" transform="rotate(-28 208 147)" fill="#ffffff" fill-opacity="0.94"/>',
   '<path d="M192 184 Q220 202 254 184" fill="none" stroke="#b9dcff" stroke-opacity="0.42" stroke-width="3"/>',
   '</g>',
   '<g class="sh-layer sh-satin">',
   '<circle cx="222" cy="166" r="40" fill="url(#pxo-sh-satin-base)"/>',
   '<ellipse cx="210" cy="149" rx="18" ry="12" transform="rotate(-28 210 149)" fill="url(#pxo-sh-satin-spec)"/>',
   '</g>',
   '<g class="sh-layer sh-matte">',
   '<circle cx="222" cy="166" r="40" fill="url(#pxo-sh-matte-base)"/>',
   '<circle cx="222" cy="166" r="40" fill="url(#pxo-sh-grain)"/>',
   '</g>',
   '</g>',
   '<ellipse cx="234" cy="172" rx="37" ry="49" transform="rotate(-24 234 172)" fill="none" stroke="#0c1f3d" stroke-opacity="0.55" stroke-width="1.4"/>',
   '</g>',

   // 외구 깔끔한 테두리
   '<circle cx="208" cy="154" r="94" fill="none" stroke="#163563" stroke-opacity="0.22" stroke-width="1.2"/>',

   // 깔끔한 우측 지시선 콜아웃 (구와 겹치지 않는 여백 배치)
   '<g>',
   '<line x1="184" y1="95" x2="262" y2="42" stroke="#2c5385" stroke-width="1.3" stroke-dasharray="3 2.5"/>',
   '<circle cx="184" cy="95" r="3.5" fill="#ffffff" stroke="#196ee8" stroke-width="2"/>',
   '<rect x="262" y="25" width="144" height="30" rx="8" fill="#ffffff" fill-opacity="0.94" stroke="#cfe0f5" stroke-width="1.2"/>',
   '<text x="334" y="45" text-anchor="middle" font-size="13.5" font-weight="700" fill="#173869" data-opt-field="callout">' + s.callout + '</text>',
   '</g>',

   '<g>',
   '<line x1="278" y1="194" x2="318" y2="215" stroke="#476182" stroke-width="1.2"/>',
   '<circle cx="278" cy="194" r="3" fill="#ffffff" stroke="#36557d" stroke-width="1.8"/>',
   '<text x="322" y="213" font-size="12.5" font-weight="700" fill="#2c4362">절삭 모서리</text>',
   '<text x="322" y="229" font-size="11.5" font-weight="500" fill="#546883">내부 코어 동일 재질</text>',
   '</g>',

   // 하단 조건 안내 텍스트
   '<text x="16" y="314" font-size="12.5" font-weight="600" fill="#4f647e">형상 · 광원 · 기본색 고정, 거칠기 값만 전환</text>',
   '</svg>',
   '</div>',

   // 패널 B: 미세 표면 요철 반사 단면도 SVG
   '<div class="optics-panel">',
   '<div class="optics-panel-head">',
   '<span class="optics-panel-label">미세 표면 반사 단면</span>',
   '<span class="optics-panel-tag">빛의 퍼짐 원리</span>',
   '</div>',
   '<svg class="optics-svg" viewBox="0 0 320 248" role="img" aria-label="미세 표면 거칠기에 따른 입사광과 반사광의 방향 차이 단면도">',
   '<defs>',
   '<pattern id="pxo-sh-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#1e4986" stroke-opacity="0.18" stroke-width="2"/></pattern>',
   '<marker id="pxo-sh-in" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#d97706"/></marker>',
   '<marker id="pxo-sh-out-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#196ee8"/></marker>',
   '<marker id="pxo-sh-out-t" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#0d8a7e"/></marker>',
   '<marker id="pxo-sh-out-w" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#c96227"/></marker>',
   '</defs>',

   '<rect x="0" y="0" width="320" height="248" fill="#f7fafe"/>',

   // 좌상단 입사광 4줄기 (공통)
   '<text x="16" y="26" font-size="13.5" font-weight="700" fill="#b45309">입사광</text>',
   '<g stroke="#d97706" stroke-width="2" stroke-linecap="round" marker-end="url(#pxo-sh-in)">',
   '<line x1="26" y1="54" x2="112" y2="152"/>',
   '<line x1="48" y1="48" x2="136" y2="152"/>',
   '<line x1="70" y1="42" x2="160" y2="152"/>',
   '<line x1="92" y1="36" x2="184" y2="152"/>',
   '</g>',

   // 우상단 시선 아이콘 (공통)
   '<g transform="translate(274 34)">',
   '<path d="M-16 0 Q0 -11 16 0 Q0 11 -16 0 Z" fill="#ffffff" stroke="#2c4566" stroke-width="1.7"/>',
   '<circle cx="0" cy="0" r="4.5" fill="#196ee8"/>',
   '<circle cx="-1.5" cy="-1.5" r="1.4" fill="#ffffff"/>',
   '<text x="0" y="22" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2c4566">시선</text>',
   '</g>',

   // 1) 유광: 매끈한 표면 + 좁은 정반사 원뿔
   '<g class="sh-layer sh-glossy">',
   '<path d="M150 162 L238 44 L274 62 Z" fill="#196ee8" fill-opacity="0.14"/>',
   '<g stroke="#196ee8" stroke-width="2.1" stroke-linecap="round" marker-end="url(#pxo-sh-out-b)">',
   '<line x1="116" y1="160" x2="210" y2="52"/>',
   '<line x1="140" y1="160" x2="232" y2="50"/>',
   '<line x1="164" y1="160" x2="252" y2="54"/>',
   '<line x1="188" y1="160" x2="269" y2="63"/>',
   '</g>',
   '<path d="M16 164 L304 164 L304 234 L16 234 Z" fill="#d8e7fb"/>',
   '<path d="M16 164 L304 164 L304 234 L16 234 Z" fill="url(#pxo-sh-hatch)"/>',
   '<line x1="16" y1="164" x2="304" y2="164" stroke="#1859b8" stroke-width="3"/>',
   '<text x="218" y="102" text-anchor="middle" font-size="13" font-weight="700" fill="#1255b5">좁은 정반사</text>',
   '</g>',

   // 2) 반광: 완만한 물결 표면 + 중간 부채꼴 반사
   '<g class="sh-layer sh-satin">',
   '<path d="M152 162 L192 42 Q242 52 288 94 Z" fill="#0d8a7e" fill-opacity="0.14"/>',
   '<g stroke="#0d8a7e" stroke-width="2" stroke-linecap="round" marker-end="url(#pxo-sh-out-t)">',
   '<line x1="116" y1="160" x2="188" y2="54"/>',
   '<line x1="140" y1="162" x2="225" y2="56"/>',
   '<line x1="164" y1="160" x2="258" y2="74"/>',
   '<line x1="188" y1="163" x2="282" y2="104"/>',
   '</g>',
   '<path d="M16 164 Q36 158 56 164 T96 164 T136 164 T176 164 T216 164 T256 164 T304 164 L304 234 L16 234 Z" fill="#d9eef0"/>',
   '<path d="M16 164 Q36 158 56 164 T96 164 T136 164 T176 164 T216 164 T256 164 T304 164 L304 234 L16 234 Z" fill="url(#pxo-sh-hatch)"/>',
   '<path d="M16 164 Q36 158 56 164 T96 164 T136 164 T176 164 T216 164 T256 164 T304 164" fill="none" stroke="#0c776d" stroke-width="3"/>',
   '<text x="234" y="128" text-anchor="middle" font-size="13" font-weight="700" fill="#0b6f66">중간 확산</text>',
   '</g>',

   // 3) 무광: 거친 톱니 미세 요철 + 전방향 난반사
   '<g class="sh-layer sh-matte">',
   '<path d="M74 158 A88 88 0 0 1 256 158 Z" fill="#c96227" fill-opacity="0.12"/>',
   '<g stroke="#c96227" stroke-width="1.9" stroke-linecap="round" marker-end="url(#pxo-sh-out-w)">',
   '<line x1="116" y1="158" x2="88" y2="96"/>',
   '<line x1="140" y1="160" x2="152" y2="62"/>',
   '<line x1="164" y1="158" x2="220" y2="70"/>',
   '<line x1="188" y1="160" x2="274" y2="112"/>',
   '</g>',
   '<path d="M16 165 L26 156 L36 167 L46 157 L56 168 L66 156 L76 167 L86 157 L96 168 L106 156 L116 167 L126 156 L136 168 L146 157 L156 167 L166 156 L176 168 L186 156 L196 167 L206 157 L216 168 L226 156 L236 167 L246 157 L256 168 L266 156 L276 167 L286 157 L296 166 L304 161 L304 234 L16 234 Z" fill="#efe3d8"/>',
   '<path d="M16 165 L26 156 L36 167 L46 157 L56 168 L66 156 L76 167 L86 157 L96 168 L106 156 L116 167 L126 156 L136 168 L146 157 L156 167 L166 156 L176 168 L186 156 L196 167 L206 157 L216 168 L226 156 L236 167 L246 157 L256 168 L266 156 L276 167 L286 157 L296 166 L304 161 L304 234 L16 234 Z" fill="url(#pxo-sh-hatch)"/>',
   '<path d="M16 165 L26 156 L36 167 L46 157 L56 168 L66 156 L76 167 L86 157 L96 168 L106 156 L116 167 L126 156 L136 168 L146 157 L156 167 L166 156 L176 168 L186 156 L196 167 L206 157 L216 168 L226 156 L236 167 L246 157 L256 168 L266 156 L276 167 L286 157 L296 166 L304 161" fill="none" stroke="#b55119" stroke-width="2.6" stroke-linejoin="round"/>',
   '<text x="234" y="136" text-anchor="middle" font-size="13" font-weight="700" fill="#a84915">사방 난반사</text>',
   '</g>',

   '<rect x="74" y="196" width="172" height="24" rx="6" fill="#ffffff" fill-opacity="0.88"/>',
   '<text x="160" y="213" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2c4362">재질 표면 확대 단면</text>',
   '</svg>',
   '</div>',

   '</div>',

   // 하단 핵심 용어 지표 바
   '<dl class="optics-metrics">',
   '<div class="optics-card" data-tone="accent"><dt>거칠기 (Roughness)</dt><dd data-opt-field="roughness">' + s.roughness + '</dd><dd class="optics-meter" aria-hidden="true"><i class="sh-meter-fill"></i></dd></div>',
   '<div class="optics-card"><dt>주된 빛 반사</dt><dd data-opt-field="reflect">' + s.reflect + '</dd><dd class="optics-sub" data-opt-field="reflectSub">' + s.reflectSub + '</dd></div>',
   '<div class="optics-card"><dt>하이라이트 특징</dt><dd data-opt-field="highlight">' + s.highlight + '</dd><dd class="optics-sub" data-opt-field="highlightSub">' + s.highlightSub + '</dd></div>',
   '</dl>',

   '<p class="optics-note" aria-live="polite" data-opt-field="note">' + s.note + '</p>',
   '<figcaption>' + CAPTION + '</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function buildDrawcallHTML() {
  const s = DRAWCALL_STATES.individual

  // 6열 x 4줄 = 동일한 가로등 24개 (등각 산책로 좌표 생성 및 Y정렬)
  const lamps = []
  let idx = 1
  for (let r = 0; r < 4; r++) {
   const pathGapX = r >= 2 ? 16 : 0
   const pathGapY = r >= 2 ? 8 : 0
   for (let c = 0; c < 6; c++) {
    const x = 52 + c * 35 + r * 38 + pathGapX
    const y = 166 - c * 17.5 + r * 19 + pathGapY
    lamps.push({ id: idx++, c: c, r: r, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 })
   }
  }
  const sortedLamps = lamps.slice().sort(function (a, b) {
   return a.y - b.y || a.x - b.x
  })

  // 모드별 밑동 마커 생성
  const indivRings = sortedLamps
   .map(function (p) {
    return '<ellipse cx="' + p.x + '" cy="' + p.y + '" rx="10.5" ry="5.5" fill="none" stroke="#d96426" stroke-width="1.6"/>'
   })
   .join('')

  const sharedDots = sortedLamps
   .map(function (p) {
    return '<circle cx="' + p.x + '" cy="' + (p.y + 3) + '" r="2.7" fill="#196ee8" stroke="#ffffff" stroke-width="0.9"/>'
   })
   .join('')

  const instPins = sortedLamps
   .map(function (p) {
    return '<circle cx="' + p.x + '" cy="' + p.y + '" r="2.6" fill="#1266da" stroke="#ffffff" stroke-width="1"/>'
   })
   .join('')

  const lampUses = sortedLamps
   .map(function (p) {
    return '<use href="#pxo-dc-lamp" x="' + p.x + '" y="' + p.y + '"/>'
   })
   .join('')

  // 공유 재질 연결선 (4줄의 가로등을 좌하단 공유 재질 칩에서 분기해 연결)
  const sharedRails = [0, 1, 2, 3]
   .map(function (r) {
    const a = lamps[r * 6]
    const b = lamps[r * 6 + 5]
    return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#0d8a7e" stroke-width="1.6" stroke-opacity="0.58"/>'
   })
   .join('')

  // GPU 내부 병렬 24개 타일 (인스턴싱 파이프라인용)
  const gpuGrid = []
  for (let gy = 0; gy < 4; gy++) {
   for (let gx = 0; gx < 6; gx++) {
    gpuGrid.push('<rect x="' + (222 + gx * 12) + '" y="' + (132 + gy * 13) + '" width="8.5" height="9" rx="2" fill="#196ee8" fill-opacity="0.82"/>')
   }
  }

  return [
   '<figure class="optics" data-optics="drawcall" data-state="individual">',
   '<div class="optics-inner">',
   '<div class="optics-head">',
   '<div class="optics-title"><strong>같은 가로등 24개의 그리기 요청 구조</strong><span>요청 방식별 이론적 호출 비교</span></div>',
   '<div class="optics-tabs" role="group" aria-label="그리기 요청 방식 선택">',
   tabButtons([['individual', '개별 그리기'], ['shared', '같은 재질 공유'], ['instanced', '인스턴싱']], 'individual'),
   '</div>',
   '</div>',

   '<div class="optics-stage">',

   // 패널 A: 등각 산책로 위 24개 동일 가로등
   '<div class="optics-panel">',
   '<div class="optics-panel-head">',
   '<span class="optics-panel-label">장면 배치 · 동일 가로등 24개</span>',
   '<span class="optics-panel-tag" data-opt-field="tag">' + s.tag + '</span>',
   '</div>',
   '<svg class="optics-svg" viewBox="0 0 420 296" role="img" aria-label="등각 산책로에 배치된 동일한 가로등 24개가 요청 방식에 따라 묶이는 구조">',
   '<defs>',
   '<linearGradient id="pxo-dc-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f1f6fc"/><stop offset="100%" stop-color="#f9fbfe"/></linearGradient>',
   '<g id="pxo-dc-lamp">',
   '<ellipse cx="2.5" cy="1" rx="7.5" ry="3.4" fill="#1d3554" fill-opacity="0.16"/>',
   '<polygon points="-4,0 0,-2.4 4,0 0,2.2" fill="#3a4c66"/>',
   '<rect x="-1.4" y="-26" width="2.8" height="25.5" rx="1" fill="#2c3e58"/>',
   '<rect x="-2.6" y="-10" width="5.2" height="2" rx="1" fill="#4f6482"/>',
   '<path d="M-4.6 -26 L4.6 -26 L3.2 -32 L-3.2 -32 Z" fill="#fff3c4" stroke="#d97706" stroke-width="0.9"/>',
   '<path d="M-6.2 -31.5 L0 -36 L6.2 -31.5 Z" fill="#25364f"/>',
   '<circle cx="0" cy="-29" r="2" fill="#ffffff" fill-opacity="0.88"/>',
   '</g>',
   '</defs>',

   '<rect x="0" y="0" width="420" height="296" fill="url(#pxo-dc-bg)"/>',

   // 등각 공원 바닥 + 중앙 산책로
   '<polygon points="22,164 232,59 398,142 188,247" fill="#e2eee5" stroke="#c7d8cd" stroke-width="1.2"/>',
   '<polygon points="94,200 304,95 334,110 124,215" fill="#e9eff6" stroke="#cfdbe8" stroke-width="1"/>',
   '<line x1="109" y1="207.5" x2="319" y2="102.5" stroke="#cad7e6" stroke-width="1.2" stroke-dasharray="5 4"/>',

   // 모드별 바닥 오버레이 (가로등 뒤 레이어)
   '<g class="dc-layer dc-individual">',
   indivRings,
   '</g>',

   '<g class="dc-layer dc-shared">',
   sharedRails,
   '<path d="M52 166 L90 185 L144 212 L182 231" fill="none" stroke="#0d8a7e" stroke-width="2" stroke-dasharray="3 2.5"/>',
   '</g>',

   '<g class="dc-layer dc-instanced">',
   '<polygon points="34,164 234,64 386,140 186,240" fill="#196ee8" fill-opacity="0.08" stroke="#196ee8" stroke-width="2.2" stroke-dasharray="7 4"/>',
   '</g>',

   // 24개 가로등 본체 (Y정렬)
   lampUses,

   // 모드별 전면 표식 (호출 번호 / 호출 점 / 위치 핀)
   '<g class="dc-layer dc-individual">',
   '<rect x="24" y="176" width="30" height="19" rx="5" fill="#fff4ed" stroke="#d96426" stroke-width="1.1"/><text x="39" y="189.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b54812">#1</text>',
   '<rect x="198" y="34" width="34" height="19" rx="5" fill="#fff4ed" stroke="#d96426" stroke-width="1.1"/><text x="215" y="47.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b54812">#6</text>',
   '<rect x="356" y="148" width="38" height="19" rx="5" fill="#fff4ed" stroke="#d96426" stroke-width="1.1"/><text x="375" y="161.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b54812">#24</text>',
   '<rect x="14" y="260" width="392" height="24" rx="7" fill="#ffffff" fill-opacity="0.92" stroke="#ebd5c7" stroke-width="1"/>',
   '<circle cx="29" cy="272" r="4.5" fill="none" stroke="#d96426" stroke-width="1.8"/>',
   '<text x="41" y="276" font-size="12" font-weight="600" fill="#5e3a27">가로등마다 재질 상태 설정과 그리기 요청을 각각 보냅니다 (24회)</text>',
   '</g>',

   '<g class="dc-layer dc-shared">',
   sharedDots,
   '<rect x="14" y="260" width="392" height="24" rx="7" fill="#ffffff" fill-opacity="0.92" stroke="#c8e3df" stroke-width="1"/>',
   '<line x1="24" y1="272" x2="38" y2="272" stroke="#0d8a7e" stroke-width="2.4"/>',
   '<circle cx="152" cy="272" r="3.5" fill="#196ee8"/>',
   '<text x="44" y="276" font-size="12" font-weight="600" fill="#145c55">공유 재질 1개</text>',
   '<text x="162" y="276" font-size="12" font-weight="600" fill="#1c4a82">각 위치마다 개별 호출 24회 유지</text>',
   '</g>',

   '<g class="dc-layer dc-instanced">',
   instPins,
   '<rect x="16" y="16" width="178" height="26" rx="8" fill="#196ee8"/>',
   '<text x="105" y="33.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">인스턴스 1묶음 (위치 24개)</text>',
   '<rect x="14" y="260" width="392" height="24" rx="7" fill="#ffffff" fill-opacity="0.92" stroke="#c7dcf7" stroke-width="1"/>',
   '<rect x="24" y="266" width="14" height="12" rx="2.5" fill="#196ee8" fill-opacity="0.14" stroke="#196ee8" stroke-width="1.4" stroke-dasharray="3 2"/>',
   '<text x="45" y="276" font-size="12" font-weight="600" fill="#194b8c">동일 형상·재질에 24개 위치 목록을 묶어 단 1회 요청합니다</text>',
   '</g>',
   '</svg>',
   '</div>',

   // 패널 B: CPU -> GPU 파이프라인 구조도
   '<div class="optics-panel">',
   '<div class="optics-panel-head">',
   '<span class="optics-panel-label">CPU → GPU 요청 구조</span>',
   '<span class="optics-panel-tag" data-opt-field="pipeTag">' + s.pipeTag + '</span>',
   '</div>',
   '<svg class="optics-svg" viewBox="0 0 320 296" role="img" aria-label="CPU에서 GPU로 재질 설정과 그리기 호출을 전달하는 파이프라인 비교">',
   '<defs>',
   '<marker id="pxo-dc-arr-w" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#d96426"/></marker>',
   '<marker id="pxo-dc-arr-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#196ee8"/></marker>',
   '<marker id="pxo-dc-arr-t" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#0d8a7e"/></marker>',
   '</defs>',

   '<rect x="0" y="0" width="320" height="296" fill="#f7fafe"/>',

   // 좌/우 CPU & GPU 컬럼 프레임
   '<rect x="12" y="14" width="96" height="232" rx="11" fill="#ffffff" stroke="#d5e0ee" stroke-width="1.2"/>',
   '<rect x="212" y="14" width="96" height="232" rx="11" fill="#ffffff" stroke="#d5e0ee" stroke-width="1.2"/>',
   '<text x="60" y="36" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1c304b">CPU</text>',
   '<text x="60" y="51" text-anchor="middle" font-size="11" font-weight="500" fill="#5e718a">명령 준비</text>',
   '<text x="260" y="36" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1c304b">GPU</text>',
   '<text x="260" y="51" text-anchor="middle" font-size="11" font-weight="500" fill="#5e718a">화면 그리기</text>',
   '<line x1="20" y1="60" x2="100" y2="60" stroke="#e4ebf4" stroke-width="1"/>',
   '<line x1="220" y1="60" x2="300" y2="60" stroke="#e4ebf4" stroke-width="1"/>',

   // 1) 개별 그리기 파이프라인
   '<g class="dc-layer dc-individual">',
   '<g>',
   '<rect x="20" y="70" width="80" height="28" rx="6" fill="#fff5ee" stroke="#e7b699" stroke-width="1"/>',
   '<text x="60" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#b44a14">가로등 #1</text>',
   '<text x="60" y="94" text-anchor="middle" font-size="10" font-weight="500" fill="#7c523c">재질+위치</text>',
   '<line x1="104" y1="84" x2="205" y2="84" stroke="#d96426" stroke-width="2" marker-end="url(#pxo-dc-arr-w)"/>',
   '<text x="155" y="79" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b44a14">설정 + 호출 #1</text>',
   '<rect x="220" y="70" width="80" height="28" rx="6" fill="#f3f7fc" stroke="#d4e0ef" stroke-width="1"/>',
   '<text x="260" y="88" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2c4362">1개 처리</text>',
   '</g>',
   '<g>',
   '<rect x="20" y="106" width="80" height="28" rx="6" fill="#fff5ee" stroke="#e7b699" stroke-width="1"/>',
   '<text x="60" y="119" text-anchor="middle" font-size="11" font-weight="700" fill="#b44a14">가로등 #2</text>',
   '<text x="60" y="130" text-anchor="middle" font-size="10" font-weight="500" fill="#7c523c">재질+위치</text>',
   '<line x1="104" y1="120" x2="205" y2="120" stroke="#d96426" stroke-width="2" marker-end="url(#pxo-dc-arr-w)"/>',
   '<text x="155" y="115" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b44a14">설정 + 호출 #2</text>',
   '<rect x="220" y="106" width="80" height="28" rx="6" fill="#f3f7fc" stroke="#d4e0ef" stroke-width="1"/>',
   '<text x="260" y="124" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2c4362">1개 처리</text>',
   '</g>',
   '<g>',
   '<rect x="20" y="142" width="80" height="28" rx="6" fill="#fff5ee" stroke="#e7b699" stroke-width="1"/>',
   '<text x="60" y="155" text-anchor="middle" font-size="11" font-weight="700" fill="#b44a14">가로등 #3</text>',
   '<text x="60" y="166" text-anchor="middle" font-size="10" font-weight="500" fill="#7c523c">재질+위치</text>',
   '<line x1="104" y1="156" x2="205" y2="156" stroke="#d96426" stroke-width="2" marker-end="url(#pxo-dc-arr-w)"/>',
   '<text x="155" y="151" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b44a14">설정 + 호출 #3</text>',
   '<rect x="220" y="142" width="80" height="28" rx="6" fill="#f3f7fc" stroke="#d4e0ef" stroke-width="1"/>',
   '<text x="260" y="160" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2c4362">1개 처리</text>',
   '</g>',
   '<text x="60" y="191" text-anchor="middle" font-size="15" font-weight="700" fill="#92a3b8">⋮</text>',
   '<text x="155" y="191" text-anchor="middle" font-size="11.5" font-weight="600" fill="#7d5843">총 24번 반복</text>',
   '<text x="260" y="191" text-anchor="middle" font-size="15" font-weight="700" fill="#92a3b8">⋮</text>',
   '<g>',
   '<rect x="20" y="204" width="80" height="28" rx="6" fill="#fff5ee" stroke="#e7b699" stroke-width="1"/>',
   '<text x="60" y="217" text-anchor="middle" font-size="11" font-weight="700" fill="#b44a14">가로등 #24</text>',
   '<text x="60" y="228" text-anchor="middle" font-size="10" font-weight="500" fill="#7c523c">재질+위치</text>',
   '<line x1="104" y1="218" x2="205" y2="218" stroke="#d96426" stroke-width="2" marker-end="url(#pxo-dc-arr-w)"/>',
   '<text x="155" y="213" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b44a14">설정 + 호출 #24</text>',
   '<rect x="220" y="204" width="80" height="28" rx="6" fill="#f3f7fc" stroke="#d4e0ef" stroke-width="1"/>',
   '<text x="260" y="222" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2c4362">1개 처리</text>',
   '</g>',
   '<rect x="12" y="256" width="296" height="28" rx="8" fill="#fff4ec" stroke="#ebc4ab" stroke-width="1"/>',
   '<text x="160" y="274" text-anchor="middle" font-size="12" font-weight="700" fill="#ab4511">이론적 전환 최대 24회 · 드로 콜 24회</text>',
   '</g>',

   // 2) 같은 재질 공유 파이프라인
   '<g class="dc-layer dc-shared">',
   '<rect x="20" y="70" width="80" height="32" rx="6" fill="#e8f7f5" stroke="#85cbc3" stroke-width="1.2"/>',
   '<text x="60" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#0b6b62">공유 재질</text>',
   '<text x="60" y="96" text-anchor="middle" font-size="10" font-weight="500" fill="#2a6e67">공통 형상 1개</text>',
   '<line x1="104" y1="86" x2="205" y2="86" stroke="#0d8a7e" stroke-width="2.5" marker-end="url(#pxo-dc-arr-t)"/>',
   '<text x="155" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#0b6b62">재질 1회 설정</text>',
   '<rect x="220" y="70" width="80" height="32" rx="6" fill="#e8f7f5" stroke="#85cbc3" stroke-width="1.2"/>',
   '<text x="260" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#0b6b62">상태 고정</text>',
   '<text x="260" y="96" text-anchor="middle" font-size="10" font-weight="500" fill="#2a6e67">재질 유지</text>',

   '<rect x="20" y="114" width="80" height="24" rx="5" fill="#eef5ff" stroke="#bfd6f6" stroke-width="1"/>',
   '<text x="60" y="130" text-anchor="middle" font-size="11" font-weight="700" fill="#1959b3">위치 #1</text>',
   '<line x1="104" y1="126" x2="205" y2="126" stroke="#196ee8" stroke-width="1.8" marker-end="url(#pxo-dc-arr-b)"/>',
   '<text x="155" y="121" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1959b3">그리기 호출 #1</text>',
   '<rect x="220" y="114" width="80" height="24" rx="5" fill="#f3f7fc" stroke="#d4e0ef" stroke-width="1"/>',
   '<text x="260" y="130" text-anchor="middle" font-size="11" font-weight="600" fill="#2c4362">1개 처리</text>',

   '<rect x="20" y="146" width="80" height="24" rx="5" fill="#eef5ff" stroke="#bfd6f6" stroke-width="1"/>',
   '<text x="60" y="162" text-anchor="middle" font-size="11" font-weight="700" fill="#1959b3">위치 #2</text>',
   '<line x1="104" y1="158" x2="205" y2="158" stroke="#196ee8" stroke-width="1.8" marker-end="url(#pxo-dc-arr-b)"/>',
   '<text x="155" y="153" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1959b3">그리기 호출 #2</text>',
   '<rect x="220" y="146" width="80" height="24" rx="5" fill="#f3f7fc" stroke="#d4e0ef" stroke-width="1"/>',
   '<text x="260" y="162" text-anchor="middle" font-size="11" font-weight="600" fill="#2c4362">1개 처리</text>',

   '<text x="60" y="191" text-anchor="middle" font-size="15" font-weight="700" fill="#92a3b8">⋮</text>',
   '<text x="155" y="191" text-anchor="middle" font-size="11.5" font-weight="600" fill="#2b5a99">호출은 24번 반복</text>',
   '<text x="260" y="191" text-anchor="middle" font-size="15" font-weight="700" fill="#92a3b8">⋮</text>',

   '<rect x="20" y="204" width="80" height="24" rx="5" fill="#eef5ff" stroke="#bfd6f6" stroke-width="1"/>',
   '<text x="60" y="220" text-anchor="middle" font-size="11" font-weight="700" fill="#1959b3">위치 #24</text>',
   '<line x1="104" y1="216" x2="205" y2="216" stroke="#196ee8" stroke-width="1.8" marker-end="url(#pxo-dc-arr-b)"/>',
   '<text x="155" y="211" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1959b3">그리기 호출 #24</text>',
   '<rect x="220" y="204" width="80" height="24" rx="5" fill="#f3f7fc" stroke="#d4e0ef" stroke-width="1"/>',
   '<text x="260" y="220" text-anchor="middle" font-size="11" font-weight="600" fill="#2c4362">1개 처리</text>',

   '<rect x="12" y="256" width="296" height="28" rx="8" fill="#eaf7f5" stroke="#a6dad3" stroke-width="1"/>',
   '<text x="160" y="274" text-anchor="middle" font-size="12" font-weight="700" fill="#0b6b62">이론적 전환 1회 · 드로 콜 24회</text>',
   '</g>',

   // 3) 인스턴싱 파이프라인
   '<g class="dc-layer dc-instanced">',
   '<rect x="18" y="76" width="84" height="148" rx="9" fill="#edf4ff" stroke="#85b4f5" stroke-width="1.4"/>',
   '<text x="60" y="96" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1255b5">일괄 묶음</text>',
   '<rect x="25" y="106" width="70" height="28" rx="6" fill="#ffffff" stroke="#bdd5f8" stroke-width="1"/>',
   '<text x="60" y="124" text-anchor="middle" font-size="11" font-weight="600" fill="#274670">형상 1개</text>',
   '<rect x="25" y="141" width="70" height="28" rx="6" fill="#ffffff" stroke="#a5dad3" stroke-width="1"/>',
   '<text x="60" y="159" text-anchor="middle" font-size="11" font-weight="600" fill="#0d6e65">재질 1개</text>',
   '<rect x="25" y="176" width="70" height="38" rx="6" fill="#196ee8"/>',
   '<text x="60" y="193" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">위치 목록</text>',
   '<text x="60" y="207" text-anchor="middle" font-size="10.5" font-weight="600" fill="#dbeafe">24개 배열</text>',

   '<line x1="106" y1="150" x2="203" y2="150" stroke="#196ee8" stroke-width="4" stroke-linecap="round" marker-end="url(#pxo-dc-arr-b)"/>',
   '<rect x="114" y="114" width="84" height="26" rx="7" fill="#196ee8"/>',
   '<text x="156" y="131" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">일괄 1회 호출</text>',
   '<text x="156" y="172" text-anchor="middle" font-size="11" font-weight="600" fill="#275592">× 24 인스턴스</text>',

   '<rect x="218" y="88" width="84" height="128" rx="9" fill="#f3f8ff" stroke="#b5d0f5" stroke-width="1.2"/>',
   '<text x="260" y="108" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1255b5">24개 동시 배치</text>',
   '<text x="260" y="122" text-anchor="middle" font-size="10" font-weight="500" fill="#4f6787">인스턴스 ID별 위치</text>',
   gpuGrid.join(''),
   '<text x="260" y="204" text-anchor="middle" font-size="10.5" font-weight="600" fill="#2b5590">1회 호출로 전개</text>',

   '<rect x="12" y="256" width="296" height="28" rx="8" fill="#eaf2ff" stroke="#a6c8f8" stroke-width="1"/>',
   '<text x="160" y="274" text-anchor="middle" font-size="12" font-weight="700" fill="#1255b5">이론적 전환 1회 · 드로 콜 1회</text>',
   '</g>',
   '</svg>',
   '</div>',

   '</div>',

   '<dl class="optics-metrics">',
   '<div class="optics-card"><dt>동일 대상 개수</dt><dd>가로등 24개</dd><dd class="optics-sub">모두 같은 형상과 크기입니다</dd></div>',
   '<div class="optics-card"><dt>이론적 재질 전환</dt><dd data-opt-field="materialSwitch">' + s.materialSwitch + '</dd><dd class="optics-sub" data-opt-field="materialSub">' + s.materialSub + '</dd></div>',
   '<div class="optics-card" data-opt-card="calls" data-tone="' + s.drawCallsTone + '"><dt>이론적 드로 콜</dt><dd data-opt-field="drawCalls">' + s.drawCalls + '</dd><dd class="optics-sub" data-opt-field="drawCallsSub">' + s.drawCallsSub + '</dd></div>',
   '</dl>',

   '<p class="optics-disclaimer">위 횟수는 동일 형상 24개를 기준으로 정리한 이론적 요청 구조이며, 특정 기기의 실제 측정값이나 프레임 속도가 아닙니다. 엔진의 자동 배칭 설정에 따라 실제 호출 수는 달라질 수 있습니다.</p>',
   '<p class="optics-note" aria-live="polite" data-opt-field="note">' + s.note + '</p>',
   '<figcaption>' + CAPTION + '</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function buildUvSymbols(prefix) {
  return [
   // 윗면(Top) 로컬 100x100 그래픽: 골판지 결 + 중앙 포장 테이프 + 파란 운송장 라벨 (중심 25, 47)
   '<g id="' + prefix + '-top">',
   '<path d="M0 16 H100 M0 34 H100 M0 66 H100 M0 84 H100" stroke="#9e6d36" stroke-opacity="0.14" stroke-width="1"/>',
   '<rect x="44" y="0" width="12" height="100" fill="#f7ecd4" fill-opacity="0.72"/>',
   '<line x1="50" y1="0" x2="50" y2="100" stroke="#a67942" stroke-opacity="0.34" stroke-width="1" stroke-dasharray="3 2"/>',
   '<rect x="9" y="18" width="32" height="58" rx="3" fill="#ffffff" stroke="#1e5dc2" stroke-width="2"/>',
   '<rect x="9" y="18" width="32" height="12" rx="2" fill="#1e63cf"/>',
   '<line x1="14" y1="24" x2="36" y2="24" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>',
   '<line x1="14" y1="37" x2="35" y2="37" stroke="#364a66" stroke-width="2" stroke-linecap="round"/>',
   '<line x1="14" y1="44" x2="30" y2="44" stroke="#6c7e97" stroke-width="1.8" stroke-linecap="round"/>',
   '<line x1="14" y1="51" x2="34" y2="51" stroke="#6c7e97" stroke-width="1.8" stroke-linecap="round"/>',
   '<path d="M14 58 V70 M17.5 58 V70 M20 58 V70 M23.5 58 V70 M27 58 V70 M29.5 58 V70 M33 58 V70 M36 58 V70" stroke="#1c2a3e" stroke-width="1.6"/>',
   '<rect x="65" y="64" width="24" height="20" rx="2.5" fill="none" stroke="#855a2a" stroke-opacity="0.5" stroke-width="1.6"/>',
   '<line x1="70" y1="71" x2="84" y2="71" stroke="#855a2a" stroke-opacity="0.5" stroke-width="1.6"/>',
   '<line x1="70" y1="77" x2="80" y2="77" stroke="#855a2a" stroke-opacity="0.5" stroke-width="1.6"/>',
   '</g>',

   // 앞면(Front) 로컬 100x100 그래픽: 위에서 접혀 내려온 테이프 꼬리 + 주황 취급주의 라벨 (중심 36, 62)
   '<g id="' + prefix + '-front">',
   '<path d="M0 24 H100 M0 48 H100 M0 74 H100" stroke="#8e5f2b" stroke-opacity="0.14" stroke-width="1"/>',
   '<rect x="44" y="0" width="12" height="20" fill="#f7ecd4" fill-opacity="0.72"/>',
   '<line x1="44" y1="20" x2="56" y2="20" stroke="#b3854c" stroke-opacity="0.45" stroke-width="1"/>',
   '<rect x="13" y="40" width="46" height="44" rx="3" fill="#fffaf5" stroke="#c8521c" stroke-width="2.2"/>',
   '<rect x="13" y="40" width="46" height="11" rx="2" fill="#d45920"/>',
   '<line x1="21" y1="45.5" x2="51" y2="45.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>',
   '<path d="M25 74 V57 M20.5 62 L25 56.5 L29.5 62" fill="none" stroke="#c8521c" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
   '<path d="M37 74 V57 M32.5 62 L37 56.5 L41.5 62" fill="none" stroke="#c8521c" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
   '<path d="M46 57 H54 L53 64 Q50 67 47 64 Z M50 66 V74 M46.5 74 H53.5" fill="none" stroke="#c8521c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
   '<line x1="19" y1="78.5" x2="53" y2="78.5" stroke="#c8521c" stroke-width="2" stroke-linecap="round"/>',
   '<rect x="68" y="66" width="21" height="18" rx="2" fill="none" stroke="#7c5124" stroke-opacity="0.46" stroke-width="1.5"/>',
   '<circle cx="78.5" cy="75" r="4.5" fill="none" stroke="#7c5124" stroke-opacity="0.46" stroke-width="1.5"/>',
   '</g>',

   // 옆면(Right) 로컬 100x100 그래픽: 청록 품목 코드 라벨 (중심 65, 41)
   '<g id="' + prefix + '-right">',
   '<path d="M0 24 H100 M0 48 H100 M0 74 H100" stroke="#7d5021" stroke-opacity="0.16" stroke-width="1"/>',
   '<rect x="41" y="19" width="48" height="44" rx="3" fill="#f7fdfc" stroke="#0e7a72" stroke-width="2.2"/>',
   '<rect x="41" y="19" width="48" height="12" rx="2" fill="#0f8077"/>',
   '<line x1="47" y1="25" x2="72" y2="25" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>',
   '<circle cx="81" cy="25" r="2.6" fill="#a7f3d0"/>',
   '<rect x="47" y="36" width="16" height="12" rx="1.5" fill="#d9f3ef" stroke="#0e7a72" stroke-width="1.4"/>',
   '<line x1="68" y1="39" x2="83" y2="39" stroke="#184d49" stroke-width="2.2" stroke-linecap="round"/>',
   '<line x1="68" y1="45" x2="80" y2="45" stroke="#4f7c78" stroke-width="1.8" stroke-linecap="round"/>',
   '<path d="M47 53 V58 M51 53 V58 M54 53 V58 M58 53 V58 M62 53 V58 M67 53 V58 M71 53 V58 M75 53 V58 M79 53 V58 M83 53 V58" stroke="#123a37" stroke-width="1.7"/>',
   '<path d="M14 78 L18 67 H30 L34 78 Z" fill="none" stroke="#6f471d" stroke-opacity="0.5" stroke-width="1.8" stroke-linejoin="round"/>',
   '<circle cx="24" cy="64" r="2.8" fill="none" stroke="#6f471d" stroke-opacity="0.5" stroke-width="1.6"/>',
   '</g>'
  ].join('')
 }

 function buildUvHTML() {
  const s = UV_STATES.top

  return [
   '<figure class="optics" data-optics="uv" data-state="top">',
   '<div class="optics-inner">',
   '<div class="optics-head">',
   '<div class="optics-title"><strong>화물 상자의 UV 전개도와 입체 대응</strong><span>면을 선택해 같은 좌표 라벨을 확인합니다</span></div>',
   '<div class="optics-tabs" role="group" aria-label="화물 상자 면 선택">',
   tabButtons([['top', '윗면 · 운송장'], ['front', '앞면 · 취급주의'], ['right', '옆면 · 품목 코드']], 'top'),
   '</div>',
   '</div>',

   '<div class="optics-stage">',

   // 패널 A: 2D UV 전개도 (U 0..1, V 0..1)
   '<div class="optics-panel">',
   '<div class="optics-panel-head">',
   '<span class="optics-panel-label">2D UV 전개도 (평면 이미지)</span>',
   '<span class="optics-panel-tag" data-opt-field="tag2d">' + s.tag2d + '</span>',
   '</div>',
   '<svg class="optics-svg" viewBox="0 0 360 326" role="group" aria-label="화물 상자의 2D UV 전개도. 윗면, 앞면, 옆면을 선택할 수 있습니다.">',
   '<defs>' + buildUvSymbols('pxo-uv2d') + '</defs>',

   '<rect x="0" y="0" width="360" height="326" fill="#f7fafe"/>',

   // UV 0.0~1.0 정사각형 좌표 격자 (x: 56..312, y: 24..280, 칸 크기 64)
   '<rect x="56" y="24" width="256" height="256" fill="#ffffff" stroke="#c8d6e8" stroke-width="1.3"/>',
   '<g stroke="#e4ecf6" stroke-width="1">',
   '<line x1="120" y1="24" x2="120" y2="280"/>',
   '<line x1="184" y1="24" x2="184" y2="280"/>',
   '<line x1="248" y1="24" x2="248" y2="280"/>',
   '<line x1="56" y1="88" x2="312" y2="88"/>',
   '<line x1="56" y1="152" x2="312" y2="152"/>',
   '<line x1="56" y1="216" x2="312" y2="216"/>',
   '</g>',

   // 축과 눈금 (표준 UV: 좌하단 0,0 -> 우상단 1,1)
   '<g fill="#4c607a" font-size="11.5" font-weight="600">',
   '<text x="48" y="28" text-anchor="end">1.0</text>',
   '<text x="48" y="92" text-anchor="end">0.75</text>',
   '<text x="48" y="156" text-anchor="end">0.50</text>',
   '<text x="48" y="220" text-anchor="end">0.25</text>',
   '<text x="48" y="284" text-anchor="end">0.0</text>',
   '<text x="56" y="299" text-anchor="middle">0.0</text>',
   '<text x="120" y="299" text-anchor="middle">0.25</text>',
   '<text x="184" y="299" text-anchor="middle">0.50</text>',
   '<text x="248" y="299" text-anchor="middle">0.75</text>',
   '<text x="312" y="299" text-anchor="middle">1.0</text>',
   '</g>',
   '<text x="22" y="18" font-size="13.5" font-weight="700" fill="#1266da">V</text>',
   '<text x="330" y="285" font-size="13.5" font-weight="700" fill="#1266da">U</text>',

   // 비선택 참고 면 (왼쪽, 뒷면, 바닥)
   '<g opacity="0.58">',
   '<rect x="56" y="152" width="64" height="64" fill="#e5cba2" stroke="#b9905c" stroke-width="1.1"/>',
   '<text x="88" y="188" text-anchor="middle" font-size="11.5" font-weight="600" fill="#6f4c24">왼쪽</text>',
   '<rect x="248" y="152" width="64" height="64" fill="#dfc091" stroke="#b9905c" stroke-width="1.1"/>',
   '<text x="280" y="188" text-anchor="middle" font-size="11.5" font-weight="600" fill="#6f4c24">뒷면</text>',
   '<rect x="120" y="216" width="64" height="64" fill="#d9b785" stroke="#b9905c" stroke-width="1.1"/>',
   '<text x="152" y="252" text-anchor="middle" font-size="11.5" font-weight="600" fill="#6f4c24">바닥</text>',
   '</g>',

   // 윗면 (선택 가능)
   '<g class="uv-face-btn uv-face-group uv-face-top" data-opt-face="top" role="button" tabindex="0" aria-pressed="true" aria-label="2D 전개도 윗면 선택">',
   '<rect x="120" y="88" width="64" height="64" fill="#ecd2aa" stroke="#a87c45" stroke-width="1.2"/>',
   '<g transform="translate(120 88) scale(0.64)"><use href="#pxo-uv2d-top"/></g>',
   '<rect class="uv-focus-ring" x="120" y="88" width="64" height="64" fill="none" stroke="none"/>',
   '</g>',

   // 앞면 (선택 가능)
   '<g class="uv-face-btn uv-face-group uv-face-front" data-opt-face="front" role="button" tabindex="0" aria-pressed="false" aria-label="2D 전개도 앞면 선택">',
   '<rect x="120" y="152" width="64" height="64" fill="#dfb882" stroke="#a87c45" stroke-width="1.2"/>',
   '<g transform="translate(120 152) scale(0.64)"><use href="#pxo-uv2d-front"/></g>',
   '<rect class="uv-focus-ring" x="120" y="152" width="64" height="64" fill="none" stroke="none"/>',
   '</g>',

   // 옆면 (선택 가능)
   '<g class="uv-face-btn uv-face-group uv-face-right" data-opt-face="right" role="button" tabindex="0" aria-pressed="false" aria-label="2D 전개도 옆면 선택">',
   '<rect x="184" y="152" width="64" height="64" fill="#d3a66e" stroke="#9e703c" stroke-width="1.2"/>',
   '<g transform="translate(184 152) scale(0.64)"><use href="#pxo-uv2d-right"/></g>',
   '<rect class="uv-focus-ring" x="184" y="152" width="64" height="64" fill="none" stroke="none"/>',
   '</g>',

   // 접힘 선 (내부 공유 변) + UV 이음새 (접으면 만나는 잘린 두 변)
   '<line x1="120" y1="152" x2="184" y2="152" stroke="#7d5428" stroke-width="1.2" stroke-dasharray="3 2.5"/>',
   '<line x1="184" y1="152" x2="184" y2="216" stroke="#7d5428" stroke-width="1.2" stroke-dasharray="3 2.5"/>',
   '<line x1="184" y1="88" x2="184" y2="152" stroke="#d95f1e" stroke-width="2.4" stroke-dasharray="5 3"/>',
   '<line x1="184" y1="152" x2="248" y2="152" stroke="#d95f1e" stroke-width="2.4" stroke-dasharray="5 3"/>',

   // 면 이름 작은 태그 (빈 UV 칸에 배치해 라벨과 겹침 방지)
   '<text x="152" y="79" text-anchor="middle" font-size="12" font-weight="700" fill="#233b5c">윗면</text>',
   '<text x="216" y="232" text-anchor="middle" font-size="12" font-weight="700" fill="#233b5c">옆면</text>',
   '<text x="88" y="143" text-anchor="middle" font-size="12" font-weight="700" fill="#233b5c">앞면↘</text>',

   // 선택 상태 동시 강조 레이어: 윗면 (중심 136.0, 118.1)
   '<g class="uv-hl uv-hl-top">',
   '<line x1="136" y1="118.1" x2="136" y2="280" stroke="#1266da" stroke-width="1.5" stroke-dasharray="3.5 3"/>',
   '<line x1="56" y1="118.1" x2="136" y2="118.1" stroke="#1266da" stroke-width="1.5" stroke-dasharray="3.5 3"/>',
   '<rect x="120" y="88" width="64" height="64" fill="none" stroke="#1266da" stroke-width="3"/>',
   '<circle cx="136" cy="118.1" r="6.5" fill="#ffffff" fill-opacity="0.92" stroke="#1266da" stroke-width="2.4"/>',
   '<circle cx="136" cy="118.1" r="2.2" fill="#1266da"/>',
   '<circle cx="136" cy="280" r="3.4" fill="#1266da"/>',
   '<circle cx="56" cy="118.1" r="3.4" fill="#1266da"/>',
   '<rect x="196" y="42" width="108" height="24" rx="7" fill="#1266da"/>',
   '<text x="250" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">U 0.31, V 0.63</text>',
   '<line x1="142" y1="114" x2="196" y2="56" stroke="#1266da" stroke-width="1.3"/>',
   '</g>',

   // 선택 상태 동시 강조 레이어: 앞면 (중심 143.0, 191.7)
   '<g class="uv-hl uv-hl-front">',
   '<line x1="143" y1="191.7" x2="143" y2="280" stroke="#1266da" stroke-width="1.5" stroke-dasharray="3.5 3"/>',
   '<line x1="56" y1="191.7" x2="143" y2="191.7" stroke="#1266da" stroke-width="1.5" stroke-dasharray="3.5 3"/>',
   '<rect x="120" y="152" width="64" height="64" fill="none" stroke="#1266da" stroke-width="3"/>',
   '<circle cx="143" cy="191.7" r="6.5" fill="#ffffff" fill-opacity="0.92" stroke="#1266da" stroke-width="2.4"/>',
   '<circle cx="143" cy="191.7" r="2.2" fill="#1266da"/>',
   '<circle cx="143" cy="280" r="3.4" fill="#1266da"/>',
   '<circle cx="56" cy="191.7" r="3.4" fill="#1266da"/>',
   '<rect x="196" y="42" width="108" height="24" rx="7" fill="#1266da"/>',
   '<text x="250" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">U 0.34, V 0.35</text>',
   '<line x1="148" y1="186" x2="210" y2="66" stroke="#1266da" stroke-width="1.3"/>',
   '</g>',

   // 선택 상태 동시 강조 레이어: 옆면 (중심 225.6, 178.2)
   '<g class="uv-hl uv-hl-right">',
   '<line x1="225.6" y1="178.2" x2="225.6" y2="280" stroke="#1266da" stroke-width="1.5" stroke-dasharray="3.5 3"/>',
   '<line x1="56" y1="178.2" x2="225.6" y2="178.2" stroke="#1266da" stroke-width="1.5" stroke-dasharray="3.5 3"/>',
   '<rect x="184" y="152" width="64" height="64" fill="none" stroke="#1266da" stroke-width="3"/>',
   '<circle cx="225.6" cy="178.2" r="6.5" fill="#ffffff" fill-opacity="0.92" stroke="#1266da" stroke-width="2.4"/>',
   '<circle cx="225.6" cy="178.2" r="2.2" fill="#1266da"/>',
   '<circle cx="225.6" cy="280" r="3.4" fill="#1266da"/>',
   '<circle cx="56" cy="178.2" r="3.4" fill="#1266da"/>',
   '<rect x="196" y="42" width="108" height="24" rx="7" fill="#1266da"/>',
   '<text x="250" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">U 0.66, V 0.40</text>',
   '<line x1="227" y1="171" x2="248" y2="66" stroke="#1266da" stroke-width="1.3"/>',
   '</g>',

   // 하단 이음새 범례
   '<line x1="56" y1="316" x2="78" y2="316" stroke="#d95f1e" stroke-width="2.4" stroke-dasharray="5 3"/>',
   '<text x="85" y="320" font-size="11.5" font-weight="600" fill="#8f4318">주황 점선: 접으면 만나는 UV 이음새</text>',
   '</svg>',
   '</div>',

   // 패널 B: 3D 등각 골판지 화물 상자 (정확한 아핀 매핑)
   '<div class="optics-panel">',
   '<div class="optics-panel-head">',
   '<span class="optics-panel-label">3D 입체 화물 상자</span>',
   '<span class="optics-panel-tag" data-opt-field="tag3d">' + s.tag3d + '</span>',
   '</div>',
   '<svg class="optics-svg" viewBox="0 0 360 326" role="group" aria-label="3D 입체 골판지 화물 상자. 윗면, 앞면, 옆면을 선택해 2D 전개도와 동시에 강조합니다.">',
   '<defs>',
   '<linearGradient id="pxo-uv-bg3d" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2f6fc"/><stop offset="72%" stop-color="#f8fafd"/><stop offset="100%" stop-color="#edf3fa"/></linearGradient>',
   '<linearGradient id="pxo-uv-shadow" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0%" stop-color="#1d3554" stop-opacity="0.22"/><stop offset="100%" stop-color="#1d3554" stop-opacity="0.02"/></linearGradient>',
   buildUvSymbols('pxo-uv3d'),
   '</defs>',

   '<rect x="0" y="0" width="360" height="326" fill="url(#pxo-uv-bg3d)"/>',
   // 은은한 등각 바닥 안내 격자
   '<g stroke="#dbe5f2" stroke-width="1">',
   '<line x1="36" y1="210" x2="180" y2="293"/>',
   '<line x1="324" y1="210" x2="180" y2="293"/>',
   '</g>',
   // 바닥 등각 접촉 그림자
   '<polygon points="90,202 180,254 298,214 270,198 180,250" fill="url(#pxo-uv-shadow)"/>',
   '<polygon points="90,199 180,251 270,199 180,149" fill="#182d4a" fill-opacity="0.12" transform="translate(8 10)"/>',

   // 3D 윗면 (matrix(0.9 0.52 -0.9 0.52 180 42))
   '<g class="uv-face-btn uv-face-group uv-face-top" data-opt-face="top" role="button" tabindex="0" aria-pressed="true" aria-label="3D 상자 윗면 선택">',
   '<polygon points="180,42 270,94 180,146 90,94" fill="#ecd2aa" stroke="#9e723d" stroke-width="1.3" stroke-linejoin="round"/>',
   '<g transform="matrix(0.9 0.52 -0.9 0.52 180 42)"><use href="#pxo-uv3d-top"/></g>',
   '<polygon class="uv-focus-ring" points="180,42 270,94 180,146 90,94" fill="none" stroke="none"/>',
   '</g>',

   // 3D 앞면 (matrix(0.9 0.52 0 1.04 90 94))
   '<g class="uv-face-btn uv-face-group uv-face-front" data-opt-face="front" role="button" tabindex="0" aria-pressed="false" aria-label="3D 상자 앞면 선택">',
   '<polygon points="90,94 180,146 180,250 90,198" fill="#dfb882" stroke="#966a35" stroke-width="1.3" stroke-linejoin="round"/>',
   '<g transform="matrix(0.9 0.52 0 1.04 90 94)"><use href="#pxo-uv3d-front"/></g>',
   '<polygon class="uv-focus-ring" points="90,94 180,146 180,250 90,198" fill="none" stroke="none"/>',
   '</g>',

   // 3D 옆면 (matrix(0.9 -0.52 0 1.04 180 146))
   '<g class="uv-face-btn uv-face-group uv-face-right" data-opt-face="right" role="button" tabindex="0" aria-pressed="false" aria-label="3D 상자 옆면 선택">',
   '<polygon points="180,146 270,94 270,198 180,250" fill="#ca9d64" stroke="#8a5f2c" stroke-width="1.3" stroke-linejoin="round"/>',
   '<g transform="matrix(0.9 -0.52 0 1.04 180 146)"><use href="#pxo-uv3d-right"/></g>',
   '<polygon class="uv-focus-ring" points="180,146 270,94 270,198 180,250" fill="none" stroke="none"/>',
   '</g>',

   // 실물 골판지 모서리 하이라이트 + 이음새(O -> T_R)
   '<polyline points="90,94 180,146 180,250" fill="none" stroke="#f7e7cb" stroke-opacity="0.58" stroke-width="1.4" stroke-linejoin="round"/>',
   '<line x1="180" y1="146" x2="270" y2="94" stroke="#d95f1e" stroke-width="2.5" stroke-dasharray="5 3"/>',

   // 3D 동시 강조: 윗면 (대응 핀 160.2, 79.4)
   '<g class="uv-hl uv-hl-top">',
   '<polygon points="180,42 270,94 180,146 90,94" fill="none" stroke="#1266da" stroke-width="3.2" stroke-linejoin="round"/>',
   '<circle cx="160.2" cy="79.4" r="7" fill="#ffffff" fill-opacity="0.92" stroke="#1266da" stroke-width="2.5"/>',
   '<circle cx="160.2" cy="79.4" r="2.3" fill="#1266da"/>',
   '<line x1="154" y1="74" x2="104" y2="38" stroke="#1266da" stroke-width="1.4"/>',
   '<rect x="16" y="18" width="118" height="25" rx="7" fill="#1266da"/>',
   '<text x="75" y="34.5" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">윗면 · 운송장</text>',
   '</g>',

   // 3D 동시 강조: 앞면 (대응 핀 122.4, 177.2)
   '<g class="uv-hl uv-hl-front">',
   '<polygon points="90,94 180,146 180,250 90,198" fill="none" stroke="#1266da" stroke-width="3.2" stroke-linejoin="round"/>',
   '<circle cx="122.4" cy="177.2" r="7" fill="#ffffff" fill-opacity="0.92" stroke="#1266da" stroke-width="2.5"/>',
   '<circle cx="122.4" cy="177.2" r="2.3" fill="#1266da"/>',
   '<line x1="116" y1="181" x2="66" y2="236" stroke="#1266da" stroke-width="1.4"/>',
   '<rect x="14" y="236" width="122" height="25" rx="7" fill="#1266da"/>',
   '<text x="75" y="252.5" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">앞면 · 취급주의</text>',
   '</g>',

   // 3D 동시 강조: 옆면 (대응 핀 238.5, 154.8)
   '<g class="uv-hl uv-hl-right">',
   '<polygon points="180,146 270,94 270,198 180,250" fill="none" stroke="#1266da" stroke-width="3.2" stroke-linejoin="round"/>',
   '<circle cx="238.5" cy="154.8" r="7" fill="#ffffff" fill-opacity="0.92" stroke="#1266da" stroke-width="2.5"/>',
   '<circle cx="238.5" cy="154.8" r="2.3" fill="#1266da"/>',
   '<line x1="244" y1="160" x2="280" y2="236" stroke="#1266da" stroke-width="1.4"/>',
   '<rect x="218" y="236" width="128" height="25" rx="7" fill="#1266da"/>',
   '<text x="282" y="252.5" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">옆면 · 품목 코드</text>',
   '</g>',

   '<text x="180" y="314" text-anchor="middle" font-size="12" font-weight="600" fill="#4f647e">2D 전개도나 3D 상자의 면을 직접 눌러 전환할 수 있습니다</text>',
   '</svg>',
   '</div>',

   '</div>',

   '<dl class="optics-metrics">',
   '<div class="optics-card"><dt>선택한 면</dt><dd data-opt-field="full">' + s.full + '</dd><dd class="optics-sub">양쪽 그림에서 동시에 강조됩니다</dd></div>',
   '<div class="optics-card" data-tone="accent"><dt>라벨 중심 좌표</dt><dd data-opt-field="coord">' + s.coord + '</dd><dd class="optics-sub" data-opt-field="coordSub">' + s.coordSub + '</dd></div>',
   '<div class="optics-card"><dt>전개도 UV 구간</dt><dd data-opt-field="range">' + s.range + '</dd><dd class="optics-sub" data-opt-field="rangeSub">' + s.rangeSub + '</dd></div>',
   '</dl>',

   '<p class="optics-note" aria-live="polite" data-opt-field="note">' + s.note + '</p>',
   '<figcaption>' + CAPTION + '</figcaption>',
   '</div>',
   '</figure>'
  ].join('')
 }

 function html(id) {
  if (id === 'shader') return buildShaderHTML()
  if (id === 'drawcall') return buildDrawcallHTML()
  if (id === 'uv') return buildUvHTML()
  return ''
 }

 function setField(root, name, value) {
  const nodes = root.querySelectorAll('[data-opt-field="' + name + '"]')
  for (let i = 0; i < nodes.length; i++) {
   nodes[i].textContent = value
  }
 }

 function mount(root) {
  if (!root || typeof root.getAttribute !== 'function') return undefined
  const kind = root.getAttribute('data-optics')
  if (kind !== 'shader' && kind !== 'drawcall' && kind !== 'uv') return undefined

  const table = kind === 'shader' ? SHADER_STATES : kind === 'drawcall' ? DRAWCALL_STATES : UV_STATES
  const buttons = root.querySelectorAll('[data-opt-btn]')
  const faces = kind === 'uv' ? root.querySelectorAll('[data-opt-face]') : []

  function applyState(nextKey) {
   const spec = table[nextKey]
   if (!spec) return
   root.setAttribute('data-state', nextKey)

   for (let i = 0; i < buttons.length; i++) {
    const b = buttons[i]
    b.setAttribute('aria-pressed', b.getAttribute('data-opt-btn') === nextKey ? 'true' : 'false')
   }

   for (let i = 0; i < faces.length; i++) {
    const f = faces[i]
    f.setAttribute('aria-pressed', f.getAttribute('data-opt-face') === nextKey ? 'true' : 'false')
   }

   if (kind === 'shader') {
    setField(root, 'tag', spec.tag)
    setField(root, 'callout', spec.callout)
    setField(root, 'roughness', spec.roughness)
    setField(root, 'reflect', spec.reflect)
    setField(root, 'reflectSub', spec.reflectSub)
    setField(root, 'highlight', spec.highlight)
    setField(root, 'highlightSub', spec.highlightSub)
    setField(root, 'note', spec.note)
   } else if (kind === 'drawcall') {
    setField(root, 'tag', spec.tag)
    setField(root, 'pipeTag', spec.pipeTag)
    setField(root, 'materialSwitch', spec.materialSwitch)
    setField(root, 'materialSub', spec.materialSub)
    setField(root, 'drawCalls', spec.drawCalls)
    setField(root, 'drawCallsSub', spec.drawCallsSub)
    setField(root, 'note', spec.note)
    const callCard = root.querySelector('[data-opt-card="calls"]')
    if (callCard) callCard.setAttribute('data-tone', spec.drawCallsTone)
   } else if (kind === 'uv') {
    setField(root, 'tag2d', spec.tag2d)
    setField(root, 'tag3d', spec.tag3d)
    setField(root, 'full', spec.full)
    setField(root, 'coord', spec.coord)
    setField(root, 'coordSub', spec.coordSub)
    setField(root, 'range', spec.range)
    setField(root, 'rangeSub', spec.rangeSub)
    setField(root, 'note', spec.note)
   }
  }

  function onClick(e) {
   const target = e.target
   if (!target || typeof target.closest !== 'function') return
   const btn = target.closest('[data-opt-btn]')
   if (btn && root.contains(btn)) {
    applyState(btn.getAttribute('data-opt-btn'))
    return
   }
   if (kind === 'uv') {
    const face = target.closest('[data-opt-face]')
    if (face && root.contains(face)) {
     applyState(face.getAttribute('data-opt-face'))
    }
   }
  }

  function onKeyDown(e) {
   if (kind !== 'uv') return
   if (e.key !== 'Enter' && e.key !== ' ') return
   const target = e.target
   if (!target || typeof target.closest !== 'function') return
   const face = target.closest('[data-opt-face]')
   if (face && root.contains(face)) {
    e.preventDefault()
    applyState(face.getAttribute('data-opt-face'))
   }
  }

  root.addEventListener('click', onClick)
  if (kind === 'uv') root.addEventListener('keydown', onKeyDown)

  // 초기 상태 동기화
  const initial = root.getAttribute('data-state')
  if (initial && table[initial]) applyState(initial)

  return function cleanup() {
   root.removeEventListener('click', onClick)
   if (kind === 'uv') root.removeEventListener('keydown', onKeyDown)
  }
 }

 window.PX_OPTICS = {
  html: html,
  mount: mount
 }
})()
