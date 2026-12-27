'use client';

import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type {
  ChungDoiCoverStyle,
  KhmerFlowerStyle,
  SectionThemeId,
  TemplatePalette,
} from '@/types';
import { KhmerCenterCrest, KhmerPaperCard } from '@/components/KhmerStationeryFrame';

/**
 * Unified Khmer Fine-Paper Stationery section themes:
 * Every template renders inside the signature cotton-ivory double-bordered card
 * with 4 symmetrical Khmer 3-petal corner rosettes and central lotus crest,
 * tinted automatically to each template's palette (`p.primary` / `p.accent`).
 */

type P = TemplatePalette;

export interface FrameBase {
  radiusClass: string;
  surfaceBg: string;
  flowerStyle?: KhmerFlowerStyle;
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
  flowerStyle?: KhmerFlowerStyle;
}

interface Box {
  className: string;
  style: CSSProperties;
}

export interface SectionTheme {
  id: SectionThemeId;
  Frame: (props: FrameProps) => ReactElement;
  Heading: (props: HeadingProps) => ReactElement;
  ink: (p: P) => { heading: string; strong: string; btnBg: string; btnText: string };
  tile: (p: P, i: number) => Box & { numColor: string };
  panel: (p: P) => Box;
  dayMark: (p: P) => Box;
  btn: string;
  field: string;
  numberFont?: string;
}

export const SECTION_THEME_OPTIONS: { id: SectionThemeId | 'auto'; label: string; subtitle: string }[] = [
  { id: 'auto', label: 'តាមគម្របធៀប', subtitle: 'Match the template palette' },
  { id: 'classic', label: 'ប្រពៃណីខ្មែរ', subtitle: 'Khmer ivory stationery' },
  { id: 'porcelain', label: 'ប៉សឺឡែនខៀវស', subtitle: 'Porcelain double border' },
  { id: 'imperial-red', label: 'ក្រហម囍សុភមង្គល', subtitle: 'Royal crimson ink' },
  { id: 'lotus-garden', label: 'សួនផ្កាឈូក', subtitle: 'Lotus emerald stationery' },
  { id: 'palace-gold', label: 'វាំងមាសប្រណីត', subtitle: 'Palace parchment & gold' },
  { id: 'mandap', label: 'មណ្ឌប & កម្រងផ្កា', subtitle: 'Warm ivory & marigold' },
  { id: 'sakura', label: 'ផ្កាសាគូរ៉ា', subtitle: 'Soft blush paper' },
  { id: 'seaside', label: 'ដំបូលខៀវសមុទ្រ', subtitle: 'Aegean blue ink' },
  { id: 'fiesta', label: 'ពិធីបុណ្យចម្រុះពណ៌', subtitle: 'Warm fiesta ink' },
  { id: 'pixel', label: 'ហ្គេមភីកសែល', subtitle: 'Indigo retro stationery' },
  { id: 'lace', label: 'ដាន់តែលស', subtitle: 'Fine ivory lace' },
  { id: 'boho', label: 'បូហូផ្កាស្ងួត', subtitle: 'Warm parchment boho' },
  { id: 'cathedral', label: 'បង្អួចកញ្ចក់ពណ៌', subtitle: 'Deep sapphire ink' },
  { id: 'editorial', label: 'ទស្សនាវដ្តី', subtitle: 'Editorial fine stationery' },
  { id: 'scrapbook', label: 'សៀវភៅរូបថត', subtitle: 'Warm cream keepsake' },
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

const PAPER_TINTS: Partial<Record<SectionThemeId, string>> = {
  classic: '#F5F1E6',
  porcelain: '#F5F1E6',
  'imperial-red': '#F7F1E5',
  'lotus-garden': '#F4F3E8',
  'palace-gold': '#F6EFE0',
  mandap: '#F8F2E4',
  sakura: '#F8F2EE',
  seaside: '#F4F3EC',
  fiesta: '#F8F2E7',
  pixel: '#F4F2EC',
  lace: '#F7F4EC',
  boho: '#F4EFE4',
  cathedral: '#F4F2EA',
  editorial: '#F6F3EB',
  scrapbook: '#F6F1E6',
};

function createStationeryTheme(id: SectionThemeId): SectionTheme {
  const paperColor = PAPER_TINTS[id] || '#F5F1E6';

  return {
    id,
    Frame: ({ p, base, className = '', children }) => (
      <KhmerPaperCard
        inkColor={p.primary}
        paperColor={paperColor}
        textColor="#252C37"
        flowerStyle={base.flowerStyle}
        className={className}
      >
        {children}
      </KhmerPaperCard>
    ),
    Heading: ({ p, title, icon, flowerStyle }) => (
      <div className="text-center">
        <KhmerCenterCrest
          color={p.primary}
          flowerStyle={flowerStyle}
          className="mt-0! mb-4!"
          compact
        />
        <h2
          className="font-khmer-display text-lg sm:text-2xl flex items-center justify-center gap-2 leading-relaxed"
          style={{ color: '#4A5568' }}
        >
          {icon && <span style={{ color: p.primary }}>{icon}</span>}
          {title}
        </h2>
      </div>
    ),
    ink: (p) => ({
      heading: '#4A5568',
      strong: p.primary,
      btnBg: p.primary,
      btnText: '#FFFFFF',
    }),
    tile: (p) => ({
      className: 'rounded-sm border py-3.5',
      style: {
        backgroundColor: 'rgba(255, 255, 255, 0.52)',
        borderColor: `${p.primary}38`,
      },
      numColor: p.primary,
    }),
    panel: (p) => ({
      className: 'rounded-sm border',
      style: {
        backgroundColor: 'rgba(255, 255, 255, 0.48)',
        borderColor: `${p.primary}30`,
      },
    }),
    dayMark: (p) => ({
      className: 'rounded-full text-white font-bold shadow-sm',
      style: { backgroundColor: p.primary },
    }),
    btn: 'rounded-sm',
    field: 'rounded-sm border border-black/15 bg-white/85 text-[#252C37]',
  };
}

const THEMES: Record<SectionThemeId, SectionTheme> = {
  classic: createStationeryTheme('classic'),
  'imperial-red': createStationeryTheme('imperial-red'),
  'lotus-garden': createStationeryTheme('lotus-garden'),
  porcelain: createStationeryTheme('porcelain'),
  'palace-gold': createStationeryTheme('palace-gold'),
  mandap: createStationeryTheme('mandap'),
  sakura: createStationeryTheme('sakura'),
  seaside: createStationeryTheme('seaside'),
  fiesta: createStationeryTheme('fiesta'),
  pixel: createStationeryTheme('pixel'),
  lace: createStationeryTheme('lace'),
  boho: createStationeryTheme('boho'),
  cathedral: createStationeryTheme('cathedral'),
  editorial: createStationeryTheme('editorial'),
  scrapbook: createStationeryTheme('scrapbook'),
};

export function getSectionTheme(id: SectionThemeId): SectionTheme {
  return THEMES[id] ?? THEMES.classic;
}
