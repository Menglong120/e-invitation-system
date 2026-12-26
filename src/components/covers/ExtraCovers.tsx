'use client';

import { useId, type CSSProperties, type ReactNode } from 'react';
import type { TemplatePalette } from '@/types';
import { CoverPhoto } from '@/components/covers/CoverPhoto';

/**
 * Clean, airy, minimalist Pinterest & E-Weds inspired wedding cover compositions.
 * Generous negative space, delicate hairlines, refined typography, and crisp
 * full-bleed portraits (`object-cover object-[50%_20%]`) with zero clutter.
 */
export interface ExtraCoverProps {
  palette: TemplatePalette;
  groomName: string;
  brideName: string;
  mainImg: string;
  altImg: string;
  sealText: string;
  dateText: string;
  compact: boolean;
}

const KH_TITLE = 'សិរីមង្គលអាពាហ៍ពិពាហ៍';

function shell(compact: boolean, extra = '') {
  return `w-full relative overflow-hidden flex flex-col items-center justify-between text-center ${
    compact ? 'h-full px-5 py-5' : 'py-9 px-6 rounded-3xl min-h-[480px]'
  } ${extra}`;
}

function useClip(d: string): { def: ReactNode; style: CSSProperties } {
  const raw = useId();
  const id = `clip-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return {
    def: (
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path d={d} />
          </clipPath>
        </defs>
      </svg>
    ),
    style: { clipPath: `url(#${id})` },
  };
}

function Names({
  groomName,
  brideName,
  color,
  compact,
  stacked = false,
  joiner = '&',
  className = '',
}: {
  groomName: string;
  brideName: string;
  color: string;
  compact: boolean;
  stacked?: boolean;
  joiner?: string;
  className?: string;
}) {
  if (stacked) {
    return (
      <div
        className={`font-khmer-display leading-snug ${compact ? 'text-sm' : 'text-2xl sm:text-3xl'} ${className}`}
        style={{ color }}
      >
        {groomName}
        <span className={`block font-script opacity-70 ${compact ? 'text-base' : 'text-3xl'}`}>
          {joiner}
        </span>
        {brideName}
      </div>
    );
  }
  return (
    <div
      className={`font-khmer-display ${compact ? 'text-[13px]' : 'text-2xl sm:text-3xl'} ${className}`}
      style={{ color }}
    >
      {groomName} <span className="font-script opacity-75 mx-0.5">{joiner}</span> {brideName}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Double-Happiness Minimal Velvet (Clean gold hairline & arch)     */
/* ------------------------------------------------------------------ */
export function ShuangxiPatternCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div
      className={shell(compact)}
      style={{
        background: `linear-gradient(180deg, ${palette.primary} 0%, ${palette.primary}EE 100%)`,
        color: '#FFF8EE',
      }}
    >
      {/* Subtle hairline inner border */}
      <div
        className="absolute inset-2.5 rounded-xl border pointer-events-none"
        style={{ borderColor: `${palette.accent}55` }}
      />

      <div className="relative flex flex-col items-center gap-1">
        <span className="text-[9px] tracking-[0.26em] uppercase opacity-80" style={{ color: palette.accent }}>
          {KH_TITLE}
        </span>
      </div>

      {/* Clean tall arch photo with tiny gold Double-Happiness medallion */}
      <div className="relative">
        <div
          className={`rounded-t-full rounded-b-xl p-1 border shadow-xl ${
            compact ? 'w-32 h-40' : 'w-56 h-72 my-3'
          }`}
          style={{ borderColor: `${palette.accent}BB` }}
        >
          <CoverPhoto src={p.mainImg} className="rounded-t-full rounded-b-lg" />
        </div>
        <div
          className={`absolute left-1/2 -translate-x-1/2 -bottom-3 rounded-full flex items-center justify-center font-bold shadow-md border ${
            compact ? 'w-6 h-6 text-[11px]' : 'w-10 h-10 text-base'
          }`}
          style={{
            backgroundColor: palette.primary,
            borderColor: palette.accent,
            color: palette.accent,
          }}
        >
          {p.sealText || '囍'}
        </div>
      </div>

      <div className="relative pt-2">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.accent} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs tracking-widest opacity-80">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Porcelain Fine-Line Stationery (Crisp white & cobalt hairline)   */
/* ------------------------------------------------------------------ */
export function PorcelainPlateCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div className={shell(compact)} style={{ backgroundColor: '#FDFEFE', color: palette.text }}>
      {/* Fine porcelain double-hairline perimeter */}
      <div
        className="absolute inset-2.5 rounded-xl border pointer-events-none"
        style={{ borderColor: `${palette.primary}38` }}
      />
      <div
        className="absolute inset-3.5 rounded-lg border pointer-events-none"
        style={{ borderColor: `${palette.primary}1F` }}
      />

      <div className="relative text-[9px] tracking-[0.26em] uppercase" style={{ color: palette.primary }}>
        {KH_TITLE}
      </div>

      <div
        className={`relative rounded-full p-1.5 border ${compact ? 'w-36 h-36' : 'w-60 h-60 my-3'}`}
        style={{ borderColor: `${palette.primary}66` }}
      >
        <div className="w-full h-full rounded-full overflow-hidden border border-white shadow-sm">
          <CoverPhoto src={p.mainImg} />
        </div>
      </div>

      <div className="relative">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-65">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Emerald Palace Arch (Minimalist deep green & fine gold)          */
/* ------------------------------------------------------------------ */
const POINTED_ARCH = 'M0,1 L0,0.40 Q0,0.08 0.5,0 Q1,0.08 1,0.40 L1,1 Z';

export function MoorishKeyholeCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  const clip = useClip(POINTED_ARCH);
  return (
    <div
      className={shell(compact)}
      style={{
        background: `linear-gradient(180deg, ${palette.primary} 0%, #0B261E 100%)`,
        color: '#FFF9F0',
      }}
    >
      {clip.def}
      <div
        className="absolute inset-2.5 rounded-xl border pointer-events-none"
        style={{ borderColor: `${palette.accent}44` }}
      />

      <div className="relative text-[9px] tracking-[0.26em] uppercase" style={{ color: palette.accent }}>
        ✦ {KH_TITLE} ✦
      </div>

      <div className={`relative ${compact ? 'w-34 h-42' : 'w-60 h-76 my-3'}`}>
        <div className="absolute inset-0" style={{ ...clip.style, backgroundColor: `${palette.accent}CC` }} />
        <div className="absolute inset-[2px]" style={{ ...clip.style, backgroundColor: palette.primary }} />
        <div className="absolute inset-[5px]" style={clip.style}>
          <CoverPhoto src={p.mainImg} />
        </div>
      </div>

      <div className="relative">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.accent} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-75">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Heritage Cream & Gold Arch (Clean, refined Mandap elegance)      */
/* ------------------------------------------------------------------ */
export function MandapPavilionCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div className={shell(compact)} style={{ backgroundColor: '#FDF9F3', color: palette.text }}>
      <div
        className="absolute inset-2.5 rounded-xl border pointer-events-none"
        style={{ borderColor: `${palette.accent}66` }}
      />

      <div className="relative flex flex-col items-center">
        <span className="text-[9px] tracking-[0.26em] uppercase" style={{ color: palette.primary }}>
          {KH_TITLE}
        </span>
        <div className="w-8 h-px mt-1.5 opacity-60" style={{ backgroundColor: palette.accent }} />
      </div>

      <div
        className={`relative rounded-t-full rounded-b-xl p-1.5 border bg-white shadow-sm ${
          compact ? 'w-34 h-40' : 'w-60 h-72 my-3'
        }`}
        style={{ borderColor: `${palette.accent}99` }}
      >
        <CoverPhoto src={p.mainImg} className="rounded-t-full rounded-b-lg" />
      </div>

      <div className="relative">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-70">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Soft Sakura Blush (Airy Pinterest rose-cream stationery)          */
/* ------------------------------------------------------------------ */
export function MoonGateBlossomCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div
      className={shell(compact)}
      style={{
        background: `radial-gradient(circle at 80% 12%, ${palette.accent}2E, transparent 48%), linear-gradient(180deg, #FFFDFD 0%, ${palette.bg} 100%)`,
        color: palette.text,
      }}
    >
      <div className="relative text-[9px] tracking-[0.26em] uppercase opacity-75" style={{ color: palette.primary }}>
        {KH_TITLE}
      </div>

      <div
        className={`relative rounded-full p-1.5 bg-white shadow-md border ${
          compact ? 'w-36 h-36' : 'w-60 h-60 my-3'
        }`}
        style={{ borderColor: `${palette.accent}88` }}
      >
        <div className="w-full h-full rounded-full overflow-hidden">
          <CoverPhoto src={p.mainImg} />
        </div>
      </div>

      <div className="relative">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-65">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Aegean Minimal Arch (Crisp white & Santorini blue hairline)      */
/* ------------------------------------------------------------------ */
export function SantoriniDomeCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div
      className={shell(compact)}
      style={{
        background: `linear-gradient(180deg, #F4F8FD 0%, #FFFFFF 100%)`,
        color: palette.text,
      }}
    >
      <div
        className="absolute inset-2.5 rounded-xl border pointer-events-none"
        style={{ borderColor: `${palette.primary}2B` }}
      />

      <div className="relative text-[9px] tracking-[0.26em] uppercase" style={{ color: palette.primary }}>
        {KH_TITLE}
      </div>

      <div
        className={`relative rounded-t-full p-1.5 bg-white shadow-md border ${
          compact ? 'w-34 h-42' : 'w-58 h-72 my-3'
        }`}
        style={{ borderColor: `${palette.primary}55` }}
      >
        <CoverPhoto src={p.mainImg} className="rounded-t-full" />
      </div>

      <div className="relative">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-65">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Warm Editorial Polaroid (Clean cream & terracotta card)          */
/* ------------------------------------------------------------------ */
export function PapelPicadoCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div className={shell(compact)} style={{ backgroundColor: '#FDFBF7', color: palette.text }}>
      <div className="text-[9px] tracking-[0.26em] uppercase" style={{ color: palette.primary }}>
        {KH_TITLE}
      </div>

      <div
        className={`bg-white p-2 pb-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-black/5 -rotate-2 ${
          compact ? 'w-36' : 'w-60 my-3'
        }`}
      >
        <div className={`w-full ${compact ? 'h-34' : 'h-60'}`}>
          <CoverPhoto src={p.mainImg} />
        </div>
        <div
          className={`mt-2 font-script leading-none ${compact ? 'text-sm' : 'text-xl'}`}
          style={{ color: palette.primary }}
        >
          Forever Begins
        </div>
      </div>

      <div>
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-65">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Classic Fine-Border Stationery (Pinterest luxury mat frame)      */
/* ------------------------------------------------------------------ */
export function RoyalBrocadeCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div className={shell(compact)} style={{ backgroundColor: palette.primary, color: palette.text }}>
      <div
        className="relative w-full flex-1 flex flex-col items-center justify-between p-4 rounded-xl border"
        style={{ backgroundColor: '#FCF9F4', borderColor: `${palette.accent}AA` }}
      >
        <div className="text-[9px] tracking-[0.26em] uppercase opacity-80" style={{ color: palette.primary }}>
          {KH_TITLE}
        </div>
        <div
          className={`p-1 border bg-white shadow-xs my-2 ${compact ? 'w-32 h-36' : 'w-56 h-64'}`}
          style={{ borderColor: `${palette.accent}99` }}
        >
          <CoverPhoto src={p.mainImg} />
        </div>
        <div>
          <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
          {!compact && <div className="mt-1.5 text-xs opacity-70">{p.dateText}</div>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Painterly Ivory & Soft Arch (Clean Pinterest Save-the-Date)      */
/* ------------------------------------------------------------------ */
export function MarblePainterlyCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div
      className={shell(compact)}
      style={{
        background: `radial-gradient(ellipse at 20% 85%, ${palette.accent}2A, transparent 55%), radial-gradient(ellipse at 85% 15%, ${palette.accent}24, transparent 50%), #FCFBF8`,
        color: palette.text,
      }}
    >
      <div className={`font-script ${compact ? 'text-xl' : 'text-3xl'}`} style={{ color: palette.primary }}>
        Save the Date
      </div>

      <div
        className={`rounded-t-[999px] rounded-b-2xl p-1.5 bg-white shadow-[0_10px_28px_rgba(30,20,10,0.09)] border border-black/5 ${
          compact ? 'w-34 h-40' : 'w-60 h-72 my-2'
        }`}
      >
        <CoverPhoto src={p.mainImg} className="rounded-t-[999px] rounded-b-xl" />
      </div>

      <div>
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-65">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Modern Minimal Slate (Clean editorial dark card)                */
/* ------------------------------------------------------------------ */
export function PixelRetroCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div
      className={shell(compact)}
      style={{
        background: `linear-gradient(180deg, ${palette.primary} 0%, #151722 100%)`,
        color: '#FFFFFF',
      }}
    >
      <div className="text-[9px] tracking-[0.28em] uppercase opacity-85" style={{ color: palette.accent }}>
        ✦ {KH_TITLE} ✦
      </div>

      <div
        className={`p-1.5 rounded-xl bg-white/10 border shadow-xl ${
          compact ? 'w-34 h-40' : 'w-56 h-68 my-3'
        }`}
        style={{ borderColor: `${palette.accent}66` }}
      >
        <CoverPhoto src={p.mainImg} className="rounded-lg" />
      </div>

      <div>
        <Names groomName={p.groomName} brideName={p.brideName} color="#FFFFFF" compact={compact} joiner="♥" />
        {!compact && (
          <div className="mt-1.5 text-xs tracking-widest opacity-75" style={{ color: palette.accent }}>
            {p.dateText}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 11. Bridal Ivory Minimal (Serene white & hairline pearl circle)     */
/* ------------------------------------------------------------------ */
export function LaceDoilyCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div className={shell(compact)} style={{ backgroundColor: '#FDFCFB', color: palette.text }}>
      <div
        className="absolute inset-2.5 rounded-xl border border-dashed pointer-events-none opacity-45"
        style={{ borderColor: palette.accent }}
      />

      <div className="relative text-[9px] tracking-[0.26em] uppercase opacity-75" style={{ color: palette.primary }}>
        {KH_TITLE}
      </div>

      <div
        className={`relative rounded-full p-2 border border-dashed bg-white shadow-sm ${
          compact ? 'w-36 h-36' : 'w-60 h-60 my-3'
        }`}
        style={{ borderColor: `${palette.accent}AA` }}
      >
        <div className="w-full h-full rounded-full overflow-hidden">
          <CoverPhoto src={p.mainImg} />
        </div>
      </div>

      <div className="relative">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-65">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 12. Earthy Boho Sand Arch (Clean Pinterest neutral aesthetic)       */
/* ------------------------------------------------------------------ */
export function BohoDriedCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div
      className={shell(compact)}
      style={{
        background: `linear-gradient(180deg, #FAF5EE 0%, #F4ECE1 100%)`,
        color: palette.text,
      }}
    >
      <div className="relative text-[9px] tracking-[0.26em] uppercase opacity-75" style={{ color: palette.primary }}>
        {KH_TITLE}
      </div>

      {/* Single graceful hairline arch with soft warm mat */}
      <div
        className={`relative rounded-t-full p-2 border bg-[#FDFBF7] shadow-sm ${
          compact ? 'w-34 h-42' : 'w-58 h-72 my-3'
        }`}
        style={{ borderColor: `${palette.accent}AA` }}
      >
        <CoverPhoto src={p.mainImg} className="rounded-t-full" />
      </div>

      <div className="relative">
        <Names groomName={p.groomName} brideName={p.brideName} color={palette.primary} compact={compact} />
        {!compact && <div className="mt-1.5 text-xs opacity-65">{p.dateText}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 13. Midnight Crystal Arch (Sleek navy & thin gold hairline)         */
/* ------------------------------------------------------------------ */
const GOTHIC = 'M0,1 L0,0.42 Q0,0.1 0.5,0 Q1,0.1 1,0.42 L1,1 Z';

export function StainedGlassCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  const clip = useClip(GOTHIC);
  return (
    <div
      className={shell(compact)}
      style={{
        background: `radial-gradient(ellipse at 50% 18%, ${palette.primary}, #090E1C 88%)`,
        color: '#FFF8EE',
      }}
    >
      {clip.def}

      <div className="flex flex-col items-center">
        <div className="text-[9px] tracking-[0.26em] uppercase opacity-80" style={{ color: palette.accent }}>
          ✧ {KH_TITLE} ✧
        </div>
      </div>

      <div className={`relative ${compact ? 'w-34 h-42' : 'w-60 h-76 my-3'}`}>
        <div className="absolute inset-0" style={{ ...clip.style, backgroundColor: `${palette.accent}CC` }} />
        <div className="absolute inset-[2px]" style={{ ...clip.style, backgroundColor: '#10182E' }} />
        <div className="absolute inset-[5px]" style={clip.style}>
          <CoverPhoto src={p.mainImg} />
        </div>
      </div>

      <div>
        <Names groomName={p.groomName} brideName={p.brideName} color="#FFF8EE" compact={compact} />
        {!compact && (
          <div className="mt-1.5 text-xs tracking-wider opacity-80" style={{ color: palette.accent }}>
            {p.dateText}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 14. Editorial Minimal (Vogue / Pinterest Minimalism V3)             */
/* ------------------------------------------------------------------ */
export function EditorialMinimalCover(p: ExtraCoverProps) {
  const { palette, compact } = p;
  return (
    <div
      className={`w-full relative overflow-hidden flex flex-col ${
        compact ? 'h-full' : 'min-h-[480px] rounded-3xl'
      }`}
      style={{ backgroundColor: '#FFFFFF', color: palette.text }}
    >
      <div className={`relative w-full ${compact ? 'h-[58%]' : 'h-80'}`}>
        <CoverPhoto src={p.mainImg} imgClassName="grayscale-[20%]" />
        <div
          className="absolute right-2.5 top-3 bottom-3 text-[8px] tracking-[0.32em] uppercase text-white/90 drop-shadow"
          style={{ writingMode: 'vertical-rl' }}
        >
          {p.dateText}
        </div>
      </div>
      <div className="flex-1 relative flex flex-col justify-center px-5 py-3">
        <div
          className="absolute right-4 top-1/2 -translate-y-1/2 font-script leading-none pointer-events-none"
          style={{ color: palette.accent, fontSize: compact ? 64 : 128, opacity: 0.35 }}
          aria-hidden
        >
          &amp;
        </div>
        <div className="text-[8px] tracking-[0.32em] uppercase mb-1.5" style={{ color: palette.muted }}>
          {KH_TITLE}
        </div>
        <div className="h-px w-8 mb-2" style={{ backgroundColor: palette.primary }} />
        <div
          className={`relative font-khmer-display text-left leading-snug ${compact ? 'text-sm' : 'text-3xl'}`}
          style={{ color: palette.primary }}
        >
          {p.groomName}
          <br />
          {p.brideName}
        </div>
      </div>
    </div>
  );
}
