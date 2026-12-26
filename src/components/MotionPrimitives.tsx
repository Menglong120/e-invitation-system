'use client';

import type { ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Thin shimmering gold progress bar pinned at the top while scrolling */
export function ScrollProgressBar({ color = '#C9A25B' }: { color?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX, backgroundColor: color }}
      className="fixed top-0 left-0 right-0 h-1 origin-left z-50 pointer-events-none shadow-sm"
    />
  );
}

/** Gentle drifting gold sparkles/petals for romantic Khmer wedding ambiance */
const PETALS = [
  { left: '8%', size: 8, delay: 0, duration: 11 },
  { left: '20%', size: 6, delay: 2.2, duration: 13 },
  { left: '34%', size: 10, delay: 4.5, duration: 12 },
  { left: '52%', size: 7, delay: 1.4, duration: 14 },
  { left: '68%', size: 9, delay: 3.1, duration: 11.5 },
  { left: '82%', size: 6, delay: 0.7, duration: 13.5 },
  { left: '92%', size: 8, delay: 5.0, duration: 12.5 },
];

export function FloatingGoldPetals({ color = '#C9A25B' }: { color?: string }) {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {PETALS.map((petal, idx) => (
        <motion.span
          key={idx}
          initial={{ y: '-8vh', opacity: 0, rotate: 0 }}
          animate={{
            y: '108vh',
            opacity: [0, 0.55, 0.45, 0],
            rotate: [0, 120, 240, 360],
            x: [0, 18, -16, 10],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 1.35,
            backgroundColor: color,
          }}
          className="absolute top-0 rounded-full blur-[0.4px]"
        />
      ))}
    </div>
  );
}

/** Scroll-triggered section reveal with luxury ease */
export function RevealSection({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 34, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.75, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Center-out animated Khmer kbach divider */
export function RevealOrnament({
  src,
  alt = 'Khmer Kbach Divider',
  className = 'w-44 mx-auto my-3 opacity-85',
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  return (
    <motion.img
      src={src}
      alt={alt}
      initial={{ opacity: 0, scaleX: 0.45 }}
      whileInView={{ opacity: 0.9, scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, ease: LUXURY_EASE }}
      className={className}
    />
  );
}

/** Staggered item entrance for countdown cards, agenda rows, gallery photos */
export function StaggerItem({
  children,
  index = 0,
  className = '',
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.08, 0.45), ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
