import { Check, Minus, Moon, Plus, Sun, Trash2, X } from 'lucide-react';
import { RECITERS } from '../data/constants';
import type { ReaderSettings } from '../types/quran';
import {
  ARABIC_SIZE_STEPS,
  TRANSLATION_SIZE_STEPS,
  getArabicSizeClass,
} from '../utils/typography';
import { TajweedText } from './TajweedText';
import { PWAInstallCard } from './PWAWidgets';

const PREVIEW_RAW =
  'بِسْمِ <tajweed class=ham_wasl>ٱ</tajweed>للَّهِ <tajweed class=ham_wasl>ٱ</tajweed><tajweed class=laam_shamsiyah>ل</tajweed>رَّحْمَ<tajweed class=madda_normal>ـٰ</tajweed>نِ <tajweed class=ham_wasl>ٱ</tajweed><tajweed class=laam_shamsiyah>ل</tajweed>رَّح<tajweed class=madda_permissible>ِي</tajweed>مِ';

interface SettingsDrawerProps {
  open: boolean;
  settings: ReaderSettings;
  cachedPageCount: number;
  onUpdate: (patch: Partial<ReaderSettings>) => void;
  onClearCache: () => void;
  onClose: () => void;
}

export function SettingsDrawer({
  open,
  settings,
  cachedPageCount,
  onUpdate,
  onClearCache,
  onClose,
}: SettingsDrawerProps) {
  if (!open) return null;

  const stepArabic = (dir: -1 | 1) => {
    const idx = ARABIC_SIZE_STEPS.findIndex((s) => s >= settings.arabicFontSize);
    const cur = idx === -1 ? ARABIC_SIZE_STEPS.length - 1 : idx;
    const next = Math.max(0, Math.min(ARABIC_SIZE_STEPS.length - 1, cur + dir));
    onUpdate({ arabicFontSize: ARABIC_SIZE_STEPS[next] });
  };

  const stepTranslation = (dir: -1 | 1) => {
    const idx = TRANSLATION_SIZE_STEPS.findIndex((s) => s >= settings.translationFontSize);
    const cur = idx === -1 ? TRANSLATION_SIZE_STEPS.length - 1 : idx;
    const next = Math.max(0, Math.min(TRANSLATION_SIZE_STEPS.length - 1, cur + dir));
    onUpdate({ translationFontSize: TRANSLATION_SIZE_STEPS[next] });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Tampilan dan Audio"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-[min(390px,92vw)] h-full bg-[#FFFDF7] dark:bg-[#15121C] text-[#18141E] dark:text-[#F3EEE3] border-l border-[#D9C49D] dark:border-[#2E273E] shadow-2xl flex flex-col">
        <div className="px-4 py-3 bg-[#431060] dark:bg-[#210D2F] text-white flex items-center justify-between gap-2 shrink-0">
          <h2 className="text-sm font-bold tracking-tight">Pengaturan</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto thin-scroll p-3.5 space-y-4">
          {/* Theme */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686]">
              Tema baca
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'light' })}
                className={`h-11 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  settings.theme === 'light'
                    ? 'border-[#431060] bg-[#431060] text-white'
                    : 'border-[#D9C49D] dark:border-[#322B42] bg-[#FBF4E3] dark:bg-[#1C1826] hover:bg-[#F3E4BE] dark:hover:bg-[#262036]'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Terang</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ theme: 'dark' })}
                className={`h-11 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'border-[#D6AE4B] bg-[#D6AE4B] text-[#17141E]'
                    : 'border-[#D9C49D] dark:border-[#322B42] bg-[#FBF4E3] dark:bg-[#1C1826] hover:bg-[#F3E4BE] dark:hover:bg-[#262036]'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Gelap (Malam)</span>
              </button>
            </div>
          </section>

          {/* View Mode */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686]">
              Mode tampilan
            </h3>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EDE0C2] dark:bg-[#241F32]">
              <button
                type="button"
                onClick={() => onUpdate({ viewMode: 'mushaf' })}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  settings.viewMode === 'mushaf'
                    ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E]'
                    : 'text-[#4C4033] dark:text-[#C5BCAE]'
                }`}
              >
                Mushaf
              </button>
              <button
                type="button"
                onClick={() => onUpdate({ viewMode: 'per-ayat' })}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  settings.viewMode === 'per-ayat'
                    ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E]'
                    : 'text-[#4C4033] dark:text-[#C5BCAE]'
                }`}
              >
                Per Ayat
              </button>
            </div>

            {settings.viewMode === 'mushaf' && (
              <label className="hidden lg:flex items-center justify-between gap-2 pt-2 text-xs cursor-pointer">
                <span className="text-[#3C3124] dark:text-[#DDD5C5]">
                  Tampilkan panel terjemahan di samping
                </span>
                <input
                  type="checkbox"
                  checked={settings.showSideTranslation}
                  onChange={(e) => onUpdate({ showSideTranslation: e.target.checked })}
                  className="w-4 h-4 accent-[#431060] dark:accent-[#D6AE4B]"
                />
              </label>
            )}
          </section>

          {/* Tajwid & Font Size */}
          <section className="space-y-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-semibold">Warna Tajwid</div>
                <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484]">
                  Sorot hukum bacaan langsung pada teks Arab
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.showTajweed}
                onChange={(e) => onUpdate({ showTajweed: e.target.checked })}
                className="w-5 h-5 accent-[#431060] dark:accent-[#D6AE4B]"
              />
            </label>

            {/* Live preview */}
            <div className="rounded-xl border border-[#E6D5B3] dark:border-[#2C263C] bg-[#FBF4E3]/80 dark:bg-[#1B1726] px-3 py-2 text-center">
              <p
                dir="rtl"
                lang="ar"
                className={`arabic-text text-[#18141E] dark:text-[#F3EEE3] ${getArabicSizeClass(
                  settings.arabicFontSize
                )}`}
              >
                <TajweedText
                  raw={PREVIEW_RAW}
                  showTajweed={settings.showTajweed}
                  activeRule={null}
                />
              </p>
            </div>

            {/* Arabic size */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold">Ukuran huruf Arab</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepArabic(-1)}
                  disabled={settings.arabicFontSize <= ARABIC_SIZE_STEPS[0]}
                  aria-label="Perkecil huruf Arab"
                  className="w-9 h-9 rounded-lg border border-[#D9C49D] dark:border-[#342D45] flex items-center justify-center hover:bg-[#FBF4E3] dark:hover:bg-[#241F33] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-11 text-center text-xs font-bold tabular-nums">
                  {settings.arabicFontSize}px
                </span>
                <button
                  type="button"
                  onClick={() => stepArabic(1)}
                  disabled={
                    settings.arabicFontSize >=
                    ARABIC_SIZE_STEPS[ARABIC_SIZE_STEPS.length - 1]
                  }
                  aria-label="Perbesar huruf Arab"
                  className="w-9 h-9 rounded-lg border border-[#D9C49D] dark:border-[#342D45] flex items-center justify-center hover:bg-[#FBF4E3] dark:hover:bg-[#241F33] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Translation size */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold">Ukuran terjemahan</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepTranslation(-1)}
                  disabled={settings.translationFontSize <= TRANSLATION_SIZE_STEPS[0]}
                  aria-label="Perkecil huruf terjemahan"
                  className="w-9 h-9 rounded-lg border border-[#D9C49D] dark:border-[#342D45] flex items-center justify-center hover:bg-[#FBF4E3] dark:hover:bg-[#241F33] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-11 text-center text-xs font-bold tabular-nums">
                  {settings.translationFontSize}px
                </span>
                <button
                  type="button"
                  onClick={() => stepTranslation(1)}
                  disabled={
                    settings.translationFontSize >=
                    TRANSLATION_SIZE_STEPS[TRANSLATION_SIZE_STEPS.length - 1]
                  }
                  aria-label="Perbesar huruf terjemahan"
                  className="w-9 h-9 rounded-lg border border-[#D9C49D] dark:border-[#342D45] flex items-center justify-center hover:bg-[#FBF4E3] dark:hover:bg-[#241F33] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Reciter */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686]">
              Qari murottal
            </h3>
            <div className="space-y-1">
              {RECITERS.map((reciter) => {
                const active = settings.reciterId === reciter.id;
                return (
                  <button
                    key={reciter.id}
                    type="button"
                    onClick={() => onUpdate({ reciterId: reciter.id })}
                    className={`w-full text-left px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#431060] dark:border-[#D6AE4B] bg-[#431060]/8 dark:bg-[#D6AE4B]/12'
                        : 'border-transparent hover:bg-[#FBF4E3] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{reciter.name}</div>
                      <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484]">
                        {reciter.qualityLabel}
                      </div>
                    </div>
                    {active && (
                      <Check className="w-4 h-4 text-[#431060] dark:text-[#E6C15A] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Cache storage */}
          <section className="pt-4 border-t border-[#EFE2C2] dark:border-[#272136] flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold">Cache halaman lokal</div>
              <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484] tabular-nums">
                {cachedPageCount} halaman tersimpan ringan
              </div>
            </div>
            <button
              type="button"
              onClick={onClearCache}
              disabled={cachedPageCount === 0}
              className="px-3 py-2 rounded-lg border border-[#D9C49D] dark:border-[#342D45] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FBF4E3] dark:hover:bg-[#241F33] disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Bersihkan</span>
            </button>
          </section>

          <PWAInstallCard />

          {/* Tentang aplikasi */}
          <section className="pt-4 border-t border-[#EFE2C2] dark:border-[#272136] space-y-2.5">
            <h3 className="text-xs font-semibold text-[#6A5E50] dark:text-[#A09686]">
              Tentang aplikasi
            </h3>
            <div className="rounded-xl border border-[#C9961E]/55 dark:border-[#C99E3A]/40 bg-[#FBF4E3] dark:bg-[#1B1726] p-3.5 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Logo elArjawy Qur'an Tajwid"
                  className="w-9 h-9 rounded-lg object-cover ring-1 ring-[#C9961E]/60 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#431060] dark:text-[#E6C15A] truncate">
                    elArjawy Qur'an Tajwid
                  </div>
                  <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484]">
                    Al-Qur’an Tajwid Berwarna & Terjemahan Indonesia
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#332B24] dark:text-[#DDD5C5]">
                Jika aplikasi ini bermanfaat, cukup doakan kami dan mohon hadiah Al-Fatihah untuk kami sekeluarga.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
