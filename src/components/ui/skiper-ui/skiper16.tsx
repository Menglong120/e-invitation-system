'use client';

import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import React, { useRef, type RefObject } from 'react';
import { toKhmerDigits } from '@/lib/khmerDate';

export interface Skiper16Item {
  title: string;
  src: string;
}

const StickyCard_001 = ({
  i,
  total,
  title,
  src,
  progress,
  range,
  targetScale,
  accentColor = '#7A1C24',
  isKm = true,
  compact = false,
  onSelect,
}: {
  i: number;
  total: number;
  title: string;
  src: string;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  accentColor?: string;
  isKm?: boolean;
  compact?: boolean;
  onSelect?: (src: string) => void;
}) => {
  const scale = useTransform(progress, range, [1, targetScale]);
  // Gentle keepsake album tilt as previous cards tuck behind the incoming photo
  const tiltDir = i % 2 === 0 ? -1 : 1;
  const rotate = useTransform(progress, range, [0, tiltDir * (compact ? 1.1 : 1.5)]);
  // Subtle warm depth dimming on cards tucked behind the active print
  const veilOpacity = useTransform(progress, range, [0, 0.16]);
  // Subtle parallax zoom on the photo itself while scrolling
  const imgScale = useTransform(progress, range, [1.06, 1]);

  const counterLabel = isKm
    ? `${toKhmerDigits(String(i + 1))} / ${toKhmerDigits(String(total))}`
    : `${i + 1} / ${total}`;

  return (
    <div
      className={`sticky flex items-center justify-center ${
        compact ? 'top-4 py-2' : 'top-20 py-4 sm:py-5'
      }`}
    >
      <motion.button
        type="button"
        onClick={() => onSelect?.(src)}
        style={{
          scale,
          rotate,
          top: `${i * (compact ? 10 : 18)}px`,
          borderColor: `${accentColor}52`,
        }}
        className={`relative w-full origin-top bg-[#FAF7F0] border shadow-[0_18px_42px_rgba(0,0,0,0.16)] cursor-pointer group focus:outline-none text-left transition-shadow duration-300 hover:shadow-[0_24px_54px_rgba(0,0,0,0.22)] ${
          compact ? 'max-w-[260px] p-1.5 rounded-[2px]' : 'max-w-[520px] p-2.5 sm:p-3 rounded-[2px]'
        }`}
      >
        {/* Crisp full-bleed photo frame — ZERO blurred dark/gray letterbox bars */}
        <div
          className={`relative w-full overflow-hidden border border-black/10 bg-[#EAE3D2] ${
            compact ? 'aspect-[5/4]' : 'aspect-[5/4] sm:aspect-[4/3]'
          }`}
        >
          <motion.img
            src={src}
            alt={title}
            loading="lazy"
            style={{ scale: imgScale }}
            className="w-full h-full object-cover object-[center_25%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {/* Subtle warm depth veil as this card recedes behind the next photo */}
          <motion.div
            style={{ opacity: veilOpacity }}
            className="pointer-events-none absolute inset-0 bg-[#231915]"
            aria-hidden
          />
        </div>

        {/* Fine-art studio print footer strip */}
        <div
          className={`flex items-center justify-between gap-2 ${
            compact ? 'pt-1.5 px-0.5 text-[9.5px]' : 'pt-2.5 px-1 text-xs'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="w-1.5 h-1.5 rotate-45 shrink-0"
              style={{ backgroundColor: accentColor }}
              aria-hidden
            />
            <span className="font-medium text-[#2A303C] truncate">{title}</span>
          </div>
          <span
            className="shrink-0 font-semibold tabular-nums opacity-75"
            style={{ color: accentColor }}
          >
            {counterLabel}
          </span>
        </div>
      </motion.button>
    </div>
  );
};

const Skiper16 = ({
  items,
  accentColor = '#7A1C24',
  hintText = 'អូសចុះក្រោមដើម្បីមើលរូបភាពជាន់គ្នា',
  isKm = true,
  compact = false,
  scrollContainerRef,
  onSelect,
}: {
  items: Skiper16Item[];
  accentColor?: string;
  hintText?: string;
  isKm?: boolean;
  compact?: boolean;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  onSelect?: (src: string) => void;
}) => {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    ...(scrollContainerRef ? { container: scrollContainerRef } : {}),
    offset: ['start start', 'end end'],
  });

  if (!items.length) return null;

  const step = items.length > 1 ? 1 / items.length : 1;

  return (
    <div
      ref={container}
      className={`relative flex w-full flex-col items-center ${compact ? 'pb-6 pt-1' : 'pb-12 pt-2'}`}
    >
      <div
        className={`flex items-center gap-2 text-center font-medium opacity-70 ${
          compact ? 'mb-2 text-[9.5px]' : 'mb-4 text-[11px]'
        }`}
        style={{ color: accentColor }}
      >
        <span className="h-px w-5 opacity-50" style={{ backgroundColor: accentColor }} />
        <span>{hintText}</span>
        <span className="h-px w-5 opacity-50" style={{ backgroundColor: accentColor }} />
      </div>

      <div className={`w-full ${compact ? 'space-y-3' : 'space-y-5 sm:space-y-6'}`}>
        {items.map((item, i) => {
          const targetScale = Math.max(0.86, 1 - (items.length - i - 1) * 0.042);
          return (
            <StickyCard_001
              key={`p_${i}`}
              i={i}
              total={items.length}
              title={item.title}
              src={item.src}
              progress={scrollYProgress}
              range={[i * step, 1]}
              targetScale={targetScale}
              accentColor={accentColor}
              isKm={isKm}
              compact={compact}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </div>
  );
};

export { Skiper16, StickyCard_001 };
