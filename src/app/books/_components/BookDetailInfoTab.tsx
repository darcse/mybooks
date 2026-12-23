'use client';

import type { Book } from '../types';
import { getReadingPercent } from '../utils';
import styles from './BookDetailModal.module.css';

type ReadingStatus = '읽기 전' | '읽는 중' | '완독';

interface BookDetailInfoTabProps {
  viewingBook: Book;
  isAuthenticated: boolean | null;
  canChangeStatus: boolean;
  statusChoice: string;
  confirmingFinish: boolean;
  isSavingStatus: boolean;
  currentPageInput: string;
  isSavingCurrentPage: boolean;
  onStatusChange: (status: ReadingStatus) => void;
  onConfirmFinish: () => void;
  onCancelFinish: () => void;
  onCurrentPageChange: (value: string) => void;
  onCurrentPageBlur: () => void;
  onCurrentPageKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
}

function linkLabel(link: string) {
  try {
    const host = new URL(link).hostname.toLowerCase();
    return host === 'yes24.com' || host.endsWith('.yes24.com') ? 'YES24에서 보기' : '도서 정보';
  } catch {
    return '도서 정보';
  }
}

export function BookDetailInfoTab({
  viewingBook,
  isAuthenticated,
  canChangeStatus,
  statusChoice,
  confirmingFinish,
  isSavingStatus,
  currentPageInput,
  isSavingCurrentPage,
  onStatusChange,
  onConfirmFinish,
  onCancelFinish,
  onCurrentPageChange,
  onCurrentPageBlur,
  onCurrentPageKeyDown,
}: BookDetailInfoTabProps) {
  const percent = getReadingPercent(viewingBook);
  const showProgress = percent !== null;
  const rank = viewingBook.rank;

  return (
    <>
      <div className={styles.status}>
        {canChangeStatus ? (
          <div className={styles.radios} role="radiogroup" aria-label="상태">
            {(['읽기 전', '읽는 중', '완독'] as const).map((status) => (
              <label key={status} className={styles.pill}>
                <input
                  type="radio"
                  name={`book-status-${viewingBook.id}`}
                  value={status}
                  checked={statusChoice === status}
                  disabled={isSavingStatus}
                  onChange={() => onStatusChange(status)}
                />
                {status}
              </label>
            ))}
          </div>
        ) : (
          <strong>
            {viewingBook.status === '완독' && viewingBook.finished_at
              ? `완독 (${viewingBook.finished_at})`
              : viewingBook.status === 'Collection'
                ? 'Collection'
                : viewingBook.status}
          </strong>
        )}
        {showProgress ? <strong className={styles.percent}>{percent}%</strong> : null}
      </div>
      {canChangeStatus && confirmingFinish ? (
        <div className={styles.confirm}>
          <span>완독으로 변경할까요?</span>
          <button type="button" onClick={onConfirmFinish} disabled={isSavingStatus} className={styles.smallBtn}>
            확인
          </button>
          <button type="button" onClick={onCancelFinish} disabled={isSavingStatus} className={styles.smallBtn}>
            취소
          </button>
        </div>
      ) : null}
      <div className={styles.progress}>
        <b>독서 진행</b>
        {isAuthenticated ? (
          <span className={styles.pages}>
            <input
              type="number"
              min={0}
              max={viewingBook.total_pages > 0 ? viewingBook.total_pages : undefined}
              value={currentPageInput}
              onChange={(event) => onCurrentPageChange(event.target.value)}
              onBlur={onCurrentPageBlur}
              onKeyDown={onCurrentPageKeyDown}
              disabled={isSavingCurrentPage || isSavingStatus}
              className={styles.pageInput}
              aria-label="현재 읽은 페이지"
            />
            <span>/ {viewingBook.total_pages}쪽</span>
          </span>
        ) : (
          <span className={styles.pages}>
            {viewingBook.current_page} / {viewingBook.total_pages}쪽
          </span>
        )}
      </div>
      {showProgress ? (
        <div className={styles.track} aria-hidden>
          <i style={{ width: `${percent}%` }} />
        </div>
      ) : null}
      <dl className={styles.meta}>
        <dt>구입일</dt>
        <dd>{viewingBook.purchase_date || '-'}</dd>
        <dt>판매가</dt>
        <dd>{viewingBook.price ? `${Number(viewingBook.price).toLocaleString()}원` : '-'}</dd>
        <dt>ISBN</dt>
        <dd>{viewingBook.isbn || '-'}</dd>
        <dt>별점</dt>
        <dd>
          {rank > 0 ? (
            <span className={styles.stars} role="img" aria-label={`${rank}점`}>
              {'★'.repeat(rank)}
              {'☆'.repeat(Math.max(0, 5 - rank))}
            </span>
          ) : (
            '미평가'
          )}
        </dd>
        {viewingBook.link ? (
          <>
            <dt>링크</dt>
            <dd>
              <a href={viewingBook.link} target="_blank" rel="noopener noreferrer">
                {linkLabel(viewingBook.link)}
              </a>
            </dd>
          </>
        ) : null}
      </dl>
      {viewingBook.description ? (
        <p className={styles.notes}>
          <b>책 소개</b>
          {viewingBook.description}
        </p>
      ) : null}
      {viewingBook.bookmark?.trim() ? (
        <p className={styles.notes}>
          <b>북마크</b>
          {viewingBook.bookmark}
        </p>
      ) : null}
      {viewingBook.memo?.trim() ? (
        <p className={styles.notes}>
          <b>메모</b>
          {viewingBook.memo}
        </p>
      ) : null}
    </>
  );
}
