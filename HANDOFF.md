# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-22 / 기기: 맥 / 에이전트: claude

## 현재 상태

- '움직이는 서재' 디자인 개편 중. 순서: 메인 A(모빌) → 메인 B(헤더·통계·최근 구입·Timeless) → 도서 목록 → 상세 모달
- 메인 A는 T-022(UX-012)로 구현·검수·커밋까지 끝났다. 브라우저 확인 전이라 UX-012는 passes: false이고 푸시하지 않았다
- 이전 작업의 미확인 항목(passes: false):
  - BUG-009: 작성 중 상태 변경, 다른 도서를 열었을 때 / BUG-010: 성인 '도서'(만화는 확인), 대시보드에서 진입
  - BUG-011: 오전 9시 전 완독, 1일 새벽 등록 / BUG-013: 하이라이트 태그 한글 입력
  - BUG-014: 제목에 HTML 태그가 있는 경우 / UX-010: 하이라이트 저장 중 Esc, 휴대폰 확대, VoiceOver / UX-011: 서체 통일
- 미커밋 변경: 없음. 워킹트리의 `.claude/`는 커밋 대상이 아니다

## 핵심 결정

- 개편 결정은 docs/decisions.tsv D-005~D-011. 시각 기준은 `docs/prototype/mobile.html`의 B·M 구도와 `docs/design/moving-library/`이며 DESIGN.md보다 우선한다
- 앱 구현은 Cursor 워커, 로직 검수는 Codex가 맡는다(JW 지시). 시안은 플래너가 직접 만든다
- 표지는 화면에서만 알라딘 cover500 주소로 바꿔 쓴다(`src/lib/cover.ts`). DB 값은 그대로 둔다. 목록·모달에서도 이 함수를 재사용한다
- 레포는 공개 상태이며 브리프·시안을 올려도 된다고 JW가 확인했다(2026-12-22)
- 라이트 전용(D-001), 서체는 Pretendard 하나(D-004), 날짜 경계는 한국 시간(`src/lib/date.ts`)
- 제목은 HTML로 출력하지 않는다. `toPlainText`(src/lib/format.ts)를 거친다
- 모달은 `useModalDialog`(src/hooks)를 쓴다. 입력 중 첫 Esc는 초점만 빼고 두 번째에 닫힌다

## 주의사항

- 모빌 무대 폭 공식의 196px은 시안 헤더 기준이다. 메인 B에서 헤더 높이가 바뀌면 함께 맞춘다(MovingLibrary.module.css)
- 메인 B 전까지 헤더(1240px)와 홈 본문(1360px)의 폭이 다르다. 의도한 중간 상태다
- 전역 `prefers-reduced-motion` 규칙은 반복 횟수를 1로 만든다. 새 애니메이션은 모듈에서 `animation: none`을 따로 지정한다
- 비로그인 성인 도서 차단은 모빌만 서버에서 한다. 목록·최근 구입은 화면에서만 막으므로 완전 차단은 RLS 변경이 필요하다(JW 결정)
- `npm audit fix --force` 금지(next 16으로 올라간다)
- 라이트 대비 보류 항목: ReadingYearlyChart fillOpacity, 장식 아이콘 text-mute/40, 어두운 표지 폴백 위 흰색
- 개발 서버는 JW가 띄운다. 푸시마다 Vercel이 배포하므로 모아서 한 번에 푸시한다

## 다음 첫 액션

1. JW가 UX-012 steps를 확인하면 `feature_list/UX.json`의 passes를 true로 바꾸고 커밋·푸시한다. 문제가 있으면 T-022 파일부터 본다
2. 메인 B의 TASK.json(T-023)을 쓴다. 대상은 `src/components/layout/Navigation.tsx`, `BookStats.tsx`, `CategoryStats.tsx`, `RecentPicks.tsx`, `DashboardTimelessSection.tsx`. 기준은 브리프 3절과 `docs/design/moving-library/mybooks.html`
