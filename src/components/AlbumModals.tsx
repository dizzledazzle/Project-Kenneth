import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  BOOK_META,
  CHAPTERS,
  COMIC_PAGES,
  type ComicPageEntry,
} from '../data/storyData';

/* 1. Full-Resolution Zoom Reader Lightbox */
interface PageZoomModalProps {
  entry: ComicPageEntry | null;
  onSelectEntry: (entry: ComicPageEntry) => void;
  onClose: () => void;
}

export const PageZoomModal: React.FC<PageZoomModalProps> = ({
  entry,
  onSelectEntry,
  onClose,
}) => {
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    setZoom(1);
  }, [entry?.pdfPage]);

  if (!entry) return null;

  const prevEntry = entry.pdfPage > 1 ? COMIC_PAGES[entry.pdfPage - 2] : null;
  const nextEntry = entry.pdfPage < COMIC_PAGES.length ? COMIC_PAGES[entry.pdfPage] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0a111a]/95 backdrop-blur-md text-[#f1ede5]"
      role="dialog"
      aria-modal="true"
      aria-label={`${entry.chapter.title}, Page ${entry.chapterPage}`}
      onClick={onClose}
    >
      {/* Top bar */}
      <div
        className="shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 h-14 border-b border-white/12 bg-[#101924]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 text-xs text-[#d6dfe8] min-w-0">
          <span
            className="text-[15px] text-[#f5f2eb] truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {entry.chapter.title} · {entry.chapter.subtitle}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#8899aa]">
            ·
          </span>
          <span
            className="hidden sm:inline text-[11px] text-[#9eb0c2] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
          >
            Page {entry.chapterPage} of {entry.chapter.pageCount} (p. {entry.pdfPage}/96)
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="w-8 h-8 flex items-center justify-center text-[#dce5ee] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span
            className="text-[11px] w-10 text-center text-[#c7d2dc]"
            style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))))}
            disabled={zoom >= 2.4}
            aria-label="Zoom in"
            className="w-8 h-8 flex items-center justify-center text-[#dce5ee] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close zoom reader"
            className="ml-1 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#f5f2eb] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="hidden sm:inline">Close</span>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable zoom surface */}
      <div
        className="relative flex-1 min-h-0 overflow-auto subtle-scroll flex items-start justify-center p-4 sm:p-8"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <img
          src={entry.imageUrl}
          alt={`${BOOK_META.title} — ${entry.chapter.title}, Page ${entry.chapterPage}`}
          referrerPolicy="no-referrer"
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => (z < 1.5 ? 1.7 : 1));
          }}
          style={{
            width: zoom === 1 ? 'auto' : `${Math.round(zoom * 680)}px`,
            maxWidth: zoom === 1 ? '100%' : 'none',
            maxHeight: zoom === 1 ? 'calc(100vh - 120px)' : 'none',
            cursor: zoom < 1.5 ? 'zoom-in' : 'zoom-out',
          }}
          className="h-auto object-contain shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-[width] duration-200"
        />

        {prevEntry && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectEntry(prevEntry);
            }}
            aria-label="Previous story page"
            className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#14202c]/82 hover:bg-[#14202c] text-[#f2eee7] border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {nextEntry && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectEntry(nextEntry);
            }}
            aria-label="Next story page"
            className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#14202c]/82 hover:bg-[#14202c] text-[#f2eee7] border border-white/15 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

/* 2. Table of Contents & Chapter Jump Drawer */
interface ContentsDrawerProps {
  open: boolean;
  currentBookIndex: number;
  onJumpToBookIndex: (bookIndex: number) => void;
  onClose: () => void;
}

export const ContentsDrawer: React.FC<ContentsDrawerProps> = ({
  open,
  currentBookIndex,
  onJumpToBookIndex,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#091119]/62 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Contents"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#141f2a]/97 border-l border-white/12 text-[#f1ede5] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/12">
          <div>
            <h2
              className="text-2xl font-normal leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Contents
            </h2>
            <p className="text-xs text-[#9fb0c0] mt-0.5">
              {BOOK_META.title} · 96 illustrated pages
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contents"
            className="w-9 h-9 flex items-center justify-center text-[#dce3e9] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto subtle-scroll divide-y divide-white/8 px-6 py-2">
          {/* Cover entry */}
          <button
            type="button"
            onClick={() => {
              onJumpToBookIndex(0);
              onClose();
            }}
            className={`w-full flex items-center justify-between py-4 text-left transition-colors cursor-pointer ${
              currentBookIndex === 0 ? 'text-white' : 'text-[#d2dbe3] hover:text-white'
            }`}
          >
            <div>
              <div
                className={`text-[18px] ${
                  currentBookIndex === 0 ? 'underline underline-offset-4 decoration-white/60' : ''
                }`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Front Cover
              </div>
              <div className="text-[11px] text-[#9eb0c0] mt-0.5">
                {BOOK_META.subtitle} · by {BOOK_META.author}
              </div>
            </div>
            <span
              className="text-[11px] text-[#8fa2b4]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              01
            </span>
          </button>

          {/* Chapters 1–4 */}
          {CHAPTERS.map((chapter) => {
            const targetBookIndex = chapter.startPdfPage + 1;
            const currentPdfPage = currentBookIndex - 1;
            const isActive =
              currentPdfPage >= chapter.startPdfPage && currentPdfPage <= chapter.endPdfPage;
            const thumbUrl = `/assets/mountain-keeper/page-${String(chapter.startPdfPage).padStart(
              2,
              '0'
            )}.jpg`;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  onJumpToBookIndex(targetBookIndex);
                  onClose();
                }}
                className={`w-full flex items-start gap-4 py-4 text-left transition-colors cursor-pointer group ${
                  isActive ? 'text-white' : 'text-[#d2dbe3] hover:text-white'
                }`}
              >
                <div className="w-12 aspect-[595/842] shrink-0 overflow-hidden bg-[#223242] border border-white/10">
                  <img
                    src={thumbUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 transition-opacity"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div
                    className={`text-[18px] leading-snug ${
                      isActive ? 'underline underline-offset-4 decoration-white/60' : ''
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {chapter.title} · {chapter.subtitle}
                  </div>
                  <p className="text-[11px] text-[#9eb0c0] leading-[1.45] mt-1">
                    {chapter.synopsis}
                  </p>
                  <div
                    className="mt-1.5 text-[10px] text-[#8496a8]"
                    style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {chapter.pageCount} pages · Story p.{chapter.startPdfPage}–{chapter.endPdfPage}
                  </div>
                </div>
              </button>
            );
          })}

          {/* Back Cover entry */}
          <button
            type="button"
            onClick={() => {
              onJumpToBookIndex(BOOK_META.totalBookPages - 1);
              onClose();
            }}
            className={`w-full flex items-center justify-between py-4 text-left transition-colors cursor-pointer ${
              currentBookIndex >= BOOK_META.totalBookPages - 1
                ? 'text-white'
                : 'text-[#d2dbe3] hover:text-white'
            }`}
          >
            <div>
              <div className="text-[18px]" style={{ fontFamily: 'var(--font-display)' }}>
                Back Cover
              </div>
              <div className="text-[11px] text-[#9eb0c0] mt-0.5">Endnotes & credits</div>
            </div>
            <span
              className="text-[11px] text-[#8fa2b4]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              100
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2.5 px-6 py-4 border-t border-white/12 bg-[#0f1822]">
          <span className="text-[11px] text-[#9ab0c2] shrink-0">Downloads</span>
          <div className="flex items-center gap-2">
            <a
              href="/the-mountain-keeper-html5.html"
              download="The-Mountain-Keeper-HTML5.html"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#ede6d7] border border-white/20 hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>HTML5</span>
            </a>
            <a
              href={BOOK_META.pdfUrl}
              download="The-Mountain-Keeper-Chapters-1-4.pdf"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#f3efe7] text-[#17222e] hover:bg-white transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
