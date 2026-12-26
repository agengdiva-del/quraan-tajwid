export const ARABIC_SIZE_STEPS = [20, 22, 24, 26, 28, 30, 32, 34, 38, 42] as const;
export const TRANSLATION_SIZE_STEPS = [12, 13, 14, 15, 16, 17, 18] as const;

export function getArabicSizeClass(size: number): string {
  if (size <= 20) return 'text-[20px] leading-[1.9]';
  if (size <= 22) return 'text-[22px] leading-[1.86]';
  if (size <= 24) return 'text-[24px] leading-[1.82]';
  if (size <= 26) return 'text-[26px] leading-[1.78]';
  if (size <= 28) return 'text-[28px] leading-[1.75]';
  if (size <= 30) return 'text-[30px] leading-[1.72]';
  if (size <= 32) return 'text-[32px] leading-[1.68]';
  if (size <= 34) return 'text-[34px] leading-[1.65]';
  if (size <= 38) return 'text-[38px] leading-[1.62]';
  return 'text-[42px] leading-[1.58]';
}

export function getOpeningArabicSizeClass(size: number): string {
  const boosted = Math.min(42, size + 6);
  return getArabicSizeClass(boosted);
}

export function getTranslationSizeClass(size: number): string {
  if (size <= 12) return 'text-[12px] leading-[1.5]';
  if (size <= 13) return 'text-[13px] leading-[1.52]';
  if (size <= 14) return 'text-[14px] leading-[1.54]';
  if (size <= 15) return 'text-[15px] leading-[1.56]';
  if (size <= 16) return 'text-[16px] leading-[1.58]';
  if (size <= 17) return 'text-[17px] leading-[1.6]';
  return 'text-[18px] leading-[1.6]';
}
