import React, { useMemo } from 'react';
import {
  Award,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Copy,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { TOTAL_PAGES } from '../data/constants';
import type { Chapter, TajweedCategory, Verse, ViewMode } from '../types/quran';
import { formatRevelationPlace } from '../utils/text';
import {
  getArabicSizeClass,
  getOpeningArabicSizeClass,
  getTranslationSizeClass,
} from '../utils/typography';
import {
  AyahRosette,
  MushafFrame,
  MushafHeaderCartouche,
  SurahBanner,
} from './Ornaments';
import { TajweedText } from './TajweedText';

interface VerseGroup {
  chapterId: number;
  chapter: Chapter | undefined;
  startsChapter: boolean;
  endsChapter: boolean;
  verses: Verse[];
}

interface MushafViewProps {
  pageNumber: number;
  verses: Verse[];
  chaptersMap: Map<number, Chapter>;
  loading: boolean;
  error: string | null;
  viewMode: ViewMode;
  showTajweed: boolean;
  showSideTranslation: boolean;
  activeRule: Exclude<TajweedCategory, 'silent'> | null;
  arabicFontSize: number;
  translationFontSize: number;
  selectedVerseKey: string | null;
  playingVerseKey: string | null;
  isPlaying: boolean;
  bookmarkedKeys: Set<string>;
  copiedVerseKey: string | null;
  isPageCompleted: boolean;
  completedPagesCount: number;
  khatamPercent: number;
  onRetry: () => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onOpenJuz: () => void;
  onOpenSurah: () => void;
  onOpenPage: () => void;
  onOpenHistory: () => void;
  onOpenDoaKhatam: () => void;
  onTogglePageCompleted: () => void;
  onSelectVerse: (verse: Verse | null) => void;
  onPlayVerse: (verse: Verse) => void;
  onToggleBookmark: (verse: Verse) => void;
  onCopyVerse: (verse: Verse) => void;
}

const BISMILLAH_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

export function MushafView({
  pageNumber,
  verses,
  chaptersMap,
  loading,
  error,
  viewMode,
  showTajweed,
  showSideTranslation,
  activeRule,
  arabicFontSize,
  translationFontSize,
  selectedVerseKey,
  playingVerseKey,
  isPlaying,
  bookmarkedKeys,
  copiedVerseKey,
  isPageCompleted,
  completedPagesCount,
  khatamPercent,
  onRetry,
  onPrevPage,
  onNextPage,
  onOpenJuz,
  onOpenSurah,
  onOpenPage,
  onOpenHistory,
  onOpenDoaKhatam,
  onTogglePageCompleted,
  onSelectVerse,
  onPlayVerse,
  onToggleBookmark,
  onCopyVerse,
}: MushafViewProps) {
  const groups = useMemo<VerseGroup[]>(() => {
    const out: VerseGroup[] = [];
    for (const v of verses) {
      const prev = out[out.length - 1];
      if (!prev || prev.chapterId !== v.chapter_id) {
        const ch = chaptersMap.get(v.chapter_id);
        out.push({
          chapterId: v.chapter_id,
          chapter: ch,
          startsChapter: v.verse_number === 1,
          endsChapter: false,
          verses: [v],
        });
      } else {
        prev.verses.push(v);
      }
    }
    for (const g of out) {
      const last = g.verses[g.verses.length - 1];
      g.endsChapter = Boolean(g.chapter && last.verse_number === g.chapter.verses_count);
    }
    return out;
  }, [verses, chaptersMap]);

  const primaryVerse = verses[0];
  const primaryChapter = primaryVerse ? chaptersMap.get(primaryVerse.chapter_id) : undefined;
  const juzNumber = primaryVerse?.juz_number ?? 1;
  const surahLabel = primaryChapter
    ? groups.length > 1
      ? `${primaryChapter.name_simple} +${groups.length - 1}`
      : `Surah ${primaryChapter.name_simple}`
    : `Halaman ${pageNumber}`;
  const surahNumber = primaryChapter?.id ?? primaryVerse?.chapter_id ?? 1;

  let sheetLabel = `dari ${TOTAL_PAGES}`;
  if (primaryChapter && primaryChapter.pages?.length === 2) {
    const [startP, endP] = primaryChapter.pages;
    const totalInSurah = Math.max(1, endP - startP + 1);
    const currentInSurah = Math.max(1, Math.min(totalInSurah, pageNumber - startP + 1));
    sheetLabel =
      totalInSurah === 1
        ? `1 dari 1 lembar`
        : `Lembar ${currentInSurah} dari ${totalInSurah}`;
  }

  const isOpeningPage = pageNumber === 1 || pageNumber === 2;
  const arabicSizeClass = isOpeningPage
    ? getOpeningArabicSizeClass(arabicFontSize)
    : getArabicSizeClass(arabicFontSize);
  const translationSizeClass = getTranslationSizeClass(translationFontSize);

  const selectedVerse = useMemo(
    () => (selectedVerseKey ? verses.find((v) => v.verse_key === selectedVerseKey) ?? null : null),
    [selectedVerseKey, verses]
  );

  const handleVerseKeyDown = (e: React.KeyboardEvent, verse: Verse) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectVerse(verse);
    }
  };

  const selectedOverlay =
    viewMode === 'mushaf' && selectedVerse ? (
      <div
        className={`shrink-0 border-t border-[#C9961E]/60 dark:border-[#C99E3A]/45 bg-[#FBF4E3]/98 dark:bg-[#1E192B]/98 px-3 sm:px-4 py-2 pb-3.5 max-h-[38%] overflow-y-auto thin-scroll ${
          showSideTranslation ? 'lg:hidden' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <div className="text-[11.5px] font-bold text-[#431060] dark:text-[#E6C15A] truncate">
            {chaptersMap.get(selectedVerse.chapter_id)?.name_simple ??
              `Surah ${selectedVerse.chapter_id}`}
            <span aria-hidden="true" className="mx-1 opacity-60">
              ·
            </span>
            <span className="tabular-nums">Ayat {selectedVerse.verse_number}</span>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onPlayVerse(selectedVerse)}
              aria-label="Putar atau jeda ayat ini"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#431060] dark:text-[#E6C15A] hover:bg-[#431060]/10 dark:hover:bg-[#E6C15A]/15 transition-colors cursor-pointer"
            >
              {playingVerseKey === selectedVerse.verse_key && isPlaying ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onToggleBookmark(selectedVerse)}
              aria-label="Simpan penanda ayat ini"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#431060] dark:text-[#E6C15A] hover:bg-[#431060]/10 dark:hover:bg-[#E6C15A]/15 transition-colors cursor-pointer"
            >
              {bookmarkedKeys.has(selectedVerse.verse_key) ? (
                <BookmarkCheck className="w-3.5 h-3.5" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onCopyVerse(selectedVerse)}
              aria-label="Salin ayat dan terjemahan"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#5A4E3F] dark:text-[#BFB39E] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              {copiedVerseKey === selectedVerse.verse_key ? (
                <Check className="w-3.5 h-3.5 text-[#198234] dark:text-[#4ADE80]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectVerse(null)}
              aria-label="Tutup terjemahan ayat"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#5A4E3F] dark:text-[#BFB39E] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className={`text-[#2E2620] dark:text-[#DDD5C5] ${translationSizeClass}`}>
          {selectedVerse.translation}
        </p>
      </div>
    ) : null;

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      {/* Compact single row: icon-only Khatam button + cartouche + icon-only Tandai Selesai button */}
      <div className="mb-1 flex items-center justify-between gap-1 shrink-0">
        <button
          type="button"
          onClick={completedPagesCount >= TOTAL_PAGES ? onOpenDoaKhatam : onOpenHistory}
          aria-label={
            completedPagesCount >= TOTAL_PAGES
              ? 'Baca Doa Khatam Al-Qur’an'
              : `Progres khatam ${khatamPercent}% (${completedPagesCount}/${TOTAL_PAGES} hal.)`
          }
          title={
            completedPagesCount >= TOTAL_PAGES
              ? '100% Khatam — Baca Doa Khatam'
              : `Khatam ${khatamPercent}% · ${completedPagesCount}/${TOTAL_PAGES} hal.`
          }
          className={`w-8 h-8 sm:w-[34px] sm:h-[34px] rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#431060] dark:focus-visible:outline-[#F2C94C] ${
            completedPagesCount >= TOTAL_PAGES
              ? 'bg-[#431060] border-[#F2C94C] text-[#F2C94C] dark:bg-[#D6AE4B] dark:border-[#FFF7DB] dark:text-[#17141E]'
              : 'bg-[#FBF4DC] border-[#165E3A]/60 text-[#431060] hover:bg-[#F5E8BE] dark:bg-[#1C1826] dark:border-[#C99E3A]/55 dark:text-[#E6C15A] dark:hover:bg-[#252033]'
          }`}
        >
          <Award className="w-4 h-4" />
        </button>

        <MushafHeaderCartouche
          juzNumber={juzNumber}
          surahLabel={surahLabel}
          surahNumber={surahNumber}
          pageNumber={pageNumber}
          sheetLabel={sheetLabel}
          onOpenJuz={onOpenJuz}
          onOpenSurah={onOpenSurah}
          onOpenPage={onOpenPage}
        />

        <button
          type="button"
          onClick={onTogglePageCompleted}
          disabled={loading || verses.length === 0}
          aria-pressed={isPageCompleted}
          aria-label={
            isPageCompleted
              ? `Batalkan tanda selesai halaman ${pageNumber}`
              : `Tandai halaman ${pageNumber} selesai dibaca`
          }
          title={
            isPageCompleted
              ? `Halaman ${pageNumber} sudah dibaca`
              : `Tandai halaman ${pageNumber} selesai dibaca`
          }
          className={`w-8 h-8 sm:w-[34px] sm:h-[34px] rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#431060] dark:focus-visible:outline-[#F2C94C] ${
            isPageCompleted
              ? 'bg-[#165E3A] border-[#165E3A] text-white dark:bg-[#1F6E47] dark:border-[#4ADE80]/70 dark:text-[#ECFDF5]'
              : 'bg-[#FBF4DC] border-[#165E3A]/60 text-[#165E3A] hover:bg-[#F5E8BE] dark:bg-[#1C1826] dark:border-[#C99E3A]/55 dark:text-[#E6C15A] dark:hover:bg-[#252033]'
          }`}
        >
          {isPageCompleted ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <CircleCheck className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Frame with compact floating side prev/next page arrows */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        {/* Left arrow = next page (authentic RTL Mushaf turning) */}
        <button
          type="button"
          onClick={onNextPage}
          disabled={pageNumber >= TOTAL_PAGES}
          aria-label="Halaman berikutnya"
          title="Halaman berikutnya (←)"
          className="absolute -left-1.5 sm:-left-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#431060]/85 hover:bg-[#431060] dark:bg-[#2F1642]/90 dark:hover:bg-[#3F1F58] text-white border border-white/25 dark:border-[#D6AE4B]/40 shadow-md flex items-center justify-center transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95 focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Right arrow = previous page (authentic RTL Mushaf turning) */}
        <button
          type="button"
          onClick={onPrevPage}
          disabled={pageNumber <= 1}
          aria-label="Halaman sebelumnya"
          title="Halaman sebelumnya (→)"
          className="absolute -right-1.5 sm:-right-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#431060]/85 hover:bg-[#431060] dark:bg-[#2F1642]/90 dark:hover:bg-[#3F1F58] text-white border border-white/25 dark:border-[#D6AE4B]/40 shadow-md flex items-center justify-center transition-all disabled:opacity-20 disabled:cursor-not-allowed active:scale-95 focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <MushafFrame pageNumber={pageNumber} onPageClick={onOpenPage} overlay={selectedOverlay}>
          {loading ? (
            <div className="my-auto flex flex-col gap-3 py-3" aria-busy="true">
              <span className="sr-only">Memuat halaman {pageNumber}...</span>
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-5 rounded bg-[#EFE3C6]/80 dark:bg-[#252033] animate-pulse ${
                    idx % 3 === 2 ? 'w-5/6 ml-auto' : 'w-full'
                  }`}
                />
              ))}
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 gap-3">
              <p className="text-sm font-semibold text-[#3C2F24] dark:text-[#EFE8DA]">
                Gagal memuat halaman Al-Qur’an
              </p>
              <p className="text-xs text-[#6E6254] dark:text-[#A59B8C] max-w-xs">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#431060] hover:bg-[#57187A] dark:bg-[#D6AE4B] dark:hover:bg-[#E2BD5E] text-white dark:text-[#17141E] text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Coba Lagi</span>
              </button>
            </div>
          ) : viewMode === 'mushaf' ? (
            <div className="my-auto flex flex-col">
              {groups.map((group, gIdx) => (
                <div key={`${group.chapterId}-${gIdx}`} className={gIdx > 0 ? 'mt-2.5' : ''}>
                  {group.startsChapter && group.chapter && (
                    <SurahBanner
                      nameArabic={group.chapter.name_arabic}
                      nameSimple={group.chapter.name_simple}
                      translatedName={group.chapter.translated_name.name}
                      versesCount={group.chapter.verses_count}
                      revelationLabel={formatRevelationPlace(group.chapter.revelation_place)}
                    />
                  )}

                  {group.startsChapter && group.chapter?.bismillah_pre && (
                    <p
                      className="arabic-text text-center text-xl sm:text-2xl leading-[1.6] text-[#18141E] dark:text-[#F3EEE3] mb-1.5 select-text"
                      lang="ar"
                    >
                      {BISMILLAH_TEXT}
                    </p>
                  )}

                  <div
                    dir="rtl"
                    lang="ar"
                    className={`arabic-text text-[#18141E] dark:text-[#F3EEE3] ${arabicSizeClass} ${
                      isOpeningPage
                        ? 'text-center px-1 sm:px-4'
                        : group.endsChapter
                          ? 'text-justify [text-align-last:center]'
                          : 'text-justify [text-align-last:right]'
                    }`}
                  >
                    {group.verses.map((verse) => {
                      const isActiveAudio = playingVerseKey === verse.verse_key;
                      const isSelected = selectedVerseKey === verse.verse_key;
                      const isBookmarked = bookmarkedKeys.has(verse.verse_key);

                      return (
                        <span
                          key={verse.verse_key}
                          id={`mushaf-${verse.verse_key.replace(':', '-')}`}
                          role="button"
                          tabIndex={0}
                          onClick={() =>
                            onSelectVerse(isSelected ? null : verse)
                          }
                          onDoubleClick={() => onPlayVerse(verse)}
                          onKeyDown={(e) => handleVerseKeyDown(e, verse)}
                          aria-label={`Surah ${group.chapter?.name_simple ?? group.chapterId} ayat ${verse.verse_number}`}
                          className={`inline cursor-pointer rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#431060] dark:focus-visible:outline-[#F2C94C] ${
                            isActiveAudio
                              ? 'bg-[#F8E7A8]/85 dark:bg-[#3A2947] box-decoration-clone'
                              : isSelected
                                ? 'bg-[#F3E4B8]/65 dark:bg-[#2A2038] box-decoration-clone'
                                : 'hover:bg-[#F5EBD0]/55 dark:hover:bg-white/[0.04]'
                          }`}
                        >
                          <TajweedText
                            raw={verse.text_uthmani_tajweed}
                            showTajweed={showTajweed}
                            activeRule={activeRule}
                          />
                          <AyahRosette
                            number={verse.verse_number}
                            active={isActiveAudio || isSelected}
                            bookmarked={isBookmarked}
                          />{' '}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Per-Ayat stacked reading mode with Arabic + Indonesian translation */
            <div className="flex-1 flex flex-col divide-y divide-[#EFE2C2] dark:divide-[#262133]">
              {groups.map((group, gIdx) => (
                <div key={`${group.chapterId}-${gIdx}`} className={gIdx > 0 ? 'pt-3' : ''}>
                  {group.startsChapter && group.chapter && (
                    <SurahBanner
                      nameArabic={group.chapter.name_arabic}
                      nameSimple={group.chapter.name_simple}
                      translatedName={group.chapter.translated_name.name}
                      versesCount={group.chapter.verses_count}
                      revelationLabel={formatRevelationPlace(group.chapter.revelation_place)}
                    />
                  )}
                  {group.startsChapter && group.chapter?.bismillah_pre && (
                    <p
                      className="arabic-text text-center text-xl sm:text-2xl leading-[1.6] text-[#18141E] dark:text-[#F3EEE3] pb-2 border-b border-[#EFE2C2] dark:border-[#262133]"
                      lang="ar"
                    >
                      {BISMILLAH_TEXT}
                    </p>
                  )}

                  <div className="divide-y divide-[#EFE2C2] dark:divide-[#262133]">
                    {group.verses.map((verse) => {
                      const isActiveAudio = playingVerseKey === verse.verse_key;
                      const isThisPlaying = isActiveAudio && isPlaying;
                      const isSelected = selectedVerseKey === verse.verse_key;
                      const isBookmarked = bookmarkedKeys.has(verse.verse_key);
                      const isCopied = copiedVerseKey === verse.verse_key;

                      return (
                        <article
                          key={verse.verse_key}
                          id={`mushaf-${verse.verse_key.replace(':', '-')}`}
                          onClick={() => onSelectVerse(verse)}
                          className={`py-2.5 px-2 -mx-2 rounded-lg transition-colors cursor-pointer ${
                            isActiveAudio
                              ? 'bg-[#FAF0C8]/75 dark:bg-[#2E213C]'
                              : isSelected
                                ? 'bg-[#F5EBD0]/55 dark:bg-[#231B2E]'
                                : ''
                          }`}
                        >
                          {/* Compact top bar: ayah badge + inline actions */}
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#431060] dark:text-[#E6C15A] tabular-nums">
                              <span className="w-5 h-5 rounded-full bg-[#F5E6BE] dark:bg-[#272136] border border-[#D4A024]/50 dark:border-[#C99E3A]/40 text-[10.5px] text-[#3C2F20] dark:text-[#EFE6D2] flex items-center justify-center">
                                {verse.verse_number}
                              </span>
                              <span>{verse.verse_key}</span>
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
                                    ? `Jeda ayat ${verse.verse_number}`
                                    : `Putar ayat ${verse.verse_number}`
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
                                    ? `Hapus penanda ayat ${verse.verse_number}`
                                    : `Simpan penanda ayat ${verse.verse_number}`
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
                                aria-label={`Salin ayat ${verse.verse_number}`}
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

                          <p
                            dir="rtl"
                            lang="ar"
                            className={`arabic-text text-right text-[#18141E] dark:text-[#F3EEE3] ${getArabicSizeClass(
                              arabicFontSize
                            )}`}
                          >
                            <TajweedText
                              raw={verse.text_uthmani_tajweed}
                              showTajweed={showTajweed}
                              activeRule={activeRule}
                            />
                            <AyahRosette
                              number={verse.verse_number}
                              active={isActiveAudio || isSelected}
                              bookmarked={isBookmarked}
                            />
                          </p>
                          <p
                            className={`mt-1 text-[#332B24] dark:text-[#D5CDBD] ${translationSizeClass}`}
                          >
                            {verse.translation}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </MushafFrame>
      </div>
    </div>
  );
}
