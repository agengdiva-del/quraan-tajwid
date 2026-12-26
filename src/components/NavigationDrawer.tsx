import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { JUZ_LIST, POPULAR_SURAH_IDS, TOTAL_PAGES } from '../data/constants';
import type { Chapter, NavTab } from '../types/quran';
import { formatRevelationPlace, normalizeQuery } from '../utils/text';
import { SurahIndexStar } from './Ornaments';

interface NavigationDrawerProps {
  open: boolean;
  activeTab: NavTab;
  chapters: Chapter[];
  currentPage: number;
  currentChapterId: number;
  currentJuz: number;
  onChangeTab: (tab: NavTab) => void;
  onSelectPage: (pageNumber: number, targetVerseKey?: string) => void;
  onClose: () => void;
}

export function NavigationDrawer({
  open,
  activeTab,
  chapters,
  currentPage,
  currentChapterId,
  currentJuz,
  onChangeTab,
  onSelectPage,
  onClose,
}: NavigationDrawerProps) {
  const [filter, setFilter] = useState('');
  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    if (open) {
      setPageInput(String(currentPage));
    }
  }, [open, currentPage]);

  const filteredChapters = useMemo(() => {
    const q = normalizeQuery(filter);
    if (!q) return chapters;
    return chapters.filter((ch) => {
      return (
        String(ch.id) === q ||
        normalizeQuery(ch.name_simple).includes(q) ||
        normalizeQuery(ch.name_complex).includes(q) ||
        normalizeQuery(ch.translated_name.name).includes(q) ||
        ch.name_arabic.includes(filter.trim())
      );
    });
  }, [chapters, filter]);

  const popularChapters = useMemo(
    () =>
      POPULAR_SURAH_IDS.map((id) => chapters.find((c) => c.id === id)).filter(
        (c): c is Chapter => Boolean(c)
      ),
    [chapters]
  );

  if (!open) return null;

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(pageInput, 10);
    if (Number.isFinite(num) && num >= 1 && num <= TOTAL_PAGES) {
      onSelectPage(num);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Navigasi Al-Qur'an">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-[min(370px,90vw)] h-full bg-[#FFFDF7] dark:bg-[#15121C] text-[#18141E] dark:text-[#F3EEE3] border-r border-[#D9C49D] dark:border-[#2E273E] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 bg-[#431060] dark:bg-[#210D2F] text-white flex items-center justify-between gap-2 shrink-0">
          <h2 className="text-sm font-bold tracking-tight">Daftar Al-Qur’an</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup daftar"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="p-3 border-b border-[#EFE2C2] dark:border-[#272136] bg-[#FBF4E3] dark:bg-[#1A1624] shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EDE0C2] dark:bg-[#252034]">
            {(['surah', 'juz', 'halaman'] as NavTab[]).map((tab) => {
              const active = activeTab === tab;
              const label = tab === 'surah' ? 'Surah' : tab === 'juz' ? 'Juz' : 'Halaman';
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    onChangeTab(tab);
                    if (tab === 'halaman') setPageInput(String(currentPage));
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E] shadow-sm'
                      : 'text-[#4C4033] dark:text-[#C5BCAE] hover:text-[#18141E] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {activeTab === 'surah' && (
            <div className="relative mt-2.5">
              <Search className="w-4 h-4 text-[#7A6E5E] dark:text-[#9A9080] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Saring nama atau nomor surah..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#D9C49D] dark:border-[#342D45] bg-[#FFFDF7] dark:bg-[#15121C] text-sm text-[#18141E] dark:text-[#F3EEE3] placeholder:text-[#8A7D6B] focus:outline-none focus:border-[#431060] dark:focus:border-[#D6AE4B]"
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto thin-scroll">
          {activeTab === 'surah' && (
            <div className="divide-y divide-[#F2E6CB] dark:divide-[#231E30] px-2 py-1">
              {filteredChapters.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#6E6254] dark:text-[#9E9484]">
                  Surah tidak ditemukan untuk “{filter}”.
                </p>
              ) : (
                filteredChapters.map((ch) => {
                  const isCurrent = ch.id === currentChapterId;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        onSelectPage(ch.pages[0], `${ch.id}:1`);
                        onClose();
                      }}
                      className={`w-full text-left px-2 py-2 rounded-lg flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#F8EBC6] dark:bg-[#2B203A]'
                          : 'hover:bg-[#FBF4E3] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SurahIndexStar number={ch.id} />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#18141E] dark:text-[#F3EEE3] truncate">
                            {ch.name_simple}
                          </div>
                          <div className="text-[11px] text-[#6A5E50] dark:text-[#A09686] truncate tabular-nums">
                            {ch.translated_name.name} · {ch.verses_count} ayat ·{' '}
                            {formatRevelationPlace(ch.revelation_place)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="arabic-text text-xl text-[#165E3A] dark:text-[#E6C15A] leading-tight">
                          {ch.name_arabic}
                        </div>
                        <div className="text-[10px] text-[#7A6E5E] dark:text-[#968C7D] tabular-nums">
                          Hal. {ch.pages[0]}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'juz' && (
            <div className="divide-y divide-[#F2E6CB] dark:divide-[#231E30] px-2 py-1">
              {JUZ_LIST.map((entry) => {
                const isCurrent = entry.juz === currentJuz;
                return (
                  <button
                    key={entry.juz}
                    type="button"
                    onClick={() => {
                      onSelectPage(entry.startPage, entry.startKey);
                      onClose();
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#F8EBC6] dark:bg-[#2B203A]'
                        : 'hover:bg-[#FBF4E3] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SurahIndexStar number={entry.juz} />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold tabular-nums">
                          Juz {entry.juz}
                        </div>
                        <div className="text-xs text-[#6A5E50] dark:text-[#A09686] truncate">
                          Mulai {entry.surahName} ({entry.startKey})
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#431060] dark:text-[#E6C15A] tabular-nums shrink-0">
                      Hal. {entry.startPage}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'halaman' && (
            <div className="p-4 space-y-5">
              <form onSubmit={handlePageSubmit} className="space-y-2.5">
                <label
                  htmlFor="jump-page-input"
                  className="block text-xs font-semibold text-[#3C3124] dark:text-[#E2D9C8]"
                >
                  Lompat ke halaman mushaf (1 – {TOTAL_PAGES})
                </label>
                <div className="flex gap-2">
                  <input
                    id="jump-page-input"
                    type="number"
                    min={1}
                    max={TOTAL_PAGES}
                    inputMode="numeric"
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    className="flex-1 h-11 px-3.5 rounded-xl border border-[#D9C49D] dark:border-[#342D45] bg-[#FFFDF7] dark:bg-[#1B1726] text-base font-semibold tabular-nums focus:outline-none focus:border-[#431060] dark:focus:border-[#D6AE4B]"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-xl bg-[#431060] hover:bg-[#57187A] dark:bg-[#D6AE4B] dark:hover:bg-[#E4BF62] text-white dark:text-[#17141E] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Buka
                  </button>
                </div>
              </form>

              <div>
                <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686] mb-2.5">
                  Akses cepat surah pilihan
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {popularChapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        onSelectPage(ch.pages[0], `${ch.id}:1`);
                        onClose();
                      }}
                      className="text-left px-3 py-2.5 rounded-xl border border-[#E6D5B3] dark:border-[#2C253B] bg-[#FBF4E3]/70 dark:bg-[#1B1726] hover:bg-[#F5E6C0] dark:hover:bg-[#251F34] transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-semibold truncate">{ch.name_simple}</div>
                      <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484] tabular-nums">
                        Halaman {ch.pages[0]}
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPage(582, '78:1');
                      onClose();
                    }}
                    className="text-left px-3 py-2.5 rounded-xl border border-[#E6D5B3] dark:border-[#2C253B] bg-[#FBF4E3]/70 dark:bg-[#1B1726] hover:bg-[#F5E6C0] dark:hover:bg-[#251F34] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold truncate">Juz ‘Amma (30)</div>
                    <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484] tabular-nums">
                      Halaman 582
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
