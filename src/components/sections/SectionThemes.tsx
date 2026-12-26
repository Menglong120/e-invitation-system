'use client';

import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { ChungDoiCoverStyle, SectionThemeId, TemplatePalette } from '@/types';
import { RevealOrnament } from '@/components/MotionPrimitives';

/**
 * Section themes restyle every content block of the invitation page (countdown,
 * calendar, agenda, story, gift, RSVP, guestbook) so the whole page matches the cover.
 * Each theme supplies a frame, a heading and a small set of design tokens.
 */

type P = TemplatePalette;

export interface FrameBase {
  /** Radius/glass classes from the page layout + card style options (used by "classic"). */
  radiusClass: string;
  surfaceBg: string;
}

export interface FrameProps {
  p: P;
  base: FrameBase;
  index: number;
  className?: string;
  children: ReactNode;
}

export interface HeadingProps {
  p: P;
  title: string;
  index: number;
  icon?: ReactNode;
  dividerSrc?: string;
}

interface Box {
  className: string;
  style: CSSProperties;
}

export interface SectionTheme {
  id: SectionThemeId;
  Frame: (props: FrameProps) => ReactElement;
  Heading: (props: HeadingProps) => ReactElement;
  /** Ink colours to use inside the frame (dark themes swap to gold/cream). */
  ink: (p: P) => { heading: string; strong: string; btnBg: string; btnText: string };
  /** Countdown tile for the default "boxes" countdown style. */
  tile: (p: P, i: number) => Box & { numColor: string };
  /** Inner panels: calendar, agenda cards, gift card, wishes. */
  panel: (p: P) => Box;
  /** Highlight for the wedding day on the calendar. */
  dayMark: (p: P) => Box;
  btn: string;
  field: string;
  numberFont?: string;
}

export const SECTION_THEME_OPTIONS: { id: SectionThemeId | 'auto'; label: string; subtitle: string }[] = [
  { id: 'auto', label: 'តាមគម្របធៀប', subtitle: 'Match the cover style' },
  { id: 'classic', label: 'ប្រពៃណីខ្មែរ', subtitle: 'Classic Khmer cards' },
  { id: 'imperial-red', label: 'ក្រហម囍សុភមង្គល', subtitle: 'Double Happiness / Dragon' },
  { id: 'lotus-garden', label: 'សួនផ្កាឈូក', subtitle: 'Lotus watercolor notched' },
  { id: 'porcelain', label: 'ប៉សឺឡែនខៀវស', subtitle: 'Porcelain fret bands' },
  { id: 'palace-gold', label: 'វាំងមាសងងឹត', subtitle: 'Baroque / Qasr / Brocade' },
  { id: 'mandap', label: 'មណ្ឌប & កម្រងផ្កា', subtitle: 'Marigold garland arches' },
  { id: 'sakura', label: 'ផ្កាសាគូរ៉ា', subtitle: 'Cherry blossom soft' },
  { id: 'seaside', label: 'ដំបូលខៀវសមុទ្រ', subtitle: 'Santorini dome & waves' },
  { id: 'fiesta', label: 'ពិធីបុណ្យចម្រុះពណ៌', subtitle: 'Papel picado fiesta' },
  { id: 'pixel', label: 'ហ្គេមភីកសែល', subtitle: '8-bit retro game' },
  { id: 'lace', label: 'ដាន់តែលស', subtitle: 'Applique lace dotted' },
  { id: 'boho', label: 'បូហូផ្កាស្ងួត', subtitle: 'Boho earthy arches' },
  { id: 'cathedral', label: 'បង្អួចកញ្ចក់ពណ៌', subtitle: 'Stained glass night' },
  { id: 'editorial', label: 'ទស្សនាវដ្តី', subtitle: 'Editorial numbered' },
  { id: 'scrapbook', label: 'សៀវភៅរូបថត', subtitle: 'Scrapbook & washi tape' },
];

const COVER_TO_THEME: Record<ChungDoiCoverStyle, SectionThemeId> = {
  'khmer-gold-frame': 'classic',
  'couple-circles': 'classic',
  'envelope-polaroid': 'scrapbook',
  'taped-polaroid': 'scrapbook',
  'marble-painterly': 'scrapbook',
  'scalloped-arch': 'imperial-red',
  'curved-banner': 'imperial-red',
  'shuangxi-pattern': 'imperial-red',
  'lotus-watercolor': 'lotus-garden',
  'glass-ribbon': 'sakura',
  'moon-gate-blossom': 'sakura',
  'baroque-mirror': 'palace-gold',
  'moorish-keyhole': 'palace-gold',
  'royal-brocade': 'palace-gold',
  'oval-wreath': 'lace',
  'lace-doily': 'lace',
  'porcelain-plate': 'porcelain',
  'mandap-pavilion': 'mandap',
  'santorini-dome': 'seaside',
  'papel-picado': 'fiesta',
  'pixel-retro': 'pixel',
  'boho-dried': 'boho',
  'stained-glass': 'cathedral',
  'editorial-minimal': 'editorial',
};

export function resolveSectionThemeId(
  chosen: SectionThemeId | 'auto' | undefined,
  cover: ChungDoiCoverStyle
): SectionThemeId {
  if (chosen && chosen !== 'auto') return chosen;
  return COVER_TO_THEME[cover] ?? 'classic';
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */
const lightInk = (p: P) => ({ heading: p.primary, strong: p.primary, btnBg: p.primary, btnText: '#FFFFFF' });
const darkInk = (p: P) => ({ heading: p.accent, strong: p.accent, btnBg: p.accent, btnText: p.primary });
const FIELD_LIGHT = 'border border-black/15 bg-white text-[#2B1B1D]';

function SimpleHeading({
  title,
  color,
  icon,
  above,
  below,
}: {
  title: string;
  color: string;
  icon?: ReactNode;
  above?: ReactNode;
  below?: ReactNode;
}) {
  return (
    <div className="text-center">
      {above}
      <h2 className="font-khmer-display text-xl flex items-center justify-center gap-2" style={{ color }}>
        {icon}
        {title}
      </h2>
      {below}
    </div>
  );
}

function Rule({ color, w = 'w-10' }: { color: string; w?: string }) {
  return <span className={`h-px ${w}`} style={{ backgroundColor: color }} />;
}

function Corners({ glyph, color }: { glyph: string; color: string }) {
  const pos = ['top-2.5 left-3', 'top-2.5 right-3', 'bottom-2.5 left-3', 'bottom-2.5 right-3'];
  return (
    <>
      {pos.map((c) => (
        <span key={c} className={`absolute ${c} text-sm leading-none pointer-events-none select-none`} style={{ color }} aria-hidden>
          {glyph}
        </span>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Themes                                                              */
/* ------------------------------------------------------------------ */
const classic: SectionTheme = {
  id: 'classic',
  Frame: ({ p, base, className = '', children }) => (
    <section
      className={`${base.radiusClass} p-7 shadow-sm border backdrop-blur-sm ${className}`}
      style={{ backgroundColor: base.surfaceBg, borderColor: `${p.accent}77` }}
    >
      {children}
    </section>
  ),
  Heading: ({ p, title, icon, dividerSrc }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={dividerSrc ? <RevealOrnament src={dividerSrc} alt="Divider" className="w-40 mx-auto my-3 opacity-80" /> : null}
    />
  ),
  ink: lightInk,
  tile: (p) => ({ className: 'rounded-2xl border py-3', style: { backgroundColor: p.bg, borderColor: `${p.accent}88` }, numColor: p.primary }),
  panel: (p) => ({ className: 'rounded-2xl border', style: { backgroundColor: p.bg, borderColor: `${p.accent}55` } }),
  dayMark: (p) => ({ className: 'rounded-full text-white font-bold shadow-md scale-110', style: { backgroundColor: p.primary } }),
  btn: 'rounded-full',
  field: `rounded-xl ${FIELD_LIGHT}`,
};

const imperialRed: SectionTheme = {
  id: 'imperial-red',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative px-6 pt-10 pb-7 border-2 rounded-md shadow-md overflow-hidden ${className}`}
      style={{
        backgroundColor: p.surface,
        borderColor: p.accent,
        boxShadow: `inset 0 0 0 5px ${p.surface}, inset 0 0 0 6px ${p.accent}88, 0 6px 18px ${p.primary}1A`,
      }}
    >
      <div
        className="absolute inset-x-0 top-0 h-3"
        style={{
          backgroundColor: p.primary,
          backgroundImage: `repeating-linear-gradient(90deg, ${p.accent}66 0 2px, transparent 2px 14px)`,
        }}
        aria-hidden
      />
      <Corners glyph="囍" color={p.accent} />
      <div className="relative">{children}</div>
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      above={
        <div className="flex items-center justify-center gap-3 mb-3" aria-hidden>
          <Rule color={p.accent} w="w-12" />
          <span className="w-7 h-7 rotate-45 flex items-center justify-center shadow" style={{ backgroundColor: p.primary }}>
            <span className="-rotate-45 text-xs font-bold" style={{ color: p.accent }}>
              囍
            </span>
          </span>
          <Rule color={p.accent} w="w-12" />
        </div>
      }
      below={<div className="h-3" />}
    />
  ),
  ink: lightInk,
  tile: (p) => ({
    className: 'py-4 border-2 shadow-md',
    style: { backgroundColor: p.primary, borderColor: p.accent, borderRadius: '42% / 20%', color: '#FFF6E5' },
    numColor: p.accent,
  }),
  panel: (p) => ({ className: 'rounded-md border', style: { backgroundColor: `${p.accent}12`, borderColor: `${p.accent}77` } }),
  dayMark: (p) => ({
    className: 'rounded-md text-white font-bold',
    style: { backgroundColor: p.primary, boxShadow: `0 0 0 2px ${p.accent}` },
  }),
  btn: 'rounded-md',
  field: `rounded-md ${FIELD_LIGHT}`,
};

const NOTCH =
  'polygon(20px 0, calc(100% - 20px) 0, 100% 20px, 100% calc(100% - 20px), calc(100% - 20px) 100%, 20px 100%, 0 calc(100% - 20px), 0 20px)';

const lotusGarden: SectionTheme = {
  id: 'lotus-garden',
  Frame: ({ p, className = '', children }) => (
    <section className={`relative p-[2px] drop-shadow-sm ${className}`} style={{ backgroundColor: p.accent, clipPath: NOTCH }}>
      <div
        className="p-7"
        style={{
          clipPath: NOTCH,
          backgroundColor: p.surface,
          backgroundImage: `radial-gradient(circle at 100% 0, ${p.accent}40, transparent 38%), radial-gradient(circle at 0 100%, ${p.accent}30, transparent 42%)`,
        }}
      >
        {children}
      </div>
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={
        <div className="flex items-center justify-center gap-2 my-3" style={{ color: p.accent }} aria-hidden>
          <Rule color={p.accent} w="w-14" />
          <span className="text-lg" style={{ color: p.primary }}>
            ❦
          </span>
          <Rule color={p.accent} w="w-14" />
        </div>
      }
    />
  ),
  ink: lightInk,
  tile: (p) => ({ className: 'rounded-[999px] py-4', style: { backgroundColor: `${p.accent}2E` }, numColor: p.primary }),
  panel: (p) => ({ className: 'rounded-[1.25rem] border', style: { backgroundColor: p.bg, borderColor: `${p.accent}66` } }),
  dayMark: (p) => ({ className: 'rounded-full text-white font-bold', style: { backgroundColor: p.primary, boxShadow: `0 0 0 3px ${p.accent}55` } }),
  btn: 'rounded-full',
  field: `rounded-full px-5! ${FIELD_LIGHT}`,
};

function FretBand({ color, flip }: { color: string; flip?: boolean }) {
  return (
    <div
      className={`absolute inset-x-5 h-3 ${flip ? 'bottom-3 rotate-180' : 'top-3'}`}
      style={{
        backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 3px, transparent 3px 9px), linear-gradient(${color}, ${color})`,
        backgroundSize: '100% 60%, 100% 2px',
        backgroundPosition: 'center, bottom',
        backgroundRepeat: 'repeat-x, no-repeat',
        opacity: 0.8,
      }}
      aria-hidden
    />
  );
}

const porcelain: SectionTheme = {
  id: 'porcelain',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative px-7 pt-12 pb-12 rounded-3xl border-2 shadow-sm ${className}`}
      style={{ backgroundColor: p.surface, borderColor: p.primary }}
    >
      <FretBand color={p.primary} />
      <FretBand color={p.primary} flip />
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={
        <div className="my-3 text-sm tracking-[0.6em]" style={{ color: p.accent }} aria-hidden>
          ✻ ✻ ✻
        </div>
      }
    />
  ),
  ink: lightInk,
  tile: (p) => ({
    className: 'rounded-full aspect-square flex flex-col items-center justify-center border-2 border-dashed max-w-24 mx-auto w-full',
    style: { borderColor: p.primary, backgroundColor: `${p.primary}0A` },
    numColor: p.primary,
  }),
  panel: (p) => ({ className: 'rounded-xl border', style: { backgroundColor: `${p.primary}08`, borderColor: `${p.primary}33` } }),
  dayMark: (p) => ({ className: 'rounded-full font-bold border-2', style: { borderColor: p.primary, color: p.primary, backgroundColor: `${p.accent}55` } }),
  btn: 'rounded-lg',
  field: `rounded-lg ${FIELD_LIGHT}`,
};

const palaceGold: SectionTheme = {
  id: 'palace-gold',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative p-8 border-2 shadow-xl ${className}`}
      style={{
        backgroundColor: p.primary,
        backgroundImage: [
          `radial-gradient(circle at 50% 50%, ${p.accent}22 0 12%, transparent 13%)`,
          `radial-gradient(ellipse 30% 45% at 50% 50%, transparent 60%, ${p.accent}1C 62% 70%, transparent 72%)`,
        ].join(','),
        backgroundSize: '36px 36px',
        borderColor: p.accent,
        outline: `1px solid ${p.accent}AA`,
        outlineOffset: '-10px',
        color: '#FFF7EA',
      }}
    >
      <Corners glyph="❖" color={p.accent} />
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.accent}
      icon={icon}
      above={
        <div className="text-base mb-1" style={{ color: p.accent }} aria-hidden>
          ♛
        </div>
      }
      below={
        <div className="flex items-center justify-center gap-2 my-3" aria-hidden>
          <Rule color={p.accent} w="w-16" />
          <span className="w-1.5 h-1.5 rotate-45" style={{ backgroundColor: p.accent }} />
          <Rule color={p.accent} w="w-16" />
        </div>
      }
    />
  ),
  ink: darkInk,
  tile: (p) => ({
    className: 'py-4 border',
    style: {
      backgroundColor: '#00000033',
      borderColor: p.accent,
      clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)',
    },
    numColor: p.accent,
  }),
  panel: (p) => ({ className: 'rounded-none border', style: { backgroundColor: '#00000030', borderColor: `${p.accent}66` } }),
  dayMark: (p) => ({ className: 'rounded-full font-bold', style: { backgroundColor: p.accent, color: p.primary } }),
  btn: 'rounded-none',
  field: `rounded-none ${FIELD_LIGHT}`,
};

const mandap: SectionTheme = {
  id: 'mandap',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative px-7 pt-12 pb-7 rounded-3xl border-2 shadow-sm overflow-hidden ${className}`}
      style={{ backgroundColor: p.surface, borderColor: p.primary }}
    >
      <div className="absolute inset-x-3 top-0 flex justify-between" aria-hidden>
        {Array.from({ length: 13 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center">
            <div className="w-px" style={{ height: i % 2 ? 8 : 16, backgroundColor: p.primary }} />
            <div
              className="w-3.5 h-3.5 rounded-full"
              style={{ background: `radial-gradient(circle, #FFD36E 0 30%, ${p.accent} 32% 100%)` }}
            />
          </div>
        ))}
      </div>
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={
        <div className="my-3 flex items-center justify-center gap-2 text-sm" style={{ color: p.accent }} aria-hidden>
          ✿ <Rule color={p.accent} w="w-12" /> ❁ <Rule color={p.accent} w="w-12" /> ✿
        </div>
      }
    />
  ),
  ink: lightInk,
  tile: (p) => ({
    className: 'rounded-t-full rounded-b-lg pt-6 pb-2 border-2',
    style: { backgroundColor: p.bg, borderColor: p.accent },
    numColor: p.primary,
  }),
  panel: (p) => ({ className: 'rounded-2xl border', style: { backgroundColor: `${p.accent}14`, borderColor: `${p.accent}77` } }),
  dayMark: (p) => ({ className: 'rounded-full text-white font-bold', style: { backgroundColor: p.primary, boxShadow: `0 0 0 2px ${p.accent}` } }),
  btn: 'rounded-full',
  field: `rounded-xl ${FIELD_LIGHT}`,
};

function BlossomCluster({ color, className }: { color: string; className: string }) {
  return (
    <svg viewBox="0 0 60 40" className={`absolute w-20 pointer-events-none ${className}`} aria-hidden>
      <path d="M0 6 C20 8 30 18 58 14" stroke="#6B4A3A" strokeWidth="1.5" fill="none" />
      {[
        [12, 8, 1],
        [30, 14, 1.2],
        [48, 14, 0.9],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-3.6" rx="2.6" ry="3.6" fill={color} transform={`rotate(${r})`} />
          ))}
          <circle r="1.3" fill="#FFE08A" />
        </g>
      ))}
    </svg>
  );
}

const sakura: SectionTheme = {
  id: 'sakura',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative p-7 pt-9 rounded-[2.5rem] border shadow-sm overflow-hidden ${className}`}
      style={{ background: `linear-gradient(180deg, ${p.surface}, ${p.accent}26)`, borderColor: `${p.accent}AA` }}
    >
      <BlossomCluster color={p.accent} className="-top-1 -right-2" />
      <BlossomCluster color={p.accent} className="-bottom-2 -left-2 rotate-180" />
      <div className="relative">{children}</div>
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      above={
        <div className="text-lg mb-1" style={{ color: p.accent }} aria-hidden>
          ✿
        </div>
      }
      below={<div className="h-4" />}
    />
  ),
  ink: lightInk,
  tile: (p) => ({
    className: 'rounded-full aspect-square flex flex-col items-center justify-center max-w-24 mx-auto w-full shadow-sm',
    style: { backgroundColor: `${p.accent}40`, boxShadow: `0 0 0 4px ${p.surface}, 0 0 0 5px ${p.accent}` },
    numColor: p.primary,
  }),
  panel: (p) => ({ className: 'rounded-3xl border', style: { backgroundColor: `${p.surface}CC`, borderColor: `${p.accent}77` } }),
  dayMark: (p) => ({ className: 'rounded-full font-bold', style: { backgroundColor: p.accent, color: p.primary } }),
  btn: 'rounded-full',
  field: `rounded-2xl ${FIELD_LIGHT}`,
};

const seaside: SectionTheme = {
  id: 'seaside',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative px-7 pt-16 pb-12 shadow-md overflow-hidden ${className}`}
      style={{
        backgroundColor: p.surface,
        borderTop: `6px solid ${p.primary}`,
        borderRadius: '50% 50% 1rem 1rem / 80px 80px 1rem 1rem',
      }}
    >
      <div
        className="absolute inset-x-0 bottom-0 h-5"
        style={{
          background: `repeating-radial-gradient(circle at 50% 0, ${p.primary} 0 3px, ${p.accent} 3px 7px)`,
          backgroundSize: '16px 10px',
        }}
        aria-hidden
      />
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      above={
        <div className="mx-auto mb-2 w-10 h-5 rounded-t-full" style={{ background: `radial-gradient(circle at 35% 30%, #5B8FD6, ${p.primary} 70%)` }} aria-hidden />
      }
      below={
        <div className="my-3 text-base tracking-[0.3em]" style={{ color: p.accent }} aria-hidden>
          〰〰〰
        </div>
      }
    />
  ),
  ink: lightInk,
  tile: (p) => ({ className: 'rounded-t-full pt-6 pb-2 shadow', style: { backgroundColor: p.primary, color: '#FFFFFF' }, numColor: '#FFFFFF' }),
  panel: (p) => ({ className: 'rounded-xl border', style: { backgroundColor: `${p.accent}33`, borderColor: `${p.primary}22` } }),
  dayMark: (p) => ({ className: 'rounded-t-full rounded-b-sm text-white font-bold', style: { backgroundColor: p.primary } }),
  btn: 'rounded-full',
  field: `rounded-xl ${FIELD_LIGHT}`,
};

const FIESTA_COLORS = ['#E86A92', '#F2B134', '#2BA39A', '#6C5CE7', '#D9531E'];
const FLAG_CLIP = 'polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)';

const fiesta: SectionTheme = {
  id: 'fiesta',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative px-7 pt-14 pb-7 rounded-2xl border-2 border-dashed shadow-sm overflow-hidden ${className}`}
      style={{ backgroundColor: p.surface, borderColor: `${p.accent}AA` }}
    >
      <div className="absolute inset-x-2 top-0 flex justify-between" aria-hidden>
        <div className="absolute left-0 right-0 top-1.5 h-px bg-black/25" />
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="w-[8%] aspect-[4/5] mt-1.5"
            style={{
              backgroundColor: [p.primary, ...FIESTA_COLORS][i % 6],
              clipPath: FLAG_CLIP,
              transform: `rotate(${i % 2 ? 4 : -4}deg)`,
            }}
          />
        ))}
      </div>
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={
        <div className="my-3 flex justify-center gap-1.5" aria-hidden>
          {FIESTA_COLORS.map((c) => (
            <span key={c} className="w-2 h-2 rounded-full" style={{ backgroundColor: c }} />
          ))}
        </div>
      }
    />
  ),
  ink: lightInk,
  tile: (_p, i) => ({
    className: 'rounded-xl py-3 shadow-md',
    style: { backgroundColor: FIESTA_COLORS[i % FIESTA_COLORS.length], color: '#FFFFFF', transform: `rotate(${i % 2 ? 2 : -2}deg)` },
    numColor: '#FFFFFF',
  }),
  panel: (p) => ({ className: 'rounded-xl border-2 border-dashed', style: { backgroundColor: p.bg, borderColor: `${p.accent}88` } }),
  dayMark: (p) => ({ className: 'rounded-lg text-white font-bold rotate-6', style: { backgroundColor: p.primary } }),
  btn: 'rounded-full',
  field: `rounded-xl ${FIELD_LIGHT}`,
};

const STAGE_LABELS = ['STAGE 1', 'STAGE 2', 'STAGE 3', 'BONUS', 'STAGE 4', 'BOSS', 'FINAL'];

const pixel: SectionTheme = {
  id: 'pixel',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative p-7 ${className}`}
      style={{
        backgroundColor: p.primary,
        backgroundImage: 'linear-gradient(#FFFFFF10 1px, transparent 1px), linear-gradient(90deg, #FFFFFF10 1px, transparent 1px)',
        backgroundSize: '12px 12px',
        boxShadow: `0 0 0 4px ${p.accent}, 8px 8px 0 4px #00000055`,
        color: '#FFFFFF',
      }}
    >
      {children}
    </section>
  ),
  Heading: ({ p, title, icon, index }) => (
    <SimpleHeading
      title={title}
      color={p.accent}
      icon={icon}
      above={
        <div className="font-mono text-[10px] tracking-[0.3em] mb-2 opacity-80" aria-hidden>
          ★ {STAGE_LABELS[index % STAGE_LABELS.length]} ★
        </div>
      }
      below={<div className="h-4" />}
    />
  ),
  ink: darkInk,
  tile: (p) => ({ className: 'py-3', style: { backgroundColor: '#00000040', boxShadow: `0 0 0 3px ${p.accent}, 4px 4px 0 3px #00000066` }, numColor: p.accent }),
  panel: (p) => ({ className: 'rounded-none', style: { backgroundColor: '#00000033', boxShadow: `0 0 0 2px ${p.accent}` } }),
  dayMark: (p) => ({ className: 'rounded-none font-bold', style: { backgroundColor: p.accent, color: p.primary } }),
  btn: 'rounded-none font-mono uppercase',
  field: `rounded-none ${FIELD_LIGHT}`,
  numberFont: 'font-mono',
};

const lace: SectionTheme = {
  id: 'lace',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative p-8 rounded-[2rem] border-2 border-dotted ${className}`}
      style={{
        backgroundColor: p.surface,
        backgroundImage: `radial-gradient(${p.accent}44 1px, transparent 1.5px)`,
        backgroundSize: '14px 14px',
        borderColor: p.accent,
        outline: `1px solid ${p.accent}88`,
        outlineOffset: '5px',
      }}
    >
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={
        <div className="my-3 flex items-center justify-center gap-2" style={{ color: p.accent }} aria-hidden>
          <span className="tracking-[0.4em] text-[10px]">• • •</span>❀<span className="tracking-[0.4em] text-[10px]">• • •</span>
        </div>
      }
    />
  ),
  ink: lightInk,
  tile: (p) => ({
    className: 'rounded-full aspect-square flex flex-col items-center justify-center border-2 border-dotted max-w-24 mx-auto w-full',
    style: { borderColor: p.accent, backgroundColor: p.surface },
    numColor: p.primary,
  }),
  panel: (p) => ({ className: 'rounded-2xl border border-dotted', style: { backgroundColor: p.surface, borderColor: p.accent } }),
  dayMark: (p) => ({ className: 'rounded-full font-bold border-2 border-dotted', style: { borderColor: p.primary, color: p.primary } }),
  btn: 'rounded-full',
  field: `rounded-xl ${FIELD_LIGHT}`,
};

const boho: SectionTheme = {
  id: 'boho',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative px-7 pt-16 pb-8 border-[3px] ${className}`}
      style={{
        backgroundColor: p.surface,
        borderColor: p.primary,
        borderRadius: '50% 50% 1.5rem 1.5rem / 90px 90px 1.5rem 1.5rem',
        boxShadow: `inset 0 0 0 6px ${p.surface}, inset 0 0 0 9px ${p.accent}, inset 0 0 0 13px ${p.surface}, inset 0 0 0 15px #E9D5BE`,
      }}
    >
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={
        <div className="my-3 text-lg" style={{ color: p.accent }} aria-hidden>
          ⸙ ❦ ⸙
        </div>
      }
    />
  ),
  ink: lightInk,
  tile: (p) => ({ className: 'rounded-t-full pt-6 pb-2', style: { backgroundColor: `${p.accent}38` }, numColor: p.primary }),
  panel: (p) => ({ className: 'rounded-2xl border', style: { backgroundColor: `${p.accent}18`, borderColor: `${p.accent}66` } }),
  dayMark: (p) => ({ className: 'rounded-t-full rounded-b-sm text-white font-bold', style: { backgroundColor: p.primary } }),
  btn: 'rounded-full',
  field: `rounded-xl ${FIELD_LIGHT}`,
};

const GLASS = ['#C0392B', '#2E86C1', '#F1C40F', '#27AE60', '#8E44AD'];

const cathedral: SectionTheme = {
  id: 'cathedral',
  Frame: ({ p, className = '', children }) => (
    <section
      className={`relative px-7 pt-12 pb-8 border-2 shadow-xl ${className}`}
      style={{
        background: `radial-gradient(ellipse at 50% 0%, ${p.primary}, #0B0F1E 95%)`,
        borderColor: p.accent,
        borderRadius: '50% 50% 0.75rem 0.75rem / 60px 60px 0.75rem 0.75rem',
        color: '#FFF7EA',
      }}
    >
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.accent}
      icon={icon}
      above={
        <div className="flex justify-center gap-1 mb-3" aria-hidden>
          {GLASS.map((g) => (
            <span key={g} className="w-2.5 h-2.5 rotate-45 border" style={{ backgroundColor: `${g}CC`, borderColor: p.accent }} />
          ))}
        </div>
      }
      below={<div className="h-4" />}
    />
  ),
  ink: darkInk,
  tile: (p, i) => ({
    className: 'rounded-t-[999px] rounded-b-md pt-5 pb-2 border',
    style: { backgroundColor: `${GLASS[i % GLASS.length]}40`, borderColor: p.accent },
    numColor: '#FFF7EA',
  }),
  panel: (p) => ({ className: 'rounded-lg border', style: { backgroundColor: '#FFFFFF0F', borderColor: `${p.accent}66` } }),
  dayMark: (p) => ({ className: 'rounded-full font-bold', style: { backgroundColor: p.accent, color: '#0B0F1E' } }),
  btn: 'rounded-md',
  field: `rounded-md ${FIELD_LIGHT}`,
};

const editorial: SectionTheme = {
  id: 'editorial',
  Frame: ({ p, className = '', children }) => (
    <section className={`relative px-6 sm:px-8 py-8 ${className}`} style={{ backgroundColor: p.surface, borderTop: `2px solid ${p.text}` }}>
      {children}
    </section>
  ),
  Heading: ({ p, title, icon, index }) => (
    <div className="text-left mb-5">
      <div className="flex items-baseline gap-3">
        <span className="font-script text-4xl leading-none" style={{ color: p.accent }}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <h2 className="font-khmer-display text-xl flex items-center gap-2" style={{ color: p.primary }}>
          {icon}
          {title}
        </h2>
      </div>
      <div className="mt-3 h-px w-full" style={{ backgroundColor: `${p.text}22` }} />
    </div>
  ),
  ink: lightInk,
  tile: (p) => ({ className: 'rounded-none border-t-2 pt-3 pb-1', style: { borderColor: p.primary }, numColor: p.primary }),
  panel: (p) => ({ className: 'rounded-none border', style: { borderColor: `${p.text}1F`, backgroundColor: 'transparent' } }),
  dayMark: (p) => ({ className: 'rounded-none text-white font-bold', style: { backgroundColor: p.primary } }),
  btn: 'rounded-none tracking-wide',
  field: `rounded-none ${FIELD_LIGHT}`,
};

const scrapbook: SectionTheme = {
  id: 'scrapbook',
  Frame: ({ p, className = '', children, index }) => (
    <section
      className={`relative px-7 pt-10 pb-7 rounded-sm shadow-lg ${className}`}
      style={{
        backgroundColor: p.surface,
        transform: `rotate(${index % 2 ? 0.6 : -0.6}deg)`,
        backgroundImage: `linear-gradient(${p.accent}12 1px, transparent 1px)`,
        backgroundSize: '100% 28px',
      }}
    >
      <div
        className="absolute -top-3 left-1/2 w-24 h-6 opacity-80"
        style={{ backgroundColor: p.accent, transform: `translateX(-50%) rotate(${index % 2 ? 3 : -3}deg)` }}
        aria-hidden
      />
      {children}
    </section>
  ),
  Heading: ({ p, title, icon }) => (
    <SimpleHeading
      title={title}
      color={p.primary}
      icon={icon}
      below={
        <svg viewBox="0 0 120 10" className="w-28 h-3 mx-auto my-3" aria-hidden>
          <path d="M2 6 Q12 0 22 6 T42 6 T62 6 T82 6 T102 6 T118 6" stroke={p.accent} strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      }
    />
  ),
  ink: lightInk,
  tile: (p, i) => ({
    className: 'bg-white pt-3 pb-4 shadow-md',
    style: { transform: `rotate(${i % 2 ? 3 : -3}deg)`, border: `1px solid ${p.accent}44` },
    numColor: p.primary,
  }),
  panel: (p) => ({ className: 'rounded-sm border border-dashed', style: { backgroundColor: p.bg, borderColor: `${p.accent}AA` } }),
  dayMark: (p) => ({ className: 'rounded-full font-bold border-2', style: { borderColor: p.primary, color: p.primary, transform: 'rotate(-8deg)' } }),
  btn: 'rounded-full',
  field: `rounded-sm ${FIELD_LIGHT}`,
};

const THEMES: Record<SectionThemeId, SectionTheme> = {
  classic,
  'imperial-red': imperialRed,
  'lotus-garden': lotusGarden,
  porcelain,
  'palace-gold': palaceGold,
  mandap,
  sakura,
  seaside,
  fiesta,
  pixel,
  lace,
  boho,
  cathedral,
  editorial,
  scrapbook,
};

export function getSectionTheme(id: SectionThemeId): SectionTheme {
  return THEMES[id] ?? classic;
}
