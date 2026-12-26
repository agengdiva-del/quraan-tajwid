import { X } from 'lucide-react';
import { TAJWEED_LEGEND } from '../data/constants';
import type { TajweedCategory } from '../types/quran';

type LegendCategory = Exclude<TajweedCategory, 'silent'>;

const SWATCH_CLASS: Record<LegendCategory, string> = {
  mad: 'bg-[#198234] dark:bg-[#4ADE80]',
  idgham: 'bg-[#0277BD] dark:bg-[#38BDF8]',
  iqlab: 'bg-[#8E24AA] dark:bg-[#C084FC]',
  ikhfa: 'bg-[#D45500] dark:bg-[#FB923C]',
  ghunnah: 'bg-[#B91C6C] dark:bg-[#F472B6]',
  qalqalah: 'bg-[#C92020] dark:bg-[#F87171]',
  normal: 'bg-[#18141E] dark:bg-[#F3EEE3] ring-1 ring-black/15 dark:ring-white/20',
};

interface TajweedLegendProps {
  showTajweed: boolean;
  activeRule: LegendCategory | null;
  onSelectRule: (rule: LegendCategory | null) => void;
  onEnableTajweed: () => void;
}

export function TajweedLegend({
  showTajweed,
  activeRule,
  onSelectRule,
  onEnableTajweed,
}: TajweedLegendProps) {
  const selectedInfo = activeRule
    ? TAJWEED_LEGEND.find((item) => item.category === activeRule)
    : null;

  return (
    <section
      aria-label="Keterangan Warna Tajwid"
      className="relative mt-3.5 shrink-0 rounded-lg border border-[#D9C49D] dark:border-[#322B42] bg-[#FBF4E3] dark:bg-[#191523] px-2.5 sm:px-3 py-1.5"
    >
      {/* Floating compact rule explanation popover so single-screen height never jumps */}
      {selectedInfo && showTajweed && (
        <div
          role="status"
          className="absolute bottom-[calc(100%+6px)] left-0 right-0 z-20 rounded-lg border border-[#C9961E]/70 dark:border-[#C99E3A]/55 bg-[#FFFDF7] dark:bg-[#1E1A2A] shadow-lg px-3 py-2 flex items-center justify-between gap-2 text-xs"
        >
          <p className="text-[#342B24] dark:text-[#DDD5C5] leading-snug min-w-0">
            <span className="font-bold text-[#18141E] dark:text-[#F5EFE2]">
              {selectedInfo.label}:
            </span>{' '}
            {selectedInfo.description}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline arabic-text text-lg leading-none text-[#18141E] dark:text-[#F5EFE2]">
              {selectedInfo.example}
            </span>
            <button
              type="button"
              onClick={() => onSelectRule(null)}
              aria-label="Tutup keterangan tajwid"
              className="w-6 h-6 rounded flex items-center justify-center text-[#6A5E50] dark:text-[#A09686] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-0.5">
        <span className="text-[11px] sm:text-xs font-bold text-[#241D2C] dark:text-[#EFE9DC] whitespace-nowrap mr-0.5">
          Tajwid:
        </span>

        {TAJWEED_LEGEND.map((item) => {
          const isActive = showTajweed && activeRule === item.category;
          const isDim = !showTajweed || (activeRule !== null && !isActive);
          return (
            <button
              key={item.category}
              type="button"
              onClick={() => {
                if (!showTajweed) onEnableTajweed();
                onSelectRule(activeRule === item.category ? null : item.category);
              }}
              aria-pressed={isActive}
              title={`Sorot hukum ${item.label}`}
              className={`inline-flex items-center gap-1 py-0.5 px-1 -mx-0.5 rounded text-[11px] sm:text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#431060] dark:focus-visible:outline-[#F2C94C] ${
                isActive
                  ? 'bg-[#431060]/12 dark:bg-[#F2C94C]/18 text-[#18141E] dark:text-[#FFF9EB] font-semibold'
                  : 'text-[#2B2430] dark:text-[#DFD8CA] hover:bg-black/5 dark:hover:bg-white/5'
              } ${isDim ? 'opacity-50' : ''}`}
            >
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full shrink-0 ${SWATCH_CLASS[item.category]}`}
              />
              <span>{item.category === 'normal' ? 'Normal' : item.label}</span>
            </button>
          );
        })}

        {!showTajweed ? (
          <button
            type="button"
            onClick={onEnableTajweed}
            className="ml-auto text-[11px] font-semibold text-[#431060] dark:text-[#E6C15A] hover:underline whitespace-nowrap cursor-pointer"
          >
            Aktifkan
          </button>
        ) : activeRule ? (
          <button
            type="button"
            onClick={() => onSelectRule(null)}
            className="ml-auto text-[11px] font-semibold text-[#431060] dark:text-[#E6C15A] hover:underline whitespace-nowrap cursor-pointer"
          >
            Reset
          </button>
        ) : null}
      </div>
    </section>
  );
}
