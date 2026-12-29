import { ArrowRight, Award, BookOpen, Trash2, X } from 'lucide-react';
import { TOTAL_PAGES } from '../data/constants';
import type { Bookmark, LastRead } from '../types/quran';

interface BookmarkDrawerProps {
  open: boolean;
  lastRead: LastRead | null;
  bookmarks: Bookmark[];
  completedPagesCount: number;
  khatamPercent: number;
  onJumpToPage: (pageNumber: number, verseKey?: string) => void;
  onOpenHistory: () => void;
  onOpenDoaKhatam: () => void;
  onRemoveBookmark: (verseKey: string) => void;
  onClose: () => void;
}

export function BookmarkDrawer({
  open,
  lastRead,
  bookmarks,
  completedPagesCount,
  khatamPercent,
  onJumpToPage,
  onOpenHistory,
  onOpenDoaKhatam,
  onRemoveBookmark,
  onClose,
}: BookmarkDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Penanda Ayat dan Terakhir Dibaca"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-[min(380px,92vw)] h-full bg-[#FFFDF7] dark:bg-[#15121C] text-[#18141E] dark:text-[#F3EEE3] border-l border-[#D9C49D] dark:border-[#2E273E] shadow-2xl flex flex-col">
        <div className="px-4 py-3 bg-[#431060] dark:bg-[#210D2F] text-white flex items-center justify-between gap-2 shrink-0">
          <h2 className="text-sm font-bold tracking-tight">Penanda & Terakhir Dibaca</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup penanda"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-5">
          {/* Last Read card */}
          <section>
            <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686] mb-2">
              Terakhir dibaca
            </h3>
            {lastRead ? (
              <button
                type="button"
                onClick={() => {
                  onJumpToPage(lastRead.pageNumber, lastRead.verseKey);
                  onClose();
                }}
                className="w-full text-left p-3.5 rounded-xl border border-[#C9961E]/60 dark:border-[#C99E3A]/45 bg-[#FBF4E3] dark:bg-[#1E1A2B] hover:bg-[#F3E4BE] dark:hover:bg-[#272138] flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#431060] dark:bg-[#D6AE4B] text-white dark:text-[#17141E] flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{lastRead.chapterName}</div>
                    <div className="text-xs text-[#6A5E50] dark:text-[#A69C8C] tabular-nums">
                      Ayat {lastRead.verseNumber} · Juz {lastRead.juzNumber} · Hal.{' '}
                      {lastRead.pageNumber}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#431060] dark:text-[#E6C15A] shrink-0" />
              </button>
            ) : (
              <p className="text-xs text-[#6E6254] dark:text-[#9E9484]">
                Posisi bacaan Anda akan tersimpan otomatis saat berpindah halaman.
              </p>
            )}
          </section>

          {/* Compact Khatam progress link */}
          <section>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (completedPagesCount >= TOTAL_PAGES) {
                  onOpenDoaKhatam();
                } else {
                  onOpenHistory();
                }
              }}
              className="w-full text-left p-3 rounded-xl border border-[#DCCBA6] dark:border-[#2E273E] bg-[#FBF4E3]/70 dark:bg-[#191523] hover:bg-[#F3E4BE] dark:hover:bg-[#241E32] transition-colors cursor-pointer space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#431060] dark:text-[#E6C15A]">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {completedPagesCount >= TOTAL_PAGES
                      ? 'Khatam 100% · Baca Doa'
                      : 'Progres Khatam & Riwayat'}
                  </span>
                </span>
                <span className="text-[11px] font-bold text-[#165E3A] dark:text-[#4ADE80] tabular-nums">
                  {khatamPercent}% · {completedPagesCount}/{TOTAL_PAGES} hal.
                </span>
              </div>
              <progress
                value={completedPagesCount}
                max={TOTAL_PAGES}
                aria-label="Progres khatam Al-Qur'an"
                className="khatam-progress w-full h-1.5 block"
              />
            </button>
          </section>

          {/* Saved bookmarks */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686]">
                Ayat tersimpan
              </h3>
              <span className="text-xs text-[#6A5E50] dark:text-[#A09686] tabular-nums">
                {bookmarks.length} ayat
              </span>
            </div>

            {bookmarks.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-xl border border-dashed border-[#D9C49D] dark:border-[#322B42]">
                <p className="text-xs text-[#6E6254] dark:text-[#9E9484] leading-relaxed">
                  Belum ada ayat yang ditandai. Ketuk sebuah ayat lalu pilih ikon penanda untuk menyimpannya di sini.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EFE2C2] dark:divide-[#262034]">
                {bookmarks.map((bm) => (
                  <div
                    key={bm.verseKey}
                    className="py-3 flex items-start justify-between gap-2 group"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToPage(bm.pageNumber, bm.verseKey);
                        onClose();
                      }}
                      className="flex-1 text-left min-w-0 rounded-lg hover:bg-[#FBF4E3]/70 dark:hover:bg-white/[0.03] p-1 -m-1 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#431060] dark:text-[#E6C15A] tabular-nums">
                        {bm.chapterName} : {bm.verseNumber}
                        <span className="font-normal text-[#7A6E5E] dark:text-[#9A9080]">
                          {' '}
                          · Hal. {bm.pageNumber}
                        </span>
                      </div>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="arabic-text text-xl leading-[1.8] text-[#18141E] dark:text-[#F3EEE3] truncate mt-0.5"
                      >
                        {bm.arabicSnippet}
                      </p>
                      <p className="text-xs text-[#4A3F35] dark:text-[#C8BFAF] line-clamp-2 mt-0.5">
                        {bm.translationSnippet}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(bm.verseKey)}
                      aria-label={`Hapus penanda ${bm.chapterName} ayat ${bm.verseNumber}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8A7D6B] hover:text-[#B91C1C] dark:hover:text-[#F87171] hover:bg-black/5 dark:hover:bg-white/5 shrink-0 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
