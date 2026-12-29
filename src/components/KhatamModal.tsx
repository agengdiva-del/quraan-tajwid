import { useState } from 'react';
import { Award, Check, Copy, RotateCcw, X } from 'lucide-react';
import { DOA_KHATAM, DOA_KHATAM_LENGKAP } from '../data/constants';
import type { KhatamCompletion } from '../types/quran';

type DoaTab = 'lengkap' | 'ringkas';

interface KhatamModalProps {
  open: boolean;
  round: number;
  isCompleteNow: boolean;
  latestCompletion: KhatamCompletion | null;
  onResetKhatam: () => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

function formatDateId(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export function KhatamModal({
  open,
  round,
  isCompleteNow,
  latestCompletion,
  onResetKhatam,
  onClose,
  onNotify,
}: KhatamModalProps) {
  const [activeTab, setActiveTab] = useState<DoaTab>('lengkap');
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    const payload =
      activeTab === 'lengkap'
        ? [
            DOA_KHATAM_LENGKAP.title,
            '',
            DOA_KHATAM_LENGKAP.bismillah,
            '',
            ...DOA_KHATAM_LENGKAP.sections.flatMap((sec) => [
              sec.arabic,
              '',
              `"${sec.translation}"`,
              '',
            ]),
            DOA_KHATAM_LENGKAP.closingArabic,
            '',
            `"${DOA_KHATAM_LENGKAP.closingTranslation}"`,
          ].join('\n')
        : `${DOA_KHATAM.title}\n\n${DOA_KHATAM.arabic}\n\n"${DOA_KHATAM.translation}"\n\n${DOA_KHATAM.closingArabic}\n\n"${DOA_KHATAM.closingTranslation}"`;

    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      onNotify(
        activeTab === 'lengkap'
          ? 'Doa Khatam (Lengkap) disalin'
          : 'Doa Khatam (Ringkas) disalin'
      );
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Gagal menyalin doa ke clipboard');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Doa Khatam Al-Qur'an"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={() => {
          setConfirmReset(false);
          onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl max-h-[90dvh] rounded-2xl border border-[#C9961E]/75 dark:border-[#C99E3A]/55 bg-[#FFFDF7] dark:bg-[#17141E] text-[#18141E] dark:text-[#F3EEE3] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 bg-gradient-to-r from-[#431060] via-[#511574] to-[#431060] dark:from-[#210D2F] dark:via-[#2C123E] dark:to-[#210D2F] text-white flex items-center justify-between gap-3 shrink-0 border-b border-[#F2C94C]/40">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#F2C94C]/20 border border-[#F2C94C]/60 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-[#F2C94C]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold leading-tight truncate">
                {isCompleteNow ? 'Alhamdulillah, Khatam!' : 'Doa Khatam Al-Qur’an'}
              </h2>
              <p className="text-[11px] text-[#EEDBFA] leading-tight truncate tabular-nums">
                {isCompleteNow
                  ? `Putaran ke-${round} selesai · 604/604 halaman`
                  : latestCompletion
                    ? `Khatam terakhir: ${formatDateId(latestCompletion.completedAt)}`
                    : 'Dibaca saat menyelesaikan 30 Juz Al-Qur’an'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Tutup Doa Khatam"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prayer selector tabs */}
        <div className="px-4 py-2 border-b border-[#E6D5B3] dark:border-[#2A2338] bg-[#FBF4E3] dark:bg-[#1B1726] shrink-0">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EDE0C2] dark:bg-[#252034]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('lengkap');
                setCopied(false);
              }}
              className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'lengkap'
                  ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E] shadow-sm'
                  : 'text-[#4C4033] dark:text-[#C5BCAE] hover:text-[#18141E] dark:hover:text-white'
              }`}
            >
              Doa Lengkap
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('ringkas');
                setCopied(false);
              }}
              className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'ringkas'
                  ? 'bg-[#431060] text-white dark:bg-[#D6AE4B] dark:text-[#17141E] shadow-sm'
                  : 'text-[#4C4033] dark:text-[#C5BCAE] hover:text-[#18141E] dark:hover:text-white'
              }`}
            >
              Doa Ringkas
            </button>
          </div>
        </div>

        {/* Scrollable prayer content */}
        <div className="flex-1 min-h-0 overflow-y-auto thin-scroll p-4 sm:p-5 space-y-4">
          {isCompleteNow && (
            <div className="rounded-xl border border-[#165E3A]/35 dark:border-[#4ADE80]/30 bg-[#EBF7F0] dark:bg-[#13261C] px-3.5 py-2.5 text-xs text-[#14472D] dark:text-[#A7F3C4] leading-relaxed">
              Selamat atas pencapaian khatam putaran ke-{round}. Semoga Allah memberkahi setiap
              huruf yang dibaca dan menjadikannya penyejuk hati serta syafaat di akhirat.
            </div>
          )}

          {activeTab === 'lengkap' ? (
            <div className="rounded-xl border border-[#E4D1AA] dark:border-[#2E273E] bg-[#FBF4E3] dark:bg-[#1D1827] p-4 space-y-4">
              <div className="text-center space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#431060] dark:text-[#E6C15A]">
                  {DOA_KHATAM_LENGKAP.title}
                </h3>
                <p
                  dir="rtl"
                  lang="ar"
                  className="arabic-text text-2xl sm:text-[26px] leading-[1.8] text-[#165E3A] dark:text-[#E7C261]"
                >
                  {DOA_KHATAM_LENGKAP.bismillah}
                </p>
              </div>

              <div className="divide-y divide-[#E4D1AA]/80 dark:divide-[#322B42]">
                {DOA_KHATAM_LENGKAP.sections.map((section, idx) => (
                  <div
                    key={idx}
                    className={`${idx === 0 ? 'pb-3.5' : 'py-3.5'} space-y-2.5`}
                  >
                    <p
                      dir="rtl"
                      lang="ar"
                      className="arabic-text text-right text-2xl sm:text-[26px] leading-[2.1] text-[#18141E] dark:text-[#F5EFE2]"
                    >
                      {section.arabic}
                    </p>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-[#3B3229] dark:text-[#D5CDBD]">
                      <span className="font-semibold text-[#18141E] dark:text-[#F3EEE3]">
                        Artinya:{' '}
                      </span>
                      {section.translation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#E4D1AA]/80 dark:border-[#322B42] pt-3 space-y-2">
                <p
                  dir="rtl"
                  lang="ar"
                  className="arabic-text text-right text-xl sm:text-2xl leading-[2] text-[#18141E] dark:text-[#F5EFE2]"
                >
                  {DOA_KHATAM_LENGKAP.closingArabic}
                </p>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#3B3229] dark:text-[#D5CDBD]">
                  {DOA_KHATAM_LENGKAP.closingTranslation}
                </p>
                <p className="text-[11px] text-[#6E6254] dark:text-[#9E9484] pt-1">
                  {DOA_KHATAM_LENGKAP.note}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E4D1AA] dark:border-[#2E273E] bg-[#FBF4E3] dark:bg-[#1D1827] p-4 space-y-3.5">
              <h3 className="text-center text-xs font-bold uppercase tracking-wider text-[#431060] dark:text-[#E6C15A]">
                {DOA_KHATAM.title}
              </h3>

              <p
                dir="rtl"
                lang="ar"
                className="arabic-text text-right text-2xl sm:text-[26px] leading-[2.05] text-[#18141E] dark:text-[#F5EFE2]"
              >
                {DOA_KHATAM.arabic}
              </p>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#3B3229] dark:text-[#D5CDBD]">
                <span className="font-semibold text-[#18141E] dark:text-[#F3EEE3]">Artinya: </span>
                {DOA_KHATAM.translation}
              </p>

              <div className="border-t border-[#E4D1AA]/80 dark:border-[#322B42] pt-3 space-y-2.5">
                <p
                  dir="rtl"
                  lang="ar"
                  className="arabic-text text-right text-xl sm:text-2xl leading-[2] text-[#18141E] dark:text-[#F5EFE2]"
                >
                  {DOA_KHATAM.closingArabic}
                </p>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#3B3229] dark:text-[#D5CDBD]">
                  {DOA_KHATAM.closingTranslation}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-4 py-3 border-t border-[#E6D5B3] dark:border-[#2A2338] bg-[#FBF4E3]/80 dark:bg-[#14111A] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4BE92] dark:border-[#362E48] bg-[#FFFDF7] dark:bg-[#1E1928] hover:bg-[#F3E6C3] dark:hover:bg-[#282236] text-xs font-semibold text-[#2E251D] dark:text-[#EFE8DA] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#198234] dark:text-[#4ADE80]" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Doa</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2 ml-auto">
            {isCompleteNow && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#165E3A]/45 dark:border-[#4ADE80]/40 text-[#165E3A] dark:text-[#86EFAC] hover:bg-[#165E3A]/8 dark:hover:bg-[#4ADE80]/10 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Putaran Baru</span>
              </button>
            )}

            {isCompleteNow && confirmReset ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-2 rounded-lg text-xs font-semibold text-[#5E5245] dark:text-[#B8AE9E] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetKhatam();
                    onClose();
                  }}
                  className="px-3 py-2 rounded-lg bg-[#165E3A] hover:bg-[#1B7247] dark:bg-[#4ADE80] dark:hover:bg-[#62E693] text-white dark:text-[#111A14] text-xs font-semibold cursor-pointer"
                >
                  Ya, Reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onClose();
                }}
                className="px-4 py-2 rounded-lg bg-[#431060] hover:bg-[#57187A] dark:bg-[#D6AE4B] dark:hover:bg-[#E2BD5E] text-white dark:text-[#17141E] text-xs font-semibold transition-colors cursor-pointer"
              >
                Tutup
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
