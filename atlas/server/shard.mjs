// 브라우저 색인에도 이 함수 자체를 넣으므로 외부 변수에 의존하지 않는다.
export function shardOf(id) {
  let h = 0x811c9dc5
  for (const byte of new TextEncoder().encode(id)) h = Math.imul(h ^ byte, 0x01000193)
  return String((h >>> 0) % 64).padStart(2, '0')
}
