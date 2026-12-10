# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-10 / 기기: 맥 / 에이전트: claude

## 현재 상태

- T-016(UX-008 라이트 단일 anthropic 톤) 완료, UX-008 passes true
- T-017(UX-009 책 제목·모달 제목 세리프) 구현·codex 검수·플래너 검토 완료, 이 커밋에 포함. UX-009 passes는 false(JW 화면 확인 대기)
- 미커밋 변경: 없음(이 커밋 직후 기준)

## 핵심 결정

- D-001: 다크모드 없이 라이트 전용 + anthropic. 근거는 docs/decisions.tsv
- 세리프 범위는 A안: 책 제목 + 모달 제목만(Noto Serif KR 400·500). 페이지 h1·본문·긴 글·포토북·만화 제목은 산세리프 유지
- surface-elevated는 흰색(#ffffff), surface는 #f5f4ed로 분리해 카드 안 박스를 구분했다
- D-002: codex의 "Noto_Serif_KR subsets 지정" 제안은 build:check 통과로 반박(거절)

## 주의사항

- UX-009 passes는 JW가 한글 세리프 화면을 확인하기 전에 true로 바꾸지 않는다
- 세리프 미적용으로 남긴 곳: ExternalBookSearchSection(만화·포토북 검색과 공유), DashboardTimelessSection·PhotobookList 등 포토북 제목, 만화 제목, BookHighlightsPageContent의 책 선택 select option(네이티브라 서체 보장 안 됨)
- 라이트 대비 위험 미수정: ReadingYearlyChart fillOpacity 0.15·0.35, text-mute/40(PhotobookList, PhotobookModelGroupsModal), opacity-50~70 보조 문구, 어두운 표지 폴백 위 흰색(DashboardTimelessSection.module.css, ArchivePhotobookGrid.module.css). 거슬리는 곳만 후속 TASK
- CONVENTIONS.md 컴포넌트 규칙(흰색 CTA bg-white text-black, radius 6px 등)은 Raycast 시절 그대로다. DESIGN.md 기준 적용은 화면별 TASK
- iOS 상태바(statusBarStyle default)는 실기기 확인 전이다
- 개발 서버는 JW가 띄운다. 폰트·CSS 변경은 dev 새로고침 후 확인한다

## 다음 첫 액션

1. JW가 책 제목·모달 제목 세리프 화면을 확인하면 UX-009 passes를 true로 바꾸고 파일을 다시 읽어 저장 확인 후 커밋
2. 문제 목록을 받으면 후속 TASK 범위(굵기·크기 조정, 대비 보정)를 정한다
3. 그 외 디자인 적용(CTA·radius 등 DESIGN.md 기준)은 JW가 원할 때 TASK로 묶는다
