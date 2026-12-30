import React from 'react';
import { toArabicDigits } from '../utils/text';

export function QuranBrandIcon({ className = 'w-6 h-6 shrink-0' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 30"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Left cover & page */}
      <path
        d="M3 7.5C7.5 4.8 13.5 5 18 8.8V25.5C13.5 22 7.5 21.8 3 24.2V7.5Z"
        fill="#5D1A84"
        stroke="#F2C94C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Right cover & page */}
      <path
        d="M33 7.5C28.5 4.8 22.5 5 18 8.8V25.5C22.5 22 28.5 21.8 33 24.2V7.5Z"
        fill="#4E1370"
        stroke="#F2C94C"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inner diamond illumination */}
      <path
        d="M18 10.6L25 15.6L18 20.8L11 15.6L18 10.6Z"
        fill="#2E0A44"
        stroke="#F5D77A"
        strokeWidth="1.2"
      />
      <circle cx="18" cy="15.7" r="2" fill="#F2C94C" />
      {/* Gold rehal cradle base */}
      <path
        d="M9 27.2L18 23.6L27 27.2"
        stroke="#D4A024"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CornerMedallion({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2 2H34C28 2 24 6 24 12V14H14V24H12C6 24 2 28 2 34V2Z"
        className="fill-[#F2C94C] dark:fill-[#B88B28]"
      />
      <path
        d="M2 2H32C26 2 22 6 22 11H11V22C6 22 2 26 2 32V2Z"
        className="fill-[#165E3A] dark:fill-[#215C3E]"
      />
      <path
        d="M6 6H20C15 6 12 9 12 12H12C9 12 6 15 6 20V6Z"
        className="fill-[#F8DC78] dark:fill-[#D6AE4B]"
      />
      <rect
        x="8"
        y="8"
        width="6"
        height="6"
        rx="1"
        transform="rotate(45 11 11)"
        className="fill-[#165E3A] dark:fill-[#17141E]"
      />
      <circle cx="11" cy="11" r="1.4" className="fill-[#F2C94C] dark:fill-[#E6C15A]" />
      <circle cx="20" cy="6.5" r="1.1" className="fill-[#F2C94C] dark:fill-[#E6C15A]" />
      <circle cx="6.5" cy="20" r="1.1" className="fill-[#F2C94C] dark:fill-[#E6C15A]" />
    </svg>
  );
}

function FinialKnot({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 22" fill="none" aria-hidden="true" className={className}>
      <path
        d="M1 11C7 6 11 2 16 2C21 2 25 6 31 11C25 16 21 20 16 20C11 20 7 16 1 11Z"
        className="fill-[#165E3A] dark:fill-[#215C3E] stroke-[#C9961E] dark:stroke-[#C99E3A]"
        strokeWidth="1.2"
      />
      <path
        d="M7 11L16 5.5L25 11L16 16.5L7 11Z"
        className="fill-[#F2C94C] dark:fill-[#D6AE4B]"
      />
      <circle cx="16" cy="11" r="2.2" className="fill-[#165E3A] dark:fill-[#17141E]" />
    </svg>
  );
}

export function WingFlourish({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 22" fill="none" aria-hidden="true" className={className}>
      <path
        d="M35 11C26 5 18 2 10 4C14 7 14 9 3 11C14 13 14 15 10 18C18 20 26 17 35 11Z"
        className="fill-[#165E3A] dark:fill-[#215C3E] stroke-[#C9961E] dark:stroke-[#C99E3A]"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M31 11C24 8 19 6.8 14 8C16 9.5 16 10.2 10 11C16 11.8 16 12.5 14 14C19 15.2 24 14 31 11Z"
        className="fill-[#F2C94C] dark:fill-[#D6AE4B]"
      />
      <circle cx="24" cy="11" r="1.6" className="fill-[#165E3A] dark:fill-[#17141E]" />
    </svg>
  );
}

interface MushafHeaderCartoucheProps {
  juzNumber: number;
  surahLabel: string;
  surahNumber: number;
  pageNumber: number;
  sheetLabel: string;
  onOpenJuz: () => void;
  onOpenSurah: () => void;
  onOpenPage: () => void;
}

export function MushafHeaderCartouche({
  juzNumber,
  surahLabel,
  surahNumber,
  pageNumber,
  sheetLabel,
  onOpenJuz,
  onOpenSurah,
  onOpenPage,
}: MushafHeaderCartoucheProps) {
  return (
    <div className="flex items-center justify-center gap-0.5 min-w-0 flex-1 select-none">
      <WingFlourish className="hidden md:block w-5 h-3.5 shrink-0" />

      {/* Halaman left cartouche (authentic RTL Mushaf order) */}
      <button
        type="button"
        onClick={onOpenPage}
        title={`Halaman ${pageNumber} (${sheetLabel}) — lompat halaman`}
        className="relative flex-[1.1] max-w-[126px] h-8 sm:h-[34px] px-2 rounded-full border-[1.5px] border-[#165E3A] dark:border-[#C99E3A]/75 bg-[#FBF4DC] dark:bg-[#1C1826] shadow-[inset_0_0_0_1px_rgba(212,160,36,0.4)] hover:bg-[#F5E8BE] dark:hover:bg-[#252033] transition-colors flex flex-col items-center justify-center min-w-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#431060] dark:focus-visible:outline-[#F2C94C] cursor-pointer"
      >
        <span className="text-[11px] sm:text-xs font-bold text-[#1D1824] dark:text-[#F3EEE3] leading-none whitespace-nowrap tabular-nums">
          Hal. {pageNumber}
        </span>
        <span className="hidden sm:block text-[9px] font-medium text-[#5A4E3F] dark:text-[#BFB39E] leading-[1.1] truncate max-w-full tabular-nums mt-0.5">
          {sheetLabel}
        </span>
      </button>

      <FinialKnot className="w-3.5 h-2.5 sm:w-5 sm:h-3.5 shrink-0 -mx-0.5" />

      {/* Surah center cartouche */}
      <button
        type="button"
        onClick={onOpenSurah}
        title={`${surahLabel} (${surahNumber}) — pilih surah`}
        className="relative flex-[1.9] max-w-[260px] h-8 sm:h-[34px] px-2.5 sm:px-3.5 rounded-full border-[1.5px] border-[#165E3A] dark:border-[#C99E3A]/85 bg-[#FBF4DC] dark:bg-[#1C1826] shadow-[inset_0_0_0_1px_rgba(212,160,36,0.5)] hover:bg-[#F5E8BE] dark:hover:bg-[#252033] transition-colors flex flex-col items-center justify-center min-w-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#431060] dark:focus-visible:outline-[#F2C94C] cursor-pointer"
      >
        <span className="text-[11px] sm:text-[12.5px] font-bold text-[#1D1824] dark:text-[#F5EEDB] leading-none truncate max-w-full">
          {surahLabel}
        </span>
        <span className="hidden sm:block text-[9px] font-medium text-[#5A4E3F] dark:text-[#BFB39E] leading-[1.1] tabular-nums mt-0.5">
          ({surahNumber})
        </span>
      </button>

      <FinialKnot className="w-3.5 h-2.5 sm:w-5 sm:h-3.5 shrink-0 -mx-0.5" />

      {/* Juz right cartouche */}
      <button
        type="button"
        onClick={onOpenJuz}
        title={`Juz ${juzNumber} — pilih juz`}
        className="relative flex-1 max-w-[96px] h-8 sm:h-[34px] px-2 rounded-full border-[1.5px] border-[#165E3A] dark:border-[#C99E3A]/75 bg-[#FBF4DC] dark:bg-[#1C1826] shadow-[inset_0_0_0_1px_rgba(212,160,36,0.4)] hover:bg-[#F5E8BE] dark:hover:bg-[#252033] transition-colors flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#431060] dark:focus-visible:outline-[#F2C94C] cursor-pointer"
      >
        <span className="text-[11px] sm:text-xs font-bold text-[#1D1824] dark:text-[#F3EEE3] leading-none whitespace-nowrap tabular-nums">
          Juz {juzNumber}
        </span>
      </button>

      <WingFlourish className="hidden md:block w-5 h-3.5 shrink-0 -scale-x-100" />
    </div>
  );
}

interface MushafFrameProps {
  pageNumber: number;
  onPageClick?: () => void;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}

export function MushafFrame({ pageNumber, onPageClick, overlay, children }: MushafFrameProps) {
  return (
    <div className="relative flex-1 min-h-0 flex flex-col rounded-md bg-gradient-to-br from-[#F2C94C] via-[#D4A024] to-[#C28A17] dark:from-[#9F7822] dark:via-[#7E5D19] dark:to-[#634812] p-[1.5px] shadow-[0_4px_18px_rgba(44,28,10,0.1)] dark:shadow-[0_6px_22px_rgba(0,0,0,0.42)]">
      {/* Slim emerald ornamental band maximizing inner reading box */}
      <div className="relative flex-1 min-h-0 flex flex-col rounded-[4px] border-[2px] sm:border-[3px] border-[#165E3A] dark:border-[#1E5438] bg-[#E8BE4A] dark:bg-[#8E6B1E] p-[1.5px] sm:p-[2px]">
        {/* Inner fine emerald outline & parchment */}
        <div className="relative flex-1 min-h-0 flex flex-col rounded-[2px] border border-[#165E3A] dark:border-[#246644] bg-[#FFFDF7] dark:bg-[#17141E] p-[1px]">
          <div className="relative flex-1 min-h-0 flex flex-col rounded-[1px] border border-[#D4A024]/60 dark:border-[#C99E3A]/35 overflow-hidden bg-ornament-reading">
            {/* Whisper-faint central Islamic mandala watermark */}
            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              fill="none"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 sm:w-72 sm:h-72 text-[#B8861B]/[0.055] dark:text-[#D6AE4B]/[0.045]"
            >
              <circle cx="120" cy="120" r="106" stroke="currentColor" strokeWidth="1" />
              <circle cx="120" cy="120" r="92" stroke="currentColor" strokeWidth="0.8" />
              <rect
                x="56"
                y="56"
                width="128"
                height="128"
                rx="4"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <rect
                x="56"
                y="56"
                width="128"
                height="128"
                rx="4"
                transform="rotate(45 120 120)"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <circle cx="120" cy="120" r="56" stroke="currentColor" strokeWidth="0.7" />
              <rect
                x="88"
                y="88"
                width="64"
                height="64"
                rx="2"
                transform="rotate(22.5 120 120)"
                stroke="currentColor"
                strokeWidth="0.7"
              />
              <rect
                x="88"
                y="88"
                width="64"
                height="64"
                rx="2"
                transform="rotate(67.5 120 120)"
                stroke="currentColor"
                strokeWidth="0.7"
              />
              <circle cx="120" cy="120" r="18" stroke="currentColor" strokeWidth="0.7" />
            </svg>

            {/* Subtle top diamond accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-[1px] left-1/2 -translate-x-1/2 z-10 bg-[#FFFDF7] dark:bg-[#17141E] px-1"
            >
              <svg viewBox="0 0 16 10" className="w-2.5 h-1.5" fill="none">
                <path
                  d="M8 0.8L14.5 5L8 9.2L1.5 5L8 0.8Z"
                  className="fill-[#F2C94C] dark:fill-[#C99E3A] stroke-[#165E3A] dark:stroke-[#246644]"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            <div
              id="mushaf-scroll"
              className="relative z-[1] flex-1 min-h-0 overflow-y-auto thin-scroll px-3 sm:px-4 md:px-5 pt-2 pb-3.5 flex flex-col"
            >
              {children}
            </div>

            {overlay}
          </div>
        </div>

        {/* Four compact illuminated corner medallions */}
        <CornerMedallion className="pointer-events-none absolute -top-[4px] -left-[4px] w-4 h-4 sm:w-5 sm:h-5" />
        <CornerMedallion className="pointer-events-none absolute -top-[4px] -right-[4px] w-4 h-4 sm:w-5 sm:h-5 rotate-90" />
        <CornerMedallion className="pointer-events-none absolute -bottom-[4px] -right-[4px] w-4 h-4 sm:w-5 sm:h-5 rotate-180" />
        <CornerMedallion className="pointer-events-none absolute -bottom-[4px] -left-[4px] w-4 h-4 sm:w-5 sm:h-5 -rotate-90" />
      </div>

      {/* Bottom center page number medallion */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-10 flex items-center">
        <WingFlourish className="w-4 h-2.5 -mr-1" />
        <button
          type="button"
          onClick={onPageClick}
          title={`Halaman ${pageNumber} — klik untuk berpindah halaman`}
          className="relative min-w-[34px] h-[19px] sm:h-5 px-2 rounded-full border-[1.5px] border-[#165E3A] dark:border-[#C99E3A] bg-[#FBF4DC] dark:bg-[#1E1A2A] shadow-[inset_0_0_0_1px_rgba(212,160,36,0.65)] flex items-center justify-center text-[10.5px] font-bold text-[#1D1824] dark:text-[#F5EEDB] tabular-nums hover:bg-[#F3E4B5] dark:hover:bg-[#2A243A] transition-colors cursor-pointer"
        >
          {pageNumber}
        </button>
        <WingFlourish className="w-4 h-2.5 -ml-1 -scale-x-100" />
      </div>
    </div>
  );
}

interface SurahBannerProps {
  nameArabic: string;
  nameSimple: string;
  translatedName: string;
  versesCount: number;
  revelationLabel: string;
}

export function SurahBanner({
  nameArabic,
  nameSimple,
  translatedName,
  versesCount,
  revelationLabel,
}: SurahBannerProps) {
  return (
    <div className="my-1.5 sm:my-2 rounded-lg border-[1.5px] border-[#165E3A]/80 dark:border-[#C99E3A]/55 bg-gradient-to-r from-[#F3E6C3] via-[#FBF5E4] to-[#F3E6C3] dark:from-[#1E1A2B] dark:via-[#251E35] dark:to-[#1E1A2B] px-3 py-1 sm:py-1.5 shadow-[inset_0_0_0_1.5px_rgba(212,160,36,0.3)] dark:shadow-[inset_0_0_0_1.5px_rgba(33,92,62,0.35)]">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[10.5px] sm:text-[11px] font-medium text-[#4F4334] dark:text-[#C5B9A4] leading-tight min-w-0">
          <div className="truncate">{revelationLabel}</div>
          <div className="tabular-nums opacity-85">{versesCount} ayat</div>
        </div>

        <div className="flex flex-col items-center text-center min-w-0 px-1">
          <span className="arabic-text text-lg sm:text-xl font-bold text-[#165E3A] dark:text-[#E7C261] leading-tight">
            سورة {nameArabic}
          </span>
          <span className="text-[10px] sm:text-[10.5px] font-semibold text-[#3C3124] dark:text-[#E2D9C8] leading-tight truncate max-w-[180px] sm:max-w-none">
            {nameSimple} · {translatedName}
          </span>
        </div>

        <div className="flex items-center justify-end shrink-0">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
            <rect
              x="5"
              y="5"
              width="18"
              height="18"
              rx="1.5"
              className="fill-[#165E3A]/15 dark:fill-[#C99E3A]/15 stroke-[#165E3A] dark:stroke-[#C99E3A]"
              strokeWidth="1.3"
            />
            <rect
              x="5"
              y="5"
              width="18"
              height="18"
              rx="1.5"
              transform="rotate(45 14 14)"
              className="fill-[#F2C94C]/25 dark:fill-[#215C3E]/35 stroke-[#C9961E] dark:stroke-[#C99E3A]"
              strokeWidth="1.3"
            />
            <circle cx="14" cy="14" r="3" className="fill-[#165E3A] dark:fill-[#E7C261]" />
          </svg>
        </div>
      </div>
    </div>
  );
}

interface AyahRosetteProps {
  number: number;
  active?: boolean;
  bookmarked?: boolean;
}

export function AyahRosette({ number, active = false, bookmarked = false }: AyahRosetteProps) {
  const arabicNum = toArabicDigits(number);
  const digits = String(number).length;

  return (
    <span
      className="inline-flex items-center justify-center align-middle mx-0.5 sm:mx-1 select-none relative"
      aria-label={`Ayat ${number}`}
    >
      <svg
        viewBox="0 0 36 36"
        className={`w-[1.08em] h-[1.08em] transition-transform duration-150 ${
          active ? 'scale-110' : ''
        }`}
        fill="none"
        aria-hidden="true"
      >
        {/* Outer 8-point scalloped seal */}
        <path
          d="M18 1.5L22.2 5.4L27.9 4.8L29.6 10.3L34.5 13.3L32.8 18.8L35 24.1L30 26.9L28.6 32.5L22.9 32.1L18 35.5L13.1 32.1L7.4 32.5L6 26.9L1 24.1L3.2 18.8L1.5 13.3L6.4 10.3L8.1 4.8L13.8 5.4L18 1.5Z"
          className={
            active
              ? 'fill-[#F2C94C] stroke-[#431060] dark:fill-[#D6AE4B] dark:stroke-[#FFF7DB]'
              : 'fill-[#F5D678] stroke-[#165E3A] dark:fill-[#3C2F18] dark:stroke-[#D6AE4B]'
          }
          strokeWidth="1.4"
        />
        <circle
          cx="18"
          cy="18.3"
          r="11.2"
          className={
            active
              ? 'fill-[#FFFDF7] stroke-[#C9961E] dark:fill-[#220E30] dark:stroke-[#F2C94C]'
              : 'fill-[#FFFDF7] stroke-[#B8861B] dark:fill-[#17141E] dark:stroke-[#B88B28]'
          }
          strokeWidth="1.1"
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center font-arabic font-bold leading-none pt-[0.06em] ${
          digits >= 3 ? 'text-[0.38em]' : digits === 2 ? 'text-[0.44em]' : 'text-[0.5em]'
        } ${
          active
            ? 'text-[#431060] dark:text-[#F5D77A]'
            : 'text-[#1D1824] dark:text-[#F3EEE3]'
        }`}
      >
        {arabicNum}
      </span>
      {bookmarked && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#431060] dark:bg-[#F2C94C] ring-1 ring-[#FFFDF7] dark:ring-[#17141E]"
        />
      )}
    </span>
  );
}

export function SurahIndexStar({ number }: { number: number }) {
  return (
    <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 36 36" className="w-9 h-9" fill="none" aria-hidden="true">
        <rect
          x="6.5"
          y="6.5"
          width="23"
          height="23"
          rx="2"
          className="fill-[#FBF4DC] dark:fill-[#221D30] stroke-[#C9961E] dark:stroke-[#B88B28]"
          strokeWidth="1.4"
        />
        <rect
          x="6.5"
          y="6.5"
          width="23"
          height="23"
          rx="2"
          transform="rotate(45 18 18)"
          className="fill-none stroke-[#165E3A]/80 dark:stroke-[#2D7A52]"
          strokeWidth="1.3"
        />
      </svg>
      <span className="absolute text-xs font-bold text-[#1D1824] dark:text-[#F3EEE3] tabular-nums">
        {number}
      </span>
    </div>
  );
}
