import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Mountain } from 'lucide-react';
import {
  BOOK_META,
  CHAPTERS,
  getPageEntryByBookIndex,
  type ComicPageEntry,
} from '../data/storyData';

interface ComicFlipBookProps {
  currentSpread: number; // 0 = Cover closed, 1 = [1|2], ..., 49 = [97|98], 50 = Back cover closed
  totalBookPages: number;
  pageWidth: number;
  pageHeight: number;
  isPortrait: boolean;
  currentPortraitPage: number; // 0..99
  motionPaused: boolean;
  onSpreadChange: (spreadIndex: number) => void;
  onPortraitPageChange: (pageIndex: number) => void;
  onZoomPage: (entry: ComicPageEntry) => void;
}

const TOTAL_LEAVES = 50; // 100 pages / 2 sides per leaf: Leaf k has front = 2k, back = 2k+1

/* Embossed crest mark with ruby ring dot */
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
    <circle cx="42" cy="8" r="2.3" fill="#9f2a2b" opacity="0.92" />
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

/* Forged dark-iron corner guard bracket for grimoire covers */
const IronCornerGuard: React.FC<{
  position: 'tl' | 'tr' | 'bl' | 'br';
}> = ({ position }) => {
  const rotation =
    position === 'tl'
      ? ''
      : position === 'tr'
      ? 'scale-x-[-1]'
      : position === 'bl'
      ? 'scale-y-[-1]'
      : 'scale-[-1]';

  const anchor =
    position === 'tl'
      ? 'top-0 left-0'
      : position === 'tr'
      ? 'top-0 right-0'
      : position === 'bl'
      ? 'bottom-0 left-0'
      : 'bottom-0 right-0';

  return (
    <div
      className={`pointer-events-none absolute ${anchor} z-20 w-10 h-10 sm:w-12 sm:h-12 ${rotation}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="w-full h-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
        <defs>
          <linearGradient id={`iron-grad-${position}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#586068" />
            <stop offset="38%" stopColor="#2f353c" />
            <stop offset="76%" stopColor="#1c2026" />
            <stop offset="100%" stopColor="#434a52" />
          </linearGradient>
        </defs>
        {/* Forged L-bracket shape with ornamental scalloped corner */}
        <path
          d="M0,0 L46,0 L46,8 L18,8 C12,8 8,12 8,18 L8,46 L0,46 Z"
          fill={`url(#iron-grad-${position})`}
          stroke="#101317"
          strokeWidth="0.9"
        />
        <path
          d="M2,2 L44,2 L44,6.2 L17,6.2 C10.5,6.2 6.2,10.5 6.2,17 L6.2,44 L2,44 Z"
          fill="none"
          stroke="rgba(220,228,236,0.18)"
          strokeWidth="0.7"
        />
        {/* Decorative iron corner fan */}
        <path
          d="M2,2 L16,2 C13,9 9,13 2,16 Z"
          fill={`url(#iron-grad-${position})`}
          stroke="rgba(210,220,230,0.16)"
          strokeWidth="0.6"
        />
        {/* Rivets */}
        <circle cx="8" cy="8" r="1.9" fill="#8b949e" stroke="#111418" strokeWidth="0.7" />
        <circle cx="38" cy="4" r="1.6" fill="#7c858f" stroke="#111418" strokeWidth="0.6" />
        <circle cx="4" cy="38" r="1.6" fill="#7c858f" stroke="#111418" strokeWidth="0.6" />
      </svg>
    </div>
  );
};

/* Raised iron spine ribs & leather hinge bands along cover edge */
const IronSpineBands: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <div
    className={`pointer-events-none absolute inset-y-0 ${
      side === 'left' ? 'left-0' : 'right-0'
    } z-20 w-5 sm:w-6 flex flex-col justify-between py-[14%]`}
    aria-hidden="true"
  >
    {[0, 1, 2, 3].map((idx) => (
      <div
        key={idx}
        className={`relative h-4 sm:h-[18px] w-full iron-metal flex items-center ${
          side === 'left'
            ? 'justify-end pr-1 rounded-r-[3px] border-r border-black/70'
            : 'justify-start pl-1 rounded-l-[3px] border-l border-black/70'
        }`}
      >
        <span className="iron-rivet" />
      </div>
    ))}
  </div>
);

/* Antique tarnished brass clasp resting on closed front cover right fore-edge */
const AntiqueBrassClasp: React.FC<{
  latched: boolean;
  foreEdgeWidth?: number;
  onClick: (e: React.MouseEvent) => void;
}> = ({ latched, foreEdgeWidth = 18, onClick }) => (
  <button
    type="button"
    data-no-flip="true"
    onClick={onClick}
    onPointerDown={(e) => e.stopPropagation()}
    aria-label="Unlatch brass clasp and open book"
    className="absolute top-1/2 -translate-y-1/2 z-[260] flex items-center cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.24,0.72,0.28,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9b872]"
    style={{
      right: -(foreEdgeWidth + 2),
      transform: latched
        ? 'translate3d(0, -50%, 0) rotateY(0deg)'
        : 'translate3d(26px, -50%, 0) rotateY(-68deg)',
      opacity: latched ? 1 : 0,
      pointerEvents: latched ? 'auto' : 'none',
      transformOrigin: 'right center',
    }}
  >
    {/* Leather-edge brass strap latch plate */}
    <div className="relative flex items-center">
      <div className="antique-brass-plate w-12 sm:w-14 h-11 sm:h-12 rounded-l-[6px] border border-[#3e2b10]/85 flex flex-col justify-between py-2 pl-2 pr-1">
        <div className="flex items-center justify-between w-5">
          <span className="brass-rivet" />
        </div>
        <div className="w-7 h-[2px] rounded-full bg-[#3f2c11]/55" />
        <div className="flex items-center justify-between w-5">
          <span className="brass-rivet" />
        </div>
      </div>

      {/* Hinged wrap-around fore-edge catch bar */}
      <div className="antique-brass w-4 sm:w-[18px] h-14 sm:h-16 rounded-r-[4px] border-y border-r border-[#33230c]/85 flex flex-col items-center justify-center gap-2 -ml-[1px]">
        <span className="w-[2px] h-6 rounded-full bg-[#f4dc9e]/42" />
        <span className="brass-rivet" />
      </div>

      {/* Decorative keyhole / clasp pin */}
      <span
        className="pointer-events-none absolute left-[22px] sm:left-[26px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#f2d99a] via-[#9e7a3a] to-[#3f2c11] border border-[#2a1d0a] shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      />
    </div>
  </button>
);

/* Frayed crimson silk ribbon bookmark trailing beneath the bottom edge */
const CrimsonRibbonBookmark: React.FC<{
  visible: boolean;
  offsetX: number;
  paused: boolean;
}> = ({ visible, offsetX, paused }) => {
  if (!visible) return null;

  return (
    <div
      className={`pointer-events-none absolute bottom-[-28px] sm:bottom-[-34px] z-[15] ${
        paused ? 'clouds-paused' : ''
      }`}
      style={{
        left: offsetX,
        transform: 'translateX(-50%)',
        transition: 'left 620ms cubic-bezier(0.24, 0.72, 0.28, 1)',
      }}
      aria-hidden="true"
    >
      <div
        className="relative w-[14px] sm:w-[16px] h-[36px] sm:h-[42px] crimson-ribbon"
        style={{
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
        }}
      >
        {/* Subtle vertical woven silk highlight */}
        <div
          className="absolute inset-y-0 left-[38%] w-[2px] opacity-30"
          style={{ background: 'linear-gradient(180deg, #f2b7b1 0%, transparent 100%)' }}
        />
      </div>
      {/* Tiny delicate frayed silk threads hanging from tips */}
      <svg
        viewBox="0 0 16 10"
        className="absolute bottom-[-7px] left-0 w-full h-[9px] opacity-80"
        aria-hidden="true"
      >
        <line x1="1.2" y1="0" x2="0.6" y2="8.5" stroke="#6f1a20" strokeWidth="0.7" />
        <line x1="2.8" y1="0" x2="3.5" y2="5.5" stroke="#8e2830" strokeWidth="0.6" />
        <line x1="13.2" y1="0" x2="12.4" y2="6" stroke="#8e2830" strokeWidth="0.6" />
        <line x1="14.9" y1="0" x2="15.5" y2="8.5" stroke="#6f1a20" strokeWidth="0.7" />
      </svg>
    </div>
  );
};

/* Delicate sparse foxing specks strictly around the outer margins (zero text clutter) */
const FoxingOverlay: React.FC<{ seed: number }> = ({ seed }) => {
  const dots = useMemo(() => {
    // Deterministic lightweight speck positions along outer perimeter margins only
    const s = (seed + 1) * 37;
    const rand = (n: number) => ((Math.sin(s + n * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const list: { cx: number; cy: number; r: number; o: number }[] = [];
    for (let i = 0; i < 18; i += 1) {
      const edge = i % 4;
      let cx = 50;
      let cy = 50;
      if (edge === 0) {
        // top margin
        cx = 4 + rand(i * 3) * 92;
        cy = 1.2 + rand(i * 3 + 1) * 5.2;
      } else if (edge === 1) {
        // bottom margin
        cx = 4 + rand(i * 3) * 92;
        cy = 93 + rand(i * 3 + 1) * 5.8;
      } else if (edge === 2) {
        // left margin
        cx = 1 + rand(i * 3) * 4.5;
        cy = 6 + rand(i * 3 + 1) * 88;
      } else {
        // right margin
        cx = 94.5 + rand(i * 3) * 4.5;
        cy = 6 + rand(i * 3 + 1) * 88;
      }
      list.push({
        cx,
        cy,
        r: 0.25 + rand(i * 3 + 2) * 0.65,
        o: 0.14 + rand(i * 5) * 0.22,
      });
    }
    return list;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-[12] w-full h-full"
      aria-hidden="true"
    >
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="#7d562d" opacity={d.o} />
      ))}
    </svg>
  );
};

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

  // 0: Front Hard Cover — Weathered Dark Slate Grimoire with Iron Trim
  if (bookIndex === 0) {
    return (
      <div className="grimoire-cover relative w-full h-full flex flex-col justify-between p-6 sm:p-8 text-[#eee7d8] select-none overflow-hidden">
        {/* Iron hardware corners & spine bands */}
        <IronCornerGuard position="tl" />
        <IronCornerGuard position="tr" />
        <IronCornerGuard position="bl" />
        <IronCornerGuard position="br" />
        <IronSpineBands side="left" />

        {/* Subtle recessed outer blind-tooled frame */}
        <div className="pointer-events-none absolute inset-[18px] sm:inset-[22px] border border-[#b79a61]/26" />
        <div className="pointer-events-none absolute inset-[22px] sm:inset-[27px] border border-white/8" />

        {/* Deep crease shadow along hinge */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/62 via-black/18 to-transparent" />

        <div className="relative z-10 text-center pt-1.5">
          <p
            className="text-[9px] sm:text-[9.5px] tracking-[0.22em] text-[#c7b590]/82"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {BOOK_META.editionLine}
          </p>
        </div>

        {/* Tipped-in aged portrait plate */}
        <div className="relative z-10 flex flex-col items-center my-auto py-2">
          <div className="relative w-[62%] max-w-[248px] aspect-[595/842] p-1.5 bg-[#e6dcc6] shadow-[0_14px_32px_rgba(0,0,0,0.62)] border border-[#6e5a3b]/65 overflow-hidden">
            <img
              src={BOOK_META.coverArtworkUrl}
              alt="The Mountain Keeper cover illustration"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top sepia-[0.14] contrast-[1.03]"
              draggable={false}
            />
            <div className="pointer-events-none absolute inset-0 page-sepia-vignette" />
          </div>

          <h1
            className="mt-4 text-[clamp(1.6rem,2.4vw,2.2rem)] leading-[1.04] font-normal tracking-[0.01em] text-[#e7d6b0] text-center grimoire-title-emboss"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            {BOOK_META.title}
          </h1>
          <p className="mt-1 text-[12px] sm:text-[13px] text-[#c8c0af]/86 italic text-center">
            {BOOK_META.subtitle}
          </p>
        </div>

        <div className="relative z-10 text-center pb-1">
          <div className="mx-auto mb-2 flex items-center justify-center gap-2">
            <span className="w-8 h-px bg-[#b79a61]/42" />
            <span
              className="w-2 h-2 rounded-full bg-[#9c2828] shadow-[0_0_8px_rgba(180,45,45,0.5)]"
              aria-hidden="true"
            />
            <span className="w-8 h-px bg-[#b79a61]/42" />
          </div>
          <p
            className="text-[12.5px] tracking-[0.08em] text-[#e0d3b6]/92 grimoire-title-emboss"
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
      <div className="grimoire-endpaper relative w-full h-full flex flex-col justify-between p-6 sm:p-9 text-[#dfd8c9] select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-0 paper-gutter-left opacity-65" />
        <div className="pointer-events-none absolute inset-3.5 border border-[#b79a61]/18" />

        <div className="relative z-10 pt-1 text-center">
          <RidgeCrestSvg className="w-11 h-7 mx-auto text-[#c8b389]/72 mb-2.5" />
          <h2
            className="text-[22px] sm:text-[26px] leading-tight font-normal text-[#eee5d2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {BOOK_META.title}
          </h2>
          <p className="mt-1 text-[11.5px] italic text-[#c4bcae]/85">
            {BOOK_META.subtitle} · by {BOOK_META.author}
          </p>
        </div>

        <div className="relative z-10 my-auto py-3.5 space-y-2.5 border-y border-[#b79a61]/22">
          {CHAPTERS.map((ch) => (
            <div key={ch.id} className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <div
                  className="text-[15px] sm:text-[16px] text-[#ede5d4] leading-snug"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {ch.title} — {ch.subtitle}
                </div>
                <p className="text-[10px] sm:text-[10.5px] leading-[1.42] text-[#b4aca0] mt-0.5 line-clamp-2">
                  {ch.synopsis}
                </p>
              </div>
              <span
                className="text-[9.5px] text-[#b8a786] whitespace-nowrap shrink-0"
                style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
              >
                p.{ch.startPdfPage}–{ch.endPdfPage}
              </span>
            </div>
          ))}
        </div>

        <div className="relative z-10 text-center pb-0.5">
          <p className="text-[10.5px] sm:text-[11px] italic leading-[1.52] text-[#c5bca8]/82 max-w-[34ch] mx-auto">
            {BOOK_META.dedication}
          </p>
        </div>
      </div>
    );
  }

  // 98: Inside Back Cover Endpaper
  if (bookIndex === 98) {
    return (
      <div className="grimoire-endpaper relative w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#dfd8c9] select-none overflow-hidden">
        <div className="pointer-events-none absolute inset-0 paper-gutter-right opacity-65" />
        <div className="pointer-events-none absolute inset-3.5 border border-[#b79a61]/18" />
        <div className="relative z-10 max-w-[26ch]">
          <RidgeCrestSvg className="w-12 h-8 mx-auto text-[#c8b389]/70 mb-5" />
          <p
            className="text-[22px] font-normal text-[#eee5d2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            End of Chapter 4
          </p>
          <div className="mx-auto my-4 w-8 h-px bg-[#b79a61]/35" />
          <p className="text-[12.5px] italic leading-[1.68] text-[#cbc2b2]/88">
            “To save time, I’ll simply move the mountain, from Europe to North America.”
          </p>
          <p
            className="mt-5 text-[10px] tracking-[0.14em] text-[#b4a485]/80"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            96 Illustrated Pages · Chapters 1–4
          </p>
        </div>
      </div>
    );
  }

  // 99: Back Hard Cover — Weathered Dark Slate Grimoire with Iron Trim
  if (bookIndex === 99) {
    return (
      <div className="grimoire-cover relative w-full h-full flex flex-col items-center justify-between p-8 sm:p-11 text-center text-[#dfd8c9] select-none overflow-hidden">
        <IronCornerGuard position="tl" />
        <IronCornerGuard position="tr" />
        <IronCornerGuard position="bl" />
        <IronCornerGuard position="br" />
        <IronSpineBands side="right" />

        <div className="pointer-events-none absolute inset-[18px] sm:inset-[22px] border border-[#b79a61]/24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-black/62 via-black/18 to-transparent" />

        <span
          className="relative z-10 text-[10px] tracking-[0.18em] text-[#c7b590]/70 pt-2"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {BOOK_META.title}
        </span>

        <div className="relative z-10 max-w-[29ch] flex flex-col items-center">
          <RidgeCrestSvg className="w-12 h-8 text-[#c9b58b]/72 mb-5" />
          <p className="text-[12.5px] leading-[1.72] text-[#dfd7c8]/86 italic">
            {BOOK_META.dedication}
          </p>
          <div className="mt-6 w-10 h-px bg-[#b79a61]/36" />
          <p
            className="mt-4 text-[12px] text-[#d8ccb1]/84 grimoire-title-emboss"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Written & illustrated by {BOOK_META.author}
          </p>
        </div>

        <span
          className="relative z-10 text-[10px] tracking-[0.16em] text-[#b8aa90]/68 pb-2"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Chapters 1–4 Complete
        </span>
      </div>
    );
  }

  // 2..97: Graphic Novel Story Page with subtle sepia vignette & foxed edges
  const entry = getPageEntryByBookIndex(bookIndex);
  if (!entry) return <div className="w-full h-full bg-[#efe8d7]" />;

  return (
    <div className="relative w-full h-full bg-[#efe8d7] group select-none overflow-hidden">
      {/* Subtle spine gutter shading */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 ${
          side === 'left' ? 'paper-gutter-left' : 'paper-gutter-right'
        } opacity-90`}
      />

      {/* Subtle aged sepia edge vignette (non-destructive multiply blend) */}
      <div className="pointer-events-none absolute inset-0 z-[11] page-sepia-vignette" />

      {/* Sparse delicate foxing specks strictly around margins */}
      <FoxingOverlay seed={entry.pdfPage} />

      {imgState === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#efe8d7] text-[#554a3a]">
          <Mountain className="w-6 h-6 opacity-35" strokeWidth={1.3} />
          <span className="text-[11px] opacity-65" style={{ fontFamily: 'var(--font-display)' }}>
            {entry.chapter.title} · Page {entry.chapterPage}
          </span>
        </div>
      )}

      {imgState === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#efe8d7] text-[#3f362b] p-6 text-center">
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
          className={`w-full h-full object-contain bg-[#efe8d7] transition-opacity duration-200 sepia-[0.06] contrast-[1.02] ${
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
        } z-20 inline-flex items-center gap-1 px-2 py-1 text-[10px] font-medium text-[#f4efe3] bg-[#181e25]/76 hover:bg-[#181e25]/95 backdrop-blur-xs border border-[#b79a61]/30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer`}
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
  motionPaused,
  onSpreadChange,
  onPortraitPageChange,
  onZoomPage,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);

  const [dragLeaf, setDragLeaf] = useState<{
    leafIndex: number;
    direction: 'next' | 'prev';
    progress: number;
  } | null>(null);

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

  // Track clicked/keyboard turning leaf so it stays elevated cleanly on top during its 680ms flip
  const prevSpreadRef = useRef(currentSpread);
  const [turningLeaf, setTurningLeaf] = useState<number | null>(null);

  useLayoutEffect(() => {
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

  usePrefetchNearby(isPortrait ? currentPortraitPage : currentSpread * 2);

  useEffect(() => {
    if (!portraitFlip) return;
    const t = window.setTimeout(() => setPortraitFlip(null), 460);
    return () => window.clearTimeout(t);
  }, [portraitFlip]);

  // Landscape leaf window: mount only leaves near current spread
  const activeLeaves = useMemo(() => {
    const start = Math.max(0, currentSpread - 3);
    const end = Math.min(TOTAL_LEAVES - 1, currentSpread + 2);
    const list: number[] = [];
    for (let i = start; i <= end; i += 1) list.push(i);
    return list;
  }, [currentSpread]);

  // Dynamic gilded page-edge thickness representing real 96-page paper stack
  const leftEdgeWidth = useMemo(() => {
    if (currentSpread <= 0) return 0;
    return Math.max(4, Math.min(18, Math.round((currentSpread / TOTAL_LEAVES) * 18)));
  }, [currentSpread]);

  const rightEdgeWidth = useMemo(() => {
    if (currentSpread >= TOTAL_LEAVES) return 0;
    return Math.max(4, Math.min(18, Math.round(((TOTAL_LEAVES - currentSpread) / TOTAL_LEAVES) * 18)));
  }, [currentSpread]);

  // Horizontal centering when closed on front cover (0) or back cover (50)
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

  // Smoothly project outer board backing edges during front/back cover drags
  const backingLeft = useMemo(() => {
    if (dragLeaf?.leafIndex === 0) {
      const angleRad =
        dragLeaf.direction === 'next'
          ? -Math.PI * dragLeaf.progress
          : -Math.PI * (1 - dragLeaf.progress);
      const leftProj = Math.max(0, -Math.cos(angleRad));
      return Math.round((pageWidth - 3) * (1 - leftProj) - 6 * leftProj);
    }
    return currentSpread === 0 ? pageWidth - 3 : -6;
  }, [currentSpread, dragLeaf, pageWidth]);

  const backingRight = useMemo(() => {
    if (dragLeaf?.leafIndex === TOTAL_LEAVES - 1) {
      const angleRad =
        dragLeaf.direction === 'next'
          ? -Math.PI * dragLeaf.progress
          : -Math.PI * (1 - dragLeaf.progress);
      const rightProj = Math.max(0, Math.cos(angleRad));
      return Math.round((pageWidth - 3) * (1 - rightProj) - 6 * rightProj);
    }
    return currentSpread === TOTAL_LEAVES ? pageWidth - 3 : -6;
  }, [currentSpread, dragLeaf, pageWidth]);

  // Pointer drag handlers for 1:1 physical leaf peeling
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
      const raw = start.direction === 'next' ? -dx / dragSpan : dx / dragSpan;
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
      const velocity = Math.abs(dx) / elapsed;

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

  // Portrait single-page view with brass clasp on cover & crimson ribbon
  if (isPortrait) {
    const dragRotate = portraitDrag ? Math.max(-42, Math.min(42, portraitDrag.dx * 0.16)) : 0;
    const isCoverClosed = currentPortraitPage === 0;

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
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: '0 28px 58px rgba(4, 8, 16, 0.65), 0 8px 18px rgba(4, 8, 16, 0.42)',
          }}
        />

        {/* Weathered gilded fore-edge thickness on portrait view */}
        {currentPortraitPage < totalBookPages - 1 && (
          <div
            className="pointer-events-none absolute top-[4px] bottom-[4px] gilded-edge-right"
            style={{ right: -8, width: 8 }}
          />
        )}

        {/* Crimson silk ribbon peeking from bottom */}
        <CrimsonRibbonBookmark
          visible={true}
          offsetX={isCoverClosed ? pageWidth * 0.72 : pageWidth * 0.24}
          paused={motionPaused}
        />

        {/* Brass clasp when closed on cover */}
        <AntiqueBrassClasp
          latched={isCoverClosed}
          foreEdgeWidth={8}
          onClick={(e) => {
            e.stopPropagation();
            setPortraitFlip({ from: 0, to: 1, direction: 'next' });
            onPortraitPageChange(1);
          }}
        />

        {/* Current page */}
        <div
          className="absolute inset-0 overflow-hidden bg-[#efe8d7]"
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
            className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#efe8d7] ${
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

  // Landscape two-page realistic 3D antique grimoire
  const spreadWidth = pageWidth * 2;
  const isClosedFront = currentSpread === 0 && !dragLeaf;
  const isClosedBack = currentSpread === TOTAL_LEAVES && !dragLeaf;
  const claspLatched = currentSpread === 0 && !dragLeaf;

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
          transition: dragLeaf ? 'none' : 'transform 620ms cubic-bezier(0.24, 0.72, 0.28, 1)',
        }}
      >
        {/* Dark slate leather board backing peeking 4px beyond the paper block */}
        <div
          className="pointer-events-none absolute top-[-5px] bottom-[-5px] bg-[#191f26] border border-[#3a4149]/55"
          style={{
            left: backingLeft,
            right: backingRight,
            transition: dragLeaf
              ? 'none'
              : 'left 620ms cubic-bezier(0.24, 0.72, 0.28, 1), right 620ms cubic-bezier(0.24, 0.72, 0.28, 1)',
            boxShadow:
              '0 34px 72px rgba(4, 8, 16, 0.7), 0 12px 26px rgba(4, 8, 16, 0.48)',
          }}
        />

        {/* Weathered gilded left page-edge thickness (grows as you read forward) */}
        {leftEdgeWidth > 0 && !isClosedFront && backingLeft <= -2 && (
          <div
            className="pointer-events-none absolute top-[2px] bottom-[2px] gilded-edge-left transition-[width] duration-300"
            style={{
              left: -leftEdgeWidth,
              width: leftEdgeWidth,
            }}
          />
        )}

        {/* Weathered gilded right page-edge thickness (shrinks as you read forward) */}
        {rightEdgeWidth > 0 && !isClosedBack && backingRight <= -2 && (
          <div
            className="pointer-events-none absolute top-[2px] bottom-[2px] gilded-edge-right transition-[width] duration-300"
            style={{
              right: -rightEdgeWidth,
              width: rightEdgeWidth,
            }}
          />
        )}

        {/* Frayed crimson silk ribbon bookmark hanging from the spine / cover bottom */}
        <CrimsonRibbonBookmark
          visible={true}
          offsetX={isClosedFront ? pageWidth + pageWidth * 0.72 : pageWidth + 14}
          paused={motionPaused}
        />

        {/* Antique brass clasp mounted on closed front cover right fore-edge */}
        <AntiqueBrassClasp
          latched={claspLatched}
          foreEdgeWidth={18}
          onClick={(e) => {
            e.stopPropagation();
            if (currentSpread === 0) onSpreadChange(1);
          }}
        />

        {/* Double-sided 3D flipping leaves */}
        {activeLeaves.map((leafIndex) => {
          const isTurned = leafIndex < currentSpread;
          const isBeingDragged = dragLeaf?.leafIndex === leafIndex;
          const isTurning = turningLeaf === leafIndex;

          let angleDeg = isTurned ? -180 : 0;
          let shadowStrength = 0;

          if (isBeingDragged && dragLeaf) {
            angleDeg =
              dragLeaf.direction === 'next'
                ? -180 * dragLeaf.progress
                : -180 * (1 - dragLeaf.progress);
            shadowStrength = Math.sin(dragLeaf.progress * Math.PI);
          }

          // Proper z-stacking: dragged OR actively turning leaf stays above BOTH stacks
          const zIndex = isBeingDragged
            ? 230
            : isTurning
            ? 210
            : isTurned
            ? 20 + leafIndex
            : 120 - leafIndex;

          const frontIndex = leafIndex * 2;
          const backIndex = leafIndex * 2 + 1;

          return (
            <div
              key={leafIndex}
              className={`book-leaf absolute top-0 h-full ${isTurning ? 'is-turning-leaf' : ''}`}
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
                className="absolute inset-0 overflow-hidden bg-[#efe8d7]"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(0.5px)',
                }}
              >
                <PageFaceContent
                  bookIndex={frontIndex}
                  side="right"
                  onZoomPage={onZoomPage}
                />
                <div
                  className="pointer-events-none absolute inset-0 z-20 leaf-shade-front"
                  style={{
                    opacity: isBeingDragged ? shadowStrength * 0.68 : undefined,
                  }}
                />
              </div>

              {/* BACK FACE (left-hand page after leaf flips over) */}
              <div
                className="absolute inset-0 overflow-hidden bg-[#efe8d7]"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg) translateZ(0.5px)',
                }}
              >
                <PageFaceContent
                  bookIndex={backIndex}
                  side="left"
                  onZoomPage={onZoomPage}
                />
                <div
                  className="pointer-events-none absolute inset-0 z-20 leaf-shade-back"
                  style={{
                    opacity: isBeingDragged ? shadowStrength * 0.64 : undefined,
                  }}
                />
              </div>
            </div>
          );
        })}

        {/* Crisp deep stitched spine crease down the center when open */}
        {!isClosedFront && !isClosedBack && (
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-[240] w-12 -translate-x-1/2"
            style={{
              left: pageWidth,
              background:
                'linear-gradient(90deg, rgba(12,10,8,0) 0%, rgba(16,12,8,0.18) 38%, rgba(8,6,4,0.42) 50%, rgba(16,12,8,0.16) 62%, rgba(12,10,8,0) 100%)',
            }}
          />
        )}
      </div>
    </div>
  );
};
