import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  BOOK_META,
  CHAPTERS,
  getMoodForBookIndex,
  loadSavedPage,
  saveCurrentPage,
  type ComicPageEntry,
} from './data/storyData';
import { ComicFlipBook } from './components/ComicFlipBook';
import { MountainBackdrop } from './components/MountainBackdrop';
import { ContentsDrawer, PageZoomModal } from './components/AlbumModals';

interface BookGeometry {
  pageWidth: number;
  pageHeight: number;
  isPortrait: boolean;
}

function computeBookGeometry(vw: number, vh: number): BookGeometry {
  const isPortrait = vw < 860;
  if (isPortrait) {
    const availH = Math.max(300, vh - 168);
    const availW = Math.max(280, vw - 32);
    const aspect = 595 / 842;
    let pageWidth = Math.min(availW, Math.floor(availH * aspect));
    let pageHeight = Math.round(pageWidth / aspect);
    if (pageHeight > availH) {
      pageHeight = availH;
      pageWidth = Math.round(pageHeight * aspect);
    }
    return { pageWidth, pageHeight, isPortrait: true };
  }

  const availH = Math.max(360, vh - 168);
  const availW = Math.max(560, vw - 84);
  const aspect = 595 / 842;
  let pageWidth = Math.floor(Math.min(availW / 2, availH * aspect));
  let pageHeight = Math.round(pageWidth / aspect);
  if (pageHeight > availH) {
    pageHeight = availH;
    pageWidth = Math.round(pageHeight * aspect);
  }
  return { pageWidth, pageHeight, isPortrait: false };
}

function bookIndexFromSpread(spread: number): number {
  if (spread <= 0) return 0;
  if (spread >= 50) return BOOK_META.totalBookPages - 1;
  return spread * 2;
}

function spreadFromBookIndex(bookIndex: number): number {
  if (bookIndex <= 0) return 0;
  if (bookIndex >= BOOK_META.totalBookPages - 1) return 50;
  return Math.floor(bookIndex / 2);
}

export default function App() {
  const [initialPage] = useState(() => loadSavedPage());
  const [currentPortraitPage, setCurrentPortraitPage] = useState(initialPage);
  const [currentSpread, setCurrentSpread] = useState(() => spreadFromBookIndex(initialPage));
  const [geometry, setGeometry] = useState<BookGeometry>(() =>
    computeBookGeometry(window.innerWidth, window.innerHeight)
  );
  const [cloudsPaused, setCloudsPaused] = useState(() =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [contentsOpen, setContentsOpen] = useState(false);
  const [zoomEntry, setZoomEntry] = useState<ComicPageEntry | null>(null);

  useEffect(() => {
    let timeoutId: number | undefined;
    const handleResize = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setGeometry(computeBookGeometry(window.innerWidth, window.innerHeight));
      }, 180);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const jumpToBookIndex = useCallback((targetPage: number) => {
    const clamped = Math.max(0, Math.min(BOOK_META.totalBookPages - 1, targetPage));
    setCurrentPortraitPage(clamped);
    setCurrentSpread(spreadFromBookIndex(clamped));
  }, []);

  const handleSpreadChange = useCallback((spread: number) => {
    const clamped = Math.max(0, Math.min(50, spread));
    setCurrentSpread(clamped);
    setCurrentPortraitPage(bookIndexFromSpread(clamped));
  }, []);

  const handlePortraitPageChange = useCallback((pageIndex: number) => {
    setCurrentPortraitPage(pageIndex);
    setCurrentSpread(spreadFromBookIndex(pageIndex));
  }, []);

  useEffect(() => {
    const activePage = geometry.isPortrait
      ? currentPortraitPage
      : bookIndexFromSpread(currentSpread);
    saveCurrentPage(activePage);
  }, [currentPortraitPage, currentSpread, geometry.isPortrait]);

  const activeBookIndex = geometry.isPortrait
    ? currentPortraitPage
    : bookIndexFromSpread(currentSpread);
  const activeMood = getMoodForBookIndex(activeBookIndex);

  const goPrev = useCallback(() => {
    if (geometry.isPortrait) {
      setCurrentPortraitPage((page) => Math.max(0, page - 1));
    } else {
      setCurrentSpread((spread) => Math.max(0, spread - 1));
    }
  }, [geometry.isPortrait]);

  const goNext = useCallback(() => {
    if (geometry.isPortrait) {
      setCurrentPortraitPage((page) => Math.min(BOOK_META.totalBookPages - 1, page + 1));
    } else {
      setCurrentSpread((spread) => Math.min(50, spread + 1));
    }
  }, [geometry.isPortrait]);

  useEffect(() => {
    if (geometry.isPortrait) {
      setCurrentSpread(spreadFromBookIndex(currentPortraitPage));
    } else {
      setCurrentPortraitPage(bookIndexFromSpread(currentSpread));
    }
  }, [geometry.isPortrait]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === 'Escape') {
        if (zoomEntry) setZoomEntry(null);
        else if (contentsOpen) setContentsOpen(false);
        return;
      }
      if (isTyping || contentsOpen || zoomEntry) return;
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

  const spreadLabel = useMemo(() => {
    if (geometry.isPortrait) {
      return `${String(activeBookIndex + 1).padStart(2, '0')} / ${BOOK_META.totalBookPages}`;
    }
    if (currentSpread === 0) return 'Cover · 01 / 100';
    if (currentSpread === 50) return 'Back Cover · 100 / 100';
    const left = currentSpread * 2;
    const right = Math.min(BOOK_META.totalBookPages - 1, left + 1);
    return `${String(left + 1).padStart(2, '0')}–${String(right + 1).padStart(2, '0')} / ${BOOK_META.totalBookPages}`;
  }, [activeBookIndex, currentSpread, geometry.isPortrait]);

  const atStart = geometry.isPortrait ? currentPortraitPage === 0 : currentSpread === 0;
  const atEnd = geometry.isPortrait
    ? currentPortraitPage >= BOOK_META.totalBookPages - 1
    : currentSpread >= 50;

  const chapterStops = [
    { label: 'Cover', page: 0 },
    ...CHAPTERS.map((chapter) => ({
      label: chapter.title,
      page: chapter.startPdfPage + 1,
    })),
    { label: 'Back', page: BOOK_META.totalBookPages - 1 },
  ];

  return (
    <div className="relative w-full h-screen flex flex-col justify-between overflow-hidden">
      <MountainBackdrop mood={activeMood} paused={cloudsPaused} />

      <header className="relative z-20 flex items-center justify-between gap-6 px-5 sm:px-8 h-16 shrink-0">
        <button
          type="button"
          onClick={() => jumpToBookIndex(0)}
          className="text-[21px] sm:text-[23px] font-normal tracking-[-0.01em] text-[#f5f2eb] whitespace-nowrap shrink-0 cursor-pointer drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {BOOK_META.title}
        </button>

        <nav
          className="hidden md:flex items-center gap-7 text-[13px] text-[#e7eef5]/90"
          aria-label="Book navigation"
        >
          <button type="button" onClick={() => jumpToBookIndex(2)} className="hover:text-white">
            Chapter 1
          </button>
          <button type="button" onClick={() => setContentsOpen(true)} className="hover:text-white">
            Contents
          </button>
          <a
            href={BOOK_META.pdfUrl}
            download="The-Mountain-Keeper-Chapters-1-4.pdf"
            className="hover:text-white"
          >
            Download PDF
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setContentsOpen(true)}
          className="md:hidden px-3 py-1.5 text-xs text-[#f2eee7] hover:bg-white/10"
        >
          Contents
        </button>
      </header>

      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-6 overflow-hidden">
        <div
          className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: geometry.isPortrait ? geometry.pageWidth : geometry.pageWidth * 2,
            height: geometry.pageHeight,
          }}
        >
          <ComicFlipBook
            currentSpread={currentSpread}
            totalBookPages={BOOK_META.totalBookPages}
            pageWidth={geometry.pageWidth}
            pageHeight={geometry.pageHeight}
            isPortrait={geometry.isPortrait}
            currentPortraitPage={currentPortraitPage}
            onSpreadChange={handleSpreadChange}
            onPortraitPageChange={handlePortraitPageChange}
            onZoomPage={setZoomEntry}
          />
        </div>

        {atStart && (
          <p className="mt-4 text-[11px] tracking-[0.04em] text-[#e7eef5]/78 text-center">
            Drag a page corner or use arrow keys to turn pages
          </p>
        )}
      </main>

      <footer className="relative z-20 shrink-0 px-4 sm:px-8 pb-4 pt-2 flex items-center justify-center">
        <div className="w-full max-w-4xl flex items-center justify-between gap-2 sm:gap-5 px-3 sm:px-5 py-2 bg-[#121c27]/72 backdrop-blur-md border border-white/14 text-[#f1ede5] shadow-[0_10px_28px_rgba(6,12,18,0.4)]">
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs text-[#f0ede6] hover:bg-white/10 disabled:opacity-35"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <span
              className="text-[11px] text-[#dce5ee] whitespace-nowrap"
              style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
            >
              {spreadLabel}
            </span>
            <div className="hidden md:flex items-center gap-1.5" aria-label="Jump to chapter">
              {chapterStops.map((stop) => (
                <button
                  key={stop.label}
                  type="button"
                  onClick={() => jumpToBookIndex(stop.page)}
                  title={stop.label}
                  aria-label={`Jump to ${stop.label}`}
                  className="h-1.5 w-2 bg-white/32 hover:bg-white/62 cursor-pointer"
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCloudsPaused((paused) => !paused)}
              aria-label={cloudsPaused ? 'Play cloud animation' : 'Pause cloud animation'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-[#d7e1ea] hover:text-white hover:bg-white/10"
            >
              {cloudsPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{cloudsPaused ? 'Play sky' : 'Pause sky'}</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={atEnd}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs text-[#f0ede6] hover:bg-white/10 disabled:opacity-35"
              aria-label="Next page"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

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
