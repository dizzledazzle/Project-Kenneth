import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, ZoomIn } from 'lucide-react';
import {
  BOOK_META,
  CHAPTERS,
  COMIC_PAGES,
  getActiveChapter,
  getMoodForBookIndex,
  getPageEntryByBookIndex,
  loadSavedPage,
  saveCurrentPage,
  type ComicPageEntry,
} from './data/storyData';
import { MountainBackdrop } from './components/MountainBackdrop';
import { ComicFlipBook } from './components/ComicFlipBook';
import { ContentsDrawer, PageZoomModal } from './components/AlbumModals';

const TOTAL_LEAVES = 50; // 100 book pages / 2 sides per leaf

interface BookGeometry {
  pageWidth: number;
  pageHeight: number;
  isPortrait: boolean;
}

function computeBookGeometry(vw: number, vh: number): BookGeometry {
  const isPortrait = vw < 860;
  // Extra bottom allowance so the trailing crimson ribbon and shadow breathe cleanly
  const availH = Math.max(360, vh - 196);
  const availW = Math.max(280, vw - (isPortrait ? 44 : 112));

  // Exact A4 ratio from the source PDF (595 x 842 pt) so zero artwork crops
  const aspect = 595 / 842;

  if (isPortrait) {
    const maxW = Math.min(480, availW);
    const maxH = Math.min(680, availH);
    let pageHeight = maxH;
    let pageWidth = Math.round(pageHeight * aspect);
    if (pageWidth > maxW) {
      pageWidth = maxW;
      pageHeight = Math.round(pageWidth / aspect);
    }
    return { pageWidth, pageHeight, isPortrait: true };
  }

  // Landscape two-page spread — generously fill viewport while keeping controls visible
  const maxSpreadW = Math.min(1160, availW);
  const maxH = Math.min(760, availH);
  let pageHeight = maxH;
  let pageWidth = Math.round(pageHeight * aspect);
  if (pageWidth * 2 > maxSpreadW) {
    pageWidth = Math.floor(maxSpreadW / 2);
    pageHeight = Math.round(pageWidth / aspect);
  }
  return { pageWidth, pageHeight, isPortrait: false };
}

function bookIndexToSpread(bookIndex: number): number {
  if (bookIndex <= 0) return 0;
  if (bookIndex >= BOOK_META.totalBookPages - 1) return TOTAL_LEAVES;
  return Math.ceil(bookIndex / 2);
}

export default function App() {
  const [portraitPage, setPortraitPage] = useState<number>(() => loadSavedPage());
  const [spread, setSpread] = useState<number>(() => bookIndexToSpread(loadSavedPage()));
  const [geometry, setGeometry] = useState<BookGeometry>(() =>
    computeBookGeometry(window.innerWidth, window.innerHeight)
  );
  const [cloudsPaused, setCloudsPaused] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const [contentsOpen, setContentsOpen] = useState(false);
  const [zoomEntry, setZoomEntry] = useState<ComicPageEntry | null>(null);

  // Keep reading progress synced across portrait/landscape views & localStorage
  const activeBookIndex = useMemo(() => {
    if (geometry.isPortrait) return portraitPage;
    if (spread === 0) return 0;
    if (spread >= TOTAL_LEAVES) return BOOK_META.totalBookPages - 1;
    // Right-hand page of active spread (spread 1 => [1,2], spread 2 => [3,4], ...)
    return Math.min(BOOK_META.totalBookPages - 1, spread * 2);
  }, [geometry.isPortrait, portraitPage, spread]);

  useEffect(() => {
    saveCurrentPage(activeBookIndex);
  }, [activeBookIndex]);

  // Responsive geometry updates
  useEffect(() => {
    let timer: number | undefined;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setGeometry(computeBookGeometry(window.innerWidth, window.innerHeight));
      }, 120);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleSpreadChange = useCallback((nextSpread: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_LEAVES, nextSpread));
    setSpread(clamped);
    if (clamped === 0) setPortraitPage(0);
    else if (clamped >= TOTAL_LEAVES) setPortraitPage(BOOK_META.totalBookPages - 1);
    else setPortraitPage(Math.min(BOOK_META.totalBookPages - 1, clamped * 2));
  }, []);

  const handlePortraitPageChange = useCallback((nextPage: number) => {
    const clamped = Math.max(0, Math.min(BOOK_META.totalBookPages - 1, nextPage));
    setPortraitPage(clamped);
    setSpread(bookIndexToSpread(clamped));
  }, []);

  const jumpToBookIndex = useCallback((bookIndex: number) => {
    const clamped = Math.max(0, Math.min(BOOK_META.totalBookPages - 1, bookIndex));
    setPortraitPage(clamped);
    setSpread(bookIndexToSpread(clamped));
  }, []);

  const goPrev = useCallback(() => {
    if (geometry.isPortrait) {
      handlePortraitPageChange(portraitPage - 1);
    } else {
      handleSpreadChange(spread - 1);
    }
  }, [geometry.isPortrait, handlePortraitPageChange, handleSpreadChange, portraitPage, spread]);

  const goNext = useCallback(() => {
    if (geometry.isPortrait) {
      handlePortraitPageChange(portraitPage + 1);
    } else {
      handleSpreadChange(spread + 1);
    }
  }, [geometry.isPortrait, handlePortraitPageChange, handleSpreadChange, portraitPage, spread]);

  const canGoPrev = geometry.isPortrait ? portraitPage > 0 : spread > 0;
  const canGoNext = geometry.isPortrait
    ? portraitPage < BOOK_META.totalBookPages - 1
    : spread < TOTAL_LEAVES;

  // Keyboard navigation for both the flipbook and full-screen zoom reader
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === 'Escape') {
        if (zoomEntry) setZoomEntry(null);
        else if (contentsOpen) setContentsOpen(false);
        return;
      }

      if (zoomEntry) {
        if (event.key === 'ArrowRight' && zoomEntry.pdfPage < COMIC_PAGES.length) {
          event.preventDefault();
          setZoomEntry(COMIC_PAGES[zoomEntry.pdfPage]);
        } else if (event.key === 'ArrowLeft' && zoomEntry.pdfPage > 1) {
          event.preventDefault();
          setZoomEntry(COMIC_PAGES[zoomEntry.pdfPage - 2]);
        }
        return;
      }

      if (contentsOpen) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contentsOpen, goNext, goPrev, zoomEntry]);

  const activeMood = useMemo(
    () => getMoodForBookIndex(activeBookIndex),
    [activeBookIndex]
  );

  const activeChapter = useMemo(
    () => getActiveChapter(activeBookIndex),
    [activeBookIndex]
  );

  const currentStoryPageNum = useMemo(() => {
    if (activeBookIndex <= 1) return 1;
    if (activeBookIndex >= 98) return BOOK_META.pdfPageCount;
    return activeBookIndex - 1;
  }, [activeBookIndex]);

  const statusLabel = useMemo(() => {
    if (activeBookIndex === 0) return 'Cover';
    if (activeBookIndex >= BOOK_META.totalBookPages - 1) return 'Back Cover';
    if (geometry.isPortrait) {
      const entry = getPageEntryByBookIndex(portraitPage);
      if (!entry) return 'Contents';
      return `${entry.chapter.title} · p.${entry.pdfPage} / 96`;
    }
    const leftIdx = spread * 2 - 1;
    const rightIdx = spread * 2;
    const leftEntry = getPageEntryByBookIndex(leftIdx);
    const rightEntry = getPageEntryByBookIndex(rightIdx);
    if (leftEntry && rightEntry) {
      return `p.${leftEntry.pdfPage}–${rightEntry.pdfPage} / 96`;
    }
    if (rightEntry) return `p.${rightEntry.pdfPage} / 96`;
    if (leftEntry) return `p.${leftEntry.pdfPage} / 96`;
    return 'Endpaper';
  }, [activeBookIndex, geometry.isPortrait, portraitPage, spread]);

  const handleOpenZoomCurrent = useCallback(() => {
    const entry =
      getPageEntryByBookIndex(activeBookIndex) ??
      getPageEntryByBookIndex(activeBookIndex - 1) ??
      COMIC_PAGES[0];
    setZoomEntry(entry);
  }, [activeBookIndex]);

  const isClosed = geometry.isPortrait ? portraitPage === 0 : spread === 0;

  return (
    <div className="relative w-full h-screen flex flex-col justify-between overflow-hidden">
      {/* Subtle animated mountain & drifting clouds backdrop */}
      <MountainBackdrop mood={activeMood} paused={cloudsPaused} />

      {/* Top Bar Contract: Brand | Ch 1–4 & Contents | 1 Primary Action */}
      <header className="relative z-20 flex items-center justify-between gap-6 sm:gap-8 px-5 sm:px-8 h-14 shrink-0">
        <button
          type="button"
          onClick={() => jumpToBookIndex(0)}
          className="text-[20px] sm:text-[22px] font-normal tracking-[0.01em] text-[#efe6d2] whitespace-nowrap shrink-0 cursor-pointer grimoire-title-emboss focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c7a562]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {BOOK_META.title}
        </button>

        <nav
          className="hidden md:flex items-center gap-6 text-[13px] text-[#e0dad0]/86"
          aria-label="Chapter navigation"
        >
          {CHAPTERS.map((chapter) => {
            const isActive = activeChapter?.id === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => jumpToBookIndex(chapter.startPdfPage + 1)}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)] ${
                  isActive
                    ? 'text-[#f2dfc0] underline underline-offset-4 decoration-[#b79a61]'
                    : 'hover:text-white hover:underline underline-offset-4 decoration-white/45'
                }`}
              >
                Ch. {chapter.number}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setContentsOpen(true)}
            className="hover:text-white hover:underline underline-offset-4 decoration-white/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
          >
            Contents
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setContentsOpen(true)}
            className="md:hidden px-3 py-1.5 text-xs text-[#ece5d5] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contents
          </button>
          <button
            type="button"
            onClick={() => (isClosed ? goNext() : jumpToBookIndex(0))}
            className="px-4 py-1.5 text-xs font-medium bg-[#ece3cf]/94 hover:bg-[#f6efe0] text-[#1a1f25] border border-[#b79a61]/45 shadow-[0_4px_14px_rgba(6,10,16,0.36)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c7a562]"
          >
            {isClosed ? 'Open Book' : 'Close Book'}
          </button>
        </div>
      </header>

      {/* Main Stage: 150-Year-Old Weathered Grimoire 3D Flipbook */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-4 sm:px-8 pb-6 overflow-visible">
        <ComicFlipBook
          currentSpread={spread}
          totalBookPages={BOOK_META.totalBookPages}
          pageWidth={geometry.pageWidth}
          pageHeight={geometry.pageHeight}
          isPortrait={geometry.isPortrait}
          currentPortraitPage={portraitPage}
          motionPaused={cloudsPaused}
          onSpreadChange={handleSpreadChange}
          onPortraitPageChange={handlePortraitPageChange}
          onZoomPage={setZoomEntry}
        />

        {isClosed && (
          <p className="mt-14 text-[11px] tracking-[0.04em] text-[#e7e0d2]/78 drop-shadow-[0_1px_5px_rgba(0,0,0,0.65)] text-center">
            Unlatch the brass clasp or drag the cover to begin reading
          </p>
        )}
      </main>

      {/* Compact Bottom Controls Strip */}
      <footer className="relative z-20 shrink-0 px-4 sm:px-8 pb-3.5 pt-1 flex items-center justify-center">
        <div className="w-full max-w-4xl flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 py-2 bg-[#141a21]/80 backdrop-blur-md border border-[#b79a61]/24 text-[#f0ebe0] shadow-[0_10px_28px_rgba(4,8,14,0.48)]">
          {/* Previous */}
          <button
            type="button"
            onClick={goPrev}
            disabled={!canGoPrev}
            aria-label="Previous page"
            className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs text-[#ede6d7] hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-[#c7a562]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {/* Center scrubber + readout */}
          <div className="flex-1 flex items-center gap-3 min-w-0 max-w-md">
            <span
              className="text-[11px] text-[#e2d7be] whitespace-nowrap shrink-0"
              style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
            >
              {statusLabel}
            </span>
            <input
              type="range"
              min={1}
              max={BOOK_META.pdfPageCount}
              value={currentStoryPageNum}
              onChange={(e) => jumpToBookIndex(Number(e.target.value) + 1)}
              aria-label="Jump to story page"
              className="page-scrubber hidden sm:block flex-1 min-w-[90px]"
            />
          </div>

          {/* Right actions: Zoom, Sky Motion, Next */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenZoomCurrent}
              aria-label="Open zoom reader"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-[#ded6c5] hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c7a562]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Zoom</span>
            </button>

            <button
              type="button"
              onClick={() => setCloudsPaused((prev) => !prev)}
              aria-label={cloudsPaused ? 'Play cloud animation' : 'Pause cloud animation'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-[#ded6c5] hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c7a562]"
            >
              {cloudsPaused ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Play sky</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Pause sky</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={!canGoNext}
              aria-label="Next page"
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs text-[#ede6d7] hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-[#c7a562]"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Contents Drawer & High-Res Zoom Reader */}
      <ContentsDrawer
        open={contentsOpen}
        currentBookIndex={activeBookIndex}
        onJumpToBookIndex={jumpToBookIndex}
        onClose={() => setContentsOpen(false)}
      />

      <PageZoomModal
        entry={zoomEntry}
        onSelectEntry={setZoomEntry}
        onClose={() => setZoomEntry(null)}
      />
    </div>
  );
}
