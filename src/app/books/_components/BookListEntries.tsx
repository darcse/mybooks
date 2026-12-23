'use client';

import type { ReactNode } from 'react';
import { formatAuthorName, toPlainText } from '@/lib/format';
import type { Book } from '../types';
import { getOwnershipStatus } from '../utils';
import { BookCover } from './BookCover';
import styles from './BookList.module.css';

export interface BookEntryHandlers {
  onOpen: (book: Book) => void;
  onAuthor: (author: string) => void;
  onCategory: (category: string) => void;
  onFormat: (format: string) => void;
  onStatus: (status: string) => void;
  onReleased: () => void;
}

interface BookEntriesProps extends BookEntryHandlers {
  books: Book[];
  isAuthenticated: boolean | null;
}

interface BookEntryProps extends BookEntryHandlers {
  book: Book;
  locked: boolean;
}

function readingPercent(book: Book): number | null {
  if (book.status !== '읽는 중' || !(book.total_pages > 0)) return null;
  const percent = Math.floor(((Number(book.current_page) || 0) / book.total_pages) * 100);
  return Math.min(100, Math.max(0, percent));
}

function FilterButton({
  label,
  onClick,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className ? `${styles.filterLink} ${className}` : styles.filterLink}
      title={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function StatusButton({ book, onStatus }: { book: Book; onStatus: (status: string) => void }) {
  if (!book.status) return null;
  const percent = readingPercent(book);
  const tone =
    book.status === '읽는 중' ? styles.dotReading : book.status === '완독' ? styles.dotDone : '';
  return (
    <FilterButton label={`상태 필터: ${book.status}`} onClick={() => onStatus(book.status)}>
      <span className={styles.state}>
        <i className={`${styles.dot} ${tone}`} aria-hidden />
        {book.status}
        {percent !== null ? ` · ${percent}%` : ''}
      </span>
    </FilterButton>
  );
}

function ReleasedButton({ book, onReleased }: { book: Book; onReleased: () => void }) {
  if (getOwnershipStatus(book) !== '방출') return null;
  return (
    <FilterButton label="보유 상태 필터: 방출" onClick={onReleased}>
      <span className={styles.released}>방출</span>
    </FilterButton>
  );
}

function Stars({ rank }: { rank: number }) {
  if (!(rank > 0)) return null;
  return (
    <span className={styles.stars} role="img" aria-label={`별점 ${rank}점`}>
      {'★'.repeat(rank)}
    </span>
  );
}

function OpenButton({ book, title, onOpen }: { book: Book; title: string; onOpen: (book: Book) => void }) {
  return (
    <h3 className={styles.title}>
      <button
        type="button"
        className={styles.open}
        onClick={(event) => {
          // WebKit은 클릭으로 버튼에 초점을 주지 않아 모달이 닫힌 뒤 돌아올 곳을 기억하지 못한다
          event.currentTarget.focus({ preventScroll: true });
          onOpen(book);
        }}
      >
        <span className={styles.titleText}>{title}</span>
      </button>
    </h3>
  );
}

function BookTile({ book, locked, ...handlers }: BookEntryProps) {
  const title = toPlainText(book.title);
  const author = formatAuthorName(book.author);
  return (
    <li className={styles.tile}>
      <div className={styles.mount}>
        <BookCover url={locked ? null : book.cover_image_url} title={title} author={author} locked={locked} />
      </div>
      <div className={styles.caption}>
        <OpenButton book={book} title={title} onOpen={handlers.onOpen} />
        <p className={styles.meta}>
          {author ? (
            <FilterButton
              label={`저자 검색: ${author}`}
              className={styles.authorLink}
              onClick={() => handlers.onAuthor(author)}
            >
              <span className={styles.ellipsis}>{author}</span>
            </FilterButton>
          ) : null}
          {author && book.format ? <span className={styles.metaSep} aria-hidden>·</span> : null}
          {book.format ? (
            <FilterButton
              label={`형태 필터: ${book.format}`}
              className={styles.formatLink}
              onClick={() => handlers.onFormat(book.format)}
            >
              {book.format}
            </FilterButton>
          ) : null}
        </p>
        <p className={styles.stateLine}>
          <StatusButton book={book} onStatus={handlers.onStatus} />
          <ReleasedButton book={book} onReleased={handlers.onReleased} />
        </p>
        <Stars rank={book.rank} />
      </div>
    </li>
  );
}

function BookRow({ book, locked, ...handlers }: BookEntryProps) {
  const title = toPlainText(book.title);
  const author = formatAuthorName(book.author);
  return (
    <li className={styles.row}>
      <span className={styles.rowCover}>
        <BookCover url={locked ? null : book.cover_image_url} title={title} author={author} locked={locked} />
      </span>
      <span className={styles.rowMain}>
        <OpenButton book={book} title={title} onOpen={handlers.onOpen} />
        {author ? (
          <span className={styles.rowAuthor}>
            <FilterButton
              label={`저자 검색: ${author}`}
              className={styles.authorLink}
              onClick={() => handlers.onAuthor(author)}
            >
              <span className={styles.ellipsis}>{author}</span>
            </FilterButton>
          </span>
        ) : null}
      </span>
      <span className={styles.colCategory}>
        {book.category ? (
          <FilterButton label={`카테고리 필터: ${book.category}`} onClick={() => handlers.onCategory(book.category)}>
            {book.category}
          </FilterButton>
        ) : null}
      </span>
      <span className={styles.colFormat}>
        {book.format ? (
          <FilterButton label={`형태 필터: ${book.format}`} onClick={() => handlers.onFormat(book.format)}>
            {book.format}
          </FilterButton>
        ) : null}
      </span>
      <span className={styles.colDate}>{book.publish_date}</span>
      <span className={styles.colState}>
        <StatusButton book={book} onStatus={handlers.onStatus} />
        <ReleasedButton book={book} onReleased={handlers.onReleased} />
      </span>
      <span className={styles.colRank}>
        <Stars rank={book.rank} />
      </span>
    </li>
  );
}

export function BookGrid({ books, isAuthenticated, ...handlers }: BookEntriesProps) {
  return (
    <ul className={styles.grid}>
      {books.map((book) => (
        <BookTile key={book.id} book={book} locked={!!book.is_adult && !isAuthenticated} {...handlers} />
      ))}
    </ul>
  );
}

export function BookRows({ books, isAuthenticated, ...handlers }: BookEntriesProps) {
  return (
    <ul className={styles.entries}>
      {books.map((book) => (
        <BookRow key={book.id} book={book} locked={!!book.is_adult && !isAuthenticated} {...handlers} />
      ))}
    </ul>
  );
}
