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
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#2E0C40] bg-ornament-splash text-white select-none cursor-pointer overflow-hidden transition-opacity duration-450 ease-out ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle outer hairline border & corner filigree accents (unbroken above background) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-5 z-20 rounded-xl border border-[#F2C94C]/18"
      />
      {[
        'top-3 left-3 sm:top-5 sm:left-5',
        'top-3 right-3 sm:top-5 sm:right-5 rotate-90',
        'bottom-3 right-3 sm:bottom-5 sm:right-5 rotate-180',
        'bottom-3 left-3 sm:bottom-5 sm:left-5 -rotate-90',
      ].map((pos, idx) => (
        <svg
          key={idx}
          aria-hidden="true"
          viewBox="0 0 48 48"
          fill="none"
          className={`pointer-events-none absolute ${pos} z-20 w-10 h-10 sm:w-12 sm:h-12 text-[#F2C94C]/32`}
        >
          <path d="M2 34V10C2 5.6 5.6 2 10 2H34" stroke="currentColor" strokeWidth="1" />
          <path d="M6 26V12C6 8.7 8.7 6 12 6H26" stroke="currentColor" strokeWidth="0.7" />
          <circle cx="10" cy="10" r="2" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      ))}

      <img
        src="/pwa-512x512.png"
        alt="elArjawy Qur'an Tajwid"
        className={`relative z-10 w-[min(100vw,100dvh)] h-[min(100vw,100dvh)] object-contain rounded-[19%] transition-transform duration-450 ease-out ${
          leaving ? 'scale-98' : 'scale-100 splash-enter'
        }`}
      />

      {/* Subtle bottom loading bar & tap hint */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 sm:bottom-7 pb-[env(safe-area-inset-bottom)] z-20 flex flex-col items-center gap-2.5">
        <div
          aria-hidden="true"
          className="w-36 sm:w-44 h-1 rounded-full bg-white/15 overflow-hidden"
        >
          <div className="h-full rounded-full bg-gradient-to-r from-[#D4A024] via-[#F8DC78] to-[#D4A024] splash-bar" />
        </div>
        <span className="text-[11px] text-[#F5E6C4]/70 tracking-wide">
          Ketuk untuk langsung membaca
        </span>
      </div>
    </div>
  );
}
