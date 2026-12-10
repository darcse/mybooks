# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-10 / 기기: 맥 / 에이전트: claude

## 현재 상태

- 진행 중: T-014 · BOOK-013 (조회 모달 상태 라디오, 수정 폼 Collection 체크박스) + T-015 · BUG-007 (Collection 영문 통일). 모두 커밋됨. JW 브라우저 확인 대기(passes: false)
- 미커밋 변경: 없음

## 핵심 결정

- 완독은 조회 모달에서 되돌리지 않는다. 되돌리기는 수정 폼에서만(실수 방지)
- 완독 확인은 window.confirm 대신 인라인 확인 UI(Tauri 웹뷰)
- 완독 처리: status·finished_at(오늘)·current_page(total_pages>0일 때)를 updateBookStatus 한 번의 update로 저장
- Collection 체크 해제 시 직전 상태는 폼 ref에 기억해 복원, 기억이 없으면(처음부터 컬렉션) 읽기 전으로 두고 직접 선택
- DB status의 Collection 값은 영문 'Collection'이다(2026-12-10 조회: 한글 '컬렉션' 0건). 변환 없이 그대로 저장·비교한다(T-015)

## 주의사항

- BookDetailModal의 react-hooks/exhaustive-deps 경고 1건은 기존 것

## 다음 첫 액션

1. JW가 feature_list/BOOK.json BOOK-013 steps를 브라우저에서 확인 → 통과하면 passes: true로 변경·저장 확인·커밋
2. BUG-007 steps도 확인(기존 Collection 2건이 필터에 나오는지) 후 passes 변경
