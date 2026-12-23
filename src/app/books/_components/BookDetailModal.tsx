'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookMarked, Pencil, X } from 'lucide-react';
import { toast } from 'sonner';
import { InlineDeleteConfirm } from '@/components/InlineDeleteConfirm';
import { formatAuthorName, toPlainText } from '@/lib/format';
import { toKstDate } from '@/lib/date';
import { isImeEnter } from '@/lib/keyboard';
import { useModalDialog } from '@/hooks/useModalDialog';
import {
  createBookHighlight,
  deleteBookHighlight,
  getBookHighlights,
  updateBookCurrentPage,
  updateBookHighlight,
  updateBookStatus,
} from '../actions';
import type { Book, BookHighlight } from '../types';
import { getOwnershipStatus } from '../utils';
import { BookCover } from './BookCover';
import { BookDetailHighlightTab } from './BookDetailHighlightTab';
import { BookDetailInfoTab } from './BookDetailInfoTab';
import styles from './BookDetailModal.module.css';

interface BookDetailModalProps {
  viewingBook: Book;
  onClose: () => void;
  onEdit: () => void;
  onDelete?: () => void;
  isAuthenticated: boolean | null;
  isDeleting?: boolean;
  onHighlightChange?: (bookId: number) => void | Promise<void>;
  onBookUpdated?: (book: Book) => void | Promise<void>;
}

function normalizeTag(raw: string) {
  const trimmed = raw.trim().replace(/^#+/, '').replace(/\s+/g, '');
  return trimmed ? `#${trimmed}` : null;
}

function parseTagsFromInput(raw: string) {
  return raw
    .split(/\s+/)
    .map(normalizeTag)
    .filter((tag): tag is string => Boolean(tag));
}

function isUnauthorizedError(error: unknown) {
  return error instanceof Error && error.message === 'Unauthorized';
}

export function BookDetailModal({
  viewingBook,
  onClose,
  onEdit,
  onDelete,
  isAuthenticated,
  isDeleting = false,
  onHighlightChange,
  onBookUpdated,
}: BookDetailModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'info' | 'highlight'>('info');
  const [highlights, setHighlights] = useState<BookHighlight[]>([]);
  const [isHighlightsLoading, setIsHighlightsLoading] = useState(isAuthenticated === true);
  const [isSubmittingHighlight, setIsSubmittingHighlight] = useState(false);
  const [highlightContent, setHighlightContent] = useState('');
  const [highlightTagInput, setHighlightTagInput] = useState('');
  const [highlightTags, setHighlightTags] = useState<string[]>([]);
  const [inlineEditingId, setInlineEditingId] = useState<number | null>(null);
  const [inlineEditingContent, setInlineEditingContent] = useState('');
  const [inlineEditingTagInput, setInlineEditingTagInput] = useState('');
  const [inlineEditingTags, setInlineEditingTags] = useState<string[]>([]);
  const [isSavingInlineEdit, setIsSavingInlineEdit] = useState(false);
  const [currentPageInput, setCurrentPageInput] = useState('');
  const [isSavingCurrentPage, setIsSavingCurrentPage] = useState(false);
  const [statusChoice, setStatusChoice] = useState(viewingBook.status);
  const [confirmingFinish, setConfirmingFinish] = useState(false);
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [editRequestId, setEditRequestId] = useState<number | null>(null);
  const editRequested = editRequestId === viewingBook.id;
  const currentPageSaveRef = useRef<Promise<void> | null>(null);

  const sortedHighlights = useMemo(
    () =>
      [...highlights].sort(
        (a, b) =>
          new Date(b.updated_at || b.created_at).getTime() -
          new Date(a.updated_at || a.created_at).getTime()
      ),
    [highlights]
  );

  const resetHighlightForm = () => {
    setHighlightContent('');
    setHighlightTagInput('');
    setHighlightTags([]);
  };

  const resetInlineEdit = () => {
    setInlineEditingId(null);
    setInlineEditingContent('');
    setInlineEditingTagInput('');
    setInlineEditingTags([]);
    setIsSavingInlineEdit(false);
  };

  const commitPendingTags = () => {
    const pendingTags = parseTagsFromInput(highlightTagInput);
    if (pendingTags.length === 0) return;
    setHighlightTags((prev) => Array.from(new Set([...prev, ...pendingTags])));
    setHighlightTagInput('');
  };

  const handleTagKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if ((event.key !== 'Enter' && event.key !== ' ') || isImeEnter(event)) return;
    event.preventDefault();
    commitPendingTags();
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setHighlightTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  const beginInlineEdit = (highlight: BookHighlight) => {
    setInlineEditingId(highlight.id);
    setInlineEditingContent(highlight.content);
    setInlineEditingTags(highlight.tags || []);
    setInlineEditingTagInput('');
  };

  const commitInlinePendingTags = () => {
    const pendingTags = parseTagsFromInput(inlineEditingTagInput);
    if (pendingTags.length === 0) return;
    setInlineEditingTags((prev) => Array.from(new Set([...prev, ...pendingTags])));
    setInlineEditingTagInput('');
  };

  const handleInlineTagKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if ((event.key !== 'Enter' && event.key !== ' ') || isImeEnter(event)) return;
    event.preventDefault();
    commitInlinePendingTags();
  };

  const handleRemoveInlineTag = (tagToRemove: string) => {
    setInlineEditingTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  const handleSaveInlineEdit = async (highlightId: number) => {
    const normalizedContent = inlineEditingContent.trim();
    const normalizedTags = Array.from(
      new Set([...inlineEditingTags, ...parseTagsFromInput(inlineEditingTagInput)])
    );
    if (!normalizedContent) {
      toast.error('하이라이트 내용을 입력해 주세요.');
      return;
    }
    setIsSavingInlineEdit(true);
    try {
      const data = await updateBookHighlight(
        highlightId,
        viewingBook.id,
        normalizedContent,
        normalizedTags
      );
      setHighlights((prev) => prev.map((item) => (item.id === highlightId ? data : item)));
      await onHighlightChange?.(viewingBook.id);
      resetInlineEdit();
      toast.success('하이라이트가 수정되었습니다.');
    } catch (error) {
      toast.error(isUnauthorizedError(error) ? '로그인이 필요합니다.' : '하이라이트 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSavingInlineEdit(false);
    }
  };

  const handleSaveHighlight = async () => {
    const normalizedContent = highlightContent.trim();
    const normalizedTags = Array.from(
      new Set([...highlightTags, ...parseTagsFromInput(highlightTagInput)])
    );
    if (!normalizedContent) {
      toast.error('하이라이트 내용을 입력해 주세요.');
      return;
    }
    setIsSubmittingHighlight(true);
    try {
      const data = await createBookHighlight(viewingBook.id, normalizedContent, normalizedTags);
      setHighlights((prev) => [data, ...prev]);
      await onHighlightChange?.(viewingBook.id);
      toast.success('하이라이트가 저장되었습니다.');
      resetHighlightForm();
    } catch (error) {
      toast.error(isUnauthorizedError(error) ? '로그인이 필요합니다.' : '하이라이트 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSubmittingHighlight(false);
    }
  };

  const handleSaveCurrentPage = async () => {
    if (!isAuthenticated) return;

    const totalPages = viewingBook.total_pages || 0;
    const rawParsed = parseInt(currentPageInput, 10);
    let normalized = Number.isNaN(rawParsed) || rawParsed < 0 ? 0 : rawParsed;
    let wasClamped = false;

    if (totalPages > 0 && normalized > totalPages) {
      normalized = totalPages;
      wasClamped = true;
    }

    setCurrentPageInput(String(normalized));

    if (normalized === viewingBook.current_page) {
      if (wasClamped) {
        toast.info(`총 페이지(${totalPages}p)를 초과하여 ${totalPages}p로 조정했습니다.`);
      }
      return;
    }

    const savePromise = (async () => {
      setIsSavingCurrentPage(true);
      try {
        const updated = await updateBookCurrentPage(viewingBook.id, normalized);
        await onBookUpdated?.(updated);
        if (wasClamped) {
          toast.info(`총 페이지(${totalPages}p)를 초과하여 ${totalPages}p로 저장했습니다.`);
        }
      } catch (error) {
        setCurrentPageInput(String(viewingBook.current_page ?? 0));
        toast.error(
          isUnauthorizedError(error) ? '로그인이 필요합니다.' : '독서 진행 저장 중 오류가 발생했습니다.'
        );
      } finally {
        setIsSavingCurrentPage(false);
      }
    })();
    currentPageSaveRef.current = savePromise;
    await savePromise;
    if (currentPageSaveRef.current === savePromise) {
      currentPageSaveRef.current = null;
    }
  };

  const handleStatusChange = async (nextStatus: '읽기 전' | '읽는 중' | '완독') => {
    if (!isAuthenticated || isSavingStatus) return;
    if (nextStatus === '완독') {
      setStatusChoice('완독');
      setConfirmingFinish(true);
      return;
    }
    setConfirmingFinish(false);
    if (nextStatus === viewingBook.status) {
      setStatusChoice(nextStatus);
      return;
    }
    const previous = viewingBook.status;
    setStatusChoice(nextStatus);
    setIsSavingStatus(true);
    try {
      if (currentPageSaveRef.current) {
        await currentPageSaveRef.current;
      }
      const updated = await updateBookStatus(viewingBook.id, nextStatus);
      await onBookUpdated?.(updated);
    } catch (error) {
      setStatusChoice(previous);
      toast.error(
        isUnauthorizedError(error) ? '로그인이 필요합니다.' : '상태 저장 중 오류가 발생했습니다.'
      );
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handleConfirmFinish = async () => {
    if (!isAuthenticated || isSavingStatus) return;
    const previous = viewingBook.status;
    setIsSavingStatus(true);
    try {
      if (currentPageSaveRef.current) {
        await currentPageSaveRef.current;
      }
      const finishedAt = toKstDate();
      const totalPages = viewingBook.total_pages || 0;
      const updated = await updateBookStatus(viewingBook.id, '완독', {
        finishedAt,
        ...(totalPages > 0 ? { currentPage: totalPages } : {}),
      });
      setConfirmingFinish(false);
      await onBookUpdated?.(updated);
      if (totalPages > 0) {
        setCurrentPageInput(String(totalPages));
      }
    } catch (error) {
      setStatusChoice(previous);
      setConfirmingFinish(false);
      toast.error(
        isUnauthorizedError(error) ? '로그인이 필요합니다.' : '상태 저장 중 오류가 발생했습니다.'
      );
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handleCancelFinish = () => {
    if (isSavingStatus) return;
    setConfirmingFinish(false);
    setStatusChoice(viewingBook.status);
  };

  const handleCurrentPageKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    event.currentTarget.blur();
  };

  const handleDeleteHighlight = async (highlightId: number) => {
    try {
      await deleteBookHighlight(highlightId, viewingBook.id);
      setHighlights((prev) => prev.filter((item) => item.id !== highlightId));
      if (inlineEditingId === highlightId) {
        resetInlineEdit();
      }
      await onHighlightChange?.(viewingBook.id);
      toast.success('하이라이트가 삭제되었습니다.');
    } catch (error) {
      toast.error(isUnauthorizedError(error) ? '로그인이 필요합니다.' : '하이라이트 삭제 중 오류가 발생했습니다.');
    }
  };

  // 저장 중에 열면 폼이 이전 값으로 채워지므로 저장이 끝난 뒤의 onEdit으로 연다
  useEffect(() => {
    if (!editRequested || isSavingCurrentPage || isSavingStatus) return;
    setEditRequestId(null);
    onEdit();
  }, [editRequested, isSavingCurrentPage, isSavingStatus, onEdit]);

  const { dialogProps, titleId } = useModalDialog(onClose);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    setActiveTab('info');
    resetHighlightForm();
    resetInlineEdit();
  }, [viewingBook.id]);

  useEffect(() => {
    setCurrentPageInput(String(viewingBook.current_page ?? 0));
  }, [viewingBook.id, viewingBook.current_page]);

  useEffect(() => {
    setStatusChoice(viewingBook.status);
    setConfirmingFinish(false);
  }, [viewingBook.id, viewingBook.status]);

  useEffect(() => {
    setHighlights([]);
    if (!isAuthenticated) return;
    let cancelled = false;
    setIsHighlightsLoading(true);
    getBookHighlights(viewingBook.id)
      .then((data) => {
        if (!cancelled) setHighlights(data);
      })
      .catch(() => {
        if (!cancelled) toast.error('하이라이트 목록을 불러오지 못했습니다.');
      })
      .finally(() => {
        if (!cancelled) setIsHighlightsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [viewingBook.id, isAuthenticated]);

  const hasHighlights = highlights.length > 0;
  const canChangeStatus =
    isAuthenticated === true &&
    (viewingBook.status === '읽기 전' || viewingBook.status === '읽는 중');
  const title = toPlainText(viewingBook.title);
  const author = formatAuthorName(viewingBook.author);
  const byline = [author, viewingBook.publisher, viewingBook.publish_date].filter(Boolean).join(' · ');
  const isCoverLocked = !!viewingBook.is_adult && isAuthenticated !== true;
  const showHighlightCount = isAuthenticated === true && !isHighlightsLoading;

  return (
    <div className={styles.backdrop}>
      <div {...dialogProps} className={styles.dialog}>
        <div className={styles.top}>
          <span className={styles.micro}>Books</span>
          <div className={styles.tools}>
            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={() => setEditRequestId(viewingBook.id)}
                  disabled={isDeleting}
                  aria-busy={editRequested}
                  className={styles.iconBtn}
                  aria-label="정보 수정"
                  title="수정"
                >
                  <Pencil className="size-4" strokeWidth={1.8} />
                </button>
                {onDelete && (
                  <InlineDeleteConfirm
                    key={`book-delete-${viewingBook.id}`}
                    message={'정말 이 도서를 라이브러리에서 삭제하시겠습니까?\n삭제 후에는 복구할 수 없습니다.'}
                    onConfirm={onDelete}
                    isBusy={isDeleting}
                    disabled={editRequested}
                    ariaLabel="삭제"
                  />
                )}
              </>
            )}
          </div>
          <button type="button" onClick={onClose} className={styles.close} aria-label="닫기">
            <X className="size-[22px]" strokeWidth={1.6} />
          </button>
        </div>
        <div className={styles.spread}>
          <div className={styles.plate}>
            <div className={styles.coverSlot}>
              <BookCover
                url={isCoverLocked ? null : viewingBook.cover_image_url}
                title={title}
                author={author}
                locked={isCoverLocked}
                coverClassName={styles.plateCover}
              />
            </div>
            <div className={styles.folio}>
              {viewingBook.category ? <span>{viewingBook.category}</span> : null}
              {viewingBook.format ? <span>{viewingBook.format}</span> : null}
            </div>
          </div>
          <section className={styles.info}>
            <div className={`${styles.micro} ${styles.accent}`}>{getOwnershipStatus(viewingBook)}</div>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            {byline ? <p className={styles.byline}>{byline}</p> : null}
            <div className={styles.tabbar}>
              <button
                type="button"
                onClick={() => setActiveTab('info')}
                className={activeTab === 'info' ? `${styles.tab} ${styles.tabOn}` : styles.tab}
                aria-pressed={activeTab === 'info'}
              >
                도서 정보
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('highlight')}
                className={activeTab === 'highlight' ? `${styles.tab} ${styles.tabOn}` : styles.tab}
                aria-pressed={activeTab === 'highlight'}
              >
                하이라이트{showHighlightCount ? ` ${highlights.length}` : ''}
              </button>
              {hasHighlights ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push(`/books/highlights?bookId=${viewingBook.id}`);
                  }}
                  className={`${styles.iconBtn} ${styles.tabLink}`}
                  aria-label="하이라이트 화면에서 이 도서 보기"
                  title="하이라이트 화면에서 이 도서 보기"
                >
                  <BookMarked className="size-4" strokeWidth={1.8} />
                </button>
              ) : null}
            </div>
            {activeTab === 'info' ? (
              <BookDetailInfoTab
                viewingBook={viewingBook}
                isAuthenticated={isAuthenticated}
                canChangeStatus={canChangeStatus}
                statusChoice={statusChoice}
                confirmingFinish={confirmingFinish}
                isSavingStatus={isSavingStatus}
                currentPageInput={currentPageInput}
                isSavingCurrentPage={isSavingCurrentPage}
                onStatusChange={(status) => {
                  void handleStatusChange(status);
                }}
                onConfirmFinish={() => {
                  void handleConfirmFinish();
                }}
                onCancelFinish={handleCancelFinish}
                onCurrentPageChange={setCurrentPageInput}
                onCurrentPageBlur={handleSaveCurrentPage}
                onCurrentPageKeyDown={handleCurrentPageKeyDown}
              />
            ) : (
              <BookDetailHighlightTab
                isAuthenticated={isAuthenticated}
                isHighlightsLoading={isHighlightsLoading}
                sortedHighlights={sortedHighlights}
                highlightContent={highlightContent}
                highlightTagInput={highlightTagInput}
                highlightTags={highlightTags}
                isSubmittingHighlight={isSubmittingHighlight}
                inlineEditingId={inlineEditingId}
                inlineEditingContent={inlineEditingContent}
                inlineEditingTagInput={inlineEditingTagInput}
                inlineEditingTags={inlineEditingTags}
                isSavingInlineEdit={isSavingInlineEdit}
                onHighlightContentChange={setHighlightContent}
                onHighlightTagInputChange={setHighlightTagInput}
                onTagKeyDown={handleTagKeyDown}
                onCommitPendingTags={commitPendingTags}
                onRemoveTag={handleRemoveTag}
                onSaveHighlight={handleSaveHighlight}
                onInlineContentChange={setInlineEditingContent}
                onInlineTagInputChange={setInlineEditingTagInput}
                onInlineTagKeyDown={handleInlineTagKeyDown}
                onCommitInlinePendingTags={commitInlinePendingTags}
                onRemoveInlineTag={handleRemoveInlineTag}
                onBeginInlineEdit={beginInlineEdit}
                onCancelInlineEdit={resetInlineEdit}
                onSaveInlineEdit={handleSaveInlineEdit}
                onDeleteHighlight={handleDeleteHighlight}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
