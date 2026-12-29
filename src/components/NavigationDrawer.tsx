import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  CircleCheck,
  Clock,
  List,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { JUZ_LIST, POPULAR_SURAH_IDS, TOTAL_PAGES } from '../data/constants';
import type {
  Chapter,
  KhatamState,
  LastRead,
  NavTab,
  ReadingHistoryItem,
  ViewMode,
} from '../types/quran';
import { formatRevelationPlace, normalizeQuery } from '../utils/text';
import { SurahIndexStar } from './Ornaments';

interface NavigationDrawerProps {
  open: boolean;
  activeTab: NavTab;
  chapters: Chapter[];
  currentPage: number;
  currentChapterId: number;
  currentJuz: number;
  lastRead: LastRead | null;
  history: ReadingHistoryItem[];
  khatam: KhatamState;
  onChangeTab: (tab: NavTab) => void;
  onSelectPage: (pageNumber: number, targetVerseKey?: string, viewMode?: ViewMode) => void;
  onTogglePageCompleted: (pageNumber: number) => void;
  onResetKhatam: () => void;
  onClearHistory: () => void;
  onOpenDoaKhatam: () => void;
  onClose: () => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

function formatKhatamDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export function NavigationDrawer({
  open,
  activeTab,
  chapters,
  currentPage,
  currentChapterId,
  currentJuz,
  lastRead,
  history,
  khatam,
  onChangeTab,
  onSelectPage,
  onTogglePageCompleted,
  onResetKhatam,
  onClearHistory,
  onOpenDoaKhatam,
  onClose,
}: NavigationDrawerProps) {
  const [filter, setFilter] = useState('');
  const [pageInput, setPageInput] = useState(String(currentPage));
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmResetKhatam, setConfirmResetKhatam] = useState(false);

  useEffect(() => {
    if (open) {
      setPageInput(String(currentPage));
      setConfirmClearHistory(false);
      setConfirmResetKhatam(false);
    }
  }, [open, currentPage, activeTab]);

  const completedSet = useMemo(() => new Set(khatam.completedPages), [khatam.completedPages]);
  const completedCount = completedSet.size;
  const khatamPercent = Math.min(100, Math.round((completedCount / TOTAL_PAGES) * 100));
  const isCurrentPageDone = completedSet.has(currentPage);
  const isKhatamComplete = completedCount >= TOTAL_PAGES;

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
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="Navigasi Al-Qur'an"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-[min(390px,92vw)] h-full bg-[#FFFDF7] dark:bg-[#15121C] text-[#18141E] dark:text-[#F3EEE3] border-r border-[#D9C49D] dark:border-[#2E273E] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 bg-[#431060] dark:bg-[#210D2F] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt=""
              className="w-6 h-6 rounded-md ring-1 ring-[#F2C94C]/55 shrink-0"
            />
            <h2 className="text-sm font-bold tracking-tight truncate">Daftar Al-Qur’an</h2>
          </div>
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
        <div className="p-2.5 sm:p-3 border-b border-[#EFE2C2] dark:border-[#272136] bg-[#FBF4E3] dark:bg-[#1A1624] shrink-0">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#EDE0C2] dark:bg-[#252034]">
            {(
              [
                { id: 'surah', label: 'Surah' },
                { id: 'juz', label: 'Juz' },
                { id: 'halaman', label: 'Hal.' },
                { id: 'riwayat', label: 'Riwayat' },
              ] as Array<{ id: NavTab; label: string }>
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onChangeTab(tab.id);
                    if (tab.id === 'halaman') setPageInput(String(currentPage));
                  }}
                  className={`py-2 px-1 rounded-lg text-[11.5px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E] shadow-sm'
                      : 'text-[#4C4033] dark:text-[#C5BCAE] hover:text-[#18141E] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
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

          {activeTab === 'riwayat' && (
            <div className="p-3.5 sm:p-4 space-y-5">
              {/* Khatam progress card */}
              <section className="rounded-xl border border-[#C9961E]/60 dark:border-[#C99E3A]/45 bg-[#FBF4E3] dark:bg-[#1B1726] p-3.5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-[#431060] dark:text-[#E6C15A] flex items-center gap-1.5">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>Progres Khatam · Putaran {khatam.round}</span>
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#6A5E50] dark:text-[#A69C8C] tabular-nums">
                      {khatamPercent}% · {completedCount}/{TOTAL_PAGES} hal. selesai dibaca
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#165E3A] dark:text-[#4ADE80] tabular-nums">
                    {khatamPercent}%
                  </span>
                </div>

                <progress
                  value={completedCount}
                  max={TOTAL_PAGES}
                  aria-label="Progres khatam Al-Qur'an"
                  className="khatam-progress w-full h-2.5 block"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onTogglePageCompleted(currentPage)}
                    className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      isCurrentPageDone
                        ? 'bg-[#165E3A] border-[#165E3A] text-white dark:bg-[#1F6E47] dark:border-[#4ADE80]/55'
                        : 'bg-[#FFFDF7] border-[#C9961E]/70 text-[#431060] hover:bg-[#F3E4BE] dark:bg-[#15121C] dark:border-[#C99E3A]/45 dark:text-[#E6C15A]'
                    }`}
                  >
                    {isCurrentPageDone ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Hal. {currentPage} Selesai</span>
                      </>
                    ) : (
                      <>
                        <CircleCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>Tandai Hal. {currentPage}</span>
                      </>
                    )}
                  </button>

                  {!confirmResetKhatam ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetKhatam(true)}
                      className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg border border-[#D4BE92] dark:border-[#342D45] bg-[#FFFDF7] dark:bg-[#15121C] hover:bg-[#F2E4C2] dark:hover:bg-[#252034] text-[11px] font-semibold text-[#5E503E] dark:text-[#C5BCAE] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Khatam</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setConfirmResetKhatam(false)}
                        className="py-2 px-2 rounded-lg text-[11px] font-semibold text-[#5E503E] dark:text-[#B8AE9E] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmResetKhatam(false);
                          onResetKhatam();
                        }}
                        className="py-2 px-2.5 rounded-lg bg-[#431060] dark:bg-[#D6AE4B] text-white dark:text-[#17141E] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Ya, Reset
                      </button>
                    </div>
                  )}
                </div>

                {/* Doa Khatam button — prominently highlighted once 100% */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDoaKhatam();
                  }}
                  className={`w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isKhatamComplete
                      ? 'bg-[#431060] hover:bg-[#57187A] text-[#F8DC78] dark:bg-[#D6AE4B] dark:hover:bg-[#E2BD5E] dark:text-[#17141E]'
                      : 'border border-[#C9961E]/55 dark:border-[#C99E3A]/40 bg-[#FFFDF7]/70 dark:bg-[#15121C] text-[#431060] dark:text-[#E6C15A] hover:bg-[#F3E4BE] dark:hover:bg-[#252034]'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isKhatamComplete
                      ? 'Baca Doa Khatam Al-Qur’an & Terjemahan'
                      : 'Lihat Doa Khatam Al-Qur’an'}
                  </span>
                </button>

                {khatam.completedDates.length > 0 && (
                  <div className="pt-2 border-t border-[#E6D5B3] dark:border-[#2C253B] space-y-1">
                    <div className="text-[10.5px] font-semibold text-[#6A5E50] dark:text-[#A09686]">
                      Riwayat khatam sebelumnya
                    </div>
                    {khatam.completedDates.slice(0, 5).map((entry) => (
                      <div
                        key={`${entry.round}-${entry.completedAt}`}
                        className="flex items-center justify-between gap-2 text-[11px] text-[#3C3124] dark:text-[#DFD7C8] tabular-nums"
                      >
                        <span>Putaran ke-{entry.round}</span>
                        <span className="text-[#6A5E50] dark:text-[#A09686]">
                          {formatKhatamDate(entry.completedAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Last read highlight */}
              {lastRead && (
                <section className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686]">
                    Terakhir dibaca
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPage(lastRead.pageNumber, lastRead.verseKey, lastRead.viewMode);
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl border border-[#165E3A]/40 dark:border-[#4ADE80]/30 bg-[#EEF8F2] dark:bg-[#14231B] hover:bg-[#E1F3E8] dark:hover:bg-[#1A2E23] flex items-center justify-between gap-2.5 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#14472D] dark:text-[#A7F3C4] truncate">
                        {lastRead.chapterName} · Ayat {lastRead.verseNumber}
                      </div>
                      <div className="text-[11px] text-[#326B4D] dark:text-[#86EFAC]/85 tabular-nums">
                        Hal. {lastRead.pageNumber} · Juz {lastRead.juzNumber}
                        {lastRead.viewMode
                          ? ` · ${lastRead.viewMode === 'mushaf' ? 'Mushaf' : 'Per Ayat'}`
                          : ''}
                      </div>
                    </div>
                    <BookOpen className="w-4 h-4 text-[#165E3A] dark:text-[#4ADE80] shrink-0" />
                  </button>
                </section>
              )}

              {/* Automatic reading history list */}
              <section className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Riwayat bacaan ({history.length})</span>
                  </h3>

                  {history.length > 0 &&
                    (!confirmClearHistory ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClearHistory(true)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9B2C2C] dark:text-[#F87171] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus Riwayat</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setConfirmClearHistory(false)}
                          className="font-medium text-[#6A5E50] dark:text-[#A69C8C] hover:underline cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmClearHistory(false);
                            onClearHistory();
                          }}
                          className="px-2 py-0.5 rounded bg-[#B91C1C] text-white font-semibold cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                </div>

                {history.length === 0 ? (
                  <p className="py-6 px-3 text-center text-xs text-[#6E6254] dark:text-[#9E9484] rounded-xl border border-dashed border-[#D9C49D] dark:border-[#322B42]">
                    Riwayat bacaan akan tercatat otomatis saat Anda membuka surah, juz, atau halaman Al-Qur’an.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F2E6CB] dark:divide-[#231E30] rounded-xl border border-[#E6D5B3] dark:border-[#2A2338] overflow-hidden bg-[#FFFDF7] dark:bg-[#191523]">
                    {history.map((item) => {
                      const isDone = completedSet.has(item.pageNumber);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectPage(item.pageNumber, item.verseKey, item.viewMode);
                            onClose();
                          }}
                          className="w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-[#FBF4E3] dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18141E] dark:text-[#F3EEE3]">
                              <span className="truncate">
                                {item.chapterName} : {item.verseNumber}
                              </span>
                              {isDone && (
                                <CheckCircle2
                                  aria-label="Halaman selesai dibaca"
                                  className="w-3.5 h-3.5 text-[#165E3A] dark:text-[#4ADE80] shrink-0"
                                />
                              )}
                            </div>
                            <div className="text-[11px] text-[#6A5E50] dark:text-[#A09686] tabular-nums flex items-center gap-1.5 flex-wrap">
                              <span>
                                Hal. {item.pageNumber} · Juz {item.juzNumber}
                              </span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-0.5">
                                {item.viewMode === 'mushaf' ? (
                                  <BookOpen className="w-2.5 h-2.5" />
                                ) : (
                                  <List className="w-2.5 h-2.5" />
                                )}
                                {item.viewMode === 'mushaf' ? 'Mushaf' : 'Per Ayat'}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] text-[#7A6E5E] dark:text-[#968C7D] shrink-0 whitespace-nowrap tabular-nums">
                            {formatRelativeTime(item.visitedAt)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
