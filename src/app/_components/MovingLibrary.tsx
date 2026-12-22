'use client';
/* eslint-disable @next/next/no-img-element */

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import Link from 'next/link';
import { Image as ImageIcon, List } from 'lucide-react';
import { coverCandidates } from '@/lib/cover';
import { formatPubDate } from '@/lib/format';
import { readingProgress, splitTitle, type ExhibitBook, type ExhibitionHeading } from './exhibition';
import {
  LAYOUT_DESKTOP,
  LAYOUT_MOBILE,
  isBookNode,
  type MobileBeamNode,
  type MobileBookNode,
  type MobileLayout,
  type Point,
} from './mobileLayouts';
import styles from './MovingLibrary.module.css';

interface MovingLibraryProps {
  heading: ExhibitionHeading;
  books: (ExhibitBook | null)[];
  isError: boolean;
  canRegister: boolean;
  ownedCount: number | null;
  completedCount: number | null;
}

type PairHandlers = {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
};

const BASE_COVER_RATIO = 0.69;

const pad = (k: number) => String(k + 1).padStart(2, '0');
const bookHref = (id: number) => `/books?view=${id}`;

function useCoverImage(candidates: string[]) {
  const [stage, setStage] = useState(0);
  const [ratio, setRatio] = useState<number | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const src = candidates[stage] ?? null;

  const fail = useCallback((failedStage: number) => {
    setRatio(null);
    setStage((current) => (current === failedStage ? current + 1 : current));
  }, []);

  const measure = useCallback(
    (img: HTMLImageElement) => {
      const next = img.naturalWidth / img.naturalHeight;
      if (img.naturalWidth > 0 && Number.isFinite(next)) setRatio(next);
      else fail(stage);
    },
    [fail, stage],
  );

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) measure(img);
  }, [src, measure]);

  return {
    src,
    ratio,
    imgRef,
    onLoad: (event: SyntheticEvent<HTMLImageElement>) => measure(event.currentTarget),
    onError: () => fail(stage),
  };
}

function TextCover({ book, className }: { book: ExhibitBook; className: string }) {
  return (
    <span className={`${className} ${styles.coverText}`} style={{ aspectRatio: BASE_COVER_RATIO }}>
      <b>{splitTitle(book.title)[0]}</b>
      <small>{book.author}</small>
    </span>
  );
}

function sway(origin: Point, h: number, amp: number, dur: number, delay: number): CSSProperties {
  return {
    ['--o' as string]: `${origin[0] / 12}% ${(origin[1] / h) * 100}%`,
    ['--a' as string]: `${amp}deg`,
    ['--d' as string]: `${dur}s`,
    ['--s' as string]: `${delay}s`,
  };
}

function Sway({ origin, h, amp, dur, delay, children }: {
  origin: Point;
  h: number;
  amp: number;
  dur: number;
  delay: number;
  children: ReactNode;
}) {
  return (
    <div className={styles.g} style={sway(origin, h, amp, dur, delay)}>
      {children}
    </div>
  );
}

function Wires({ h, children }: { h: number; children: ReactNode }) {
  return (
    <svg
      className={styles.wires}
      viewBox={`0 0 1200 ${h}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

function HangingBook({ book, node, layout, lit, handlers }: {
  book: ExhibitBook;
  node: MobileBookNode;
  layout: MobileLayout;
  lit: boolean;
  handlers: PairHandlers;
}) {
  const candidates = useMemo(() => coverCandidates(book.coverUrl), [book.coverUrl]);
  const { src, ratio, imgRef, onLoad, onError } = useCoverImage(candidates);
  const scale = ratio ? Math.min(1.25, Math.max(0.9, Math.sqrt(ratio / BASE_COVER_RATIO))) : 1;
  const [x] = node.top;

  return (
    <Link
      href={bookHref(book.id)}
      aria-label={`${book.title} 상세`}
      className={`${styles.book} ${lit ? styles.bookLit : ''}`}
      style={{
        left: `${x / 12}%`,
        top: `${(node.y / layout.h) * 100}%`,
        width: `${(node.w * scale) / 12}%`,
      }}
      {...handlers}
    >
      {src ? (
        <span className={styles.cover} style={{ aspectRatio: ratio ?? BASE_COVER_RATIO }}>
          <img ref={imgRef} src={src} alt="" loading="lazy" decoding="async" onLoad={onLoad} onError={onError} />
        </span>
      ) : (
        <TextCover book={book} className={styles.cover} />
      )}
    </Link>
  );
}

function Stage({ layout, books, lit, pairHandlers, className }: {
  layout: MobileLayout;
  books: (ExhibitBook | null)[];
  lit: number | null;
  pairHandlers: (k: number) => PairHandlers;
  className: string;
}) {
  const { h, tag: fontSize } = layout;
  const large = h > 1000;
  const sw = (w: number) => (large ? w * 2 : w);

  const wire = (d: string, w: number) => <path d={d} className={styles.wire} strokeWidth={sw(w)} />;
  const dot = ([x, y]: Point, r = 3.2, key?: string) => (
    <circle key={key} cx={x} cy={y} r={sw(r)} className={styles.ink} />
  );

  function renderBook(node: MobileBookNode, key: string) {
    const book = books[node.k];
    const [x, y0] = node.top;
    if (!book) {
      return (
        <Wires key={key} h={h}>
          {wire(`M${x} ${y0}V${y0 + 34}`, 1.3)}
          <circle cx={x} cy={y0 + 34 + sw(4)} r={sw(4)} className={styles.wire} strokeWidth={sw(1.4)} />
        </Wires>
      );
    }
    const r = sw(3.4);
    const dx = large ? 88 : 52;
    const dy = large ? 58 : 34;
    return (
      <Sway key={key} origin={node.top} h={h} amp={1.25} dur={5.6 + node.k * 0.7} delay={-(node.k * 2.3 + 1)}>
        <Wires h={h}>
          {wire(`M${x} ${y0}V${node.y - r * 2}`, 1.3)}
          <circle cx={x} cy={node.y - r} r={r} className={styles.wire} strokeWidth={sw(1.4)} />
          <g className={`${styles.tag} ${lit === node.k ? styles.tagLit : ''}`}>
            <path d={`M${x - dx + 4} ${node.y - dy}L${x - r * 2} ${node.y - r - 2}`} className={styles.wire} strokeWidth={sw(0.9)} />
            <text x={x - dx - 2} y={node.y - dy + fontSize * 0.34} textAnchor="end" fontSize={fontSize}>
              {pad(node.k)}
            </text>
          </g>
        </Wires>
        <HangingBook key={book.id} book={book} node={node} layout={layout} lit={lit === node.k} handlers={pairHandlers(node.k)} />
      </Sway>
    );
  }

  function renderBeam(node: MobileBeamNode, parent: MobileBeamNode | null, key: string): ReactNode {
    const body = (
      <>
        <Wires h={h}>
          {wire(node.line, 2.6)}
          {node.weights?.map((weight, i) =>
            weight.kind === 'disc' ? (
              <circle key={i} cx={weight.cx} cy={weight.cy} r={weight.r} className={styles.disc} />
            ) : (
              <path key={i} d={weight.d} className={styles.ink} />
            ),
          )}
          {node.joints.map((joint, i) => dot(joint, 3.2, String(i)))}
          {dot(node.piv, parent ? 3.6 : 5.4, 'piv')}
        </Wires>
        {node.kids.map((kid, i) =>
          isBookNode(kid) ? renderBook(kid, `${key}-${i}`) : renderBeam(kid, node, `${key}-${i}`),
        )}
      </>
    );
    const inner = (
      <Sway origin={node.piv} h={h} amp={node.amp} dur={node.dur} delay={parent ? -3 : 0}>
        {body}
      </Sway>
    );
    const string = <Wires h={h}>{wire(`M${node.top[0]} ${node.top[1]}V${node.piv[1]}`, 1.5)}</Wires>;
    // 부모 막대가 기울어도 줄은 수직을 지키도록 같은 주기로 되돌린다
    return parent ? (
      <Sway key={key} origin={node.top} h={h} amp={-parent.amp} dur={parent.dur} delay={parent === layout.root ? 0 : -3}>
        {string}
        {inner}
      </Sway>
    ) : (
      <Fragment key={key}>
        {string}
        {inner}
      </Fragment>
    );
  }

  return (
    <div className={`${styles.stage} ${className}`} style={{ ['--ratio' as string]: 1200 / h }}>
      {renderBeam(layout.root, null, 'root')}
    </div>
  );
}

function ListCover({ book }: { book: ExhibitBook }) {
  const candidates = useMemo(() => (book.coverUrl ? [book.coverUrl] : []), [book.coverUrl]);
  const { src, imgRef, onLoad, onError } = useCoverImage(candidates);
  return (
    <span className={styles.rowThumb}>
      {src ? <img ref={imgRef} src={src} alt="" loading="lazy" decoding="async" onLoad={onLoad} onError={onError} /> : null}
    </span>
  );
}

function ExhibitList({ books }: { books: ExhibitBook[] }) {
  return (
    <ul className={styles.list}>
      {books.map((book) => {
        const progress = readingProgress(book);
        return (
          <li key={book.id}>
            <Link href={bookHref(book.id)} className={styles.row}>
              <ListCover book={book} />
              <span className={styles.rowMain}>
                <b>{book.title}</b>
                <small>{book.author}</small>
              </span>
              <span className={styles.rowMeta}>{book.category ?? ''}</span>
              <span className={styles.rowMeta}>{book.format ?? ''}</span>
              <span className={`${styles.rowMeta} ${styles.rowDate}`}>
                {book.publishDate ? formatPubDate(book.publishDate) : ''}
              </span>
              <span className={styles.rowStatus}>
                {book.status ?? ''}
                {progress !== null ? (
                  <>
                    <span className={styles.progress} aria-hidden>
                      <span style={{ width: `${progress}%` }} />
                    </span>
                    <span className={styles.progressValue}>{progress}%</span>
                  </>
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function MovingLibrary({ heading, books, isError, canRegister, ownedCount, completedCount }: MovingLibraryProps) {
  const [view, setView] = useState<'exhibit' | 'list'>('exhibit');
  const [paused, setPaused] = useState(false);
  const [lit, setLit] = useState<number | null>(null);

  const pairHandlers = useCallback(
    (k: number): PairHandlers => {
      const on = () => setLit(k);
      const off = () => setLit((current) => (current === k ? null : current));
      return { onMouseEnter: on, onMouseLeave: off, onFocus: on, onBlur: off };
    },
    [],
  );

  const shown = books.filter((book): book is ExhibitBook => book !== null);
  const isList = view === 'list';

  return (
    <section
      className={`${styles.hero} ${paused || lit !== null ? styles.paused : ''} ${isList ? styles.heroList : ''}`}
      aria-labelledby="moving-library-title"
    >
      <div className={styles.intro}>
        <h1 id="moving-library-title" className={styles.title}>
          {heading.title}
          {isError ? null : (
            <sup>
              <span className="sr-only">전시 </span>
              {shown.length}
              <span className="sr-only">권</span>
            </sup>
          )}
        </h1>
        <p className={styles.note}>
          {heading.note}
          {heading.moreHref ? (
            <>
              {' · '}
              <Link href={heading.moreHref}>모두 보기</Link>
            </>
          ) : null}
          {canRegister ? (
            <>
              {' '}
              <Link href="/books">도서 등록하러 가기</Link>
            </>
          ) : null}
        </p>
        <div className={styles.viewSwitch} role="group" aria-label="보기 방식">
          <button
            type="button"
            aria-pressed={!isList}
            className={isList ? '' : styles.on}
            onClick={() => setView('exhibit')}
          >
            <ImageIcon size={16} strokeWidth={1.8} aria-hidden />
            전시
          </button>
          <button
            type="button"
            aria-pressed={isList}
            className={isList ? styles.on : ''}
            onClick={() => setView('list')}
          >
            <List size={16} strokeWidth={1.8} aria-hidden />
            목록
          </button>
          {isList ? null : (
            <button type="button" className={styles.pause} onClick={() => setPaused((p) => !p)}>
              {paused ? '움직이기' : '멈추기'}
            </button>
          )}
        </div>
      </div>

      <div className={styles.tally}>
        <Link href="/books?ownership=보유중">보유</Link>
        <Link href="/books?ownership=보유중" className={styles.tallyValue}>
          {ownedCount ?? '–'}
        </Link>
        <Link href="/books?status=완독&ownership=전체">완독</Link>
        <Link href="/books?status=완독&ownership=전체" className={styles.tallyValue}>
          {completedCount ?? '–'}
        </Link>
      </div>

      {isList ? (
        <ExhibitList books={shown} />
      ) : (
        <>
          <Stage
            layout={LAYOUT_DESKTOP}
            books={books}
            lit={lit}
            pairHandlers={pairHandlers}
            className={styles.stageDesktop}
          />
          <Stage
            layout={LAYOUT_MOBILE}
            books={books}
            lit={lit}
            pairHandlers={pairHandlers}
            className={styles.stageMobile}
          />
          <div className={styles.ledger}>
            {books.map((book, k) => {
              if (!book) return null;
              const [main, sub] = splitTitle(book.title);
              return (
                <Link
                  key={book.id}
                  href={bookHref(book.id)}
                  className={`${styles.ledgerItem} ${lit === k ? styles.ledgerLit : ''}`}
                  {...pairHandlers(k)}
                >
                  <i>{pad(k)}</i>
                  <b>{main}</b>
                  {sub ? <small className={styles.sub}>{sub}</small> : null}
                  <small>{book.author}</small>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
