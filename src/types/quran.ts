export interface Chapter {
  id: number;
  revelation_place: 'makkah' | 'madinah' | string;
  revelation_order: number;
  bismillah_pre: boolean;
  name_simple: string;
  name_complex: string;
  name_arabic: string;
  verses_count: number;
  pages: [number, number];
  translated_name: {
    language_name: string;
    name: string;
  };
}

export interface Verse {
  id: number;
  verse_number: number;
  verse_key: string;
  chapter_id: number;
  page_number: number;
  juz_number: number;
  hizb_number: number;
  sajdah_number: number | null;
  text_uthmani_tajweed: string;
  text_uthmani: string;
  translation: string;
}

export type TajweedCategory =
  | 'mad'
  | 'idgham'
  | 'iqlab'
  | 'ikhfa'
  | 'ghunnah'
  | 'qalqalah'
  | 'silent'
  | 'normal';

export interface TajweedSegment {
  text: string;
  category: TajweedCategory;
  ruleClass: string | null;
}

export interface TajweedRuleInfo {
  category: Exclude<TajweedCategory, 'silent'>;
  label: string;
  swatchLight: string;
  swatchDark: string;
  description: string;
  example: string;
}

export interface Reciter {
  id: string;
  name: string;
  shortName: string;
  folder: string;
  qualityLabel: string;
}

export interface Bookmark {
  verseKey: string;
  chapterId: number;
  chapterName: string;
  verseNumber: number;
  pageNumber: number;
  arabicSnippet: string;
  translationSnippet: string;
  savedAt: number;
}

export interface LastRead {
  pageNumber: number;
  chapterId: number;
  chapterName: string;
  verseKey: string;
  verseNumber: number;
  juzNumber: number;
  viewMode?: ViewMode;
  updatedAt: number;
}

export interface ReadingHistoryItem {
  id: string;
  pageNumber: number;
  chapterId: number;
  chapterName: string;
  verseKey: string;
  verseNumber: number;
  juzNumber: number;
  viewMode: ViewMode;
  visitedAt: number;
}

export interface KhatamCompletion {
  round: number;
  completedAt: number;
  totalPages: number;
}

export interface KhatamState {
  round: number;
  completedPages: number[];
  completedDates: KhatamCompletion[];
}

export type ViewMode = 'mushaf' | 'per-ayat';
export type ThemeMode = 'light' | 'dark';
export type RepeatMode = 'off' | 'ayah' | 'page';
export type NavTab = 'surah' | 'juz' | 'halaman' | 'riwayat';

export interface ReaderSettings {
  theme: ThemeMode;
  viewMode: ViewMode;
  showTajweed: boolean;
  showSideTranslation: boolean;
  arabicFontSize: number;
  translationFontSize: number;
  reciterId: string;
  playbackRate: number;
  autoNextPage: boolean;
}

export interface SearchVerseResult {
  verseKey: string;
  verseId: number;
  arabicText: string;
  translationRaw: string;
}

export interface JuzEntry {
  juz: number;
  startPage: number;
  startKey: string;
  surahName: string;
}
