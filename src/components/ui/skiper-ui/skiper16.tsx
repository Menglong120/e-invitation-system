'use client';

import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import React, { useRef } from 'react';

export interface Skiper16Item {
  title: string;
  src: string;
}

const StickyCard_001 = ({
  i,
  title,
  src,
  progress,
  range,
  targetScale,
  accentColor = '#C9A25B',
  onSelect,
}: {
  i: number;
  title: string;
  src: string;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  accentColor?: string;
  onSelect?: (src: string) => void;
}) => {
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div className="sticky top-20 flex items-center justify-center py-6">
      <motion.button
        type="button"
        onClick={() => onSelect?.(src)}
        style={{
          scale,
          top: `${i * 22}px`,
          borderColor: `${accentColor}99`,
        }}
        className="relative flex h-[360px] sm:h-[440px] w-full max-w-[540px] origin-top items-center justify-center overflow-hidden rounded-3xl border-2 bg-[#1A1416] shadow-2xl cursor-pointer group focus:outline-none"
      >
        {/* Soft blurred ambient backdrop so portrait & landscape photos never show harsh bars */}
        <img
          src={src}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover scale-110 blur-xl opacity-45 pointer-events-none"
        />
        {/* Full uncropped foreground image */}
        <img
          src={src}
          alt={title}
          className="relative z-10 max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent px-4 py-3 text-left">
          <span className="text-xs font-medium text-white/95">{title}</span>
        </div>
      </motion.button>
    </div>
  );
};

const Skiper16 = ({
  items,
  accentColor = '#C9A25B',
  hintText = 'អូសចុះក្រោមដើម្បីមើលរូបភាព',
  onSelect,
}: {
  items: Skiper16Item[];
  accentColor?: string;
  hintText?: string;
  onSelect?: (src: string) => void;
}) => {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end'],
  });

  if (!items.length) return null;

  const step = items.length > 1 ? 1 / items.length : 1;

  return (
    <div ref={container} className="relative flex w-full flex-col items-center pb-12 pt-2">
      <div className="mb-4 text-center text-[11px] font-medium opacity-60">{hintText}</div>
      <div className="w-full space-y-6">
        {items.map((item, i) => {
          const targetScale = Math.max(0.84, 1 - (items.length - i - 1) * 0.05);
          return (
            <StickyCard_001
              key={`p_${i}`}
              i={i}
              title={item.title}
              src={item.src}
              progress={scrollYProgress}
              range={[i * step, 1]}
              targetScale={targetScale}
              accentColor={accentColor}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </div>
  );
};

export { Skiper16, StickyCard_001 };
