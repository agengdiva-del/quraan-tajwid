import { TAJWEED_CLASS_MAP } from '../data/constants';
import type { TajweedSegment } from '../types/quran';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(num: number): string {
  return String(num)
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 48;
      return code >= 0 && code <= 9 ? ARABIC_DIGITS[code] : ch;
    })
    .join('');
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

export function cleanTranslation(raw: string): string {
  if (!raw) return '';
  return decodeHtmlEntities(
    raw
      .replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Safely parses Quran.com's `text_uthmani_tajweed` into typed React-ready segments
 * without using dangerouslySetInnerHTML.
 */
export function parseTajweed(raw: string): TajweedSegment[] {
  if (!raw) return [];
  // Remove trailing <span class=end>...</span> verse-end glyph because we render our own rosette
  const stripped = raw.replace(/<span\s+class=["']?end["']?\s*>[\s\S]*?<\/span>/gi, '').trim();
  const segments: TajweedSegment[] = [];
  const tokenRegex = /<tajweed\s+class=["']?([a-z_]+)["']?\s*>([\s\S]*?)<\/tajweed>/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(stripped)) !== null) {
    if (match.index > lastIndex) {
      const plain = decodeHtmlEntities(stripped.slice(lastIndex, match.index).replace(/<[^>]+>/g, ''));
      if (plain) {
        segments.push({ text: plain, category: 'normal', ruleClass: null });
      }
    }
    const ruleClass = match[1].toLowerCase();
    const inner = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ''));
    if (inner) {
      segments.push({
        text: inner,
        category: TAJWEED_CLASS_MAP[ruleClass] ?? 'normal',
        ruleClass,
      });
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < stripped.length) {
    const tail = decodeHtmlEntities(stripped.slice(lastIndex).replace(/<[^>]+>/g, ''));
    if (tail) {
      segments.push({ text: tail, category: 'normal', ruleClass: null });
    }
  }

  return segments;
}

export interface HighlightToken {
  text: string;
  highlighted: boolean;
}

/**
 * Safely converts search snippets containing <em>...</em> into plain React tokens.
 */
export function parseHighlightTokens(raw: string): HighlightToken[] {
  if (!raw) return [];
  const cleaned = raw.replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '');
  const tokens: HighlightToken[] = [];
  const emRegex = /<em>([\s\S]*?)<\/em>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = emRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      const plain = decodeHtmlEntities(cleaned.slice(lastIndex, match.index).replace(/<[^>]+>/g, ''));
      if (plain) tokens.push({ text: plain, highlighted: false });
    }
    const hit = decodeHtmlEntities(match[1].replace(/<[^>]+>/g, ''));
    if (hit) tokens.push({ text: hit, highlighted: true });
    lastIndex = emRegex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    const tail = decodeHtmlEntities(cleaned.slice(lastIndex).replace(/<[^>]+>/g, ''));
    if (tail) tokens.push({ text: tail, highlighted: false });
  }

  return tokens;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`‘\-_.,]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatRevelationPlace(place: string): string {
  return place === 'makkah' ? 'Makkiyah' : place === 'madinah' ? 'Madaniyah' : place;
}

export function parseVerseKey(verseKey: string): { chapterId: number; verseNumber: number } {
  const [c, v] = verseKey.split(':');
  return {
    chapterId: Number.parseInt(c, 10) || 1,
    verseNumber: Number.parseInt(v, 10) || 1,
  };
}
