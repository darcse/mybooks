# HANDOFF — 세션 인계 스냅샷

- 갱신: 2026-12-10 / 기기: 맥 / 에이전트: claude

## 현재 상태

- T-016(UX-008, 라이트 단일 anthropic 톤 전환) 구현·codex 검수·플래너 검토 완료, 이 커밋에 포함됨. UX-008 passes는 아직 false(JW 화면 확인 대기)
- 변경 내용: DESIGN.md anthropic 교체, globals.css :root 단일 라이트 토큰, 테마 토글·lib/theme.ts 삭제, themeColor·manifest 색 #faf9f5, statusBarStyle default, CONVENTIONS.md 디자인 절 갱신
- 후속 TASK 후보: T-017 세리프(Noto Serif KR, 책 제목·모달 제목만), 라이트 대비 보정(아래 주의사항)
- 미커밋 변경: 없음(이 커밋 직후 기준)

## 핵심 결정

- D-001: 다크모드 없이 라이트 전용 + anthropic. 근거는 docs/decisions.tsv
- 토큰 변수명은 전부 유지하고 값만 교체해 컴포넌트 수정 없이 전환했다(토큰 클래스 987곳, 하드코딩 hex 1곳이었음)
- accent 4색은 라이트 대비 5.9~6.5:1이 되게 어둡게 재정의했다(blue #1f5f8b, green #2d6b40, red #a33b32, yellow #7a5d10). DESIGN.md에 accent 정의가 없어 임의로 정한 값이다
- codex 검수는 지적 2건 모두 반영(manifest 색, statusBarStyle). 반박 없음

## 주의사항

- JW 화면 확인 전에 UX-008 passes를 true로 바꾸지 않는다
- 라이트 대비 위험(미수정): ReadingYearlyChart의 fillOpacity 0.15·0.35, text-mute/40(PhotobookList, PhotobookModelGroupsModal), opacity-50~70 보조 문구(ReadingStatsOverview 등), DashboardTimelessSection.module.css·ArchivePhotobookGrid.module.css의 어두운 폴백 위 흰색. JW가 화면에서 거슬리는 곳만 후속 TASK로 묶는다
- CONVENTIONS.md 컴포넌트 규칙(흰색 CTA bg-white text-black, radius 6px 등)은 Raycast 시절 그대로다. 화면별 적용 TASK에서 DESIGN.md 기준으로 바꾼다
- 서체 Anthropic Serif/Sans는 전용이라 못 쓴다. 세리프는 Noto Serif KR
- iOS 상태바(statusBarStyle default)는 실기기 확인 전이다

## 다음 첫 액션

1. JW가 라이트 전환 화면(대시보드·도서·하이라이트·아카이브·포토북·만화)을 확인하면 문제 목록을 받아 후속 TASK(대비 보정) 범위를 정한다
2. 확인 통과 시 UX-008 passes를 true로 바꾸고 파일을 다시 읽어 저장 확인 후 커밋
3. 이어서 T-017(세리프 적용) TASK.json 작성: 대상 컴포넌트(책 제목·모달 제목)를 grep으로 먼저 파악해 규모를 알린다
