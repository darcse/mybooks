'use client';

import { Building2, Calendar, Search, User, X } from 'lucide-react';
import { toPlainText } from '@/lib/format';
import { isImeEnter } from '@/lib/keyboard';

const iconClass = 'size-4 shrink-0 text-mute';

interface ExternalBookSearchSectionProps {
  query: string;
  setQuery: (v: string) => void;
  items: Array<Record<string, unknown>>;
  hasSearched: boolean;
  isSearching: boolean;
  totalResults: number;
  placeholder: string;
  onSearch: () => void;
  onClearSearch: () => void;
  onManualRegister: () => void;
  onSelectItem: (item: Record<string, unknown>) => void;
  isAuthenticated: boolean | null;
  inputBaseClass: string;
  formatAuthor?: (author: string) => string;
}

export function ExternalBookSearchSection({
  query,
  setQuery,
  items,
  hasSearched,
  isSearching,
  totalResults,
  placeholder,
  onSearch,
  onClearSearch,
  onManualRegister,
  onSelectItem,
  isAuthenticated,
  inputBaseClass,
  formatAuthor,
}: ExternalBookSearchSectionProps) {
  return (
    <>
      <div className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <input
            className={`${inputBaseClass} w-full pr-10`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !isImeEnter(e) && onSearch()}
            placeholder={placeholder}
            aria-label={placeholder}
            autoFocus
          />
          {query && (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-mute hover:text-body"
              onClick={onClearSearch}
              title="검색어 지우기"
            >
              <X className="size-4" strokeWidth={2} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="inline-flex h-[42px] items-center justify-center rounded-full bg-primary px-3 text-on-primary"
          onClick={() => onSearch()}
          aria-label="검색"
        >
          <Search className="size-4 sm:mr-1" strokeWidth={2} />
          <span className="hidden text-sm font-medium sm:inline">검색</span>
        </button>
        {isAuthenticated && (
          <button
            type="button"
            className="inline-flex h-[42px] items-center justify-center rounded-md border border-hairline bg-surface-elevated px-3 text-sm font-medium text-body hover:text-ink"
            onClick={onManualRegister}
            aria-label="직접 등록하기"
          >
            <span className="text-lg leading-none sm:mr-1">＋</span>
            <span className="hidden sm:inline">직접 등록하기</span>
          </button>
        )}
      </div>
      <p className="sr-only" role="status">
        {isSearching
          ? '검색 중'
          : hasSearched
            ? items.length > 0
              ? `검색 결과 ${items.length}건 표시`
              : '검색 결과가 없습니다.'
            : ''}
      </p>
      {isSearching && (
        <div className="mb-4 flex items-center gap-2 text-sm text-mute">
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
          <span>검색 중...</span>
        </div>
      )}
      {!isSearching && hasSearched && items.length === 0 && (
        <p className="mb-4 text-sm text-body">검색 결과가 없습니다.</p>
      )}
      {!isSearching && items.length > 0 && (
        <div className="mb-8 rounded-sm border border-hairline bg-surface p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-medium text-body">
              <Search className={iconClass} />
              YES24 검색 결과 (총 {totalResults.toLocaleString()}건)
            </span>
            <span className="text-xs text-mute">도서 정보 제공: YES24</span>
          </div>
          <ul className="mb-4 grid gap-2">
            {items.map((item, i) => {
              const link =
                typeof item.link === 'string' && item.link.trim() !== ''
                  ? item.link.trim()
                  : null;
              return (
              <li
                key={i}
                className="flex items-center justify-between rounded-sm border border-hairline bg-surface-elevated p-4"
              >
                <div className="min-w-0 flex-1 pr-4">
                  <h3 className="text-lg font-medium text-ink">
                    {toPlainText(String(item.title ?? ''))}
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-x-2 text-sm text-mute">
                    <span className="flex items-center gap-1">
                      <User className={iconClass} />
                      {(formatAuthor ? formatAuthor(String(item.author ?? '')) : String(item.author ?? '')) || '저자 미상'}
                    </span>
                    <span>|</span>
                    <span className="flex items-center gap-1">
                      <Building2 className={iconClass} />
                      {String(item.publisher ?? '') || '출판사 미상'}
                    </span>
                    <span>|</span>
                    <span className="flex items-center gap-1">
                      <Calendar className={iconClass} />
                      {item.pubdate ? String(item.pubdate).substring(0, 4) + '년' : '발매일 미상'}
                    </span>
                  </div>
                  {link ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-xs text-mute underline underline-offset-4 hover:text-body"
                      onClick={(event) => event.stopPropagation()}
                    >
                      YES24에서 보기
                    </a>
                  ) : null}
                </div>
                {isAuthenticated && (
                  <button
                    type="button"
                    className="whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-medium text-on-primary"
                    onClick={() => onSelectItem(item)}
                    aria-label={`${toPlainText(String(item.title ?? ''))} 등록`}
                  >
                    등록
                  </button>
                )}
              </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
