'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type Phase =
  | 'closed'
  | 'sealBreak'
  | 'flipping'
  | 'flapOpen'
  | 'cardOut'
  | 'cardRotate'
  | 'zoom';

const ORDER: Phase[] = ['sealBreak', 'flipping', 'flapOpen', 'cardOut', 'cardRotate', 'zoom'];

const DURATION_MS: Record<Phase, number> = {
  closed: 0,
  sealBreak: 380,
  flipping: 480,
  flapOpen: 380,
  cardOut: 440,
  cardRotate: 480,
  zoom: 360,
};

export const ENVELOPE_STYLES = [
  {
    id: 'cream-red',
    label: 'ស្រោមក្រែម ត្រាក្រហម',
    image: '/images/vecteezy_cream-envelope-with-red-wax-seal-isolated-on-transparent_68082563.png',
  },
  {
    id: 'cream-rose',
    label: 'ស្រោមក្រែម ត្រាផ្កាកុលាប',
    image: '/images/vecteezy_cream-envelope-with-rose-wax-seal-isolated-on-a-transparent_75724033.png',
  },
  {
    id: 'green-gold',
    label: 'ស្រោមបៃតង ត្រាមាស',
    image: '/images/vecteezy_green-invitation-envelope-with-gold-wax-seal_87792237.png',
  },
  {
    id: 'white-heart',
    label: 'ស្រោមស ត្រាបេះដូង',
    image: '/images/vecteezy_white-envelope-with-red-heart-wax-seal-on-transparent_75403473.png',
  },
];

export function KhmerEnvelopeOpening({
  onOpen,
  onStart,
  envelopeImage,
  guestName,
  coupleTitle,
  primaryColor = '#7A1C24',
  accentColor = '#C9A25B',
  bgColor = '#FAF5F0',
  isKm = true,
}: {
  onOpen: () => void;
  onStart?: () => void;
  envelopeImage?: string;
  guestName?: string;
  coupleTitle: string;
  primaryColor?: string;
  accentColor?: string;
  bgColor?: string;
  isKm?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('closed');

  const rawEnvelope = envelopeImage?.trim() || ENVELOPE_STYLES[0].image;
  const activeEnvelopeImage = rawEnvelope.startsWith('/img/')
    ? rawEnvelope.replace('/img/', '/images/')
    : rawEnvelope;

  useEffect(() => {
    const preload = ['/images/front_card.png', '/images/back_card.png', activeEnvelopeImage];
    preload.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [activeEnvelopeImage]);

  function handleStart() {
    if (phase !== 'closed') return;
    onStart?.();
    setPhase('sealBreak');
  }

  function handleEnvelopeClick() {
    if (phase === 'closed') {
      handleStart();
    } else if (phase !== 'zoom') {
      onOpen();
    }
  }

  useEffect(() => {
    if (phase === 'closed') return;
    const index = ORDER.indexOf(phase);
    const timer = setTimeout(() => {
      if (index < ORDER.length - 1) {
        setPhase(ORDER[index + 1]);
      } else {
        onOpen();
      }
    }, DURATION_MS[phase]);
    return () => clearTimeout(timer);
  }, [phase, onOpen]);

  const sealBroken = phase !== 'closed';
  const flipped = phase !== 'closed' && phase !== 'sealBreak';
  const flipDone = flipped && phase !== 'flipping';
  const flapOpen =
    phase === 'flapOpen' || phase === 'cardOut' || phase === 'cardRotate' || phase === 'zoom';
  const cardOut = phase === 'cardOut' || phase === 'cardRotate' || phase === 'zoom';
  const cardRotating = phase === 'cardRotate' || phase === 'zoom';
  const zooming = phase === 'zoom';
  const idlePulse = phase === 'closed' && !reduceMotion;

  return (
    <motion.div
      animate={{ opacity: zooming ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, delay: zooming ? 0.1 : 0 }}
      style={{
        backgroundColor: bgColor,
        backgroundImage: 'url(/images/bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 px-4 text-center overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: `${bgColor}CC` }}
      />

      {/* Header Crest & Couple Title */}
      <motion.div
        animate={{ opacity: phase === 'closed' ? 1 : 0, y: phase === 'closed' ? 0 : -20 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 flex flex-col items-center"
      >
        <img src="/images/Frame_1.png" alt="Khmer Crest" className="w-14 h-14 object-contain mb-1.5" />
        <p className="text-xs font-semibold" style={{ color: primaryColor }}>
          {isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍' : 'WEDDING INVITATION'}
        </p>
        <h2 className="font-khmer-display text-lg sm:text-xl mt-1" style={{ color: primaryColor }}>
          {coupleTitle}
        </h2>
        {guestName && (
          <p className="mt-1 text-xs font-medium opacity-80" style={{ color: primaryColor }}>
            {isKm ? `សូមគោរពអញ្ជើញ៖ ${guestName}` : `Cordially Inviting: ${guestName}`}
          </p>
        )}
      </motion.div>

      {/* 3D Interactive Physical Envelope (using user's public/img PNGs) */}
      <motion.button
        type="button"
        onClick={handleEnvelopeClick}
        animate={
          idlePulse
            ? { scale: [1, 1.045, 1], y: [0, -6, 0] }
            : sealBroken && !flipped
            ? { scale: 1.08 }
            : { scale: 1, y: 0 }
        }
        transition={
          idlePulse
            ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3, ease: 'easeOut' }
        }
        className="relative z-10 h-60 w-80 sm:h-72 sm:w-[420px] origin-center cursor-pointer focus:outline-none"
        style={{ perspective: 1400 }}
        aria-label="Open Wedding Envelope"
      >
        {/* Envelope Body — Flips 180deg to reveal back */}
        <motion.div
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.48, ease: 'easeInOut' }}
        >
          {/* Front: User's Real Envelope PNG */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <motion.img
              src={activeEnvelopeImage}
              alt="Wedding Envelope"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="w-full h-full object-contain drop-shadow-[0_18px_30px_rgba(43,27,29,0.28)]"
            />
            {/* Shimmer ring on click */}
            {sealBroken && !flipped && (
              <motion.div
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.38 }}
                className="absolute w-20 h-20 rounded-full border-4"
                style={{ borderColor: accentColor }}
              />
            )}
          </div>

          {/* Back of Envelope */}
          <div
            className="absolute inset-4 flex items-center justify-center gap-1 rounded-xl shadow-2xl border"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              backgroundColor: bgColor,
              borderColor: `${accentColor}99`,
            }}
          >
            {[0, 1, 2].map((i) => (
              <img
                key={i}
                src="/images/divider_6.png"
                alt=""
                aria-hidden
                className="h-8 w-20 sm:h-10 sm:w-24 object-contain opacity-85"
              />
            ))}
          </div>
        </motion.div>

        {/* Top Flap — Opens after flip */}
        <motion.div
          animate={{ rotateX: flapOpen ? -170 : 0, opacity: flipDone ? 1 : 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut', opacity: { duration: 0.15 } }}
          style={{
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
            borderTopColor: `${accentColor}AA`,
          }}
          className="absolute left-1/2 top-4 h-0 w-0 -translate-x-1/2 border-x-[144px] border-t-[90px] border-x-transparent sm:border-x-[190px] sm:border-t-[110px]"
        />

        {/* Inner Invitation Card sliding out of the envelope */}
        <motion.div
          initial={{ y: 20, scale: 0.6, opacity: 0 }}
          animate={{
            y: cardOut ? -130 : 20,
            scale: zooming ? 6.5 : cardOut ? 0.96 : 0.6,
            opacity: cardOut ? 1 : 0,
          }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="absolute left-1/2 top-1/2 h-44 sm:h-52 -translate-x-1/2 -translate-y-1/2"
          style={{ aspectRatio: '961 / 1920' }}
        >
          <motion.div
            className="relative h-full w-full"
            style={{ transformStyle: 'preserve-3d' }}
            animate={{ rotateY: cardRotating ? 360 : 0 }}
            transition={{ duration: 0.45, ease: 'easeInOut' }}
          >
            <div
              className="absolute inset-0 overflow-hidden rounded-md shadow-2xl"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <img
                src="/images/front_card.png"
                alt="Khmer Front Card"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 top-[63%] flex flex-col items-center gap-0.5 px-2 text-center">
                <p className="text-[6px] font-semibold" style={{ color: accentColor }}>
                  {isKm ? 'សូមគោរពអញ្ជើញ' : 'INVITATION'}
                </p>
                <p
                  className="text-[7px] font-bold leading-tight truncate max-w-full"
                  style={{ color: primaryColor }}
                >
                  {guestName || (isKm ? 'ភ្ញៀវកិត្តិយស' : 'Honored Guest')}
                </p>
              </div>
            </div>
            <div
              className="absolute inset-0 overflow-hidden rounded-md shadow-2xl"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <img
                src="/images/back_card.png"
                alt="Khmer Back Card"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </motion.div>
      </motion.button>

      {/* Prompt to Open */}
      {phase === 'closed' ? (
        <motion.button
          type="button"
          onClick={handleStart}
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 px-6 py-2.5 rounded-full text-white text-xs sm:text-sm font-semibold shadow-lg btn-shimmer cursor-pointer"
          style={{ backgroundColor: primaryColor }}
        >
          {isKm ? 'ចុចលើស្រោមសំបុត្រ ដើម្បីបើកធៀបការ' : 'Tap Envelope to Open Invitation'}
        </motion.button>
      ) : (
        <motion.button
          type="button"
          onClick={onOpen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          whileHover={{ opacity: 1 }}
          className="relative z-10 cursor-pointer text-xs underline"
          style={{ color: primaryColor }}
        >
          {isKm ? 'ចុចដើម្បីរំលង' : 'Tap to skip'}
        </motion.button>
      )}
    </motion.div>
  );
}
