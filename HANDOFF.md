# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-22 / 기기: 맥 / 에이전트: claude

## 현재 상태

- 진행 중인 TASK 없음. 전체 코드 검수 후 T-018(BUG-009~014)과 T-019(UX-010 접근성)를 구현·커밋했다
- 2026-12-22 JW 승인으로 로컬 개발 서버에서 에고 라이트 확인 후 푸시했다. BUG-012만 전체 steps를 확인해 passes: true다
- 나머지 BUG-009·010·011·013·014, UX-010은 일부 steps만 확인해 passes: false다. 못 본 항목:
  - BUG-009: 작성 중 상태 변경, 다른 도서를 열었을 때 / BUG-010: 성인 '도서'(만화는 확인), 대시보드에서 진입
  - BUG-011: 오전 9시 전 완독, 1일 새벽 등록(미래 달 404는 확인) / BUG-013: 하이라이트 태그 한글 입력(검색은 확인)
  - BUG-014: 제목에 HTML 태그가 있는 경우 / UX-010: 하이라이트 저장 중 Esc, 휴대폰 확대, VoiceOver
- 미커밋 변경: 없음. 워킹트리의 `.claude/`는 커밋 대상이 아니다

## 핵심 결정

- D-001: 다크모드 없이 라이트 전용 + anthropic. 근거는 docs/decisions.tsv
- 세리프 범위는 A안: 책 제목 + 모달 제목만(Noto Serif KR 400·500)
- 날짜·월 경계는 한국 시간 기준이다. 서버와 저장값은 `src/lib/date.ts`를 쓴다
- 제목은 HTML로 출력하지 않는다. `toPlainText`(src/lib/format.ts)로 태그 제거·엔티티 해석 후 텍스트로 출력한다
- 모달은 `useModalDialog`(src/hooks)를 쓴다. 입력 중 첫 Esc는 초점만 빼고 두 번째에 닫힌다(작성 내용 보호)

## 주의사항

- next·eslint-config-next를 15.5.31로 올리고 `npm audit fix`를 적용했다(2026-12-22 JW 승인). 남은 것은 next 안의 postcss뿐이고 next 16으로 올려야 없어진다(--force 금지)
- 빌드가 가끔 `next/font/google queries have exactly one entry`로 실패한다. 구글 폰트가 약 15%(60번 중 9번) 확률로 `/l/font?kit=` 주소를 주는데 Turbopack이 처리하지 못한다. 코드 문제가 아니니 다시 빌드하면 된다. 근본 해결은 Noto Serif KR을 레포에 넣어 next/font/local로 쓰는 것(JW 결정)
- 비로그인 성인 도서 차단은 화면에서만 한다. books·comics 목록 조회는 데이터를 그대로 내려주므로 완전 차단은 RLS 변경이 필요하다(JW 결정)
- 라이트 대비 보류 항목(2026-12-11 JW): ReadingYearlyChart fillOpacity 0.15·0.35, 장식 아이콘 text-mute/40, 어두운 표지 폴백 위 흰색
- 세리프 미적용으로 남긴 곳: ExternalBookSearchSection, 포토북·만화 제목
- CONVENTIONS.md 컴포넌트 규칙(흰색 CTA 등)은 Raycast 시절 그대로다. DESIGN.md 기준 적용은 화면별 TASK
- 개발 서버는 JW가 띄운다

## 다음 첫 액션

1. JW가 위 '못 본 항목'을 확인하면 해당 passes를 true로 바꾸고 커밋·푸시한다
2. JW가 승인하면 Noto Serif KR을 next/font/local로 바꿔 간헐적 빌드 실패를 없앤다
3. 문제가 보고되면 `git show`로 T-018·T-019 커밋에서 해당 파일부터 본다
