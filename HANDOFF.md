# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-10 / 기기: 맥 / 에이전트: claude

## 현재 상태

- 진행 중: T-014 · BOOK-013 — 조회 모달 상태 라디오 즉시 변경, 수정 폼 Collection 체크박스. 구현·검수 완료, 커밋됨. JW 브라우저 확인 대기(passes: false)
- 미커밋 변경: 없음

## 핵심 결정

- 완독은 조회 모달에서 되돌리지 않는다. 되돌리기는 수정 폼에서만(실수 방지)
- 완독 확인은 window.confirm 대신 인라인 확인 UI(Tauri 웹뷰)
- 완독 처리: status·finished_at(오늘)·current_page(total_pages>0일 때)를 updateBookStatus 한 번의 update로 저장
- Collection 체크 해제 시 직전 상태는 폼 ref에 기억해 복원, 기억이 없으면(처음부터 컬렉션) 읽기 전으로 두고 직접 선택
- DB 저장값은 '컬렉션'. 폼 값 'Collection'은 actions.ts buildBookRow에서 변환한다(이전에는 변환이 없었음)

## 주의사항

- 예전에 status='Collection'(영문)으로 저장된 행이 DB에 있을 수 있다. 목록 필터는 '컬렉션'만 인식하므로 해당 행이 Collection으로 안 보이면 데이터 정정(SQL)이 필요하다. 아직 확인하지 않음
- BookDetailModal의 react-hooks/exhaustive-deps 경고 1건은 기존 것

## 다음 첫 액션

1. JW가 feature_list/BOOK.json BOOK-013 steps를 브라우저에서 확인 → 통과하면 passes: true로 변경·저장 확인·커밋
2. 확인 중 Collection이 목록에서 안 보이는 도서가 있으면 books.status 값 분포를 조회해 영문 'Collection' 행을 확인(파괴적 SQL은 JW 확인 후 실행)
