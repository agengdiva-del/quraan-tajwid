import { Bookmark, BookmarkCheck, Check, Copy, Pause, Play } from 'lucide-react';
import type { Chapter, Verse } from '../types/quran';
import { getTranslationSizeClass } from '../utils/typography';

interface TranslationPanelProps {
  pageNumber: number;
  verses: Verse[];
  chaptersMap: Map<number, Chapter>;
  loading: boolean;
  translationFontSize: number;
  selectedVerseKey: string | null;
  playingVerseKey: string | null;
  isPlaying: boolean;
  bookmarkedKeys: Set<string>;
  copiedVerseKey: string | null;
  onSelectVerse: (verse: Verse) => void;
  onPlayVerse: (verse: Verse) => void;
  onToggleBookmark: (verse: Verse) => void;
  onCopyVerse: (verse: Verse) => void;
}

export function TranslationPanel({
  pageNumber,
  verses,
  chaptersMap,
  loading,
  translationFontSize,
  selectedVerseKey,
  playingVerseKey,
  isPlaying,
  bookmarkedKeys,
  copiedVerseKey,
  onSelectVerse,
  onPlayVerse,
  onToggleBookmark,
  onCopyVerse,
}: TranslationPanelProps) {
  const sizeClass = getTranslationSizeClass(translationFontSize);

  return (
    <aside
      aria-label="Terjemahan Bahasa Indonesia"
      className="h-full min-h-0 rounded-lg border border-[#D9C49D] dark:border-[#302940] bg-[#FFFDF7] dark:bg-[#17141E] flex flex-col overflow-hidden"
    >
      <div className="px-3 py-1.5 border-b border-[#EBDDBB] dark:border-[#292338] bg-[#FBF4E3] dark:bg-[#1C1826] flex items-center justify-between gap-2 shrink-0 h-8 sm:h-[34px]">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <h2 className="text-xs font-bold text-[#1D1824] dark:text-[#F3EEE3] truncate">
            Terjemahan Indonesia
          </h2>
          <span className="text-[10.5px] text-[#6A5E50] dark:text-[#A09686] whitespace-nowrap">
            · Kemenag RI
          </span>
        </div>
        {verses.length > 0 && (
          <span className="text-[11px] font-semibold text-[#5A4E3F] dark:text-[#BFB39E] tabular-nums whitespace-nowrap shrink-0">
            Hal. {pageNumber} · {verses.length} ayat
          </span>
        )}
      </div>

      <div
        id="translation-scroll"
        className="flex-1 min-h-0 overflow-y-auto thin-scroll bg-ornament-reading divide-y divide-[#F0E3C6] dark:divide-[#241F30] px-1.5"
      >
        {loading ? (
          <div className="p-3 space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2 animate-pulse">
                <div className="h-3.5 w-24 rounded bg-[#EFE3C6] dark:bg-[#262134]" />
                <div className="h-3 w-full rounded bg-[#F3E9D2] dark:bg-[#221D2E]" />
                <div className="h-3 w-5/6 rounded bg-[#F3E9D2] dark:bg-[#221D2E]" />
              </div>
            ))}
          </div>
        ) : (
          verses.map((verse, idx) => {
            const chapter = chaptersMap.get(verse.chapter_id);
            const showSurahHeading =
              idx === 0 || verses[idx - 1].chapter_id !== verse.chapter_id;
            const isActiveAudio = playingVerseKey === verse.verse_key;
            const isThisPlaying = isActiveAudio && isPlaying;
            const isSelected = selectedVerseKey === verse.verse_key;
            const isBookmarked = bookmarkedKeys.has(verse.verse_key);
            const isCopied = copiedVerseKey === verse.verse_key;

            return (
              <div key={verse.verse_key}>
                {showSurahHeading && chapter && (
                  <div className="px-2 pt-2 pb-1 text-[11px] font-bold text-[#165E3A] dark:text-[#E6C15A] tracking-tight">
                    {chapter.id}. {chapter.name_simple}
                    <span className="font-normal text-[#6E6254] dark:text-[#9E9484]">
                      {' '}
                      — {chapter.translated_name.name}
                    </span>
                  </div>
                )}

                <div
                  id={`trans-${verse.verse_key.replace(':', '-')}`}
                  onClick={() => onSelectVerse(verse)}
                  className={`group rounded-md px-2 py-2 my-0.5 transition-colors cursor-pointer ${
                    isActiveAudio
                      ? 'bg-[#FAF0C8]/80 dark:bg-[#2D203B]'
                      : isSelected
                        ? 'bg-[#F5EBD0]/65 dark:bg-[#231B2F]'
                        : 'hover:bg-[#FAF4E4]/70 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-[#431060] dark:text-[#E6C15A] tabular-nums">
                      {verse.verse_key}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPlayVerse(verse);
                        }}
                        aria-label={
                          isThisPlaying
                            ? `Jeda ayat ${verse.verse_key}`
                            : `Putar ayat ${verse.verse_key}`
                        }
                        className="w-7 h-7 rounded-md flex items-center justify-center text-[#431060] dark:text-[#E6C15A] hover:bg-[#431060]/10 dark:hover:bg-[#E6C15A]/15 transition-colors cursor-pointer"
                      >
                        {isThisPlaying ? (
                          <Pause className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(verse);
                        }}
                        aria-label={
                          isBookmarked
                            ? `Hapus penanda ${verse.verse_key}`
                            : `Tandai ayat ${verse.verse_key}`
                        }
                        className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'text-[#431060] dark:text-[#F2C94C]'
                            : 'text-[#7A6E5E] dark:text-[#9A9080] hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCopyVerse(verse);
                        }}
                        aria-label={`Salin ayat ${verse.verse_key}`}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-[#7A6E5E] dark:text-[#9A9080] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-[#198234] dark:text-[#4ADE80]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className={`text-[#2F2720] dark:text-[#D9D1C2] ${sizeClass}`}>
                    {verse.translation}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
