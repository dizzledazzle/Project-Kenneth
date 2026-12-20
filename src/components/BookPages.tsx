import React, { createContext, useContext, useEffect, useState } from 'react';
import { Maximize2, Mountain } from 'lucide-react';
import { BOOK_META, CHAPTERS, type ComicPageEntry } from '../data/storyData';

/**
 * Shared context so individual comic pages can lazily load nearby spreads
 * without changing the HTMLFlipBook children array reference on every flip.
 */
export const VisiblePageContext = createContext<number>(0);

/* Simple embossed crest mark for cover & endpapers */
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
    <circle cx="42" cy="8" r="2.2" fill="#9f2a2b" opacity="0.88" />
    <line x1="12" y1="36.5" x2="52" y2="36.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
  </svg>
);

/* Front Hard Cover */
export const CoverPage = React.forwardRef<HTMLDivElement>((_, ref) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      ref={ref}
      data-density="hard"
      className="album-page linen-cover relative w-full h-full flex flex-col justify-between p-6 sm:p-8 text-[#f0ebe1] shadow-inner"
    >
      {/* Subtle debossed frame */}
      <div className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#d6dee6]/18" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/45 via-white/8 to-transparent" />

      <div className="relative z-10 text-center pt-1">
        <p
          className="text-[9.5px] sm:text-[10px] tracking-[0.2em] text-[#c8d4de]/80"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {BOOK_META.editionLine}
        </p>
      </div>

      {/* Centered framed preview plate from Page 1 */}
      <div className="relative z-10 flex flex-col items-center my-auto py-2">
        <div className="relative w-[68%] max-w-[265px] aspect-[595/842] p-1.5 bg-[#efe9dc] shadow-[0_16px_34px_rgba(0,0,0,0.52)] border border-white/25 overflow-hidden">
          {imgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#232f3c] text-[#dcd6c8] gap-2 p-4">
              <Mountain className="w-8 h-8 opacity-65" />
              <span className="text-xs text-center" style={{ fontFamily: 'var(--font-display)' }}>
                {BOOK_META.title}
              </span>
            </div>
          ) : (
            <img
              src={BOOK_META.coverArtworkUrl}
              alt="The Mountain Keeper cover illustration preview"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top"
              draggable={false}
            />
          )}
        </div>

        <h1
          className="mt-4 sm:mt-5 text-[clamp(1.75rem,2.7vw,2.4rem)] leading-[1.04] font-normal tracking-[-0.01em] text-[#f5f0e6] text-center"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          {BOOK_META.title}
        </h1>
        <p className="mt-1.5 text-[12.5px] sm:text-[13.5px] text-[#cfd7df]/88 italic text-center">
          {BOOK_META.subtitle}
        </p>
      </div>

      <div className="relative z-10 text-center pb-1">
        <div className="mx-auto mb-2.5 flex items-center justify-center gap-2">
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
});
CoverPage.displayName = 'CoverPage';

/* Inside Front Cover (Endpaper & Chapter Overview) */
export const FrontEndpaperPage = React.forwardRef<HTMLDivElement>((_, ref) => (
  <div
    ref={ref}
    data-density="soft"
    className="album-page endpaper-surface relative w-full h-full flex flex-col justify-between p-7 sm:p-10 text-[#dde4ea]"
  >
    <div className="pointer-events-none absolute inset-0 paper-gutter-left opacity-45" />

    <div className="relative z-10 pt-2 text-center">
      <RidgeCrestSvg className="w-12 h-8 mx-auto text-[#cdd8e2]/65 mb-3" />
      <h2
        className="text-[24px] sm:text-[28px] leading-tight font-normal text-[#f2eee7]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {BOOK_META.title}
      </h2>
      <p className="mt-1 text-[12px] italic text-[#c4d0da]/85">
        {BOOK_META.subtitle} · by {BOOK_META.author}
      </p>
    </div>

    <div className="relative z-10 my-auto py-4 space-y-3 border-y border-white/12">
      {CHAPTERS.map((ch) => (
        <div key={ch.id} className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <div
              className="text-[16px] text-[#edf0f2] leading-snug"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {ch.title} — {ch.subtitle}
            </div>
            <p className="text-[10.5px] leading-[1.45] text-[#adbccb] mt-0.5 line-clamp-2">
              {ch.synopsis}
            </p>
          </div>
          <span
            className="text-[10px] text-[#9eb0c0] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
          >
            p.{ch.startPdfPage}–{ch.endPdfPage}
          </span>
        </div>
      ))}
    </div>

    <div className="relative z-10 text-center pb-1">
      <p className="text-[11px] italic leading-[1.55] text-[#c3ced8]/80 max-w-[34ch] mx-auto">
        {BOOK_META.dedication}
      </p>
    </div>
  </div>
));
FrontEndpaperPage.displayName = 'FrontEndpaperPage';

/* Individual Graphic Novel Comic Page (lazily loaded within ±5 pages of current spread) */
interface ComicPageProps {
  entry: ComicPageEntry;
  onZoomPage: (entry: ComicPageEntry) => void;
}

export const ComicPage = React.forwardRef<HTMLDivElement, ComicPageProps>(
  ({ entry, onZoomPage }, ref) => {
    const visibleIndex = useContext(VisiblePageContext);
    const shouldActivate = Math.abs(entry.bookIndex - visibleIndex) <= 5;
    const [hasActivated, setHasActivated] = useState(() => shouldActivate);
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
      if (shouldActivate && !hasActivated) {
        setHasActivated(true);
      }
    }, [shouldActivate, hasActivated]);

    const isLeftPage = entry.bookIndex % 2 === 1;

    const handleZoomClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      event.preventDefault();
      onZoomPage(entry);
    };

    return (
      <div
        ref={ref}
        data-density="soft"
        className="album-page relative w-full h-full bg-[#f1ede0] group"
      >
        {/* Inner paper shadow near spine gutter */}
        <div
          className={`pointer-events-none absolute inset-0 z-10 ${
            isLeftPage ? 'paper-gutter-left' : 'paper-gutter-right'
          } opacity-75`}
        />

        {/* Subtle placeholder while loading or before entering preload window */}
        {(!hasActivated || (!loaded && !failed)) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#f1ede0] text-[#4c565e]">
            <Mountain className="w-6 h-6 opacity-35" strokeWidth={1.3} />
            <span
              className="text-[11px] opacity-65"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {entry.chapter.title} · Page {entry.chapterPage}
            </span>
          </div>
        )}

        {hasActivated && !failed && (
          <img
            src={entry.imageUrl}
            alt={`${BOOK_META.title} — ${entry.chapter.title}, Page ${entry.chapterPage}`}
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`w-full h-full object-contain bg-[#f1ede0] transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
            draggable={false}
          />
        )}

        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#f1ede0] text-[#3a434c] p-6 text-center">
            <Mountain className="w-7 h-7 opacity-45" strokeWidth={1.3} />
            <span className="text-sm" style={{ fontFamily: 'var(--font-display)' }}>
              {entry.chapter.title} · Page {entry.chapterPage}
            </span>
            <span className="text-[11px] opacity-65">Unable to load page image</span>
          </div>
        )}

        {/* Quiet corner zoom affordance */}
        <button
          type="button"
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={handleZoomClick}
          aria-label={`Zoom ${entry.chapter.title} page ${entry.chapterPage}`}
          className={`absolute bottom-2.5 ${
            isLeftPage ? 'left-2.5' : 'right-2.5'
          } z-20 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-medium text-[#f5f2eb] bg-[#14202c]/68 hover:bg-[#14202c]/92 backdrop-blur-xs border border-white/15 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer`}
        >
          <Maximize2 className="w-3 h-3" strokeWidth={1.8} />
          <span>Zoom</span>
        </button>
      </div>
    );
  }
);
ComicPage.displayName = 'ComicPage';

/* Inside Back Cover (Endpaper) */
export const BackEndpaperPage = React.forwardRef<HTMLDivElement>((_, ref) => (
  <div
    ref={ref}
    data-density="soft"
    className="album-page endpaper-surface relative w-full h-full flex flex-col items-center justify-center p-9 text-center text-[#dce3e9]"
  >
    <div className="pointer-events-none absolute inset-0 paper-gutter-right opacity-45" />
    <div className="relative z-10 max-w-[26ch]">
      <RidgeCrestSvg className="w-12 h-8 mx-auto text-[#cdd8e2]/60 mb-5" />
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
));
BackEndpaperPage.displayName = 'BackEndpaperPage';

/* Back Hard Cover */
export const BackCoverPage = React.forwardRef<HTMLDivElement>((_, ref) => (
  <div
    ref={ref}
    data-density="hard"
    className="album-page linen-cover relative w-full h-full flex flex-col items-center justify-between p-8 sm:p-11 text-center text-[#dce3e9]"
  >
    <div className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#d6dee6]/16" />
    <div className="pointer-events-none absolute inset-y-0 right-0 w-3.5 bg-gradient-to-l from-black/45 via-white/8 to-transparent" />

    <div className="relative z-10 pt-2">
      <span
        className="text-[10px] tracking-[0.18em] text-[#b9c6d2]/65"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        {BOOK_META.title}
      </span>
    </div>

    <div className="relative z-10 max-w-[30ch] flex flex-col items-center">
      <RidgeCrestSvg className="w-12 h-8 text-[#d4dde5]/65 mb-6" />
      <p className="text-[13px] leading-[1.72] text-[#dce3e9]/85 italic">
        {BOOK_META.dedication}
      </p>
      <div className="mt-7 w-10 h-px bg-[#d6dee6]/26" />
      <p
        className="mt-4 text-[12px] text-[#c3ced8]/80"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Written & illustrated by {BOOK_META.author}
      </p>
    </div>

    <div className="relative z-10 pb-2">
      <p
        className="text-[10px] tracking-[0.16em] text-[#b9c6d2]/60"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        Chapters 1–4 Complete
      </p>
    </div>
  </div>
));
BackCoverPage.displayName = 'BackCoverPage';
