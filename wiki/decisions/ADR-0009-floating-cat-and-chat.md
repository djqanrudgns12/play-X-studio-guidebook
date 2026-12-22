---
id: adr-0009
category: decisions
status: accepted
updated: 2026-12-23
code_refs:
  - atlas/site/ui/v2/pet.js
  - atlas/site/ui/v2/chat.js
  - atlas/site/media/pet/motion.mjs
  - atlas/site/media/pet/stage.mjs
  - atlas/site/media/pet/fx.mjs
  - atlas/site/build/chat-index.mjs
  - atlas/server/ask.mjs
  - atlas/server/find.mjs
  - atlas/site/content/chat-sources.mjs
  - atlas/site/content/chat-notes.json
---

# ADR-0009 · 떠 있는 고양이와 채팅창

## 결정
1. 상단 질문 패널을 없애고 화면 아래에 떠 있는 게임패드 고양이 '바이브냥'이 채팅창을 엽니다.
2. 고양이는 실시간 3D로 그립니다. 손발 위치에서 관절을 거꾸로 계산하고 걸음은 실제 이동 거리로 진행해 디딘 발이 미끄러지지 않습니다. 기기 화소보다 크게 그려 줄이고, 느린 기기에서만 화질을 낮췄다가 여유가 생기면 되돌립니다.
3. 마스코트는 OS의 동작 줄이기 설정과 관계없이 움직입니다. 멈춤은 메뉴의 가만히 있기와 숨기기로 정합니다.
   - 화면 전체를 바닥으로 삼아 글과 카드 위를 걷습니다. 누를 것과 글을 덜 가리는 자리를 골라 갑니다.
   - 끌어서 놓으면 그 자리에 내려앉고, 다시 열어도 그 자리에 있습니다. 집에 넣으면 꺼낼 때까지 집 안에서만 움직입니다.
4. 검색은 두 단계입니다. 브라우저가 낱말로 먼저 찾고, `/api/find`가 질문의 뜻과 가까운 조각을 합쳐 순서를 다시 매깁니다. 서버가 응답하지 않거나 하루 한도를 넘으면 브라우저 결과를 씁니다. 용어 뜻처럼 원고에 답이 있는 질문은 AI를 부르지 않습니다. 나머지는 찾은 조각의 번호만 답변 서버로 보내고, 서버가 배포된 원고에서 본문을 읽어 답합니다.
5. 챗봇 자료는 공개본을 빌드할 때 원고에서 새로 만듭니다. 원고를 고치면 답변 근거도 함께 바뀝니다.
6. 대화는 사용자의 브라우저에만 저장합니다. 질문은 답을 찾는 동안에만 서버로 보내며 서버에 남기지 않습니다.
7. 원고에 없는 교실 상황은 `chat-notes.json`의 보충 지식으로 채웁니다. 공식 문서 주소가 있고 별도 검증을 거친 것만 넣습니다.
8. 답변은 확인된 사실(자료 번호), 추론, 가이드북 밖 일반 지식을 구분해 적습니다.

## 지킬 점
- 서버가 꺼졌거나 한도에 이르러도 자료 찾기는 동작해야 합니다.
- API 키는 서버 비밀값으로만 두고, 서버는 비용 한도를 먼저 확보한 뒤 모델을 부릅니다.
- 모형의 무늬는 `<img>`로 읽습니다. 이를 위해 CSP를 넓히지 않습니다.
- 새 원고 종류나 필드는 `chat-sources.mjs`에 등록해야 빌드가 통과합니다.
- 원고를 고치면 아래 순서로 챗봇 자료를 맞춥니다. 건너뛰어도 배포는 되지만 바뀐 조각은 낱말 검색으로만 찾습니다.

## 원고를 고친 뒤 할 일
```sh
node atlas/site/build/chat-questions.mjs   # 바뀐 조각의 예상 질문
node atlas/site/build/chat-vectors.mjs     # 바뀐 조각의 뜻 벡터
node atlas/site/build/chat-find-eval.mjs --file=<평가집> --judge
node atlas/site/build/chat-answers.mjs <평가집> 90
```
- 평가할 때는 원고를 보지 않고 쓴 질문을 쓰고, 가이드북에 답이 없는 질문도 빼지 않습니다. 원고와 닮은 질문만 쓰면 점수가 실제보다 높게 나옵니다.
- 마지막 확인은 조정에 쓰지 않은 질문으로 합니다.
