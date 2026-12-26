import { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallCard() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  return (
    <section className="pt-3 border-t border-[#EFE2C2] dark:border-[#272136]">
      <div className="rounded-xl border border-[#D9C49D] dark:border-[#342D45] bg-[#FBF4E3] dark:bg-[#1B1726] p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#431060] dark:bg-[#D6AE4B] text-white dark:text-[#17141E] flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">Pasang Aplikasi</div>
            <div className="text-[11px] text-[#6E6254] dark:text-[#9E9484] truncate">
              Akses cepat dari layar utama
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => (isInstallable ? install() : setShowIOSGuide(true))}
          className="px-3 py-1.5 rounded-lg bg-[#431060] hover:bg-[#56177A] dark:bg-[#D6AE4B] dark:hover:bg-[#E4BF62] text-white dark:text-[#17141E] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isInstallable ? 'Pasang' : 'Cara Pasang'}</span>
        </button>
      </div>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan pemasangan iPhone atau iPad"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#D9C49D] dark:border-[#342D45] bg-[#FFFDF7] dark:bg-[#191523] text-[#18141E] dark:text-[#F3EEE3] p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold">Pasang di iPhone / iPad</h4>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Tutup panduan"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#4A3E32] dark:text-[#CFC7B8] leading-relaxed">
              1. Ketuk tombol <strong>Bagikan (Share)</strong> di bilah Safari.<br />
              2. Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2 rounded-xl bg-[#431060] dark:bg-[#D6AE4B] text-white dark:text-[#17141E] text-xs font-semibold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export function OfflineNotice() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[50px] sm:top-[54px] left-1/2 -translate-x-1/2 z-40 px-3 py-1.5 rounded-lg bg-[#92400E] text-[#FFFBEB] text-[11px] font-semibold shadow-md inline-flex items-center gap-1.5 whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Mode Offline — menampilkan halaman tersimpan</span>
    </div>
  );
}
