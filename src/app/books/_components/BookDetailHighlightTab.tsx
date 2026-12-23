'use client';

import { Check, Pencil, X } from 'lucide-react';
import { SavingLabel } from '@/components/AsyncMutationUi';
import { InlineDeleteConfirm } from '@/components/InlineDeleteConfirm';
import type { BookHighlight } from '../types';
import styles from './BookDetailModal.module.css';

interface BookDetailHighlightTabProps {
  isAuthenticated: boolean | null;
  isHighlightsLoading: boolean;
  sortedHighlights: BookHighlight[];
  highlightContent: string;
  highlightTagInput: string;
  highlightTags: string[];
  isSubmittingHighlight: boolean;
  inlineEditingId: number | null;
  inlineEditingContent: string;
  inlineEditingTagInput: string;
  inlineEditingTags: string[];
  isSavingInlineEdit: boolean;
  onHighlightContentChange: (value: string) => void;
  onHighlightTagInputChange: (value: string) => void;
  onTagKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  onCommitPendingTags: () => void;
  onRemoveTag: (tag: string) => void;
  onSaveHighlight: () => void;
  onInlineContentChange: (value: string) => void;
  onInlineTagInputChange: (value: string) => void;
  onInlineTagKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  onCommitInlinePendingTags: () => void;
  onRemoveInlineTag: (tag: string) => void;
  onBeginInlineEdit: (highlight: BookHighlight) => void;
  onCancelInlineEdit: () => void;
  onSaveInlineEdit: (highlightId: number) => void;
  onDeleteHighlight: (highlightId: number) => void | Promise<void>;
}

function formatDateTime(value?: string | null) {
  if (!value) return '';
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function BookDetailHighlightTab({
  isAuthenticated,
  isHighlightsLoading,
  sortedHighlights,
  highlightContent,
  highlightTagInput,
  highlightTags,
  isSubmittingHighlight,
  inlineEditingId,
  inlineEditingContent,
  inlineEditingTagInput,
  inlineEditingTags,
  isSavingInlineEdit,
  onHighlightContentChange,
  onHighlightTagInputChange,
  onTagKeyDown,
  onCommitPendingTags,
  onRemoveTag,
  onSaveHighlight,
  onInlineContentChange,
  onInlineTagInputChange,
  onInlineTagKeyDown,
  onCommitInlinePendingTags,
  onRemoveInlineTag,
  onBeginInlineEdit,
  onCancelInlineEdit,
  onSaveInlineEdit,
  onDeleteHighlight,
}: BookDetailHighlightTabProps) {
  if (!isAuthenticated) {
    return <p className={styles.empty}>하이라이트는 로그인 후 기록하고 관리할 수 있습니다.</p>;
  }

  return (
    <>
      <h3 className="sr-only">하이라이트 기록</h3>
      <textarea
        aria-label="하이라이트 내용"
        value={highlightContent}
        onChange={(event) => onHighlightContentChange(event.target.value)}
        placeholder="문장, 메모, 아이디어를 기록해 보세요."
        rows={4}
        className={styles.field}
      />
      <input
        value={highlightTagInput}
        onChange={(event) => onHighlightTagInputChange(event.target.value)}
        onKeyDown={onTagKeyDown}
        onBlur={onCommitPendingTags}
        placeholder="#인용구 #아이디어 형태로 입력 후 스페이스 또는 엔터"
        aria-label="하이라이트 태그"
        className={styles.field}
      />
      {highlightTags.length > 0 ? (
        <div className={styles.tags}>
          {highlightTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onRemoveTag(tag)}
              aria-label={`${tag} 태그 삭제`}
              className={styles.tag}
            >
              {tag} ×
            </button>
          ))}
        </div>
      ) : null}
      <div className={styles.formActions}>
        <button type="button" onClick={onSaveHighlight} disabled={isSubmittingHighlight} className={styles.primary}>
          {isSubmittingHighlight ? <SavingLabel text="저장 중..." /> : '하이라이트 저장'}
        </button>
      </div>
      {isHighlightsLoading ? (
        <p className={styles.empty}>하이라이트를 불러오는 중입니다.</p>
      ) : sortedHighlights.length > 0 ? (
        sortedHighlights.map((highlight) => {
          const isEditing = inlineEditingId === highlight.id;
          return (
            <div key={highlight.id} className={styles.note}>
              {isEditing ? (
                <div>
                  <textarea
                    aria-label="하이라이트 내용"
                    value={inlineEditingContent}
                    onChange={(event) => onInlineContentChange(event.target.value)}
                    rows={4}
                    className={styles.field}
                  />
                  <input
                    value={inlineEditingTagInput}
                    onChange={(event) => onInlineTagInputChange(event.target.value)}
                    onKeyDown={onInlineTagKeyDown}
                    onBlur={onCommitInlinePendingTags}
                    placeholder="#인용구 #아이디어 형태로 입력 후 스페이스 또는 엔터"
                    aria-label="하이라이트 태그"
                    className={styles.field}
                  />
                  {inlineEditingTags.length > 0 ? (
                    <div className={styles.tags}>
                      {inlineEditingTags.map((tag) => (
                        <button
                          key={`${highlight.id}-edit-${tag}`}
                          type="button"
                          onClick={() => onRemoveInlineTag(tag)}
                          aria-label={`${tag} 태그 삭제`}
                          className={styles.tag}
                        >
                          {tag} ×
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : (
                <p className={styles.noteText} onDoubleClick={() => onBeginInlineEdit(highlight)}>
                  {highlight.content}
                </p>
              )}
              <div className={styles.noteFoot}>
                <div className={styles.noteMeta}>
                  {!isEditing
                    ? (highlight.tags || []).map((tag) => (
                        <span key={`${highlight.id}-${tag}`} className={styles.tag}>
                          {tag}
                        </span>
                      ))
                    : null}
                  <span>{formatDateTime(highlight.updated_at || highlight.created_at)}</span>
                </div>
                <div className={styles.noteActions}>
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={onCancelInlineEdit}
                        disabled={isSavingInlineEdit}
                        className={styles.iconBtn}
                        aria-label="수정 취소"
                        title="취소"
                      >
                        <X className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSaveInlineEdit(highlight.id)}
                        disabled={isSavingInlineEdit}
                        className={styles.iconBtn}
                        aria-label="수정 저장"
                        title="저장"
                      >
                        <Check className="size-4" strokeWidth={1.8} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onBeginInlineEdit(highlight)}
                        className={styles.iconBtn}
                        aria-label="하이라이트 수정"
                        title="수정"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      <InlineDeleteConfirm
                        key={`highlight-delete-${highlight.id}`}
                        message="이 하이라이트를 삭제하시겠습니까?"
                        onConfirm={() => onDeleteHighlight(highlight.id)}
                        ariaLabel="하이라이트 삭제"
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <p className={styles.empty}>저장된 하이라이트가 없습니다.</p>
      )}
    </>
  );
}
