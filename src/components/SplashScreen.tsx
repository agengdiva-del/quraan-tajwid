import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const startFadeTimer = window.setTimeout(() => {
      setLeaving(true);
    }, 1250);
    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, 1700);

    return () => {
      window.clearTimeout(startFadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleDismiss = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => {
      onFinish();
    }, 220);
  };

  return (
    <div
      role="presentation"
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 bg-radial from-[#57197A] via-[#431060] to-[#260634] text-white select-none cursor-pointer transition-opacity duration-450 ease-out ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle decorative gold frame border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-7 rounded-2xl border border-[#F2C94C]/22"
      />

      <div
        className={`relative flex flex-col items-center text-center transition-transform duration-450 ease-out ${
          leaving ? 'scale-95' : 'scale-100 splash-enter'
        }`}
      >
        <div className="relative p-1.5 rounded-[28px] bg-gradient-to-br from-[#F8DC78] via-[#D4A024] to-[#8E6211] shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
          <img
            src="/pwa-192x192.png"
            alt="Logo elArjawy Qur'an Tajwid"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-[22px] object-cover block"
          />
        </div>

        <p
          lang="ar"
          dir="rtl"
          className="arabic-text mt-5 text-2xl sm:text-[26px] text-[#F5D77A] leading-tight"
        >
          بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
        </p>

        <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
          elArjawy Qur'an Tajwid
        </h1>

        <p className="mt-1.5 text-xs sm:text-sm text-[#E9D7F7]/85 max-w-xs leading-relaxed">
          Al-Qur’an Tajwid Berwarna · Terjemahan Indonesia · Murottal Per Ayat
        </p>

        {/* Subtle gold loading track */}
        <div
          aria-hidden="true"
          className="mt-7 w-36 h-1 rounded-full bg-white/15 overflow-hidden"
        >
          <div className="h-full rounded-full bg-gradient-to-r from-[#D4A024] via-[#F8DC78] to-[#D4A024] splash-bar" />
        </div>
      </div>

      <span className="absolute bottom-6 pb-[env(safe-area-inset-bottom)] text-[11px] text-white/55 tracking-wide">
        Ketuk untuk langsung membaca
      </span>
    </div>
  );
}
