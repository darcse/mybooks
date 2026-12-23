# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-23 / 기기: 맥 / 에이전트: claude

## 현재 상태

- '움직이는 서재' 디자인 개편의 네 화면(홈 모빌, 헤더·홈 하단, 도서 목록, 상세 모달) 구현이 모두 끝났다
- BUG-015·BUG-018은 passes: true(2026-12-23, BUG-015는 에고 라이트 확인, BUG-018은 JW 종결)
- UX-015는 배치(360~1440px)·세 화면에서 열기·표지 없는 책·Tab·Esc·초점 복귀·비로그인을 에고 라이트로 확인했다. 쪽수 저장, 완독 확인과 취소, 하이라이트 추가·수정·삭제, 상태 방향키 선택은 데이터가 바뀌어 JW 확인이 남았다
- BUG-016·BUG-017도 데이터가 바뀌는 확인이라 JW 확인이 남았다
- UX-012는 passes: false. '읽는 중 5권 이상'과 '오늘의 소장전'(읽는 중 0권)은 현재 데이터(읽는 중 3권)로 나오지 않아 못 봤다
- 이전 작업의 미확인 항목(passes: false):
  - BUG-009: 작성 중 상태 변경, 다른 도서를 열었을 때 / BUG-010: 성인 '도서'(만화는 확인), 대시보드에서 진입
  - BUG-011: 오전 9시 전 완독, 1일 새벽 등록 / BUG-013: 하이라이트 태그 한글 입력
  - BUG-014: 제목에 HTML 태그가 있는 경우 / UX-010: 하이라이트 저장 중 Esc, 휴대폰 확대, VoiceOver / UX-011: 서체 통일
- 미커밋 변경: 이 맥에만 package-lock.json(npm install 부산물, 버릴 것). `.claude/`는 커밋 대상이 아니다

## 핵심 결정

- 개편 결정은 docs/decisions.tsv D-005~D-017. 시각 기준은 홈 모빌은 `docs/prototype/mobile.html`의 B·M 구도, 나머지는 `docs/design/moving-library/`이며 DESIGN.md보다 우선한다
- 앱 구현은 Cursor 워커, 로직 검수는 Codex가 맡는다(JW 지시). 시안은 플래너가 직접 만든다
- 헤더는 앱 전체에 적용됐고 1024px 미만에서 두 줄이다(D-012). 본문 1360px은 홈·도서 목록·상세에만 쓴다(D-007)
- 표지는 화면에서만 알라딘 cover500 주소로 바꿔 쓴다(`src/lib/cover.ts`의 `coverCandidates`). 목록·모달에서도 재사용한다
- 홈의 작은 표지 칸은 `HomeRack.tsx`·`RackCover.tsx`·`HomeSections.module.css`다
- 라이트 전용(D-001), 서체는 Pretendard 하나(D-004), 날짜 경계는 한국 시간(`src/lib/date.ts`)
- 제목은 HTML로 출력하지 않는다. `toPlainText`(src/lib/format.ts)를 거친다
- 모달은 `useModalDialog`(src/hooks)를 쓴다. 입력 중 첫 Esc는 초점만 빼고 두 번째에 닫힌다
- 레포는 공개 상태이며 브리프·시안을 올려도 된다고 JW가 확인했다(2026-12-22)
- 도서 목록은 `BookList.tsx`(도구 줄·빈 상태)·`BookListEntries.tsx`(전시·목록 항목)·`BookCover.tsx`·`BookList.module.css`다. 보기 선택은 localStorage `mybooks:books-view`에 저장한다
- 표지 실패 처리는 `src/hooks/useCoverCandidates.ts`를 쓴다(홈 RackCover와 공용). url이 바뀌는 곳은 key로 다시 마운트한다
- 상세 모달은 `BookDetailModal.tsx`(상태·저장 로직)·`BookDetailInfoTab.tsx`·`BookDetailHighlightTab.tsx`(화면)·`BookDetailModal.module.css`다. 도서 목록·하이라이트 화면·월별 아카이브가 함께 쓴다
- 읽는 비율 계산은 `getReadingPercent`(src/app/books/utils.ts)를 목록과 상세가 함께 쓴다

## 주의사항

- 모빌 무대 폭 공식의 221px·371px(1200px 이하)·395px(1024px 미만)은 헤더 높이를 포함한다. 헤더(Navigation.module.css `--nav-h`)를 바꾸면 함께 맞춘다. 첫 화면 여유는 7~8px뿐이다
- `globals.css`의 `nav-menu-link`는 archive 화면이 쓴다
- 전역 `prefers-reduced-motion` 규칙은 반복 횟수를 1로 만든다. 새 애니메이션은 모듈에서 `animation: none`을 따로 지정한다
- 비로그인 성인 도서 차단은 모빌만 서버에서 한다. 목록·최근 구입은 화면에서만 막으므로 완전 차단은 RLS 변경이 필요하다(JW 결정)
- `npm audit fix --force` 금지(next 16으로 올라간다)
- 라이트 대비 보류 항목: ReadingYearlyChart fillOpacity, 장식 아이콘 text-mute/40, 어두운 표지 폴백 위 흰색
- 개발 서버는 JW가 띄운다. 푸시마다 Vercel이 배포하므로 모아서 한 번에 푸시한다
- Tailwind 기본 스타일이 `sup`를 위로 올린다(top: -0.5em). 새 `sup`에는 `top: 0`을 준다
- `git restore`는 가드 훅이 막는다. JW가 터미널에서 직접 실행한다
- 이 맥의 `npm install`(npm 11.9.0)은 package-lock.json의 libc 항목 60줄을 지운다. 커밋하지 않는다
- 상세 모달의 위쪽 줄은 sticky이고 `.dialog`의 `scroll-padding-top: 72px`가 그 높이에 맞춰져 있다. 줄 높이를 바꾸면 함께 맞춘다
- 상세의 수정 버튼은 onEdit을 바로 부르지 않는다. 요청한 책 id를 기억했다가 저장이 끝난 렌더에서 부른다. await 뒤에 직접 부르면 옛 값으로 폼이 열린다

## 다음 첫 액션

1. UX-015의 남은 steps와 BUG-016·017의 확인 결과를 JW에게 묻고, 통과한 것만 passes를 바꾼다
2. 다음 작업을 JW에게 묻는다. 새 TASK는 T-030부터이고 T-029의 TASK.json은 `docs/tasks/T-029.json`으로 보관한다
3. 화면 확인 주소는 JW에게 묻는다(2026-12-23에는 localhost:3000). 에고 라이트 확인은 건마다 JW 승인을 받는다
