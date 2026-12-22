// 사례는 이 가이드에서 설계한 과제입니다. 출시작·공식 샘플은 cases.json에만 기록합니다.
// 식별자, 표제, 별칭, 정의, 과제, 선택이 바뀌는 조건, 실제 확인 절차, 근거, 연관 항목.
const catalogue=[
]
export const supplemental=catalogue.map(([id,name,alias,lead,fit,risk,prompt,source,next])=>({
 id,name,alias,lead,fit,risk,prompt,refs:[[name+' · 공식 자료','https://'+source]],next:next.split(' ')
}))
