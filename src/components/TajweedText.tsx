import React, { useMemo } from 'react';
import { TAJWEED_CLASS_LABEL } from '../data/constants';
import type { TajweedCategory } from '../types/quran';
import { parseTajweed } from '../utils/text';

interface TajweedTextProps {
  raw: string;
  showTajweed: boolean;
  activeRule: Exclude<TajweedCategory, 'silent'> | null;
}

const CATEGORY_CLASS: Record<TajweedCategory, string> = {
  mad: 'tj-mad',
  idgham: 'tj-idgham',
  iqlab: 'tj-iqlab',
  ikhfa: 'tj-ikhfa',
  ghunnah: 'tj-ghunnah',
  qalqalah: 'tj-qalqalah',
  silent: 'tj-silent',
  normal: 'tj-normal',
};

/**
 * Renders parsed Tajwid Arabic segments using color-only inline <span> elements
 * so Arabic cursive shaping/ligatures remain completely unbroken across rules.
 */
export const TajweedText = React.memo(function TajweedText({
  raw,
  showTajweed,
  activeRule,
}: TajweedTextProps) {
  const segments = useMemo(() => parseTajweed(raw), [raw]);

  return (
    <>
      {segments.map((seg, idx) => {
        if (!showTajweed) {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }

        const isMatch = activeRule !== null && seg.category === activeRule;
        const isDimmed =
          activeRule !== null &&
          !(activeRule === 'normal'
            ? seg.category === 'normal' || seg.category === 'silent'
            : isMatch);

        const cls = [
          CATEGORY_CLASS[seg.category],
          isDimmed ? 'tj-dim' : '',
          isMatch && activeRule !== 'normal' ? 'tj-focus' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const tooltip =
          seg.ruleClass && seg.category !== 'normal'
            ? TAJWEED_CLASS_LABEL[seg.ruleClass]
            : undefined;

        return (
          <span key={idx} className={cls} title={tooltip}>
            {seg.text}
          </span>
        );
      })}
    </>
  );
});
