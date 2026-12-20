import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Upload, X } from 'lucide-react';
import type { AlbumData, StoryChapter } from '../data/storyData';

/* Resize uploaded image client-side so it fits smoothly in localStorage */
function compressImageFile(file: File, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/* 1. Fullscreen Photo Plate Lightbox */
interface PhotoLightboxProps {
  chapter: StoryChapter | null;
  chapters: StoryChapter[];
  onSelectChapter: (chapter: StoryChapter) => void;
  onClose: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  chapter,
  chapters,
  onSelectChapter,
  onClose,
}) => {
  if (!chapter) return null;

  const currentIdx = chapters.findIndex((c) => c.id === chapter.id);
  const prevChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const nextChapter = currentIdx < chapters.length - 1 ? chapters[currentIdx + 1] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c141d]/92 backdrop-blur-md p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${chapter.plateNumber} — ${chapter.title}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/12 text-[#ebe7df]">
          <div className="flex items-center gap-2 text-xs text-[#c7d1da] min-w-0">
            <span style={{ fontFamily: 'var(--font-mono)' }}>{chapter.plateNumber}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{chapter.location}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span
              className="hidden sm:inline text-[#a8b5c2]"
              style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
            >
              {chapter.elevation}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plate viewer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#f0ede6] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
          >
            <span>Close</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative flex-1 min-h-0 flex items-center justify-center py-5">
          <img
            src={chapter.imageUrl}
            alt={chapter.imageAlt}
            referrerPolicy="no-referrer"
            className="max-h-[68vh] w-auto max-w-full object-contain shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          />

          {prevChapter && (
            <button
              type="button"
              onClick={() => onSelectChapter(prevChapter)}
              aria-label="Previous plate"
              className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#14202c]/72 hover:bg-[#14202c] text-[#f2eee7] border border-white/15 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {nextChapter && (
            <button
              type="button"
              onClick={() => onSelectChapter(nextChapter)}
              aria-label="Next plate"
              className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#14202c]/72 hover:bg-[#14202c] text-[#f2eee7] border border-white/15 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-3 border-t border-white/12 text-[#ebe7df]">
          <div>
            <h3
              className="text-xl sm:text-2xl font-normal text-[#f5f2eb]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {chapter.roman}. {chapter.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#c7d1da] italic max-w-xl">
              {chapter.caption}
            </p>
          </div>
          <div
            className="text-[11px] text-[#a7b4c2] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
          >
            {chapter.cameraMeta} · {chapter.time}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 2. Table of Contents Drawer */
interface ContentsDrawerProps {
  open: boolean;
  album: AlbumData;
  currentPage: number;
  onJumpToPage: (pageIndex: number) => void;
  onOpenGallery: () => void;
  onOpenEditor: () => void;
  onClose: () => void;
}

export const ContentsDrawer: React.FC<ContentsDrawerProps> = ({
  open,
  album,
  currentPage,
  onJumpToPage,
  onOpenGallery,
  onOpenEditor,
  onClose,
}) => {
  if (!open) return null;

  const entries = [
    { label: 'Cover', sub: album.author, pageIndex: 0, pageLabel: '01', thumb: album.coverImageUrl },
    { label: 'Foreword', sub: album.forewordHeading, pageIndex: 2, pageLabel: '02', thumb: null },
    ...album.chapters.map((chapter, idx) => ({
      label: `${chapter.roman}. ${chapter.title}`,
      sub: `${chapter.location} · ${chapter.elevation}`,
      pageIndex: 3 + idx * 2,
      pageLabel: `${String(3 + idx * 2).padStart(2, '0')}–${String(4 + idx * 2).padStart(2, '0')}`,
      thumb: chapter.imageUrl,
    })),
    { label: 'Back Cover', sub: 'Edition notes & synopsis', pageIndex: 13, pageLabel: '14', thumb: null },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#091119]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Album contents"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#16222e]/96 border-l border-white/12 text-[#f1ede5] flex flex-col shadow-2xl"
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
            <p className="text-xs text-[#a9b6c3] mt-0.5">Select a chapter to turn directly there</p>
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
          {entries.map((entry) => {
            const isActive =
              entry.pageIndex === 0
                ? currentPage === 0
                : entry.pageIndex === 13
                ? currentPage >= 13
                : currentPage === entry.pageIndex || currentPage === entry.pageIndex + 1;

            return (
              <button
                key={entry.label}
                type="button"
                onClick={() => {
                  onJumpToPage(entry.pageIndex);
                  onClose();
                }}
                className={`w-full flex items-center gap-4 py-4 text-left transition-colors cursor-pointer group ${
                  isActive ? 'text-white' : 'text-[#d2dbe3] hover:text-white'
                }`}
              >
                <div className="w-14 h-11 shrink-0 overflow-hidden bg-[#223242] border border-white/10">
                  {entry.thumb ? (
                    <img
                      src={entry.thumb}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-[#8fa1b2]" style={{ fontFamily: 'var(--font-mono)' }}>
                      {entry.pageLabel}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div
                    className={`text-[17px] leading-snug truncate ${
                      isActive ? 'underline underline-offset-4 decoration-[#c7d5e2]/70' : ''
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {entry.label}
                  </div>
                  <div className="text-[11px] text-[#9eb0c0] truncate mt-0.5">{entry.sub}</div>
                </div>

                <span
                  className="text-[11px] text-[#8fa2b4] shrink-0"
                  style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                >
                  {entry.pageLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/12 bg-[#121c26]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGallery();
            }}
            className="px-3 py-2 text-xs text-[#dce5ee] hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
          >
            Contact Sheet
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenEditor();
            }}
            className="px-4 py-2 text-xs font-medium bg-[#f3efe7] text-[#17222e] hover:bg-white transition-colors cursor-pointer"
          >
            Edit Story & Photos
          </button>
        </div>
      </div>
    </div>
  );
};

/* 3. Photo Contact Sheet / Plates Gallery Modal */
interface PlatesGalleryModalProps {
  open: boolean;
  chapters: StoryChapter[];
  onOpenPlate: (chapter: StoryChapter) => void;
  onJumpToChapter: (chapterIndex: number) => void;
  onClose: () => void;
}

export const PlatesGalleryModal: React.FC<PlatesGalleryModalProps> = ({
  open,
  chapters,
  onOpenPlate,
  onJumpToChapter,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b131c]/88 backdrop-blur-md p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Photo plates contact sheet"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] bg-[#16222e] border border-white/12 text-[#f1ede5] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/12">
          <div>
            <h2
              className="text-2xl font-normal"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Contact Sheet
            </h2>
            <p className="text-xs text-[#a9b6c3] mt-0.5">
              All {chapters.length} photographic plates from the crossing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact sheet"
            className="w-9 h-9 flex items-center justify-center text-[#dce3e9] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto subtle-scroll p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {chapters.map((chapter, idx) => (
            <div key={chapter.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => onOpenPlate(chapter)}
                className="group relative aspect-[4/3] w-full overflow-hidden bg-[#22313f] border border-white/10 cursor-pointer text-left"
              >
                <img
                  src={chapter.imageUrl}
                  alt={chapter.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <span
                  className="text-[11px] text-[#9cb0c2]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {chapter.plateNumber} · {chapter.time}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToChapter(idx);
                    onClose();
                  }}
                  className="text-[11px] text-[#dce5ee] underline underline-offset-4 decoration-white/35 hover:decoration-white cursor-pointer whitespace-nowrap"
                >
                  Go to page
                </button>
              </div>
              <h3
                className="text-lg font-normal text-[#f2eee7] mt-0.5 leading-snug"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {chapter.roman}. {chapter.title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 4. Edit Story & Photos Modal */
interface EditAlbumModalProps {
  open: boolean;
  album: AlbumData;
  initialChapterIndex: number;
  onSave: (updated: AlbumData) => void;
  onReset: () => void;
  onClose: () => void;
}

export const EditAlbumModal: React.FC<EditAlbumModalProps> = ({
  open,
  album,
  initialChapterIndex,
  onSave,
  onReset,
  onClose,
}) => {
  const [draft, setDraft] = useState<AlbumData>(album);
  const [selectedTab, setSelectedTab] = useState<string>('cover');
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(album);
      setUploadError(null);
      if (initialChapterIndex >= 0 && initialChapterIndex < album.chapters.length) {
        setSelectedTab(album.chapters[initialChapterIndex].id);
      } else {
        setSelectedTab('cover');
      }
    }
  }, [open, album, initialChapterIndex]);

  if (!open) return null;

  const activeChapter = draft.chapters.find((c) => c.id === selectedTab);

  const updateChapterField = <K extends keyof StoryChapter>(
    chapterId: string,
    field: K,
    value: StoryChapter[K]
  ) => {
    setDraft((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch) => (ch.id === chapterId ? { ...ch, [field]: value } : ch)),
    }));
  };

  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    target: 'cover' | string
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file);
      if (target === 'cover') {
        setDraft((prev) => ({ ...prev, coverImageUrl: dataUrl }));
      } else {
        updateChapterField(target, 'imageUrl', dataUrl);
      }
    } catch {
      setUploadError('Please select a valid image file (JPEG, PNG, or WebP).');
    } finally {
      event.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a121b]/82 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Edit photo album story"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] bg-[#16222e] border border-white/14 text-[#f1ede5] flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/12">
          <div>
            <h2
              className="text-2xl font-normal leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Edit Story & Photos
            </h2>
            <p className="text-xs text-[#9fb0c0] mt-0.5">
              Changes are saved locally in this browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="w-9 h-9 flex items-center justify-center text-[#dce3e9] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section tabs */}
        <div className="flex items-center gap-1 overflow-x-auto px-6 py-3 border-b border-white/10 bg-[#121c26]">
          <button
            type="button"
            onClick={() => setSelectedTab('cover')}
            className={`px-3 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedTab === 'cover'
                ? 'bg-[#f3efe7] text-[#18232e] font-medium'
                : 'text-[#b7c4d1] hover:text-white hover:bg-white/8'
            }`}
          >
            Cover
          </button>
          {draft.chapters.map((chapter) => (
            <button
              key={chapter.id}
              type="button"
              onClick={() => setSelectedTab(chapter.id)}
              className={`px-3 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedTab === chapter.id
                  ? 'bg-[#f3efe7] text-[#18232e] font-medium'
                  : 'text-[#b7c4d1] hover:text-white hover:bg-white/8'
              }`}
            >
              Chapter {chapter.roman}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div className="flex-1 overflow-y-auto subtle-scroll p-6 space-y-5">
          {uploadError && (
            <p className="text-xs text-[#f2b8a8] bg-[#3a2020] px-3 py-2 border border-[#f2b8a8]/25">
              {uploadError}
            </p>
          )}

          {selectedTab === 'cover' ? (
            <>
              <div className="flex flex-col sm:flex-row gap-5">
                <div className="w-28 shrink-0">
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#22313f] border border-white/12">
                    <img
                      src={draft.coverImageUrl}
                      alt="Cover preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="mt-2 inline-flex w-full items-center justify-center gap-1.5 px-2 py-1.5 text-[11px] bg-white/10 hover:bg-white/18 text-[#f1ede5] cursor-pointer transition-colors">
                    <Upload className="w-3 h-3" />
                    <span>Replace</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, 'cover')}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex-1 space-y-4">
                  <label className="block">
                    <span className="text-[11px] text-[#aebcc9]">Album Title</span>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#aebcc9]">Subtitle</span>
                    <input
                      type="text"
                      value={draft.subtitle}
                      onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                      className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-[11px] text-[#aebcc9]">Author</span>
                      <input
                        type="text"
                        value={draft.author}
                        onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                        className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#aebcc9]">Edition Line</span>
                      <input
                        type="text"
                        value={draft.editionLine}
                        onChange={(e) => setDraft({ ...draft, editionLine: e.target.value })}
                        className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <label className="block">
                <span className="text-[11px] text-[#aebcc9]">Opening Dedication</span>
                <input
                  type="text"
                  value={draft.dedication}
                  onChange={(e) => setDraft({ ...draft, dedication: e.target.value })}
                  className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                />
              </label>

              <label className="block">
                <span className="text-[11px] text-[#aebcc9]">
                  Foreword (separate paragraphs with a blank line)
                </span>
                <textarea
                  rows={4}
                  value={draft.forewordParagraphs.join('\n\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      forewordParagraphs: e.target.value
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    })
                  }
                  className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] leading-relaxed focus:outline-none focus:border-[#d5e1ec]"
                />
              </label>
            </>
          ) : activeChapter ? (
            <>
              <div className="flex flex-col sm:flex-row gap-5">
                <div className="w-40 shrink-0">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#22313f] border border-white/12">
                    <img
                      src={activeChapter.imageUrl}
                      alt={activeChapter.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="mt-2 inline-flex w-full items-center justify-center gap-1.5 px-2 py-1.5 text-[11px] bg-white/10 hover:bg-white/18 text-[#f1ede5] cursor-pointer transition-colors">
                    <Upload className="w-3 h-3" />
                    <span>Upload photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, activeChapter.id)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex-1 space-y-3.5">
                  <label className="block">
                    <span className="text-[11px] text-[#aebcc9]">Chapter Title</span>
                    <input
                      type="text"
                      value={activeChapter.title}
                      onChange={(e) => updateChapterField(activeChapter.id, 'title', e.target.value)}
                      className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                    />
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="block">
                      <span className="text-[11px] text-[#aebcc9]">Location</span>
                      <input
                        type="text"
                        value={activeChapter.location}
                        onChange={(e) =>
                          updateChapterField(activeChapter.id, 'location', e.target.value)
                        }
                        className="mt-1 w-full bg-[#0f1822] border border-white/14 px-2.5 py-2 text-xs text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#aebcc9]">Elevation</span>
                      <input
                        type="text"
                        value={activeChapter.elevation}
                        onChange={(e) =>
                          updateChapterField(activeChapter.id, 'elevation', e.target.value)
                        }
                        className="mt-1 w-full bg-[#0f1822] border border-white/14 px-2.5 py-2 text-xs text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-[#aebcc9]">Time</span>
                      <input
                        type="text"
                        value={activeChapter.time}
                        onChange={(e) =>
                          updateChapterField(activeChapter.id, 'time', e.target.value)
                        }
                        className="mt-1 w-full bg-[#0f1822] border border-white/14 px-2.5 py-2 text-xs text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <label className="block">
                <span className="text-[11px] text-[#aebcc9]">Photo Caption</span>
                <input
                  type="text"
                  value={activeChapter.caption}
                  onChange={(e) => updateChapterField(activeChapter.id, 'caption', e.target.value)}
                  className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                />
              </label>

              <label className="block">
                <span className="text-[11px] text-[#aebcc9]">Opening Quote</span>
                <input
                  type="text"
                  value={activeChapter.epigraph}
                  onChange={(e) => updateChapterField(activeChapter.id, 'epigraph', e.target.value)}
                  className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#d5e1ec]"
                />
              </label>

              <label className="block">
                <span className="text-[11px] text-[#aebcc9]">
                  Story Prose (separate paragraphs with a blank line)
                </span>
                <textarea
                  rows={6}
                  value={activeChapter.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    updateChapterField(
                      activeChapter.id,
                      'paragraphs',
                      e.target.value
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean)
                    )
                  }
                  className="mt-1 w-full bg-[#0f1822] border border-white/14 px-3 py-2 text-sm text-[#f4f1ea] leading-relaxed focus:outline-none focus:border-[#d5e1ec]"
                />
              </label>
            </>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-white/12 bg-[#121c26]">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#bcc9d6] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset original story</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-[#d6dfe7] hover:bg-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-medium bg-[#f3efe7] text-[#17222e] hover:bg-white transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
