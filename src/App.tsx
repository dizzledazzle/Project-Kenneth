import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HTMLFlipBook, { type FlipBookRef, type PageFlipEvent } from 'react-pageflip';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  clearSavedAlbumData,
  DEFAULT_ALBUM_DATA,
  getMoodForPage,
  loadAlbumData,
  saveAlbumData,
  type AlbumData,
  type StoryChapter,
} from './data/storyData';
import { MountainBackdrop } from './components/MountainBackdrop';
import {
  BackCoverPage,
  CoverPage,
  EndpaperPage,
  ForewordPage,
  PhotoPlatePage,
  StoryTextPage,
} from './components/BookPages';
import {
  ContentsDrawer,
  EditAlbumModal,
  PhotoLightbox,
  PlatesGalleryModal,
} from './components/AlbumModals';

interface BookGeometry {
  pageWidth: number;
  pageHeight: number;
  isPortrait: boolean;
}

function computeBookGeometry(vw: number, vh: number): BookGeometry {
  const isPortrait = vw < 860;
  // Reserve space for top header (64px), bottom controls (76px), and vertical breathing room
  const availH = Math.max(360, vh - 168);
  const availW = Math.max(280, vw - (isPortrait ? 32 : 84));

  const aspect = 0.74; // classic monograph portrait ratio (width / height)

  if (isPortrait) {
    const maxW = Math.min(460, availW);
    const maxH = Math.min(640, availH);
    let pageHeight = maxH;
    let pageWidth = Math.round(pageHeight * aspect);
    if (pageWidth > maxW) {
      pageWidth = maxW;
      pageHeight = Math.round(pageWidth / aspect);
    }
    return { pageWidth, pageHeight, isPortrait: true };
  }

  // Landscape two-page spread
  const maxSpreadW = Math.min(1040, availW);
  const maxH = Math.min(650, availH);
  let pageHeight = maxH;
  let pageWidth = Math.round(pageHeight * aspect);
  if (pageWidth * 2 > maxSpreadW) {
    pageWidth = Math.floor(maxSpreadW / 2);
    pageHeight = Math.round(pageWidth / aspect);
  }
  return { pageWidth, pageHeight, isPortrait: false };
}

export default function App() {
  const [album, setAlbum] = useState<AlbumData>(() => loadAlbumData());
  const [albumVersion, setAlbumVersion] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [geometry, setGeometry] = useState<BookGeometry>(() =>
    computeBookGeometry(window.innerWidth, window.innerHeight)
  );
  const [cloudsPaused, setCloudsPaused] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  // Overlays
  const [contentsOpen, setContentsOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [lightboxChapter, setLightboxChapter] = useState<StoryChapter | null>(null);

  const flipBookRef = useRef<FlipBookRef>(null);
  const currentPageRef = useRef(0);
  currentPageRef.current = currentPage;

  const totalPages = 14; // Cover (0) + Endpaper (1) + Foreword (2) + 5x2 chapters (3..12) + Back (13)

  // Responsive geometry updates (debounced to keep page-flip stable while dragging window)
  useEffect(() => {
    let timeoutId: number | undefined;
    const handleResize = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setGeometry((prev) => {
          const next = computeBookGeometry(window.innerWidth, window.innerHeight);
          if (
            Math.abs(prev.pageWidth - next.pageWidth) < 10 &&
            Math.abs(prev.pageHeight - next.pageHeight) < 10 &&
            prev.isPortrait === next.isPortrait
          ) {
            return prev;
          }
          return next;
        });
      }, 180);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleFlip = useCallback((event: PageFlipEvent<number>) => {
    setCurrentPage(event.data);
  }, []);

  const goPrev = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipPrev('top');
  }, []);

  const goNext = useCallback(() => {
    flipBookRef.current?.pageFlip()?.flipNext('top');
  }, []);

  const jumpToPage = useCallback((targetPage: number) => {
    const api = flipBookRef.current?.pageFlip();
    if (!api) {
      setCurrentPage(targetPage);
      return;
    }
    const clamped = Math.max(0, Math.min(totalPages - 1, targetPage));
    if (Math.abs(clamped - currentPageRef.current) <= 2) {
      api.flip(clamped, 'top');
    } else {
      api.turnToPage(clamped);
      setCurrentPage(clamped);
    }
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === 'Escape') {
        if (lightboxChapter) {
          setLightboxChapter(null);
        } else if (editorOpen) {
          setEditorOpen(false);
        } else if (contentsOpen) {
          setContentsOpen(false);
        } else if (galleryOpen) {
          setGalleryOpen(false);
        }
        return;
      }

      if (isTyping || contentsOpen || galleryOpen || editorOpen || lightboxChapter) return;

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
  }, [contentsOpen, editorOpen, galleryOpen, goNext, goPrev, lightboxChapter]);

  const handleSaveAlbum = useCallback((updated: AlbumData) => {
    setAlbum(updated);
    saveAlbumData(updated);
    setAlbumVersion((v) => v + 1);
  }, []);

  const handleResetAlbum = useCallback(() => {
    clearSavedAlbumData();
    setAlbum(DEFAULT_ALBUM_DATA);
    setAlbumVersion((v) => v + 1);
  }, []);

  const activeMood = useMemo(
    () => getMoodForPage(currentPage, album.chapters),
    [currentPage, album.chapters]
  );

  const activeChapterIndex = useMemo(() => {
    if (currentPage < 3 || currentPage > 12) return -1;
    return Math.min(album.chapters.length - 1, Math.floor((currentPage - 3) / 2));
  }, [currentPage, album.chapters.length]);

  const spreadLabel = useMemo(() => {
    if (currentPage === 0) return 'Cover · 01 / 14';
    if (currentPage >= totalPages - 1) return 'Back Cover · 14 / 14';
    if (geometry.isPortrait) {
      return `${String(currentPage + 1).padStart(2, '0')} / ${totalPages}`;
    }
    const left = currentPage % 2 === 1 ? currentPage : currentPage - 1;
    const right = Math.min(totalPages - 1, left + 1);
    return `${String(left + 1).padStart(2, '0')}–${String(right + 1).padStart(2, '0')} / ${totalPages}`;
  }, [currentPage, geometry.isPortrait]);

  // Smoothly center the single front or back cover in landscape two-page spread mode
  const bookCenterShift = useMemo(() => {
    if (geometry.isPortrait) return 'translate3d(0, 0, 0)';
    if (currentPage === 0) return `translate3d(-${Math.round(geometry.pageWidth / 2)}px, 0, 0)`;
    if (currentPage >= totalPages - 1) {
      return `translate3d(${Math.round(geometry.pageWidth / 2)}px, 0, 0)`;
    }
    return 'translate3d(0, 0, 0)';
  }, [currentPage, geometry.isPortrait, geometry.pageWidth]);

  const bookKey = `${albumVersion}-${geometry.pageWidth}x${geometry.pageHeight}-${
    geometry.isPortrait ? 'p' : 'l'
  }`;

  // Memoize page elements so unrelated UI toggles never churn FlipBook children
  const pages = useMemo(() => {
    const elements: React.ReactElement[] = [
      <CoverPage key="cover" album={album} />,
      <EndpaperPage key="endpaper" album={album} />,
      <ForewordPage key="foreword" album={album} />,
    ];

    album.chapters.forEach((chapter, idx) => {
      const leftNum = 3 + idx * 2;
      const rightNum = 4 + idx * 2;
      elements.push(
        <PhotoPlatePage
          key={`photo-${chapter.id}`}
          chapter={chapter}
          pageNumber={leftNum}
          onExpandPhoto={setLightboxChapter}
        />
      );
      elements.push(
        <StoryTextPage
          key={`story-${chapter.id}`}
          chapter={chapter}
          pageNumber={rightNum}
          isFinalChapter={idx === album.chapters.length - 1}
        />
      );
    });

    elements.push(<BackCoverPage key="back-cover" album={album} />);
    return elements;
  }, [album]);

  const jumpStops = [
    { label: 'Cover', page: 0 },
    { label: 'Foreword', page: 2 },
    ...album.chapters.map((ch, idx) => ({ label: `Ch. ${ch.roman}`, page: 3 + idx * 2 })),
    { label: 'Back', page: 13 },
  ];

  return (
    <div className="relative w-full h-screen flex flex-col justify-between overflow-hidden">
      {/* Slight animated mountain & drifting clouds background */}
      <MountainBackdrop mood={activeMood} paused={cloudsPaused} />

      {/* Top Bar Contract: Brand | Nav Links | 1 Primary Action */}
      <header className="relative z-20 flex items-center justify-between gap-6 sm:gap-8 px-5 sm:px-8 h-16 shrink-0">
        <button
          type="button"
          onClick={() => jumpToPage(0)}
          className="text-[21px] sm:text-[23px] font-normal tracking-[-0.01em] text-[#f5f2eb] whitespace-nowrap shrink-0 cursor-pointer drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {album.title}
        </button>

        <nav
          className="hidden md:flex items-center gap-7 text-[13px] text-[#e7eef5]/90"
          aria-label="Album navigation"
        >
          <button
            type="button"
            onClick={() => jumpToPage(2)}
            className="hover:text-white hover:underline underline-offset-4 decoration-white/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
          >
            Foreword
          </button>
          <button
            type="button"
            onClick={() => setContentsOpen(true)}
            className="hover:text-white hover:underline underline-offset-4 decoration-white/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
          >
            Contents
          </button>
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="hover:text-white hover:underline underline-offset-4 decoration-white/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
          >
            Plates
          </button>
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="hover:text-white hover:underline underline-offset-4 decoration-white/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer drop-shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
          >
            Edit Story
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setContentsOpen(true)}
            className="md:hidden px-3 py-1.5 text-xs text-[#f2eee7] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contents
          </button>
          <button
            type="button"
            onClick={() => (currentPage === 0 ? goNext() : jumpToPage(0))}
            className="px-4 py-2 text-xs font-medium bg-[#f5f1e8]/94 hover:bg-white text-[#182430] shadow-[0_4px_14px_rgba(8,14,22,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {currentPage === 0 ? 'Open Album' : 'Close Album'}
          </button>
        </div>
      </header>

      {/* Main Stage: Realistic Flipbook */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-6 overflow-hidden">
        <div
          className="book-stage-shadow transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: bookCenterShift,
            width: geometry.isPortrait ? geometry.pageWidth : geometry.pageWidth * 2,
            height: geometry.pageHeight,
          }}
        >
          <HTMLFlipBook
            key={bookKey}
            ref={flipBookRef}
            width={geometry.pageWidth}
            height={geometry.pageHeight}
            size="fixed"
            minWidth={260}
            maxWidth={540}
            minHeight={350}
            maxHeight={680}
            drawShadow={true}
            flippingTime={880}
            usePortrait={geometry.isPortrait}
            startZIndex={10}
            autoSize={true}
            maxShadowOpacity={0.48}
            showCover={true}
            mobileScrollSupport={true}
            clickEventForward={true}
            useMouseEvents={true}
            swipeDistance={28}
            showPageCorners={true}
            disableFlipByClick={false}
            startPage={currentPageRef.current}
            renderOnlyPageLengthChange={true}
            onFlip={handleFlip}
            className="mx-auto"
          >
            {pages}
          </HTMLFlipBook>
        </div>

        {/* Quiet interaction hint below cover on first arrival */}
        {currentPage === 0 && (
          <p className="mt-4 text-[11px] tracking-[0.04em] text-[#e7eef5]/78 drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)] text-center">
            Drag a page corner or use arrow keys to turn pages
          </p>
        )}
      </main>

      {/* Compact Bottom Controls Strip */}
      <footer className="relative z-20 shrink-0 px-4 sm:px-8 pb-4 pt-2 flex items-center justify-center">
        <div className="w-full max-w-4xl flex items-center justify-between gap-2 sm:gap-5 px-3 sm:px-5 py-2 bg-[#121c27]/72 backdrop-blur-md border border-white/14 text-[#f1ede5] shadow-[0_10px_28px_rgba(6,12,18,0.4)]">
          {/* Previous */}
          <button
            type="button"
            onClick={goPrev}
            disabled={currentPage === 0}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs text-[#f0ede6] hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-white"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {/* Center spread indicator + quick chapter jumps */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <span
              className="text-[11px] text-[#dce5ee] whitespace-nowrap shrink-0"
              style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
            >
              {spreadLabel}
            </span>

            <div className="hidden md:flex items-center gap-1.5" aria-label="Jump to chapter">
              {jumpStops.map((stop) => {
                const isActive =
                  stop.page === 0
                    ? currentPage === 0
                    : stop.page === 13
                    ? currentPage >= 13
                    : currentPage === stop.page || currentPage === stop.page + 1;
                return (
                  <button
                    key={stop.label}
                    type="button"
                    onClick={() => jumpToPage(stop.page)}
                    title={stop.label}
                    aria-label={`Jump to ${stop.label}`}
                    className={`h-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'w-6 bg-[#f3efe7]'
                        : 'w-2 bg-white/32 hover:bg-white/62'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Right actions: Motion toggle & Next */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCloudsPaused((prev) => !prev)}
              aria-label={cloudsPaused ? 'Play cloud animation' : 'Pause cloud animation'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-[#d7e1ea] hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
            >
              {cloudsPaused ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Play sky</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Pause sky</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={currentPage >= totalPages - 1}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs text-[#f0ede6] hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-white"
              aria-label="Next page"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Modals & Drawers */}
      <ContentsDrawer
        open={contentsOpen}
        album={album}
        currentPage={currentPage}
        onJumpToPage={jumpToPage}
        onOpenGallery={() => setGalleryOpen(true)}
        onOpenEditor={() => setEditorOpen(true)}
        onClose={() => setContentsOpen(false)}
      />

      <PlatesGalleryModal
        open={galleryOpen}
        chapters={album.chapters}
        onOpenPlate={(chapter) => setLightboxChapter(chapter)}
        onJumpToChapter={(idx) => jumpToPage(3 + idx * 2)}
        onClose={() => setGalleryOpen(false)}
      />

      <EditAlbumModal
        open={editorOpen}
        album={album}
        initialChapterIndex={activeChapterIndex}
        onSave={handleSaveAlbum}
        onReset={handleResetAlbum}
        onClose={() => setEditorOpen(false)}
      />

      <PhotoLightbox
        chapter={lightboxChapter}
        chapters={album.chapters}
        onSelectChapter={setLightboxChapter}
        onClose={() => setLightboxChapter(null)}
      />
    </div>
  );
}
