'use client';

import { useEffect, useState } from 'react';
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { categoryOptions } from '../constants';
import type { Book } from '../types';
import { BookGrid, BookRows } from './BookListEntries';
import styles from './BookList.module.css';

export type BookListView = 'grid' | 'list';

interface BookListProps {
  paginatedLibrary: Book[];
  listSearchQuery: string;
  setListSearchQuery: (v: string) => void;
  listCategoryFilter: string;
  setListCategoryFilter: (v: string) => void;
  listOwnershipFilter: '전체' | '보유중' | '방출';
  setListOwnershipFilter: (v: '전체' | '보유중' | '방출') => void;
  listFormatFilter: string;
  setListFormatFilter: (v: string) => void;
  listStatusFilter: string;
  setListStatusFilter: (v: string) => void;
  listSortOrder: string;
  setListSortOrder: (v: string) => void;
  listCurrentPage: number;
  setListCurrentPage: (v: number) => void;
  totalFilteredCount: number;
  listTotalPages: number;
  isAuthenticated: boolean | null;
  libraryEmpty?: boolean;
  loadError?: boolean;
  onRetry: () => void;
  onResetFilters: () => void;
  view: BookListView;
  onViewChange: (view: BookListView) => void;
  onItemClick: (book: Book) => void;
}

export function BookList({
  paginatedLibrary,
  listSearchQuery,
  setListSearchQuery,
  listCategoryFilter,
  setListCategoryFilter,
  listOwnershipFilter,
  setListOwnershipFilter,
  listFormatFilter,
  setListFormatFilter,
  listStatusFilter,
  setListStatusFilter,
  listSortOrder,
  setListSortOrder,
  listCurrentPage,
  setListCurrentPage,
  totalFilteredCount,
  listTotalPages,
  isAuthenticated,
  libraryEmpty = false,
  loadError = false,
  onRetry,
  onResetFilters,
  view,
  onViewChange,
  onItemClick,
}: BookListProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeFilters = [
    listCategoryFilter !== '전체' && {
      key: 'category',
      label: `카테고리: ${listCategoryFilter}`,
      reset: () => setListCategoryFilter('전체'),
    },
    listOwnershipFilter !== '전체' && {
      key: 'ownership',
      label: `보유 상태: ${listOwnershipFilter}`,
      reset: () => setListOwnershipFilter('전체'),
    },
    listFormatFilter !== '전체' && {
      key: 'format',
      label: `형태: ${listFormatFilter}`,
      reset: () => setListFormatFilter('전체'),
    },
    listStatusFilter !== '전체' && {
      key: 'status',
      label: `상태: ${listStatusFilter}`,
      reset: () => setListStatusFilter('전체'),
    },
  ].filter(Boolean) as { key: string; label: string; reset: () => void }[];

  const hasActiveFilters = activeFilters.length > 0;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [listCurrentPage]);

  const entryHandlers = {
    onOpen: onItemClick,
    onAuthor: setListSearchQuery,
    onCategory: setListCategoryFilter,
    onFormat: setListFormatFilter,
    onStatus: setListStatusFilter,
    onReleased: () => setListOwnershipFilter('방출'),
  };

  return (
    <div>
      <div className={styles.bar}>
        <div className={styles.search}>
          <Search size={21} strokeWidth={1.6} aria-hidden />
          <input
            placeholder="제목, 저자, ISBN 검색"
            aria-label="제목, 저자, ISBN 검색"
            value={listSearchQuery}
            onChange={(e) => setListSearchQuery(e.target.value)}
          />
          {listSearchQuery && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => setListSearchQuery('')}
              title="검색어 지우기"
              aria-label="검색어 지우기"
            >
              <X size={16} strokeWidth={2} />
            </button>
          )}
        </div>
        <button
          type="button"
          className={`${styles.tool}${filtersOpen ? ` ${styles.on}` : ''}`}
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
        >
          <SlidersHorizontal size={18} strokeWidth={1.6} aria-hidden />
          <span>필터</span>
          {hasActiveFilters && (
            <span className={styles.badge} aria-label={`활성 필터 ${activeFilters.length}개`}>
              {activeFilters.length}
            </span>
          )}
        </button>
        <select
          className={styles.select}
          aria-label="정렬 순서"
          value={listSortOrder}
          onChange={(e) => setListSortOrder(e.target.value)}
        >
          <option value="purchase_desc">구입일 최신순</option>
          <option value="purchase_asc">구입일 과거순</option>
          <option value="created_desc">등록일 최신순</option>
          <option value="publish_desc">발매일 최신순</option>
          <option value="publish_asc">발매일 과거순</option>
        </select>
        <div className={styles.view} role="group" aria-label="보기 방식">
          <button
            type="button"
            className={view === 'grid' ? styles.on : undefined}
            aria-pressed={view === 'grid'}
            aria-label="전시"
            onClick={() => onViewChange('grid')}
          >
            <LayoutGrid size={18} strokeWidth={1.6} aria-hidden />
            <span>전시</span>
          </button>
          <button
            type="button"
            className={view === 'list' ? styles.on : undefined}
            aria-pressed={view === 'list'}
            aria-label="목록"
            onClick={() => onViewChange('list')}
          >
            <List size={18} strokeWidth={1.6} aria-hidden />
            <span>목록</span>
          </button>
        </div>
      </div>
      {filtersOpen && (
        <div className={styles.filters}>
          <label>
            카테고리
            <select
              className={styles.select}
              value={listCategoryFilter}
              onChange={(e) => setListCategoryFilter(e.target.value)}
            >
              <option value="전체">전체</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <label>
            보유 상태
            <select
              className={styles.select}
              value={listOwnershipFilter}
              onChange={(e) => setListOwnershipFilter(e.target.value as '전체' | '보유중' | '방출')}
            >
              <option value="전체">전체</option>
              <option value="보유중">보유중</option>
              <option value="방출">방출</option>
            </select>
          </label>
          <label>
            형태
            <select
              className={styles.select}
              value={listFormatFilter}
              onChange={(e) => setListFormatFilter(e.target.value)}
            >
              <option value="전체">전체</option>
              <option value="종이책">종이책</option>
              <option value="e-book">e-book</option>
              <option value="오디오북">오디오북</option>
            </select>
          </label>
          <label>
            독서 상태
            <select
              className={styles.select}
              value={listStatusFilter}
              onChange={(e) => setListStatusFilter(e.target.value)}
            >
              <option value="전체">전체</option>
              <option value="읽기 전">읽기 전</option>
              <option value="읽는 중">읽는 중</option>
              <option value="완독">완독</option>
              <option value="Collection">Collection</option>
            </select>
          </label>
          <button type="button" className={styles.reset} onClick={onResetFilters}>
            초기화
          </button>
        </div>
      )}
      {loadError ? (
        <div className={styles.empty}>
          <h2>목록을 불러오지 못했습니다.</h2>
          <button type="button" className={styles.btn} onClick={onRetry}>
            다시 시도
          </button>
        </div>
      ) : (
        <>
          <div className={styles.results}>
            {activeFilters.map((f) => (
              <button key={f.key} type="button" className={styles.chip} onClick={f.reset}>
                <span>{f.label}</span>
                <span className="sr-only">필터 해제</span>
                <X size={12} strokeWidth={2} aria-hidden />
              </button>
            ))}
            <p role="status">
              <strong>{totalFilteredCount}권</strong>
            </p>
          </div>
          {totalFilteredCount === 0 ? (
            libraryEmpty ? (
              <div className={styles.empty}>
                <h2>등록된 도서가 없습니다.</h2>
              </div>
            ) : (
              <div className={styles.empty}>
                <h2>조건에 맞는 도서가 없습니다.</h2>
                <button type="button" className={styles.btn} onClick={onResetFilters}>
                  검색과 필터 초기화
                </button>
              </div>
            )
          ) : (
            <>
              {view === 'grid' ? (
                <BookGrid books={paginatedLibrary} isAuthenticated={isAuthenticated} {...entryHandlers} />
              ) : (
                <BookRows books={paginatedLibrary} isAuthenticated={isAuthenticated} {...entryHandlers} />
              )}
              {listTotalPages > 1 && (
                <div className={styles.pager}>
                  <button
                    type="button"
                    disabled={listCurrentPage === 1}
                    onClick={() => setListCurrentPage(listCurrentPage - 1)}
                  >
                    &larr; 이전
                  </button>
                  <span>
                    {listCurrentPage} / {listTotalPages} 페이지
                  </span>
                  <button
                    type="button"
                    disabled={listCurrentPage === listTotalPages}
                    onClick={() => setListCurrentPage(listCurrentPage + 1)}
                  >
                    다음 &rarr;
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
