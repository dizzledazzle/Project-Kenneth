import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Mountain } from 'lucide-react';
import {
  BOOK_META,
  CHAPTERS,
  getPageEntryByBookIndex,
  type ComicPageEntry,
} from '../data/storyData';

interface ComicFlipBookProps {
  /** Current book page index (0..99). In landscape mode, always tracks the active spread. */
  currentSpread: number; // 0 = Cover closed, 1 = [1|2], 2 = [3|4], ..., 49 = [97|98], 50 = Back cover closed
  totalBookPages: number;
  pageWidth: number;
  pageHeight: number;
  isPortrait: boolean;
  currentPortraitPage: number; // 0..99
  onSpreadChange: (spreadIndex: number) => void;
  onPortraitPageChange: (pageIndex: number) => void;
  onZoomPage: (entry: ComicPageEntry) => void;
}

const TOTAL_LEAVES = 50; // 100 pages / 2 sides per leaf: Leaf k has front = 2k, back = 2k+1

/* Embossed crest mark for covers and endpapers */
const RidgeCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-8' }) => (
  <svg viewBox="0 0 64 40" className={className} fill="none" aria-hidden="true">
    <path
      d="M4,33 L21,11 L31,24 L42,8 L60,33"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14,33 L24,20 L31,28"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="42" cy="8" r="2.2" fill="#a83232" opacity="0.9" />
    <line
      x1="12"
      y1="36.5"
      x2="52"
      y2="36.5"
      stroke="currentColor"
      strokeOpacity="0.45"
      strokeWidth="0.9"
    />
  </svg>
);

/* Render content for any single page index 0..99 */
const PageFaceContent: React.FC<{
  bookIndex: number;
  side: 'left' | 'right';
  onZoomPage: (entry: ComicPageEntry) => void;
}> = React.memo(({ bookIndex, side, onZoomPage }) => {
  const [imgState, setImgState] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    setImgState('loading');
  }, [bookIndex]);

  // 0: Front Hard Cover
  if (bookIndex === 0) {
    return (
      <div className="linen-cover relative w-full h-full flex flex-col justify-between p-5 sm:p-7 text-[#f0ebe1] select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-3 border border-[#d6dee6]/18" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/50 via-white/10 to-transparent" />

        <div className="relative z-10 text-center pt-0.5">
          <p
            className="text-[9px] sm:text-[10px] tracking-[0.2em] text-[#c8d4de]/80"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {BOOK_META.editionLine}
          </p>
        </div>

        <div className="relative z-10 flex flex-col items-center my-auto py-2">
          <div className="relative w-[68%] max-w-[270px] aspect-[595/842] p-1.5 bg-[#efe9dc] shadow-[0_14px_30px_rgba(0,0,0,0.5)] border border-white/20 overflow-hidden">
            <img
              src={BOOK_META.coverArtworkUrl}
              alt="The Mountain Keeper cover illustration"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
              draggable={false}
            />
          </div>
          <h1
            className="mt-4 text-[clamp(1.6rem,2.5vw,2.25rem)] leading-[1.04] font-normal tracking-[-0.01em] text-[#f5f0e6] text-center"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            {BOOK_META.title}
          </h1>
          <p className="mt-1 text-[12px] sm:text-[13px] text-[#cfd7df]/88 italic text-center">
            {BOOK_META.subtitle}
          </p>
        </div>

        <div className="relative z-10 text-center pb-0.5">
          <div className="mx-auto mb-2 flex items-center justify-center gap-2">
            <span className="w-8 h-px bg-[#d6dee6]/28" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#a83232]" aria-hidden="true" />
            <span className="w-8 h-px bg-[#d6dee6]/28" />
          </div>
          <p
            className="text-[12.5px] tracking-[0.06em] text-[#e8e2d6]/92"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            by {BOOK_META.author}
          </p>
        </div>
      </div>
    );
  }

  // 1: Inside Front Cover Endpaper
  if (bookIndex === 1) {
    return (
      <div className="endpaper-surface relative w-full h-full flex flex-col justify-between p-6 sm:p-9 text-[#dde4ea] select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-0 paper-gutter-left opacity-55" />
        <div className="relative z-10 pt-1 text-center">
          <RidgeCrestSvg className="w-11 h-7 mx-auto text-[#cdd8e2]/65 mb-2.5" />
          <h2
            className="text-[22px] sm:text-[26px] leading-tight font-normal text-[#f2eee7]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {BOOK_META.title}
          </h2>
          <p className="mt-1 text-[11.5px] italic text-[#c4d0da]/85">
            {BOOK_META.subtitle} · by {BOOK_META.author}
          </p>
        </div>

        <div className="relative z-10 my-auto py-3.5 space-y-2.5 border-y border-white/12">
          {CHAPTERS.map((ch) => (
            <div key={ch.id} className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <div
                  className="text-[15px] sm:text-[16px] text-[#edf0f2] leading-snug"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {ch.title} — {ch.subtitle}
                </div>
                <p className="text-[10px] sm:text-[10.5px] leading-[1.42] text-[#aebdcb] mt-0.5 line-clamp-2">
                  {ch.synopsis}
                </p>
              </div>
              <span
                className="text-[9.5px] text-[#9eb0c0] whitespace-nowrap shrink-0"
                style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
              >
                p.{ch.startPdfPage}–{ch.endPdfPage}
              </span>
            </div>
          ))}
        </div>

        <div className="relative z-10 text-center pb-0.5">
          <p className="text-[10.5px] sm:text-[11px] italic leading-[1.52] text-[#c3ced8]/80 max-w-[34ch] mx-auto">
            {BOOK_META.dedication}
          </p>
        </div>
      </div>
    );
  }

  // 98: Inside Back Cover Endpaper
  if (bookIndex === 98) {
    return (
      <div className="endpaper-surface relative w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#dce3e9] select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-0 paper-gutter-right opacity-55" />
        <div className="relative z-10 max-w-[26ch]">
          <RidgeCrestSvg className="w-12 h-8 mx-auto text-[#cdd8e2]/65 mb-5" />
          <p
            className="text-[22px] font-normal text-[#f2eee7]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            End of Chapter 4
          </p>
          <div className="mx-auto my-4 w-8 h-px bg-[#cdd8e2]/28" />
          <p className="text-[12.5px] italic leading-[1.68] text-[#c7d2dc]/85">
            “To save time, I’ll simply move the mountain, from Europe to North America.”
          </p>
          <p
            className="mt-5 text-[10px] tracking-[0.14em] text-[#a7b6c4]/75"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            96 Illustrated Pages · Chapters 1–4
          </p>
        </div>
      </div>
    );
  }

  // 99: Back Hard Cover
  if (bookIndex === 99) {
    return (
      <div className="linen-cover relative w-full h-full flex flex-col items-center justify-between p-8 sm:p-10 text-center text-[#dce3e9] select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-3 border border-[#d6dee6]/16" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-black/50 via-white/10 to-transparent" />
        <span
          className="relative z-10 text-[10px] tracking-[0.18em] text-[#b9c6d2]/65 pt-2"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {BOOK_META.title}
        </span>

        <div className="relative z-10 max-w-[29ch] flex flex-col items-center">
          <RidgeCrestSvg className="w-12 h-8 text-[#d4dde5]/65 mb-5" />
          <p className="text-[12.5px] leading-[1.72] text-[#dce3e9]/85 italic">
            {BOOK_META.dedication}
          </p>
          <div className="mt-6 w-10 h-px bg-[#d6dee6]/26" />
          <p
            className="mt-4 text-[12px] text-[#c3ced8]/80"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Written & illustrated by {BOOK_META.author}
          </p>
        </div>

        <span
          className="relative z-10 text-[10px] tracking-[0.16em] text-[#b9c6d2]/60 pb-2"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Chapters 1–4 Complete
        </span>
      </div>
    );
  }

  // 2..97: Graphic Novel Story Page
  const entry = getPageEntryByBookIndex(bookIndex);
  if (!entry) return <div className="w-full h-full bg-[#f1ede0]" />;

  return (
    <div className="relative w-full h-full bg-[#f1ede0] group select-none overflow-hidden">
      {/* Subtle spine gutter shading */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 ${
          side === 'left' ? 'paper-gutter-left' : 'paper-gutter-right'
        } opacity-80`}
      />

      {imgState === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#f1ede0] text-[#4d565e]">
          <Mountain className="w-6 h-6 opacity-35" strokeWidth={1.3} />
          <span className="text-[11px] opacity-65" style={{ fontFamily: 'var(--font-display)' }}>
            {entry.chapter.title} · Page {entry.chapterPage}
          </span>
        </div>
      )}

      {imgState === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#f1ede0] text-[#3a434c] p-6 text-center">
          <Mountain className="w-7 h-7 opacity-45" strokeWidth={1.3} />
          <span className="text-sm" style={{ fontFamily: 'var(--font-display)' }}>
            {entry.chapter.title} · Page {entry.chapterPage}
          </span>
        </div>
      ) : (
        <img
          src={entry.imageUrl}
          alt={`${BOOK_META.title} — ${entry.chapter.title}, Page ${entry.chapterPage}`}
          referrerPolicy="no-referrer"
          onLoad={() => setImgState('loaded')}
          onError={() => setImgState('error')}
          className={`w-full h-full object-contain bg-[#f1ede0] transition-opacity duration-200 ${
            imgState === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
          draggable={false}
        />
      )}

      {/* Quiet zoom affordance button */}
      <button
        type="button"
        data-no-flip="true"
        onClick={(e) => {
          e.stopPropagation();
          onZoomPage(entry);
        }}
        onPointerDown={(e) => e.stopPropagation()}
        aria-label={`Zoom ${entry.chapter.title} page ${entry.chapterPage}`}
        className={`absolute bottom-2.5 ${
          side === 'left' ? 'left-2.5' : 'right-2.5'
        } z-20 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-medium text-[#f5f2eb] bg-[#14202c]/72 hover:bg-[#14202c]/94 backdrop-blur-xs border border-white/15 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer`}
      >
        <Maximize2 className="w-3 h-3" strokeWidth={1.8} />
        <span>Zoom</span>
      </button>
    </div>
  );
});
PageFaceContent.displayName = 'PageFaceContent';

/* Prefetch adjacent comic page JPEGs quietly so every flip feels instant */
function usePrefetchNearby(centerBookIndex: number) {
  useEffect(() => {
    const indices: number[] = [];
    for (let d = -4; d <= 6; d += 1) {
      const idx = centerBookIndex + d;
      if (idx >= 2 && idx <= 97) indices.push(idx);
    }
    const imgs = indices.map((idx) => {
      const entry = getPageEntryByBookIndex(idx);
      if (!entry) return null;
      const img = new Image();
      img.decoding = 'async';
      img.src = entry.imageUrl;
      return img;
    });
    return () => {
      imgs.length = 0;
    };
  }, [centerBookIndex]);
}

export const ComicFlipBook: React.FC<ComicFlipBookProps> = ({
  currentSpread,
  totalBookPages,
  pageWidth,
  pageHeight,
  isPortrait,
  currentPortraitPage,
  onSpreadChange,
  onPortraitPageChange,
  onZoomPage,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);

  // Active drag state for 1:1 physical leaf peeling (landscape mode)
  const [dragLeaf, setDragLeaf] = useState<{
    leafIndex: number;
    direction: 'next' | 'prev';
    progress: number; // 0 = resting, 1 = completely turned
  } | null>(null);

  // Portrait swipe state
  const [portraitDrag, setPortraitDrag] = useState<{
    direction: 'next' | 'prev';
    dx: number;
  } | null>(null);

  const [portraitFlip, setPortraitFlip] = useState<{
    from: number;
    to: number;
    direction: 'next' | 'prev';
  } | null>(null);

  const pointerStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    direction: 'next' | 'prev';
    leafIndex: number;
    moved: boolean;
  } | null>(null);

  // Prefetch nearby spreads
  usePrefetchNearby(isPortrait ? currentPortraitPage : currentSpread * 2);

  // Track clicked/keyboard turning leaf so it stays elevated cleanly on top during its 680ms flip
  const prevSpreadRef = useRef(currentSpread);
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);

  useEffect(() => {
    const prev = prevSpreadRef.current;
    prevSpreadRef.current = currentSpread;
    if (prev === currentSpread) return;

    if (currentSpread === prev + 1) {
      setTurningLeaf(prev);
      const t = window.setTimeout(() => setTurningLeaf(null), 700);
      return () => window.clearTimeout(t);
    }
    if (currentSpread === prev - 1) {
      setTurningLeaf(currentSpread);
      const t = window.setTimeout(() => setTurningLeaf(null), 700);
      return () => window.clearTimeout(t);
    }
    setTurningLeaf(null);
  }, [currentSpread]);

  // Clear stale portrait flip after animation settles
  useEffect(() => {
    if (!portraitFlip) return;
    const t = window.setTimeout(() => setPortraitFlip(null), 460);
    return () => window.clearTimeout(t);
  }, [portraitFlip]);

  // Landscape leaf window: mount only leaves near current spread so DOM stays ultra-light
  const activeLeaves = useMemo(() => {
    const start = Math.max(0, currentSpread - 3);
    const end = Math.min(TOTAL_LEAVES - 1, currentSpread + 2);
    const list: number[] = [];
    for (let i = start; i <= end; i += 1) list.push(i);
    return list;
  }, [currentSpread]);

  // Subtle horizontal centering when closed on front cover (0) or back cover (50)
  const bookCenterShift = useMemo(() => {
    if (isPortrait) return 'translate3d(0px, 0px, 0px)';
    if (currentSpread === 0 && !dragLeaf) {
      return `translate3d(-${Math.round(pageWidth / 2)}px, 0px, 0px)`;
    }
    if (dragLeaf?.leafIndex === 0 && dragLeaf.direction === 'next') {
      const shift = Math.round((pageWidth / 2) * (1 - dragLeaf.progress));
      return `translate3d(-${shift}px, 0px, 0px)`;
    }
    if (dragLeaf?.leafIndex === 0 && dragLeaf.direction === 'prev') {
      const shift = Math.round((pageWidth / 2) * dragLeaf.progress);
      return `translate3d(-${shift}px, 0px, 0px)`;
    }
    if (currentSpread === TOTAL_LEAVES && !dragLeaf) {
      return `translate3d(${Math.round(pageWidth / 2)}px, 0px, 0px)`;
    }
    if (dragLeaf?.leafIndex === TOTAL_LEAVES - 1 && dragLeaf.direction === 'next') {
      const shift = Math.round((pageWidth / 2) * dragLeaf.progress);
      return `translate3d(${shift}px, 0px, 0px)`;
    }
    if (dragLeaf?.leafIndex === TOTAL_LEAVES - 1 && dragLeaf.direction === 'prev') {
      const shift = Math.round((pageWidth / 2) * (1 - dragLeaf.progress));
      return `translate3d(${shift}px, 0px, 0px)`;
    }
    return 'translate3d(0px, 0px, 0px)';
  }, [currentSpread, dragLeaf, isPortrait, pageWidth]);

  // Handle pointer drag on landscape 3D spread
  const handleLandscapePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-no-flip="true"]')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const localX = e.clientX - rect.left;
      const clickedRight = localX >= rect.width / 2;

      const direction: 'next' | 'prev' = clickedRight ? 'next' : 'prev';
      const leafIndex = direction === 'next' ? currentSpread : currentSpread - 1;
      if (leafIndex < 0 || leafIndex >= TOTAL_LEAVES) return;

      pointerStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        time: performance.now(),
        direction,
        leafIndex,
        moved: false,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [currentSpread]
  );

  const handleLandscapePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = pointerStartRef.current;
      if (!start) return;

      const dx = e.clientX - start.x;
      if (!start.moved && Math.abs(dx) < 6) return;
      start.moved = true;

      const dragSpan = Math.max(180, pageWidth * 1.15);
      const raw =
        start.direction === 'next' ? -dx / dragSpan : dx / dragSpan;
      const progress = Math.max(0, Math.min(1, raw));

      setDragLeaf({
        leafIndex: start.leafIndex,
        direction: start.direction,
        progress,
      });
    },
    [pageWidth]
  );

  const handleLandscapePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = pointerStartRef.current;
      if (!start) return;
      pointerStartRef.current = null;

      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }

      const elapsed = Math.max(16, performance.now() - start.time);
      const dx = e.clientX - start.x;
      const velocity = Math.abs(dx) / elapsed; // px/ms

      // Plain click turns the page naturally
      if (!start.moved) {
        setDragLeaf(null);
        if (start.direction === 'next' && currentSpread < TOTAL_LEAVES) {
          onSpreadChange(currentSpread + 1);
        } else if (start.direction === 'prev' && currentSpread > 0) {
          onSpreadChange(currentSpread - 1);
        }
        return;
      }

      const dragSpan = Math.max(180, pageWidth * 1.15);
      const progress = Math.max(
        0,
        Math.min(1, start.direction === 'next' ? -dx / dragSpan : dx / dragSpan)
      );
      const shouldCommit = progress > 0.28 || (progress > 0.08 && velocity > 0.45);

      setDragLeaf(null);
      if (shouldCommit) {
        if (start.direction === 'next' && currentSpread < TOTAL_LEAVES) {
          onSpreadChange(currentSpread + 1);
        } else if (start.direction === 'prev' && currentSpread > 0) {
          onSpreadChange(currentSpread - 1);
        }
      }
    },
    [currentSpread, onSpreadChange, pageWidth]
  );

  // Portrait swipe handlers
  const portraitStartRef = useRef<{ x: number; time: number; moved: boolean } | null>(null);

  const handlePortraitPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-no-flip="true"]')) return;
    portraitStartRef.current = { x: e.clientX, time: performance.now(), moved: false };
  }, []);

  const handlePortraitPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const start = portraitStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (!start.moved && Math.abs(dx) < 8) return;
    start.moved = true;
    setPortraitDrag({ direction: dx < 0 ? 'next' : 'prev', dx });
  }, []);

  const handlePortraitPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = portraitStartRef.current;
      if (!start) return;
      portraitStartRef.current = null;
      const dx = e.clientX - start.x;
      const rect = stageRef.current?.getBoundingClientRect();
      setPortraitDrag(null);

      if (!start.moved && rect) {
        const tapRight = e.clientX - rect.left >= rect.width * 0.45;
        if (tapRight && currentPortraitPage < totalBookPages - 1) {
          setPortraitFlip({
            from: currentPortraitPage,
            to: currentPortraitPage + 1,
            direction: 'next',
          });
          onPortraitPageChange(currentPortraitPage + 1);
        } else if (!tapRight && currentPortraitPage > 0) {
          setPortraitFlip({
            from: currentPortraitPage,
            to: currentPortraitPage - 1,
            direction: 'prev',
          });
          onPortraitPageChange(currentPortraitPage - 1);
        }
        return;
      }

      if (dx < -45 && currentPortraitPage < totalBookPages - 1) {
        setPortraitFlip({
          from: currentPortraitPage,
          to: currentPortraitPage + 1,
          direction: 'next',
        });
        onPortraitPageChange(currentPortraitPage + 1);
      } else if (dx > 45 && currentPortraitPage > 0) {
        setPortraitFlip({
          from: currentPortraitPage,
          to: currentPortraitPage - 1,
          direction: 'prev',
        });
        onPortraitPageChange(currentPortraitPage - 1);
      }
    },
    [currentPortraitPage, onPortraitPageChange, totalBookPages]
  );

  // Portrait single-page smooth 3D card flip view
  if (isPortrait) {
    const dragRotate = portraitDrag
      ? Math.max(-42, Math.min(42, portraitDrag.dx * 0.16))
      : 0;

    return (
      <div
        ref={stageRef}
        className="relative mx-auto select-none touch-pan-y cursor-pointer"
        style={{
          width: pageWidth,
          height: pageHeight,
          perspective: '1800px',
        }}
        onPointerDown={handlePortraitPointerDown}
        onPointerMove={handlePortraitPointerMove}
        onPointerUp={handlePortraitPointerUp}
        onPointerCancel={() => {
          portraitStartRef.current = null;
          setPortraitDrag(null);
        }}
      >
        {/* Static grounding book shadow */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[2px]"
          style={{
            boxShadow: '0 26px 56px rgba(5, 10, 18, 0.58), 0 8px 18px rgba(5, 10, 18, 0.36)',
          }}
        />

        {/* Current page */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#f1ede0]"
          style={{
            transform: portraitDrag ? `rotateY(${dragRotate}deg)` : 'rotateY(0deg)',
            transformOrigin: portraitDrag?.direction === 'prev' ? 'right center' : 'left center',
            transition: portraitDrag ? 'none' : 'transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)',
          }}
        >
          <PageFaceContent
            bookIndex={currentPortraitPage}
            side="right"
            onZoomPage={onZoomPage}
          />
        </div>

        {/* Outgoing smooth turning leaf overlay */}
        {portraitFlip && (
          <div
            key={`${portraitFlip.from}-${portraitFlip.to}`}
            className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#f1ede0] ${
              portraitFlip.direction === 'next' ? 'portrait-turn-next' : 'portrait-turn-prev'
            }`}
            style={{
              transformOrigin: portraitFlip.direction === 'next' ? 'left center' : 'right center',
              backfaceVisibility: 'hidden',
            }}
          >
            <PageFaceContent
              bookIndex={portraitFlip.from}
              side={portraitFlip.direction === 'next' ? 'right' : 'left'}
              onZoomPage={onZoomPage}
            />
          </div>
        )}
      </div>
    );
  }

  // Landscape two-page realistic 3D hardcover flipbook
  const spreadWidth = pageWidth * 2;
  const isClosedFront = currentSpread === 0 && !dragLeaf;
  const isClosedBack = currentSpread === TOTAL_LEAVES && !dragLeaf;

  return (
    <div
      ref={stageRef}
      onPointerDown={handleLandscapePointerDown}
      onPointerMove={handleLandscapePointerMove}
      onPointerUp={handleLandscapePointerUp}
      onPointerCancel={() => {
        pointerStartRef.current = null;
        setDragLeaf(null);
      }}
      className="relative mx-auto select-none touch-none"
      style={{
        width: spreadWidth,
        height: pageHeight,
        perspective: '2400px',
        cursor: dragLeaf ? 'grabbing' : 'pointer',
      }}
    >
      {/* Book body container with 3D preserved space */}
      <div
        className="relative w-full h-full"
        style={{
          transform: bookCenterShift,
          transformStyle: 'preserve-3d',
          transition: dragLeaf
            ? 'none'
            : 'transform 620ms cubic-bezier(0.24, 0.72, 0.28, 1)',
        }}
      >
        {/* Clean hardware-static outer book shadow (NO expensive filter: drop-shadow!) */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 transition-all duration-[620ms] ease-[cubic-bezier(0.24,0.72,0.28,1)]"
          style={{
            left: isClosedFront ? pageWidth : 0,
            right: isClosedBack ? pageWidth : 0,
            boxShadow:
              '0 32px 68px rgba(4, 8, 16, 0.62), 0 10px 22px rgba(4, 8, 16, 0.42)',
            backgroundColor: '#18212b',
          }}
        />

        {/* Subtle stacked page-edge thickness along outer left & right margins */}
        {currentSpread > 1 && (
          <div
            className="pointer-events-none absolute top-[3px] bottom-[3px] left-[-6px] w-[6px]"
            style={{
              background:
                'repeating-linear-gradient(90deg, #dfd9c8 0px, #dfd9c8 1px, #b9b19f 1px, #b9b19f 2px)',
              boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.22)',
            }}
          />
        )}
        {currentSpread < TOTAL_LEAVES - 1 && (
          <div
            className="pointer-events-none absolute top-[3px] bottom-[3px] right-[-6px] w-[6px]"
            style={{
              background:
                'repeating-linear-gradient(90deg, #b9b19f 0px, #b9b19f 1px, #e3ddcd 1px, #e3ddcd 2px)',
              boxShadow: 'inset 2px 0 4px rgba(0,0,0,0.22)',
            }}
          />
        )}

        {/* Double-sided 3D flipping leaves */}
        {activeLeaves.map((leafIndex) => {
          const isTurned = leafIndex < currentSpread;
          const isBeingDragged = dragLeaf?.leafIndex === leafIndex;

          let angleDeg = isTurned ? -180 : 0;
          let shadowStrength = 0;

          if (isBeingDragged && dragLeaf) {
            angleDeg =
              dragLeaf.direction === 'next'
                ? -180 * dragLeaf.progress
                : -180 * (1 - dragLeaf.progress);
            // Smooth sinusoidal shadow peak at 90 degrees vertical
            shadowStrength = Math.sin(dragLeaf.progress * Math.PI);
          }

          // Proper z-stacking so turned leaves stack cleanly on left & unturned on right
          const zIndex = isBeingDragged
            ? 200
            : isTurned
            ? 20 + leafIndex
            : 120 - leafIndex;

          const frontIndex = leafIndex * 2;
          const backIndex = leafIndex * 2 + 1;

          return (
            <div
              key={leafIndex}
              className={`book-leaf absolute top-0 h-full ${isBeingDragged ? 'is-dragging' : ''}`}
              style={{
                left: pageWidth,
                width: pageWidth,
                zIndex,
                transformOrigin: 'left center',
                transformStyle: 'preserve-3d',
                transform: `rotateY(${angleDeg}deg)`,
                transition: isBeingDragged
                  ? 'none'
                  : 'transform 680ms cubic-bezier(0.24, 0.72, 0.28, 1)',
                willChange: 'transform',
              }}
            >
              {/* FRONT FACE (right-hand page when flat) */}
              <div
                className="absolute inset-0 overflow-hidden bg-[#f1ede0]"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(0.4px)',
                }}
              >
                <PageFaceContent
                  bookIndex={frontIndex}
                  side="right"
                  onZoomPage={onZoomPage}
                />
                {/* Dynamic turning shade overlay */}
                <div
                  className={`pointer-events-none absolute inset-0 leaf-shade-front ${
                    isTurned ? 'leaf-is-turned' : ''
                  }`}
                  style={{
                    opacity: isBeingDragged ? shadowStrength * 0.65 : undefined,
                  }}
                />
              </div>

              {/* BACK FACE (left-hand page after leaf flips over) */}
              <div
                className="absolute inset-0 overflow-hidden bg-[#f1ede0]"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg) translateZ(0.4px)',
                }}
              >
                <PageFaceContent
                  bookIndex={backIndex}
                  side="left"
                  onZoomPage={onZoomPage}
                />
                {/* Dynamic turning shade overlay */}
                <div
                  className={`pointer-events-none absolute inset-0 leaf-shade-back ${
                    isTurned ? 'leaf-is-turned' : ''
                  }`}
                  style={{
                    opacity: isBeingDragged ? shadowStrength * 0.6 : undefined,
                  }}
                />
              </div>
            </div>
          );
        })}

        {/* Crisp subtle spine crease line when open */}
        {!isClosedFront && !isClosedBack && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-[220] w-10 -translate-x-1/2"
            style={{
              left: pageWidth,
              background:
                'linear-gradient(90deg, rgba(12,16,22,0) 0%, rgba(12,16,22,0.16) 40%, rgba(8,12,18,0.34) 50%, rgba(12,16,22,0.14) 60%, rgba(12,16,22,0) 100%)',
            }}
          />
        )}
      </div>
    </div>
  );
};
