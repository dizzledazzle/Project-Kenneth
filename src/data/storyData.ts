export type AtmosphereMood = 'dawn' | 'mist' | 'slate' | 'ridge' | 'golden' | 'dusk';

export interface ChapterInfo {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  startPdfPage: number; // 1-based PDF page (1..96)
  endPdfPage: number; // 1-based PDF page (1..96)
  pageCount: number;
  mood: AtmosphereMood;
  synopsis: string;
}

export interface ComicPageEntry {
  pdfPage: number; // 1..96
  bookIndex: number; // 2..97 in 0..99 flipbook
  chapter: ChapterInfo;
  chapterPage: number; // 1-based page within chapter
  imageUrl: string;
}

export const BOOK_META = {
  title: 'The Mountain Keeper',
  subtitle: 'To Find A Friend',
  author: 'Ken Vater',
  editionLine: 'Chapters 1–4 Complete · Graphic Novel Edition',
  dedication:
    'Deep within an ancient mountain, one ruby-ringed Keeper, a remarkably clever weasel, and three unlikely companions discover what waits beyond the Well of Knowledge.',
  pdfUrl: '/assets/aistudio/mountain-keeper-chapters-1-4-complete_781bd5ad.pdf',
  pdfPageCount: 96,
  totalBookPages: 100, // Cover (0) + Endpaper (1) + 96 story pages (2..97) + Endpaper (98) + Back Cover (99)
  coverArtworkUrl: '/assets/mountain-keeper/page-01.jpg',
};

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 'ch-1',
    number: 1,
    title: 'Chapter 1',
    subtitle: 'The Well of Knowledge',
    startPdfPage: 1,
    endPdfPage: 19,
    pageCount: 19,
    mood: 'dawn',
    synopsis:
      'In a dust-filled hall beneath the mountain, Sage and a sharp-tongued weasel puzzle over falling books and a world that stopped believing.',
  },
  {
    id: 'ch-2',
    number: 2,
    title: 'Chapter 2',
    subtitle: 'An Old Trick Revealed',
    startPdfPage: 20,
    endPdfPage: 35,
    pageCount: 16,
    mood: 'mist',
    synopsis:
      'Three cards and a red telephone box summon Nomb and Clench back to the mountain—and expose a 500-year-old secret about Sage’s chair.',
  },
  {
    id: 'ch-3',
    number: 3,
    title: 'Chapter 3',
    subtitle: 'The Missing Brothers',
    startPdfPage: 36,
    endPdfPage: 55,
    pageCount: 20,
    mood: 'dusk',
    synopsis:
      'Derno introduces his spider friend, Clench gets stuck in the ceiling, and Sage realizes the rest of their brotherhood has vanished.',
  },
  {
    id: 'ch-4',
    number: 4,
    title: 'Chapter 4',
    subtitle: 'Moving the Mountain',
    startPdfPage: 56,
    endPdfPage: 96,
    pageCount: 41,
    mood: 'golden',
    synopsis:
      'Between lunch disasters, purple string, and a ladder predicament, Sage uncovers a faded map leading across the ocean to a tear between worlds.',
  },
];

export const COMIC_PAGES: ComicPageEntry[] = (() => {
  const pages: ComicPageEntry[] = [];
  for (let p = 1; p <= BOOK_META.pdfPageCount; p += 1) {
    const chapter =
      CHAPTERS.find((c) => p >= c.startPdfPage && p <= c.endPdfPage) ?? CHAPTERS[CHAPTERS.length - 1];
    pages.push({
      pdfPage: p,
      bookIndex: p + 1, // pdfPage 1 sits at flipbook index 2
      chapter,
      chapterPage: p - chapter.startPdfPage + 1,
      imageUrl: `/assets/mountain-keeper/page-${String(p).padStart(2, '0')}.jpg`,
    });
  }
  return pages;
})();

export function getPageEntryByBookIndex(bookIndex: number): ComicPageEntry | null {
  if (bookIndex < 2 || bookIndex > 97) return null;
  return COMIC_PAGES[bookIndex - 2] ?? null;
}

export function getMoodForBookIndex(bookIndex: number): AtmosphereMood {
  if (bookIndex <= 1) return 'dawn';
  if (bookIndex >= 98) return 'dusk';
  const entry = getPageEntryByBookIndex(bookIndex);
  return entry?.chapter.mood ?? 'dawn';
}

export function getActiveChapter(bookIndex: number): ChapterInfo | null {
  return getPageEntryByBookIndex(bookIndex)?.chapter ?? null;
}

const PROGRESS_KEY = 'mountain-keeper-last-page-v1';

export function loadSavedPage(): number {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return 0;
    const num = Number(raw);
    if (Number.isInteger(num) && num >= 0 && num < BOOK_META.totalBookPages) {
      return num;
    }
    return 0;
  } catch {
    return 0;
  }
}

export function saveCurrentPage(bookIndex: number): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, String(bookIndex));
  } catch {
    // Ignore storage errors gracefully
  }
}
