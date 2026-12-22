import type { KeyboardEvent } from 'react';

// Safari 계열(Tauri 웹뷰 포함)은 조합 확정 Enter에서 isComposing이 false라 keyCode 229도 본다
export function isImeEnter(event: KeyboardEvent): boolean {
  return event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229);
}
