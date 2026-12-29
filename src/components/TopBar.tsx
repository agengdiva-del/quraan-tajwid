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
      <div className="max-w-[1440px] mx-auto h-10 sm:h-11 px-1.5 sm:px-3 flex items-center justify-between gap-1">
        {/* Left: Menu + icon-only view mode toggle */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onOpenNav}
            aria-label="Buka daftar Surah, Juz, Halaman, dan Riwayat"
            title="Daftar Al-Qur'an & Riwayat"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Menu className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => onChangeViewMode(viewMode === 'mushaf' ? 'per-ayat' : 'mushaf')}
            aria-label={
              viewMode === 'mushaf' ? 'Ganti ke mode Per Ayat' : 'Ganti ke mode Mushaf'
            }
            title={viewMode === 'mushaf' ? 'Mode Mushaf (ketuk ke Per Ayat)' : 'Mode Per Ayat (ketuk ke Mushaf)'}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/18 active:bg-white/22 text-[#F2C94C] transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            {viewMode === 'mushaf' ? (
              <BookOpen className="w-[17px] h-[17px]" />
            ) : (
              <List className="w-[17px] h-[17px]" />
            )}
          </button>
        </div>

        {/* Center: Brand lockup with app logo */}
        <div className="flex items-center justify-center gap-1.5 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="Logo elArjawy Qur'an Tajwid"
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-md object-cover ring-1 ring-[#F2C94C]/60 shrink-0"
          />
          <h1 className="text-[11.5px] sm:text-sm font-bold tracking-tight whitespace-nowrap truncate text-white">
            elArjawy Qur'an Tajwid
          </h1>
        </div>

        {/* Right: Icon-only utility actions */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Cari ayat atau surah"
            title="Cari ayat (/)"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Search className="w-[17px] h-[17px]" />
          </button>

          <button
            type="button"
            onClick={onOpenBookmarks}
            aria-label={`Buka penanda ayat (${bookmarkCount} tersimpan)`}
            title="Penanda & Terakhir Dibaca"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Bookmark className="w-[17px] h-[17px]" />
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
              <Columns2 className="w-[17px] h-[17px]" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-[17px] h-[17px] text-[#F2C94C]" />
            ) : (
              <Moon className="w-[17px] h-[17px]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Buka pengaturan tampilan dan audio"
            title="Pengaturan"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center hover:bg-white/12 active:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            <Settings className="w-[17px] h-[17px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
