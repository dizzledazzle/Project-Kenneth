import React, { useState } from 'react';
import { Maximize2, Mountain } from 'lucide-react';
import type { AlbumData, StoryChapter } from '../data/storyData';

interface FallbackImageProps {
  src: string;
  alt: string;
  label: string;
  className?: string;
}

const ArchivalImage: React.FC<FallbackImageProps> = ({ src, alt, label, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2d3f4f] via-[#465f73] to-[#23323f] text-[#eae6de] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Mountain className="w-7 h-7 opacity-70" strokeWidth={1.3} />
        <span
          className="text-xs tracking-wide opacity-80"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {label}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      draggable={false}
    />
  );
};

/* Minimal hand-drawn elevation profile SVG used on Foreword page */
const ElevationProfileSvg: React.FC = () => (
  <svg viewBox="0 0 320 68" className="w-full h-14 text-[#34495e]" aria-hidden="true">
    <line x1="8" y1="54" x2="312" y2="54" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
    <path
      d="M12,50 C52,48 72,38 106,30 C138,22 152,10 172,10 C196,10 218,22 246,24 C272,26 292,28 308,30"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeOpacity="0.72"
    />
    {[
      { x: 24, y: 49, label: 'I' },
      { x: 96, y: 32, label: 'II' },
      { x: 172, y: 10, label: 'III' },
      { x: 242, y: 24, label: 'IV' },
      { x: 300, y: 29, label: 'V' },
    ].map((pt) => (
      <g key={pt.label}>
        <circle cx={pt.x} cy={pt.y} r="2.5" fill="#f6f2ea" stroke="currentColor" strokeWidth="1.2" />
        <text
          x={pt.x}
          y={64}
          textAnchor="middle"
          fontSize="8.5"
          fill="currentColor"
          opacity="0.72"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {pt.label}
        </text>
      </g>
    ))}
  </svg>
);

/* Simple embossed crest mark for back cover */
const RidgeCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-7' }) => (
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
    <line x1="12" y1="36.5" x2="52" y2="36.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
  </svg>
);

/* Front Hard Cover */
export const CoverPage = React.forwardRef<HTMLDivElement, { album: AlbumData }>(
  ({ album }, ref) => (
    <div
      ref={ref}
      data-density="hard"
      className="album-page linen-cover relative w-full h-full flex flex-col justify-between p-7 sm:p-8 text-[#ebe7df] shadow-inner"
    >
      {/* Subtle debossed outer rule */}
      <div className="pointer-events-none absolute inset-3.5 sm:inset-4 border border-[#d6dee6]/18" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 via-white/8 to-transparent" />

      <div className="relative z-10 text-center pt-1">
        <p
          className="text-[10px] tracking-[0.2em] text-[#c8d4de]/80"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {album.editionLine}
        </p>
      </div>

      {/* Tipped-in archival cover photograph */}
      <div className="relative z-10 flex flex-col items-center my-auto py-3">
        <div className="relative w-[68%] max-w-[260px] aspect-[3/4] p-1.5 bg-[#efeae0] shadow-[0_14px_28px_rgba(0,0,0,0.45)]">
          <ArchivalImage
            src={album.coverImageUrl}
            alt={album.coverImageAlt}
            label={album.title}
            className="w-full h-full object-cover"
          />
        </div>

        <h1
          className="mt-5 text-[clamp(1.7rem,2.6vw,2.35rem)] leading-[1.06] font-normal tracking-[-0.01em] text-[#f3efe7] text-center"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          {album.title}
        </h1>
        <p className="mt-2 max-w-[28ch] text-[12px] leading-[1.5] text-[#c9d3dc]/85 text-center italic">
          {album.subtitle}
        </p>
      </div>

      <div className="relative z-10 text-center pb-1">
        <div className="mx-auto mb-2.5 w-10 h-px bg-[#d6dee6]/30" />
        <p
          className="text-[12px] tracking-[0.06em] text-[#e5e0d5]/90"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {album.author}
        </p>
      </div>
    </div>
  )
);
CoverPage.displayName = 'CoverPage';

/* Inside Front Cover (Endpaper) */
export const EndpaperPage = React.forwardRef<HTMLDivElement, { album: AlbumData }>(
  ({ album }, ref) => (
    <div
      ref={ref}
      data-density="soft"
      className="album-page endpaper-surface relative w-full h-full flex flex-col items-center justify-center p-9 text-center text-[#dce3e9]"
    >
      {/* Delicate topographic contour lines */}
      <svg
        viewBox="0 0 360 500"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.09]"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M-20,390 C60,340 120,410 210,360 C285,318 330,360 390,330"
          fill="none"
          stroke="#e8edf2"
          strokeWidth="1"
        />
        <path
          d="M-20,360 C55,305 130,382 222,326 C292,282 340,322 390,296"
          fill="none"
          stroke="#e8edf2"
          strokeWidth="1"
        />
        <path
          d="M-20,120 C70,170 155,95 245,148 C305,184 345,142 390,164"
          fill="none"
          stroke="#e8edf2"
          strokeWidth="1"
        />
        <path
          d="M-20,90 C68,136 164,62 254,114 C312,148 348,110 390,130"
          fill="none"
          stroke="#e8edf2"
          strokeWidth="1"
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 paper-gutter-left opacity-40" />

      <div className="relative z-10 max-w-[26ch]">
        <RidgeCrestSvg className="w-12 h-8 mx-auto text-[#cdd8e2]/55 mb-6" />
        <p
          className="text-[16px] sm:text-[18px] italic leading-[1.6] text-[#edf1f5]/90"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          “{album.dedication}”
        </p>
        <div className="mx-auto mt-6 w-8 h-px bg-[#cdd8e2]/28" />
        <p
          className="mt-4 text-[10px] tracking-[0.14em] text-[#b9c6d2]/70"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          Five Days · 1,240 m — 2,380 m
        </p>
      </div>
    </div>
  )
);
EndpaperPage.displayName = 'EndpaperPage';

/* Title & Foreword Page */
export const ForewordPage = React.forwardRef<HTMLDivElement, { album: AlbumData }>(
  ({ album }, ref) => (
    <div
      ref={ref}
      data-density="soft"
      className="album-page paper-surface relative w-full h-full flex flex-col justify-between px-8 py-8 sm:px-10 sm:py-9 text-[#1e2730]"
    >
      <div className="pointer-events-none absolute inset-0 paper-gutter-right" />

      <div className="relative z-10 flex items-center justify-between text-[10px] text-[#5c6873] border-b border-[#1e2730]/12 pb-2.5">
        <span style={{ fontFamily: 'var(--font-mono)' }}>Foreword</span>
        <span style={{ fontFamily: 'var(--font-mono)' }}>02</span>
      </div>

      <div className="relative z-10 my-auto py-4">
        <h2
          className="text-[28px] sm:text-[32px] leading-[1.08] font-normal text-[#1c2834]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {album.forewordHeading}
        </h2>
        <div className="mt-3 mb-5 w-10 h-px bg-[#223548]/32" />

        <div className="space-y-3.5 text-[13px] sm:text-[14px] leading-[1.72] text-[#2f3b46]">
          {album.forewordParagraphs.map((paragraph, index) => (
            <p key={index} className={index === 0 ? 'story-dropcap' : ''}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-7 pt-4 border-t border-[#1e2730]/12">
          <div className="flex items-center justify-between text-[10px] text-[#5a6672] mb-2">
            <span>Route Elevation Profile</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
              Peak 2,380 m
            </span>
          </div>
          <ElevationProfileSvg />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-[10px] text-[#6a7580]">
        <span className="italic">{album.author}</span>
        <span style={{ fontFamily: 'var(--font-mono)' }}>{album.chapters.length} plates</span>
      </div>
    </div>
  )
);
ForewordPage.displayName = 'ForewordPage';

/* Left Spread: Archival Photo Plate Page */
interface PhotoPlatePageProps {
  chapter: StoryChapter;
  pageNumber: number;
  onExpandPhoto: (chapter: StoryChapter) => void;
}

export const PhotoPlatePage = React.forwardRef<HTMLDivElement, PhotoPlatePageProps>(
  ({ chapter, pageNumber, onExpandPhoto }, ref) => {
    const handleExpandClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      event.preventDefault();
      onExpandPhoto(chapter);
    };

    return (
      <div
        ref={ref}
        data-density="soft"
        className="album-page paper-surface relative w-full h-full flex flex-col justify-between px-7 py-7 sm:px-9 sm:py-8 text-[#1e2730]"
      >
        <div className="pointer-events-none absolute inset-0 paper-gutter-left" />

        {/* Subtle running header */}
        <div className="relative z-10 flex items-center justify-between text-[10px] text-[#5c6873] border-b border-[#1e2730]/12 pb-2.5">
          <span style={{ fontFamily: 'var(--font-mono)' }}>
            {chapter.plateNumber} · {chapter.location}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
            {String(pageNumber).padStart(2, '0')}
          </span>
        </div>

        {/* Mounted archival photograph */}
        <div className="relative z-10 my-auto py-3">
          <div className="relative bg-[#fbf9f4] p-2.5 sm:p-3 shadow-[0_8px_24px_rgba(24,33,44,0.12)] border border-[#1e2730]/8">
            {/* Subtle photo mounting corners */}
            <span className="photo-corner top-1 left-1 border-t border-l" />
            <span className="photo-corner top-1 right-1 border-t border-r" />
            <span className="photo-corner bottom-1 left-1 border-b border-l" />
            <span className="photo-corner bottom-1 right-1 border-b border-r" />

            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#2b3946] group">
              <ArchivalImage
                src={chapter.imageUrl}
                alt={chapter.imageAlt}
                label={chapter.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              <button
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={handleExpandClick}
                aria-label={`Inspect ${chapter.plateNumber} fullscreen`}
                className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-medium text-[#f5f2eb] bg-[#14202c]/72 hover:bg-[#14202c]/92 backdrop-blur-sm border border-white/15 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Maximize2 className="w-3 h-3" strokeWidth={1.8} />
                <span className="whitespace-nowrap">View plate</span>
              </button>
            </div>
          </div>

          <p className="mt-4 text-[12px] leading-[1.6] text-[#414e5a] italic">
            {chapter.caption}
          </p>
        </div>

        {/* Quiet technical photo note */}
        <div
          className="relative z-10 flex items-center justify-between text-[9.5px] text-[#6a7580] border-t border-[#1e2730]/10 pt-2.5"
          style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
        >
          <span>{chapter.cameraMeta}</span>
          <span>{chapter.time}</span>
        </div>
      </div>
    );
  }
);
PhotoPlatePage.displayName = 'PhotoPlatePage';

/* Right Spread: Short Story Chapter Prose Page */
interface StoryTextPageProps {
  chapter: StoryChapter;
  pageNumber: number;
  isFinalChapter: boolean;
}

export const StoryTextPage = React.forwardRef<HTMLDivElement, StoryTextPageProps>(
  ({ chapter, pageNumber, isFinalChapter }, ref) => (
    <div
      ref={ref}
      data-density="soft"
      className="album-page paper-surface relative w-full h-full flex flex-col justify-between px-8 py-7 sm:px-10 sm:py-8 text-[#1e2730]"
    >
      <div className="pointer-events-none absolute inset-0 paper-gutter-right" />

      {/* Subtle running header */}
      <div className="relative z-10 flex items-center justify-between text-[10px] text-[#5c6873] border-b border-[#1e2730]/12 pb-2.5">
        <span style={{ fontFamily: 'var(--font-mono)' }}>Chapter {chapter.roman}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
          {String(pageNumber).padStart(2, '0')}
        </span>
      </div>

      {/* Main chapter narrative */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col justify-center py-2 pr-1">
        <div className="flex items-center gap-2 text-[10px] text-[#61707d] mb-1.5">
          <span>{chapter.location}</span>
          <span aria-hidden="true">·</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
            {chapter.elevation}
          </span>
        </div>

        <h2
          className="text-[26px] sm:text-[30px] leading-[1.08] font-normal text-[#1a2632] tracking-[-0.01em]"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          {chapter.title}
        </h2>

        <div className="my-3.5 py-2.5 border-y border-[#1e2730]/12">
          <p
            className="text-[12.5px] sm:text-[13.5px] italic leading-[1.52] text-[#3a4b5c]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            “{chapter.epigraph}”
          </p>
        </div>

        <div className="space-y-3 text-[12.5px] sm:text-[13.25px] leading-[1.68] text-[#28333e]">
          {chapter.paragraphs.map((paragraph, idx) => (
            <p key={idx} className={idx === 0 ? 'story-dropcap' : ''}>
              {paragraph}
            </p>
          ))}
        </div>

        {isFinalChapter && (
          <div className="mt-5 flex flex-col items-center">
            <RidgeCrestSvg className="w-9 h-6 text-[#2d4053]/55" />
            <span
              className="mt-1 text-[10px] tracking-[0.16em] text-[#5e6b77]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              End of Crossing
            </span>
          </div>
        )}
      </div>

      {/* Subtle footer */}
      <div
        className="relative z-10 flex items-center justify-between text-[9.5px] text-[#6a7580] border-t border-[#1e2730]/10 pt-2.5"
        style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
      >
        <span>Above the Timberline</span>
        <span>{chapter.elevation}</span>
      </div>
    </div>
  )
);
StoryTextPage.displayName = 'StoryTextPage';

/* Back Hard Cover */
export const BackCoverPage = React.forwardRef<HTMLDivElement, { album: AlbumData }>(
  ({ album }, ref) => (
    <div
      ref={ref}
      data-density="hard"
      className="album-page linen-cover relative w-full h-full flex flex-col items-center justify-between p-9 sm:p-11 text-center text-[#dce3e9]"
    >
      <div className="pointer-events-none absolute inset-3.5 sm:inset-4 border border-[#d6dee6]/16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-black/35 via-white/8 to-transparent" />

      <div className="relative z-10 pt-2">
        <span
          className="text-[10px] tracking-[0.18em] text-[#b9c6d2]/65"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {album.title}
        </span>
      </div>

      <div className="relative z-10 max-w-[28ch] flex flex-col items-center">
        <RidgeCrestSvg className="w-12 h-8 text-[#d4dde5]/65 mb-6" />
        <p className="text-[13px] leading-[1.72] text-[#dce3e9]/85 italic">
          {album.backCoverSynopsis}
        </p>
        <div className="mt-7 w-10 h-px bg-[#d6dee6]/26" />
        <p
          className="mt-4 text-[11px] text-[#c3ced8]/75"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Photographs & prose by {album.author}
        </p>
      </div>

      <div className="relative z-10 pb-2">
        <p
          className="text-[10px] tracking-[0.16em] text-[#b9c6d2]/60"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          First Edition · Clothbound Digital Album
        </p>
      </div>
    </div>
  )
);
BackCoverPage.displayName = 'BackCoverPage';
