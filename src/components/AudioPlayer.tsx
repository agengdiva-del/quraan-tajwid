import { useState } from 'react';
import {
  Check,
  ListMusic,
  Loader2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RECITERS } from '../data/constants';
import type { RepeatMode } from '../types/quran';
import { formatTime } from '../utils/text';

interface AudioPlayerProps {
  surahLabel: string;
  ayahLabel: string;
  reciterId: string;
  isPlaying: boolean;
  isBuffering: boolean;
  isMuted: boolean;
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  playbackRate: number;
  autoNextPage: boolean;
  disabled: boolean;
  onTogglePlay: () => void;
  onPrevAyah: () => void;
  onNextAyah: () => void;
  onSeek: (time: number) => void;
  onToggleMute: () => void;
  onCycleRepeat: () => void;
  onChangeReciter: (reciterId: string) => void;
  onChangeRate: (rate: number) => void;
  onToggleAutoNextPage: () => void;
}

const RATES = [0.75, 1, 1.25];

export function AudioPlayer({
  surahLabel,
  ayahLabel,
  reciterId,
  isPlaying,
  isBuffering,
  isMuted,
  currentTime,
  duration,
  repeatMode,
  playbackRate,
  autoNextPage,
  disabled,
  onTogglePlay,
  onPrevAyah,
  onNextAyah,
  onSeek,
  onToggleMute,
  onCycleRepeat,
  onChangeReciter,
  onChangeRate,
  onToggleAutoNextPage,
}: AudioPlayerProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentReciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];

  const repeatTitle =
    repeatMode === 'ayah'
      ? 'Ulangi ayat aktif'
      : repeatMode === 'page'
        ? 'Ulangi halaman aktif'
        : 'Pengulangan nonaktif';

  return (
    <div className="relative z-30 shrink-0 pb-[env(safe-area-inset-bottom)] bg-[#431060] dark:bg-[#210D2F] text-white border-t border-[#5B1D80]/70 dark:border-[#3E2154] shadow-[0_-2px_14px_rgba(0,0,0,0.16)]">
      {/* Quick Qari & speed popover */}
      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Pilih Qari dan kecepatan murottal"
            className="absolute bottom-[calc(100%+10px)] right-3 sm:right-6 z-50 w-[min(320px,calc(100vw-24px))] rounded-2xl border border-[#D4B988] dark:border-[#3E2F56] bg-[#FFFDF7] dark:bg-[#191523] text-[#18141E] dark:text-[#F3EEE3] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#EFE2C2] dark:border-[#2A2438] bg-[#FBF4E3] dark:bg-[#201B2D]">
              <p className="text-xs font-bold text-[#1D1824] dark:text-[#F3EEE3]">
                Qari Murottal Per Ayat
              </p>
            </div>
            <div className="p-2 max-h-60 overflow-y-auto thin-scroll">
              {RECITERS.map((reciter) => {
                const active = reciter.id === reciterId;
                return (
                  <button
                    key={reciter.id}
                    type="button"
                    onClick={() => {
                      onChangeReciter(reciter.id);
                      setMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#431060]/10 dark:bg-[#D6AE4B]/15 text-[#431060] dark:text-[#F2C94C]'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{reciter.name}</div>
                      <div className="text-[11px] text-[#6E6254] dark:text-[#A09686]">
                        {reciter.qualityLabel}
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
            <div className="px-4 py-2.5 border-t border-[#EFE2C2] dark:border-[#2A2438] flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#4A3E32] dark:text-[#CFC7B8]">
                Kecepatan
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#EFE4CA] dark:bg-[#262135]">
                {RATES.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onChangeRate(rate)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      playbackRate === rate
                        ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E]'
                        : 'text-[#4A3E32] dark:text-[#C5BCAE] hover:text-[#18141E] dark:hover:text-white'
                    }`}
                  >
                    {rate}×
                  </button>
                ))}
              </div>
            </div>
            <label className="px-4 py-2.5 border-t border-[#EFE2C2] dark:border-[#2A2438] flex items-center justify-between gap-2 text-xs cursor-pointer">
              <span className="text-[#4A3E32] dark:text-[#CFC7B8]">
                Lanjut ke halaman berikutnya
              </span>
              <input
                type="checkbox"
                checked={autoNextPage}
                onChange={onToggleAutoNextPage}
                className="w-4 h-4 accent-[#431060] dark:accent-[#D6AE4B]"
              />
            </label>
          </div>
        </>
      )}

      <div className="max-w-[1280px] mx-auto h-[50px] sm:h-[52px] px-2.5 sm:px-4 flex items-center gap-2 sm:gap-3.5">
        {/* Left: Transport controls */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onPrevAyah}
            disabled={disabled}
            aria-label="Ayat sebelumnya"
            className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center hover:bg-white/12 transition-colors disabled:opacity-40 cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            disabled={disabled}
            aria-label={isPlaying ? 'Jeda murottal' : 'Putar murottal'}
            className="w-9 h-9 rounded-full border-2 border-white/85 hover:border-[#F2C94C] hover:bg-white/10 active:scale-95 flex items-center justify-center transition-all disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            {isBuffering ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#F2C94C]" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNextAyah}
            disabled={disabled}
            aria-label="Ayat berikutnya"
            className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center hover:bg-white/12 transition-colors disabled:opacity-40 cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>

        {/* Track info */}
        <div className="min-w-0 w-[96px] sm:w-[175px] md:w-[220px] shrink-0">
          <div className="text-xs sm:text-sm font-semibold leading-tight truncate text-white">
            {surahLabel}
          </div>
          <div className="text-[11px] sm:text-xs text-white/75 leading-tight truncate tabular-nums">
            {ayahLabel}
            <span className="hidden md:inline"> · {currentReciter.shortName}</span>
          </div>
        </div>

        {/* Center seek bar */}
        <div className="flex-1 flex items-center gap-2 min-w-[70px]">
          <span className="hidden sm:inline text-[11px] text-white/75 tabular-nums w-9 text-right shrink-0">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration > 0 ? duration : 1}
            step={0.1}
            value={Math.min(currentTime, duration > 0 ? duration : 0)}
            disabled={duration <= 0}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Posisi audio murottal"
            className="audio-range w-full disabled:opacity-50"
          />
          <span className="hidden sm:inline text-[11px] text-white/75 tabular-nums w-9 shrink-0">
            {formatTime(duration)}
          </span>
        </div>

        {/* Right: Volume, Repeat, Qari */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Bunyikan audio' : 'Bisukan audio'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center hover:bg-white/12 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-[19px] h-[19px] text-white/70" />
            ) : (
              <Volume2 className="w-[19px] h-[19px]" />
            )}
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            aria-label={repeatTitle}
            title={repeatTitle}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center hover:bg-white/12 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer ${
              repeatMode !== 'off' ? 'text-[#F2C94C]' : 'text-white/90'
            }`}
          >
            {repeatMode === 'ayah' ? (
              <Repeat1 className="w-[19px] h-[19px]" />
            ) : (
              <Repeat className="w-[19px] h-[19px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Pilih qari dan kecepatan"
            aria-expanded={menuOpen}
            title={`Qari: ${currentReciter.name}`}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center hover:bg-white/12 transition-colors focus-visible:outline-2 focus-visible:outline-[#F2C94C] cursor-pointer ${
              menuOpen ? 'bg-white/15 text-[#F2C94C]' : 'text-white'
            }`}
          >
            <ListMusic className="w-[19px] h-[19px]" />
          </button>
        </div>
      </div>
    </div>
  );
}
