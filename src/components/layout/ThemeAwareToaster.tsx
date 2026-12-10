'use client';

import { Toaster } from 'sonner';

export function ThemeAwareToaster() {
  return <Toaster position="top-center" theme="light" closeButton />;
}
