import { RECITERS, TOTAL_PAGES } from '../data/constants';
import type { Chapter, SearchVerseResult, Verse } from '../types/quran';
import { cleanTranslation, parseVerseKey } from '../utils/text';

const API_BASE = 'https://api.quran.com/api/v4';
const CHAPTERS_STORAGE_KEY = 'elarjawy_chapters_v1';
const PAGE_CACHE_STORAGE_KEY = 'elarjawy_pages_lru_v1';
const MAX_STORED_PAGES = 24;

const memoryChapters: { data: Chapter[] | null } = { data: null };
const memoryPages = new Map<number, Verse[]>();
const inflightPages = new Map<number, Promise<Verse[]>>();

interface StoredPageCache {
  order: number[];
  entries: Record<string, Verse[]>;
}

function readStoredPageCache(): StoredPageCache {
  try {
    const raw = localStorage.getItem(PAGE_CACHE_STORAGE_KEY);
    if (!raw) return { order: [], entries: {} };
    const parsed = JSON.parse(raw) as StoredPageCache;
    if (parsed && Array.isArray(parsed.order) && parsed.entries) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return { order: [], entries: {} };
}

function writeStoredPage(pageNumber: number, verses: Verse[]): void {
  try {
    const cache = readStoredPageCache();
    cache.entries[String(pageNumber)] = verses;
    cache.order = [pageNumber, ...cache.order.filter((p) => p !== pageNumber)];
    while (cache.order.length > MAX_STORED_PAGES) {
      const evicted = cache.order.pop();
      if (evicted !== undefined) {
        delete cache.entries[String(evicted)];
      }
    }
    localStorage.setItem(PAGE_CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore quota exceeded
  }
}

export function getCachedPageCount(): number {
  return readStoredPageCache().order.length;
}

export function clearPageCache(): void {
  memoryPages.clear();
  try {
    localStorage.removeItem(PAGE_CACHE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

interface RawVerse {
  id: number;
  verse_number: number;
  verse_key: string;
  page_number: number;
  juz_number: number;
  hizb_number: number;
  sajdah_number: number | null;
  text_uthmani_tajweed?: string;
  text_uthmani?: string;
  translations?: Array<{ text: string; resource_id: number }>;
}

function mapRawVerse(raw: RawVerse): Verse {
  const { chapterId } = parseVerseKey(raw.verse_key);
  const idTranslation =
    raw.translations?.find((t) => t.resource_id === 33)?.text ??
    raw.translations?.[0]?.text ??
    '';
  return {
    id: raw.id,
    verse_number: raw.verse_number,
    verse_key: raw.verse_key,
    chapter_id: chapterId,
    page_number: raw.page_number,
    juz_number: raw.juz_number,
    hizb_number: raw.hizb_number,
    sajdah_number: raw.sajdah_number ?? null,
    text_uthmani_tajweed: raw.text_uthmani_tajweed ?? raw.text_uthmani ?? '',
    text_uthmani: raw.text_uthmani ?? '',
    translation: cleanTranslation(idTranslation),
  };
}

export async function fetchChapters(): Promise<Chapter[]> {
  if (memoryChapters.data) return memoryChapters.data;

  try {
    const cached = localStorage.getItem(CHAPTERS_STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as Chapter[];
      if (Array.isArray(parsed) && parsed.length === 114) {
        memoryChapters.data = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore
  }

  const res = await fetch(`${API_BASE}/chapters?language=id`);
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar surah (${res.status})`);
  }
  const json = (await res.json()) as { chapters: Chapter[] };
  memoryChapters.data = json.chapters;
  try {
    localStorage.setItem(CHAPTERS_STORAGE_KEY, JSON.stringify(json.chapters));
  } catch {
    // Ignore
  }
  return json.chapters;
}

export function getPageFromCacheSync(pageNumber: number): Verse[] | null {
  const mem = memoryPages.get(pageNumber);
  if (mem) return mem;
  const stored = readStoredPageCache().entries[String(pageNumber)];
  if (stored && stored.length > 0) {
    memoryPages.set(pageNumber, stored);
    return stored;
  }
  return null;
}

export async function fetchPage(pageNumber: number): Promise<Verse[]> {
  const clamped = Math.max(1, Math.min(TOTAL_PAGES, Math.floor(pageNumber)));
  const cached = getPageFromCacheSync(clamped);
  if (cached) return cached;

  const existing = inflightPages.get(clamped);
  if (existing) return existing;

  const promise = (async () => {
    const url = `${API_BASE}/verses/by_page/${clamped}?language=id&translations=33&fields=text_uthmani_tajweed,text_uthmani&per_page=50`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Gagal memuat halaman ${clamped} (${res.status})`);
    }
    const json = (await res.json()) as { verses: RawVerse[] };
    const verses = json.verses.map(mapRawVerse);
    memoryPages.set(clamped, verses);
    writeStoredPage(clamped, verses);
    return verses;
  })();

  inflightPages.set(clamped, promise);
  try {
    return await promise;
  } finally {
    inflightPages.delete(clamped);
  }
}

export function prefetchAdjacentPages(pageNumber: number): void {
  const targets = [pageNumber + 1, pageNumber - 1].filter(
    (p) => p >= 1 && p <= TOTAL_PAGES && !memoryPages.has(p) && !inflightPages.has(p)
  );
  for (const target of targets) {
    fetchPage(target).catch(() => {
      // Silent background prefetch failure
    });
  }
}

export async function fetchVersePage(verseKey: string): Promise<{
  pageNumber: number;
  verseKey: string;
  arabicText: string;
} | null> {
  const res = await fetch(
    `${API_BASE}/verses/by_key/${encodeURIComponent(verseKey)}?fields=page_number,text_uthmani`
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    verse?: { page_number: number; verse_key: string; text_uthmani: string };
  };
  if (!json.verse) return null;
  return {
    pageNumber: json.verse.page_number,
    verseKey: json.verse.verse_key,
    arabicText: json.verse.text_uthmani,
  };
}

export interface SearchResponse {
  query: string;
  totalResults: number;
  currentPage: number;
  totalPages: number;
  results: SearchVerseResult[];
}

export async function searchVerses(
  query: string,
  page = 1,
  signal?: AbortSignal
): Promise<SearchResponse> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { query: '', totalResults: 0, currentPage: 1, totalPages: 0, results: [] };
  }
  const url = `${API_BASE}/search?q=${encodeURIComponent(trimmed)}&language=id&size=20&page=${page}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`Pencarian gagal (${res.status})`);
  }
  const json = (await res.json()) as {
    search: {
      query: string;
      total_results: number;
      current_page: number;
      total_pages: number;
      results: Array<{
        verse_key: string;
        verse_id: number;
        text: string;
        translations?: Array<{ text: string; resource_id: number }>;
      }>;
    };
  };

  return {
    query: json.search.query,
    totalResults: json.search.total_results,
    currentPage: json.search.current_page,
    totalPages: json.search.total_pages,
    results: json.search.results.map((r) => ({
      verseKey: r.verse_key,
      verseId: r.verse_id,
      arabicText: r.text,
      translationRaw:
        r.translations?.find((t) => t.resource_id === 33)?.text ??
        r.translations?.[0]?.text ??
        '',
    })),
  };
}

export function buildAudioUrl(verseKey: string, reciterId: string): string {
  const reciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
  const { chapterId, verseNumber } = parseVerseKey(verseKey);
  const c = String(chapterId).padStart(3, '0');
  const v = String(verseNumber).padStart(3, '0');
  return `https://everyayah.com/data/${reciter.folder}/${c}${v}.mp3`;
}
