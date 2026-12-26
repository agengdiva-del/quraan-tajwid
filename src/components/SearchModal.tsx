import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Loader2, Search, X } from 'lucide-react';
import { TOTAL_PAGES } from '../data/constants';
import { fetchVersePage, searchVerses } from '../services/quranApi';
import type { Chapter, SearchVerseResult } from '../types/quran';
import { normalizeQuery, parseHighlightTokens, parseVerseKey } from '../utils/text';

const RECENT_KEY = 'elarjawy_recent_search_v1';
const QUICK_QUERIES = ['Ayat Kursi', 'sabar', 'syukur', '2:255', 'orang tua', 'رحمة'];

interface SearchModalProps {
  open: boolean;
  chapters: Chapter[];
  chaptersMap: Map<number, Chapter>;
  onJumpToPage: (pageNumber: number, verseKey?: string) => void;
  onClose: () => void;
}

interface DirectJump {
  label: string;
  sublabel: string;
  type: 'page' | 'verse';
  page?: number;
  verseKey?: string;
}

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecent(term: string): string[] {
  const clean = term.trim();
  if (!clean) return readRecent();
  const next = [clean, ...readRecent().filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(
    0,
    5
  );
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function SearchModal({
  open,
  chapters,
  chaptersMap,
  onJumpToPage,
  onClose,
}: SearchModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchVerseResult[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [searchPage, setSearchPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [resolvingKey, setResolvingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>(() => readRecent());

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Instant direct jump parser: "2:255", "hal 42", "ayat kursi", "yasin 36"
  const directJump = useMemo<DirectJump | null>(() => {
    const raw = query.trim();
    if (!raw) return null;
    const norm = normalizeQuery(raw);

    if (norm === 'ayat kursi' || norm === 'kursi') {
      return {
        label: 'Ayat Kursi · Al-Baqarah 2:255',
        sublabel: 'Halaman 42',
        type: 'verse',
        verseKey: '2:255',
      };
    }

    const pageMatch = raw.match(/^(?:hal(?:aman)?|p(?:age)?|h)\s*(\d{1,3})$/i);
    if (pageMatch) {
      const p = Number.parseInt(pageMatch[1], 10);
      if (p >= 1 && p <= TOTAL_PAGES) {
        return {
          label: `Buka Halaman ${p}`,
          sublabel: `Dari ${TOTAL_PAGES} halaman mushaf`,
          type: 'page',
          page: p,
        };
      }
    }

    const keyMatch = raw.match(/^(\d{1,3})\s*[:./\-\s]\s*(\d{1,3})$/);
    if (keyMatch) {
      const c = Number.parseInt(keyMatch[1], 10);
      const v = Number.parseInt(keyMatch[2], 10);
      const ch = chaptersMap.get(c);
      if (ch && v >= 1 && v <= ch.verses_count) {
        return {
          label: `${ch.name_simple} Ayat ${v} (${c}:${v})`,
          sublabel: ch.translated_name.name,
          type: 'verse',
          verseKey: `${c}:${v}`,
        };
      }
    }

    const namedMatch = norm.match(/^([a-z\s]{2,})\s+(\d{1,3})$/);
    if (namedMatch && chapters.length > 0) {
      const namePart = namedMatch[1].trim();
      const v = Number.parseInt(namedMatch[2], 10);
      const matched = chapters.find(
        (ch) =>
          normalizeQuery(ch.name_simple).includes(namePart) ||
          normalizeQuery(ch.translated_name.name).includes(namePart)
      );
      if (matched && v >= 1 && v <= matched.verses_count) {
        return {
          label: `${matched.name_simple} Ayat ${v} (${matched.id}:${v})`,
          sublabel: matched.translated_name.name,
          type: 'verse',
          verseKey: `${matched.id}:${v}`,
        };
      }
    }

    return null;
  }, [query, chapters, chaptersMap]);

  // Instant local surah matches (0ms)
  const matchingSurahs = useMemo(() => {
    const q = normalizeQuery(query);
    if (!q || q.length < 1) return [];
    return chapters
      .filter(
        (ch) =>
          String(ch.id) === q ||
          normalizeQuery(ch.name_simple).includes(q) ||
          normalizeQuery(ch.translated_name.name).includes(q)
      )
      .slice(0, 5);
  }, [query, chapters]);

  // Debounced API verse search
  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2 || /^\d{1,3}\s*[:./\-\s]\s*\d{1,3}$/.test(trimmed)) {
      setResults([]);
      setTotalResults(0);
      setTotalPages(0);
      setSearchPage(1);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const timer = window.setTimeout(async () => {
      try {
        const res = await searchVerses(trimmed, 1, controller.signal);
        setResults(res.results);
        setTotalResults(res.totalResults);
        setSearchPage(res.currentPage);
        setTotalPages(res.totalPages);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Tidak dapat terhubung ke layanan pencarian. Periksa koneksi internet.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  const openVerseKey = async (verseKey: string) => {
    setResolvingKey(verseKey);
    try {
      const info = await fetchVersePage(verseKey);
      if (query.trim()) setRecent(saveRecent(query));
      if (info) {
        onJumpToPage(info.pageNumber, info.verseKey);
      } else {
        const { chapterId } = parseVerseKey(verseKey);
        const ch = chaptersMap.get(chapterId);
        if (ch) onJumpToPage(ch.pages[0], verseKey);
      }
      onClose();
    } catch {
      const { chapterId } = parseVerseKey(verseKey);
      const ch = chaptersMap.get(chapterId);
      if (ch) {
        onJumpToPage(ch.pages[0], verseKey);
        onClose();
      }
    } finally {
      setResolvingKey(null);
    }
  };

  const handleLoadMore = async () => {
    if (loadingMore || searchPage >= totalPages) return;
    setLoadingMore(true);
    try {
      const res = await searchVerses(query.trim(), searchPage + 1);
      setResults((prev) => [...prev, ...res.results]);
      setSearchPage(res.currentPage);
      setTotalPages(res.totalPages);
    } catch {
      setError('Gagal memuat hasil berikutnya.');
    } finally {
      setLoadingMore(false);
    }
  };

  const isEmptyQuery = query.trim().length === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-2.5 sm:p-6 pt-12 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Ayat Al-Qur'an"
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[82dvh] rounded-2xl border border-[#D9C49D] dark:border-[#342D46] bg-[#FFFDF7] dark:bg-[#16131E] text-[#18141E] dark:text-[#F3EEE3] shadow-2xl flex flex-col overflow-hidden">
        {/* Search input bar */}
        <div className="p-3 sm:p-3.5 border-b border-[#EFE2C2] dark:border-[#292338] bg-[#FBF4E3] dark:bg-[#1C1826] flex items-center gap-2 shrink-0">
          <Search className="w-5 h-5 text-[#431060] dark:text-[#E6C15A] shrink-0 ml-1" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari ayat (mis. sabar, 2:255, yasin 36, hal 42, atau Arab)..."
            className="flex-1 h-10 bg-transparent text-sm sm:text-[15px] text-[#18141E] dark:text-[#F3EEE3] placeholder:text-[#867968] focus:outline-none min-w-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Hapus kata kunci"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6E6254] dark:text-[#A09686] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="px-2.5 h-8 rounded-lg text-xs font-semibold text-[#5A4E3F] dark:text-[#BFB39E] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap"
          >
            Tutup
          </button>
        </div>

        {/* Results body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-3 sm:p-4 space-y-4">
          {isEmptyQuery ? (
            <div className="space-y-4 py-1">
              <div>
                <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686] mb-2">
                  Contoh pencarian cepat
                </h3>
                <div className="flex flex-wrap gap-2">
                  {QUICK_QUERIES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="px-3 py-1.5 rounded-lg border border-[#E2D0AB] dark:border-[#312A42] bg-[#FBF4E3] dark:bg-[#1E1A2B] text-xs font-medium text-[#2E251D] dark:text-[#E2D9C8] hover:bg-[#F3E4BE] dark:hover:bg-[#29233A] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {recent.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686] mb-2">
                    Pencarian terakhir
                  </h3>
                  <div className="divide-y divide-[#F2E6CB] dark:divide-[#241F31]">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="w-full py-2 px-2 rounded-lg flex items-center gap-2.5 text-left text-sm hover:bg-[#FBF4E3] dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                      >
                        <Clock className="w-4 h-4 text-[#867968] shrink-0" />
                        <span className="truncate">{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Direct jump suggestion */}
              {directJump && (
                <button
                  type="button"
                  onClick={() => {
                    if (directJump.type === 'page' && directJump.page) {
                      setRecent(saveRecent(query));
                      onJumpToPage(directJump.page);
                      onClose();
                    } else if (directJump.verseKey) {
                      openVerseKey(directJump.verseKey);
                    }
                  }}
                  className="w-full text-left px-4 py-3 rounded-xl bg-[#431060] hover:bg-[#56177A] dark:bg-[#D6AE4B] dark:hover:bg-[#E2BD5E] text-white dark:text-[#17141E] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{directJump.label}</div>
                    <div className="text-xs opacity-85 truncate">{directJump.sublabel}</div>
                  </div>
                  {resolvingKey === directJump.verseKey ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  )}
                </button>
              )}

              {/* Instant matching surahs */}
              {matchingSurahs.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686] mb-1.5">
                    Surah terkait
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {matchingSurahs.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setRecent(saveRecent(query));
                          onJumpToPage(ch.pages[0], `${ch.id}:1`);
                          onClose();
                        }}
                        className="text-left px-3 py-2 rounded-xl border border-[#E6D5B3] dark:border-[#2C263C] bg-[#FBF4E3]/70 dark:bg-[#1B1726] hover:bg-[#F3E4BE] dark:hover:bg-[#262036] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate tabular-nums">
                            {ch.id}. {ch.name_simple}
                          </div>
                          <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484] truncate">
                            {ch.translated_name.name} · Hal. {ch.pages[0]}
                          </div>
                        </div>
                        <span className="arabic-text text-lg text-[#165E3A] dark:text-[#E6C15A] shrink-0">
                          {ch.name_arabic}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Verse search results */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686]">
                    Hasil ayat
                  </h3>
                  {!loading && totalResults > 0 && (
                    <span className="text-xs text-[#6A5E50] dark:text-[#A09686] tabular-nums">
                      {totalResults.toLocaleString('id-ID')} ayat ditemukan
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#6E6254] dark:text-[#A09686]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#431060] dark:text-[#E6C15A]" />
                    <span>Mencari ayat...</span>
                  </div>
                ) : error ? (
                  <p className="py-6 text-center text-xs text-[#B91C1C] dark:text-[#F87171]">
                    {error}
                  </p>
                ) : results.length === 0 && !directJump && matchingSurahs.length === 0 ? (
                  <p className="py-10 text-center text-xs text-[#6E6254] dark:text-[#9E9484]">
                    Tidak ada ayat yang cocok dengan “{query}”. Coba kata kunci lain atau format nomor seperti 2:255.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFE2C2] dark:divide-[#262034]">
                    {results.map((item) => {
                      const { chapterId, verseNumber } = parseVerseKey(item.verseKey);
                      const ch = chaptersMap.get(chapterId);
                      const tokens = parseHighlightTokens(item.translationRaw);
                      const isResolving = resolvingKey === item.verseKey;

                      return (
                        <button
                          key={`${item.verseKey}-${item.verseId}`}
                          type="button"
                          onClick={() => openVerseKey(item.verseKey)}
                          className="w-full text-left py-3 px-2.5 -mx-1 rounded-xl hover:bg-[#FBF4E3] dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold text-[#431060] dark:text-[#E6C15A] tabular-nums">
                              {ch?.name_simple ?? `Surah ${chapterId}`} : {verseNumber}
                            </span>
                            {isResolving && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#431060] dark:text-[#E6C15A]" />
                            )}
                          </div>
                          <p
                            dir="rtl"
                            lang="ar"
                            className="arabic-text text-xl leading-[1.9] text-[#18141E] dark:text-[#F3EEE3] mb-1 line-clamp-2"
                          >
                            {item.arabicText}
                          </p>
                          <p className="text-xs sm:text-[13px] text-[#3B322A] dark:text-[#CFC7B8] leading-relaxed">
                            {tokens.map((tok, i) =>
                              tok.highlighted ? (
                                <mark
                                  key={i}
                                  className="bg-[#F6DE8A] dark:bg-[#D6AE4B]/30 text-[#18141E] dark:text-[#FFF8E6] rounded-sm px-0.5 font-semibold"
                                >
                                  {tok.text}
                                </mark>
                              ) : (
                                <span key={i}>{tok.text}</span>
                              )
                            )}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {!loading && searchPage < totalPages && (
                  <div className="pt-3 flex justify-center">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      className="px-4 py-2 rounded-xl border border-[#D9C49D] dark:border-[#342D46] bg-[#FBF4E3] dark:bg-[#1E1A2B] text-xs font-semibold hover:bg-[#F3E4BE] dark:hover:bg-[#29233A] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Muat hasil lainnya</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
