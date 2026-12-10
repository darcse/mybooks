'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import layout from './DashboardLayout.module.css';

export function CategoryStatsCollapse({ title, children }: { title: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className={`${layout.summaryCardHeader} ${layout.categoryHeader} ${open ? '' : layout.categoryHeaderClosed}`}>
        {title}
        <button
          type="button"
          className={layout.categoryToggle}
          aria-expanded={open}
          aria-label={open ? '카테고리 분포 접기' : '카테고리 분포 펼치기'}
          onClick={() => setOpen((v) => !v)}
        >
          <ChevronDown className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={1.5} />
        </button>
      </div>
      <div className={open ? undefined : layout.categoryBodyClosed}>{children}</div>
    </>
  );
}
