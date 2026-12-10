# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-10 / 기기: 맥 / 에이전트: claude

## 현재 상태

- 직전 TASK: T-014·T-015(BOOK-013·BUG-007) 완료, passes 변경까지 커밋됨. 진행 중인 TASK 없음
- 디자인 톤 전환 결정됨(D-001, docs/decisions.tsv): 라이트 전용 + 디자인 라이브러리 anthropic. 아직 DESIGN.md·코드는 안 바뀜(현재 DESIGN.md는 Raycast 기반 다크)
- 비교용 선택형 프로토타입: docs/prototype/design-tone.html (anthropic·editorial-curator·oura 비교, 서체는 Noto Serif KR·Inter로 대체한 근사)
- 미커밋 변경: 없음(이 인계 커밋 직후 기준)

## 핵심 결정

- 다크모드는 두지 않는다. 후보 3종 모두 다크 모드가 없는 라이트 시스템이라 라이트로 완전 전환한다
- anthropic 선택 이유: 정보 밀도 높은 앱에 헤어라인·오트색 칩이 맞고, 한글 세리프 가독성이 oura보다 유리하며, 색 토큰이 중립적이라 적용이 가볍다
- 방침: 책 제목·모달 제목 등 일부만 세리프, 나머지 UI는 산세리프
- 선택형 프로토타입은 JW가 직접 만들어도 된다고 확인함(워커 불필요). 단 직접 한다고 미리 알린다. 여러 화면에 실제 적용하는 작업부터는 워커+TASK.json

## 주의사항

- DESIGN.md 교체는 전체 화면에 영향이 크다. 교체 전 현재 코드가 색을 토큰(text-mute, bg-surface-elevated 등)으로만 쓰는지, 하드코딩 색이 많은지 먼저 조사해 규모를 알린다
- anthropic 원본 서체(Anthropic Serif/Sans)는 전용이라 못 쓴다. Noto Serif KR·Inter 등 대체 서체를 정해야 한다
- 프로젝트 DESIGN.md는 design-library 원본(~/vibe/design-library/designs/anthropic.md)을 복사해 쓰고 원본은 고치지 않는다. 라이선스 표기 줄(analyzedBy, license)을 유지한다
- 에고 라이트 업데이트 알림이 있었으나 미실행(JW에게 물어본 뒤 실행)

## 다음 첫 액션

1. 코드의 색 사용 실태 조사: src에서 Tailwind 색 토큰 정의 위치(globals.css 등)와 하드코딩 색(#hex, bg-white 등) 개수를 grep으로 세어 JW에게 보고
2. 규모가 정해지면 TASK.json 작성(reason: new, review: antigravity): DESIGN.md 교체 + 토큰·서체 교체. 화면별 미세 조정은 별도 TASK
