import {
  Bookmark,
  BookOpen,
  Columns2,
  List,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import type { ViewMode } from '../types/quran';
import { QuranBrandIcon } from './Ornaments';

interface TopBarProps {
  isDark: boolean;
  viewMode: ViewMode;
  showSideTranslation: boolean;
  bookmarkCount: number;
  onChangeViewMode: (mode: ViewMode) => void;
  onToggleSideTranslation: () => void;
  onOpenNav: () => void;
  onOpenSearch: () => void;
  onOpenBookmarks: () => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
}

export function TopBar({
  isDark,
  viewMode,
  showSideTranslation,
  bookmarkCount,
  onChangeViewMode,
  onToggleSideTranslation,
  onOpenNav,
  onOpenSearch,
  onOpenBookmarks,
  onOpenSettings,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className="relative z-30 shrink-0 pt-[env(safe-area-inset-top)] bg-[#431060] dark:bg-[#210D2F] text-white border-b border-[#5B1D80]/60 dark:border-[#3E2154] shadow-xs">
      <div className="max-w-[1280px] mx-auto h-11 sm:h-12 px-1.5 sm:px-3.5 flex items-center justify-between gap-1 sm:gap-3">
        {/* Left: Menu + compact desktop view switcher */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Buka daftar Surah, Juz, dan Halaman"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Menu className="w-[19px] h-[19px]" />
          </button>

          <div className="hidden md:inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white/12 border border-white/15">
            <button
              type="button"
              onClick={() => onChangeViewMode('mushaf')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'mushaf'
                  ? 'bg-[#F2C94C] text-[#1D0B2B]'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              <span>Mushaf</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('per-ayat')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'per-ayat'
                  ? 'bg-[#F2C94C] text-[#1D0B2B]'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              <List className="w-3 h-3" />
              <span>Per Ayat</span>
            </button>
          </div>
        </div>

        {/* Center: Brand lockup */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 min-w-0">
          <QuranBrandIcon className="w-5 h-5 sm:w-6 sm:h-5 shrink-0" />
          <h1 className="text-[11px] sm:text-sm lg:text-[15px] font-bold tracking-tight whitespace-nowrap truncate text-white">
            EL ARJAWY AL-QURAN TAJWID
          </h1>
        </div>

        {/* Right: Compact utility actions */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Cari ayat atau surah"
            title="Cari ayat (/)"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenBookmarks}
            aria-label={`Buka penanda ayat (${bookmarkCount} tersimpan)`}
            title="Penanda & Terakhir Dibaca"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Bookmark className="w-[18px] h-[18px]" />
          </button>

          {viewMode === 'mushaf' && (
            <button
              type="button"
              onClick={onToggleSideTranslation}
              aria-label={
                showSideTranslation
                  ? 'Sembunyikan panel terjemahan'
                  : 'Tampilkan panel terjemahan'
              }
              aria-pressed={showSideTranslation}
              title={
                showSideTranslation
                  ? 'Sembunyikan panel terjemahan'
                  : 'Tampilkan panel terjemahan'
              }
              className={`hidden lg:flex w-9 h-9 rounded-lg items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer ${
                showSideTranslation
                  ? 'bg-white/15 text-[#F2C94C]'
                  : 'hover:bg-white/12 text-white/85'
              }`}
            >
              <Columns2 className="w-[18px] h-[18px]" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            className="hidden sm:flex w-9 h-9 rounded-lg items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px] text-[#F2C94C]" />
            ) : (
              <Moon className="w-[18px] h-[18px]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Buka pengaturan tampilan dan audio"
            title="Pengaturan"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
