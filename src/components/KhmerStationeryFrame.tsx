'use client';

import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { toKhmerDigits } from '@/lib/khmerDate';
import type { AgendaStyle, CountdownStyle, KhmerFlowerStyle } from '@/types';

export interface TimelineItem {
  time: string;
  title: string;
  description?: string;
}

export const KHMER_FLOWER_STYLES: {
  id: KhmerFlowerStyle;
  label: string;
  subtitle: string;
}[] = [
  { id: 'pkha-chhouk', label: 'ផ្កាឈូកបីស្រទាប់', subtitle: 'Royal 3-Petal Lotus' },
  { id: 'romduol', label: 'ផ្ការំដួលខ្មែរ', subtitle: 'Romduol National Flower' },
  { id: 'kbach-phni-tes', label: 'ក្បាច់ភ្ញីទេសអង្គរ', subtitle: 'Angkor Flame Scroll' },
  { id: 'pkha-chan', label: 'ផ្កាច័ន្ទន៍រាជវាំង', subtitle: '8-Petal Palace Star' },
  { id: 'pkha-mali', label: 'ផ្កាម្លិះកម្រង', subtitle: 'Jasmine Botanical Garland' },
  { id: 'kbach-krong', label: 'ក្បាច់ក្រងពេជ្រ', subtitle: 'Royal Diamond Filigree' },
];

/** Maps each template ID to a distinct default Khmer flower style for rich gallery variety. */
export function inferFlowerStyleForTemplate(templateId: string): KhmerFlowerStyle {
  const id = String(templateId || '').toLowerCase();
  if (id.includes('porcelain') || id.includes('lotus') || id.includes('santorini')) {
    return 'pkha-chhouk';
  }
  if (
    id.includes('royal-gold') ||
    id.includes('baroque') ||
    id.includes('dragon') ||
    id.includes('brocade') ||
    id.includes('qasr')
  ) {
    return 'kbach-phni-tes';
  }
  if (
    id.includes('jasmine') ||
    id.includes('glass') ||
    id.includes('cherry') ||
    id.includes('sakura') ||
    id.includes('calla') ||
    id.includes('boho')
  ) {
    return 'pkha-mali';
  }
  if (
    id.includes('double-happiness') ||
    id.includes('shuangxi') ||
    id.includes('crystal') ||
    id.includes('pixel')
  ) {
    return 'pkha-chan';
  }
  if (
    id.includes('pearl') ||
    id.includes('lace') ||
    id.includes('marble') ||
    id.includes('minimalism') ||
    id.includes('navy')
  ) {
    return 'kbach-krong';
  }
  if (
    id.includes('silk') ||
    id.includes('mandap') ||
    id.includes('papel') ||
    id.includes('impasto') ||
    id.includes('brown')
  ) {
    return 'romduol';
  }
  // Deterministic fallback rotation by templateId hash
  const styles: KhmerFlowerStyle[] = [
    'pkha-chhouk',
    'romduol',
    'kbach-phni-tes',
    'pkha-chan',
    'pkha-mali',
    'kbach-krong',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return styles[hash % styles.length];
}

/** Subtle inline SVG noise overlay that gives cards an authentic cotton stationery texture. */
const PAPER_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E\")";

/**
 * 6 Authentic Khmer Corner Flower / Kbach Ornaments (tinted via `currentColor`).
 */
export function KhmerCornerRosette({
  flowerStyle = 'pkha-chhouk',
  className = '',
  style,
}: {
  flowerStyle?: KhmerFlowerStyle;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      style={style}
      aria-hidden
    >
      {flowerStyle === 'romduol' ? (
        /* 2. ROMDUOL — Cambodia's National 6-Petal Layered Flower */
        <g fill="currentColor" stroke="currentColor">
          {/* Outer 3 wide cupped petals */}
          <path d="M16 16 C32 10, 48 18, 46 36 C36 44, 22 44, 16 16 Z" strokeWidth="1" />
          <path d="M44 26 C58 14, 76 16, 82 28 C72 40, 56 44, 44 36 Z" strokeWidth="1" />
          <path d="M26 44 C14 58, 16 76, 28 82 C40 72, 44 56, 36 44 Z" strokeWidth="1" />
          {/* Inner 3 overlapping delicate curved petals */}
          <path
            d="M27 27 C36 22, 44 27, 42 36 C34 40, 26 36, 27 27 Z"
            fill="#F5F1E6"
            strokeWidth="1.2"
          />
          <path
            d="M44 31 C54 25, 65 26, 69 32 C61 38, 51 39, 44 35 Z"
            fill="#F5F1E6"
            strokeWidth="1.1"
          />
          <path
            d="M31 44 C25 54, 26 65, 32 69 C38 61, 39 51, 35 44 Z"
            fill="#F5F1E6"
            strokeWidth="1.1"
          />
          {/* Blossom center & golden-style stamen dots */}
          <circle cx="38" cy="38" r="7.5" fill="currentColor" stroke="#F5F1E6" strokeWidth="1.5" />
          <circle cx="38" cy="38" r="2.8" fill="#F5F1E6" stroke="none" />
          {/* Curved Romduol leaves & tear buds along edges */}
          <path d="M52 50 C63 54, 71 62, 75 73 C65 68, 56 60, 52 50 Z" stroke="none" opacity="0.85" />
          <path
            d="M80 22 C92 16, 102 18, 110 23"
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <ellipse cx="94" cy="15" rx="5.5" ry="2.6" transform="rotate(-14 94 15)" stroke="none" />
          <ellipse cx="105" cy="24" rx="4" ry="2" transform="rotate(15 105 24)" stroke="none" />
          <path
            d="M22 80 C16 92, 18 102, 23 110"
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <ellipse cx="15" cy="94" rx="2.6" ry="5.5" transform="rotate(14 15 94)" stroke="none" />
          <ellipse cx="24" cy="105" rx="2" ry="4" transform="rotate(-15 24 105)" stroke="none" />
        </g>
      ) : flowerStyle === 'kbach-phni-tes' ? (
        /* 3. KBACH PHNI TES — Angkorian Flame Scrollwork & Crown Finial */
        <g fill="currentColor" stroke="currentColor">
          {/* Flame corner spire */}
          <path d="M10 10 C28 11, 44 18, 50 32 C42 36, 36 42, 32 50 C18 44, 11 28, 10 10 Z" strokeWidth="1" />
          <path
            d="M18 18 C28 19, 36 24, 41 32 M18 18 C19 28, 24 36, 32 41"
            stroke="#F5F1E6"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* Flame volutes sweeping top */}
          <path
            d="M46 21 C56 10, 74 10, 88 18 C78 21, 70 25, 64 31 C60 25, 54 22, 46 21 Z"
            strokeWidth="1"
          />
          <path
            d="M84 18 C94 12, 105 14, 112 21 C104 21, 97 22, 91 26"
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Flame volutes sweeping left */}
          <path
            d="M21 46 C10 56, 10 74, 18 88 C21 78, 25 70, 31 64 C25 60, 22 54, 21 46 Z"
            strokeWidth="1"
          />
          <path
            d="M18 84 C12 94, 14 105, 21 112 C21 104, 22 97, 26 91"
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Inner Angkor S-scroll leaf curl */}
          <path
            d="M42 42 C54 44, 62 52, 60 60 C58 66, 50 66, 48 60 C46 56, 50 52, 54 54"
            fill="none"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path d="M56 36 C68 35, 78 39, 84 46 C73 45, 64 43, 56 36 Z" stroke="none" />
          <path d="M36 56 C35 68, 39 78, 46 84 C45 73, 43 64, 36 56 Z" stroke="none" />
          <circle cx="34" cy="34" r="5" fill="#F5F1E6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="34" cy="34" r="2" fill="currentColor" stroke="none" />
        </g>
      ) : flowerStyle === 'pkha-chan' ? (
        /* 4. PKHA CHAN — 8-Petal Royal Palace Star Rosette & Stepped Fret Corner */
        <g fill="currentColor" stroke="currentColor">
          {/* Stepped geometric Khmer corner bracket */}
          <path
            d="M12 68 L12 12 L68 12"
            fill="none"
            strokeWidth="2"
            strokeLinecap="square"
          />
          <path
            d="M18 104 L18 84 L28 84 L28 74 M104 18 L84 18 L84 28 L74 28"
            fill="none"
            strokeWidth="1.4"
            strokeLinecap="square"
          />
          {/* 8-petal Pkha Chan star rosette */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              d="M42 42 C38 30, 39 21, 42 15 C45 21, 46 30, 42 42 Z"
              transform={`rotate(${deg} 42 42)`}
              strokeWidth="0.8"
            />
          ))}
          <circle cx="42" cy="42" r="9" fill="#F5F1E6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="42" cy="42" r="4.2" fill="currentColor" stroke="none" />
          {/* Corner diamond accents */}
          <rect x="74" y="13" width="6" height="6" transform="rotate(45 77 16)" stroke="none" />
          <rect x="13" y="74" width="6" height="6" transform="rotate(45 16 77)" stroke="none" />
          <circle cx="96" cy="18" r="2.2" stroke="none" />
          <circle cx="18" cy="96" r="2.2" stroke="none" />
        </g>
      ) : flowerStyle === 'pkha-mali' ? (
        /* 5. PKHA MALI — Romantic 5-Petal Jasmine Garland & Pearl Buds */
        <g fill="currentColor" stroke="currentColor">
          {/* Flowing botanical stems */}
          <path
            d="M24 98 C16 78, 18 54, 34 34 C54 18, 78 16, 98 24"
            fill="none"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M36 42 C48 44, 58 50, 66 60"
            fill="none"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Main 5-petal Jasmine blossom (open line-art + filled tint) */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M36 36 C30 26, 31 18, 36 14 C41 18, 42 26, 36 36 Z"
              transform={`rotate(${deg} 36 36)`}
              fill="#F5F1E6"
              strokeWidth="1.6"
            />
          ))}
          <circle cx="36" cy="36" r="4.5" fill="currentColor" stroke="none" />
          {/* Secondary smaller Jasmine blossoms along edges */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={`t-${deg}`}
              d="M72 22 C69 16, 70 12, 72 10 C74 12, 75 16, 72 22 Z"
              transform={`rotate(${deg} 72 22)`}
              fill="#F5F1E6"
              strokeWidth="1.2"
            />
          ))}
          <circle cx="72" cy="22" r="2.4" fill="currentColor" stroke="none" />

          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={`l-${deg}`}
              d="M22 72 C19 66, 20 62, 22 60 C24 62, 25 66, 22 72 Z"
              transform={`rotate(${deg} 22 72)`}
              fill="#F5F1E6"
              strokeWidth="1.2"
            />
          ))}
          <circle cx="22" cy="72" r="2.4" fill="currentColor" stroke="none" />

          {/* Tiny leaves & pearl buds */}
          <ellipse cx="54" cy="24" rx="5" ry="2.2" transform="rotate(-18 54 24)" stroke="none" />
          <ellipse cx="24" cy="54" rx="2.2" ry="5" transform="rotate(18 24 54)" stroke="none" />
          <ellipse cx="56" cy="50" rx="5.5" ry="2.2" transform="rotate(42 56 50)" stroke="none" />
          <circle cx="92" cy="18" r="2.5" stroke="none" />
          <circle cx="104" cy="23" r="1.8" stroke="none" />
          <circle cx="18" cy="92" r="2.5" stroke="none" />
          <circle cx="23" cy="104" r="1.8" stroke="none" />
        </g>
      ) : flowerStyle === 'kbach-krong' ? (
        /* 6. KBACH KRONG — Royal Khmer Diamond Filigree & Pearl Lattice */
        <g fill="currentColor" stroke="currentColor">
          {/* Outer corner royal diamond frame */}
          <polygon
            points="38,12 64,38 38,64 12,38"
            fill="#F5F1E6"
            strokeWidth="1.8"
          />
          <polygon
            points="38,19 57,38 38,57 19,38"
            fill="currentColor"
            stroke="none"
          />
          <polygon
            points="38,26 50,38 38,50 26,38"
            fill="#F5F1E6"
            stroke="none"
          />
          <polygon points="38,32 44,38 38,44 32,38" fill="currentColor" stroke="none" />
          {/* Crown finials at the 4 tips of the diamond */}
          <circle cx="38" cy="10" r="2.5" stroke="none" />
          <circle cx="10" cy="38" r="2.5" stroke="none" />
          <circle cx="66" cy="38" r="2.5" stroke="none" />
          <circle cx="38" cy="66" r="2.5" stroke="none" />
          {/* Top & Left stepped diamond-pearl trails */}
          <path d="M56 18 L106 18 M18 56 L18 106" fill="none" strokeWidth="1.4" />
          <polygon points="74,14 78,18 74,22 70,18" stroke="none" />
          <polygon points="90,15 93,18 90,21 87,18" stroke="none" />
          <circle cx="104" cy="18" r="2" stroke="none" />
          <polygon points="18,70 22,74 18,78 14,74" stroke="none" />
          <polygon points="18,87 21,90 18,93 15,90" stroke="none" />
          <circle cx="18" cy="104" r="2" stroke="none" />
        </g>
      ) : (
        /* 1. PKHA CHHOUK (Default) — Royal 3-Petal Lotus / Porcelain Medallion */
        <g fill="currentColor" stroke="currentColor">
          <path
            d="M12 12 C22 10, 36 14, 44 24 C47 28, 46 36, 40 40 C36 46, 28 47, 24 44 C14 36, 10 22, 12 12 Z"
            strokeWidth="1.2"
          />
          <path
            d="M18 18 C25 18, 33 21, 38 27 M18 18 C18 25, 21 33, 27 38"
            stroke="#F5F1E6"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="25" cy="25" r="2.2" fill="#F5F1E6" stroke="none" />

          <path d="M42 29 C50 18, 66 15, 77 20 C71 31, 59 39, 44 37 Z" strokeWidth="1.1" />
          <path
            d="M49 29 C56 23, 64 21, 70 22 M52 33 C59 31, 65 28, 69 24"
            stroke="#F5F1E6"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="59" cy="27" r="1.8" fill="#F5F1E6" stroke="none" />

          <path d="M29 42 C18 50, 15 66, 20 77 C31 71, 39 59, 37 44 Z" strokeWidth="1.1" />
          <path
            d="M29 49 C23 56, 21 64, 22 70 M33 52 C31 59, 28 65, 24 69"
            stroke="#F5F1E6"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="27" cy="59" r="1.8" fill="#F5F1E6" stroke="none" />

          <circle cx="38" cy="38" r="11.5" fill="currentColor" stroke="#F5F1E6" strokeWidth="1.6" />
          <circle cx="38" cy="38" r="7.2" fill="none" stroke="#F5F1E6" strokeWidth="1.1" />
          <circle cx="38" cy="38" r="2.5" fill="#F5F1E6" stroke="none" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={38 + Math.cos(rad) * 3.5}
                y1={38 + Math.sin(rad) * 3.5}
                x2={38 + Math.cos(rad) * 6.8}
                y2={38 + Math.sin(rad) * 6.8}
                stroke="#F5F1E6"
                strokeWidth="1"
                strokeLinecap="round"
              />
            );
          })}

          <path d="M51 47 C59 50, 67 57, 73 65 C64 61, 56 55, 51 47 Z" stroke="none" />
          <path d="M47 51 C50 59, 57 67, 65 73 C61 64, 55 56, 47 51 Z" stroke="none" />
          <path d="M56 40 C65 40, 74 42, 81 46 C72 46, 63 45, 56 40 Z" stroke="none" />
          <path d="M40 56 C40 65, 42 74, 46 81 C46 72, 45 63, 40 56 Z" stroke="none" />

          <path
            d="M74 17 C84 12, 95 14, 102 20 C106 23, 109 20, 108 16 C107 13, 103 13, 101 16"
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M84 14 C88 9, 93 8, 97 10" fill="none" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M78 23 C85 22, 92 23, 97 26" fill="none" strokeWidth="1.1" strokeLinecap="round" />

          <path
            d="M17 74 C12 84, 14 95, 20 102 C23 106, 20 109, 16 108 C13 107, 13 103, 16 101"
            fill="none"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M14 84 C9 88, 8 93, 10 97" fill="none" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M23 78 C22 85, 23 92, 26 97" fill="none" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * 6 Matching Central Khmer Floral Crests (used between major invitation blocks).
 */
export function KhmerCenterCrest({
  color = '#1B3678',
  flowerStyle = 'pkha-chhouk',
  className = '',
  compact = false,
}: {
  color?: string;
  flowerStyle?: KhmerFlowerStyle;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-center ${compact ? 'my-2.5' : 'my-6'} ${className}`}
      style={{ color }}
      aria-hidden
    >
      <svg
        viewBox="0 0 220 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={compact ? 'w-32 h-11' : 'w-44 sm:w-52 h-14 sm:h-16'}
      >
        {flowerStyle === 'romduol' ? (
          /* 2. ROMDUOL Center Crest */
          <g fill="currentColor" stroke="currentColor">
            {/* Flanking leafy branches */}
            <path d="M18 42 C38 42, 54 40, 74 42" fill="none" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M202 42 C182 42, 166 40, 146 42" fill="none" strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="44" cy="36" rx="7" ry="3" transform="rotate(-18 44 36)" stroke="none" />
            <ellipse cx="60" cy="47" rx="6" ry="2.6" transform="rotate(14 60 47)" stroke="none" />
            <ellipse cx="176" cy="36" rx="7" ry="3" transform="rotate(18 176 36)" stroke="none" />
            <ellipse cx="160" cy="47" rx="6" ry="2.6" transform="rotate(-14 160 47)" stroke="none" />
            {/* 6-petal Romduol bloom */}
            {[0, 120, 240].map((deg) => (
              <path
                key={`o-${deg}`}
                d="M110 10 C123 18, 126 32, 110 42 C94 32, 97 18, 110 10 Z"
                transform={`rotate(${deg} 110 42)`}
                strokeWidth="1"
              />
            ))}
            {[60, 180, 300].map((deg) => (
              <path
                key={`i-${deg}`}
                d="M110 19 C118 25, 119 34, 110 42 C101 34, 102 25, 110 19 Z"
                transform={`rotate(${deg} 110 42)`}
                fill="#F5F1E6"
                strokeWidth="1.3"
              />
            ))}
            <circle cx="110" cy="42" r="7" fill="currentColor" stroke="#F5F1E6" strokeWidth="1.5" />
            <circle cx="110" cy="42" r="2.5" fill="#F5F1E6" stroke="none" />
          </g>
        ) : flowerStyle === 'kbach-phni-tes' ? (
          /* 3. KBACH PHNI TES Angkor Pediment Crest */
          <g fill="currentColor" stroke="currentColor">
            {/* Twin flame-scroll wings */}
            <path
              d="M14 48 C30 34, 48 34, 68 44 C56 46, 44 49, 34 54 C48 53, 62 51, 76 48"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M206 48 C190 34, 172 34, 152 44 C164 46, 176 49, 186 54 C172 53, 158 51, 144 48"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Central Angkor spire arch */}
            <path
              d="M110 6 C118 22, 134 34, 146 54 C132 52, 122 56, 110 64 C98 56, 88 52, 74 54 C86 34, 102 22, 110 6 Z"
              strokeWidth="1"
            />
            <path
              d="M110 16 C115 26, 124 35, 132 48 C122 47, 116 50, 110 55 C104 50, 98 47, 88 48 C96 35, 105 26, 110 16 Z"
              fill="#F5F1E6"
              stroke="none"
            />
            <path d="M110 24 C115 32, 118 40, 110 48 C102 40, 105 32, 110 24 Z" stroke="none" />
          </g>
        ) : flowerStyle === 'pkha-chan' ? (
          /* 4. PKHA CHAN 8-Petal Palace Star Crest */
          <g fill="currentColor" stroke="currentColor">
            <line x1="16" y1="38" x2="74" y2="38" strokeWidth="1.3" />
            <line x1="146" y1="38" x2="204" y2="38" strokeWidth="1.3" />
            <polygon points="48,33 53,38 48,43 43,38" stroke="none" />
            <polygon points="172,33 177,38 172,43 167,38" stroke="none" />
            <circle cx="24" cy="38" r="2.2" stroke="none" />
            <circle cx="196" cy="38" r="2.2" stroke="none" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M110 38 C105 25, 106 16, 110 10 C114 16, 115 25, 110 38 Z"
                transform={`rotate(${deg} 110 38)`}
                strokeWidth="0.8"
              />
            ))}
            <circle cx="110" cy="38" r="9.5" fill="#F5F1E6" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="110" cy="38" r="4.2" fill="currentColor" stroke="none" />
          </g>
        ) : flowerStyle === 'pkha-mali' ? (
          /* 5. PKHA MALI Jasmine Garland Spray */
          <g fill="currentColor" stroke="currentColor">
            <path
              d="M22 44 C48 34, 72 34, 92 40 M198 44 C172 34, 148 34, 128 40"
              fill="none"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <ellipse cx="46" cy="34" rx="6.5" ry="2.4" transform="rotate(-14 46 34)" stroke="none" />
            <ellipse cx="64" cy="43" rx="6" ry="2.3" transform="rotate(16 64 43)" stroke="none" />
            <ellipse cx="174" cy="34" rx="6.5" ry="2.4" transform="rotate(14 174 34)" stroke="none" />
            <ellipse cx="156" cy="43" rx="6" ry="2.3" transform="rotate(-16 156 43)" stroke="none" />
            {/* Center 5-petal Jasmine */}
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M110 38 C103 27, 104 17, 110 12 C116 17, 117 27, 110 38 Z"
                transform={`rotate(${deg} 110 38)`}
                fill="#F5F1E6"
                strokeWidth="1.6"
              />
            ))}
            <circle cx="110" cy="38" r="5" fill="currentColor" stroke="none" />
            {/* Side pearl buds */}
            <circle cx="82" cy="38" r="3" fill="#F5F1E6" strokeWidth="1.4" />
            <circle cx="138" cy="38" r="3" fill="#F5F1E6" strokeWidth="1.4" />
            <circle cx="24" cy="44" r="2" stroke="none" />
            <circle cx="196" cy="44" r="2" stroke="none" />
          </g>
        ) : flowerStyle === 'kbach-krong' ? (
          /* 6. KBACH KRONG Royal Diamond Filigree Crest */
          <g fill="currentColor" stroke="currentColor">
            <line x1="18" y1="38" x2="76" y2="38" strokeWidth="1.2" />
            <line x1="144" y1="38" x2="202" y2="38" strokeWidth="1.2" />
            <line x1="34" y1="42" x2="72" y2="42" strokeWidth="0.8" opacity="0.65" />
            <line x1="148" y1="42" x2="186" y2="42" strokeWidth="0.8" opacity="0.65" />
            <circle cx="26" cy="38" r="2.2" stroke="none" />
            <circle cx="54" cy="38" r="2.8" stroke="none" />
            <circle cx="166" cy="38" r="2.8" stroke="none" />
            <circle cx="194" cy="38" r="2.2" stroke="none" />
            {/* Nested royal diamond centerpiece */}
            <polygon points="110,8 140,38 110,68 80,38" fill="#F5F1E6" strokeWidth="1.8" />
            <polygon points="110,16 132,38 110,60 88,38" fill="currentColor" stroke="none" />
            <polygon points="110,24 124,38 110,52 96,38" fill="#F5F1E6" stroke="none" />
            <polygon points="110,31 117,38 110,45 103,38" fill="currentColor" stroke="none" />
          </g>
        ) : (
          /* 1. PKHA CHHOUK (Default) — Upright 3-Petal Lotus Crest */
          <>
            <path
              d="M12 46 C22 50, 32 49, 41 44 C48 40, 56 41, 63 45 C56 46, 49 46, 42 47 C32 49, 22 50, 12 46 Z"
              fill="currentColor"
            />
            <path
              d="M28 52 C36 53, 44 51, 51 48"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M208 46 C198 50, 188 49, 179 44 C172 40, 164 41, 157 45 C164 46, 171 46, 178 47 C188 49, 198 50, 208 46 Z"
              fill="currentColor"
            />
            <path
              d="M192 52 C184 53, 176 51, 169 48"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path d="M110 6 C122 16, 128 30, 122 42 L98 42 C92 30, 98 16, 110 6 Z" fill="currentColor" />
            <path
              d="M110 13 C115 20, 118 28, 116 36 M110 13 C105 20, 102 28, 104 36"
              stroke="#F5F1E6"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="110" cy="24" r="2.2" fill="#F5F1E6" />

            <path d="M72 64 C76 48, 86 38, 102 38 L108 56 C98 66, 84 68, 72 64 Z" fill="currentColor" />
            <path
              d="M80 59 C86 52, 92 47, 100 46 M83 62 C91 61, 98 58, 103 53"
              stroke="#F5F1E6"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <circle cx="91" cy="54" r="2" fill="#F5F1E6" />

            <path d="M148 64 C144 48, 134 38, 118 38 L112 56 C122 66, 136 68, 148 64 Z" fill="currentColor" />
            <path
              d="M140 59 C134 52, 128 47, 120 46 M137 62 C129 61, 122 58, 117 53"
              stroke="#F5F1E6"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <circle cx="129" cy="54" r="2" fill="#F5F1E6" />

            <circle cx="110" cy="46" r="12.5" fill="currentColor" stroke="#F5F1E6" strokeWidth="1.8" />
            <circle cx="110" cy="46" r="7.8" fill="none" stroke="#F5F1E6" strokeWidth="1.1" />
            <circle cx="110" cy="46" r="2.6" fill="#F5F1E6" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={110 + Math.cos(rad) * 3.6}
                  y1={46 + Math.sin(rad) * 3.6}
                  x2={110 + Math.cos(rad) * 7.2}
                  y2={46 + Math.sin(rad) * 7.2}
                  stroke="#F5F1E6"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              );
            })}
          </>
        )}
      </svg>
    </div>
  );
}

/**
 * Classic Khmer Fine-Paper Stationery Card supporting all 6 Khmer flower styles.
 */
export function KhmerPaperCard({
  inkColor = '#1B3678',
  paperColor = '#F5F1E6',
  textColor = '#262B35',
  flowerStyle = 'pkha-chhouk',
  compact = false,
  className = '',
  contentClassName = '',
  children,
}: {
  inkColor?: string;
  paperColor?: string;
  textColor?: string;
  flowerStyle?: KhmerFlowerStyle;
  compact?: boolean;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}) {
  const cornerSize = compact ? 'w-12 h-12' : 'w-[70px] h-[70px] sm:w-[92px] sm:h-[92px]';
  const cornerInset = compact ? '6px' : '10px';
  const lineGap = compact ? '54px' : '96px';
  const outerOffset = compact ? '10px' : '15px';
  const innerOffset = compact ? '13.5px' : '20px';

  return (
    <section
      className={`relative rounded-[2px] shadow-[0_14px_38px_rgba(0,0,0,0.28)] ${className}`}
      style={{
        backgroundColor: paperColor,
        backgroundImage: `${PAPER_GRAIN_SVG}, radial-gradient(circle at 50% 0%, rgba(255,255,255,0.45), rgba(232,223,204,0.22) 100%)`,
        color: textColor,
      }}
    >
      {/* Top double hairline border */}
      <div
        className="absolute pointer-events-none"
        style={{ top: outerOffset, left: lineGap, right: lineGap, height: '1.5px', backgroundColor: inkColor, opacity: 0.9 }}
        aria-hidden
      />
      <div
        className="absolute pointer-events-none"
        style={{ top: innerOffset, left: lineGap, right: lineGap, height: '0.9px', backgroundColor: inkColor, opacity: 0.65 }}
        aria-hidden
      />

      {/* Bottom double hairline border */}
      <div
        className="absolute pointer-events-none"
        style={{ bottom: outerOffset, left: lineGap, right: lineGap, height: '1.5px', backgroundColor: inkColor, opacity: 0.9 }}
        aria-hidden
      />
      <div
        className="absolute pointer-events-none"
        style={{ bottom: innerOffset, left: lineGap, right: lineGap, height: '0.9px', backgroundColor: inkColor, opacity: 0.65 }}
        aria-hidden
      />

      {/* Left double hairline border */}
      <div
        className="absolute pointer-events-none"
        style={{ left: outerOffset, top: lineGap, bottom: lineGap, width: '1.5px', backgroundColor: inkColor, opacity: 0.9 }}
        aria-hidden
      />
      <div
        className="absolute pointer-events-none"
        style={{ left: innerOffset, top: lineGap, bottom: lineGap, width: '0.9px', backgroundColor: inkColor, opacity: 0.65 }}
        aria-hidden
      />

      {/* Right double hairline border */}
      <div
        className="absolute pointer-events-none"
        style={{ right: outerOffset, top: lineGap, bottom: lineGap, width: '1.5px', backgroundColor: inkColor, opacity: 0.9 }}
        aria-hidden
      />
      <div
        className="absolute pointer-events-none"
        style={{ right: innerOffset, top: lineGap, bottom: lineGap, width: '0.9px', backgroundColor: inkColor, opacity: 0.65 }}
        aria-hidden
      />

      {/* 4 Symmetrical Khmer Corner Flower Ornaments */}
      <KhmerCornerRosette
        flowerStyle={flowerStyle}
        className={`absolute ${cornerSize}`}
        style={{ top: cornerInset, left: cornerInset, color: inkColor }}
      />
      <KhmerCornerRosette
        flowerStyle={flowerStyle}
        className={`absolute ${cornerSize}`}
        style={{ top: cornerInset, right: cornerInset, color: inkColor, transform: 'scaleX(-1)' }}
      />
      <KhmerCornerRosette
        flowerStyle={flowerStyle}
        className={`absolute ${cornerSize}`}
        style={{ bottom: cornerInset, left: cornerInset, color: inkColor, transform: 'scaleY(-1)' }}
      />
      <KhmerCornerRosette
        flowerStyle={flowerStyle}
        className={`absolute ${cornerSize}`}
        style={{ bottom: cornerInset, right: cornerInset, color: inkColor, transform: 'scale(-1, -1)' }}
      />

      {/* Inner Content */}
      <div
        className={`relative z-10 ${
          compact ? 'px-6 py-7' : 'px-8 sm:px-14 py-12 sm:py-16'
        } ${contentClassName}`}
      >
        {children}
      </div>
    </section>
  );
}

/**
 * Centered 2-column vertical diamond-node ceremony timeline.
 */
export function KhmerDiamondTimeline({
  items,
  inkColor,
  dateHeading,
  isKm = true,
  compact = false,
}: {
  items: TimelineItem[];
  inkColor: string;
  dateHeading?: string;
  isKm?: boolean;
  compact?: boolean;
}) {
  if (!items || items.length === 0) return null;

  return (
    <div className="w-full max-w-md mx-auto">
      {dateHeading && (
        <h3
          className={`font-khmer-display text-center leading-relaxed ${
            compact ? 'text-xs sm:text-sm mb-4' : 'text-base sm:text-xl mb-7'
          }`}
          style={{ color: '#4A5568' }}
        >
          {dateHeading}
        </h3>
      )}

      <div className="flex flex-col">
        {items.map((item, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === items.length - 1;
          const displayTime = isKm ? toKhmerDigits(item.time || '') : item.time || '';

          return (
            <div
              key={`${item.time}-${item.title}-${idx}`}
              className={
                compact
                  ? 'grid grid-cols-[minmax(64px,auto)_22px_minmax(0,1fr)] items-stretch'
                  : 'grid grid-cols-[minmax(82px,1fr)_32px_minmax(150px,1.55fr)] items-stretch'
              }
            >
              <div
                className={`text-right tabular-nums text-[#2B3340] font-medium ${
                  compact
                    ? 'pr-2 pb-4 pt-0.5 text-[11px] leading-snug'
                    : 'pr-3 sm:pr-4 pb-6 pt-0.5 text-base sm:text-lg tracking-wide'
                }`}
              >
                {displayTime}
              </div>

              <div className="relative flex flex-col items-center">
                {!isFirst && (
                  <span
                    className={`w-px ${compact ? 'h-2' : 'h-2.5'}`}
                    style={{ backgroundColor: `${inkColor}44` }}
                    aria-hidden
                  />
                )}
                <span
                  className={`rotate-45 shrink-0 ${
                    compact
                      ? `w-2 h-2 ${isFirst ? 'mt-1.5' : ''}`
                      : `w-2.5 h-2.5 ${isFirst ? 'mt-2' : ''}`
                  }`}
                  style={{ backgroundColor: `${inkColor}99` }}
                  aria-hidden
                />
                {!isLast && (
                  <span
                    className={`w-px flex-1 ${compact ? 'min-h-[18px]' : 'min-h-[26px]'}`}
                    style={{ backgroundColor: `${inkColor}44` }}
                    aria-hidden
                  />
                )}
              </div>

              <div
                className={`text-left min-w-0 ${
                  compact ? 'pl-2 pb-4 pt-0.5' : 'pl-3 sm:pl-4 pb-6 pt-0.5'
                }`}
              >
                <div
                  className={`font-medium text-[#222833] leading-snug break-words ${
                    compact ? 'text-[11px]' : 'text-sm sm:text-base'
                  }`}
                >
                  {item.title}
                </div>
                {item.description && (
                  <p className="text-xs text-[#5E6776] mt-1 leading-relaxed">{item.description}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 6 Khmer Stationery Countdown Styles (used on both live invitation page and builder preview).
 */
export function KhmerCountdownDisplay({
  units,
  style = 'boxes',
  inkColor,
  accentColor,
  isKm = true,
  compact = false,
}: {
  units: { val: number | string; label: string }[];
  style?: CountdownStyle;
  inkColor: string;
  accentColor?: string;
  isKm?: boolean;
  compact?: boolean;
}) {
  const formatVal = (val: number | string) => {
    const raw = typeof val === 'number' ? String(val).padStart(2, '0') : String(val);
    return isKm ? toKhmerDigits(raw) : raw;
  };

  if (style === 'minimal') {
    return (
      <div
        className={`flex items-center justify-center border-y ${
          compact ? 'gap-3 py-2.5 mt-3' : 'gap-4 sm:gap-8 py-4 mt-5'
        }`}
        style={{ borderColor: `${inkColor}40` }}
      >
        {units.map((u, idx) => (
          <div key={u.label} className="flex items-center gap-3 sm:gap-6">
            <div className="text-center">
              <div
                className={`font-bold tabular-nums leading-none ${
                  compact ? 'text-base' : 'text-2xl sm:text-4xl'
                }`}
                style={{ color: inkColor }}
              >
                {formatVal(u.val)}
              </div>
              <div className={`mt-1 text-[#5A6475] ${compact ? 'text-[9px]' : 'text-xs'}`}>
                {u.label}
              </div>
            </div>
            {idx < units.length - 1 && (
              <span
                className="w-1.5 h-1.5 rotate-45 opacity-45 shrink-0"
                style={{ backgroundColor: inkColor }}
                aria-hidden
              />
            )}
          </div>
        ))}
      </div>
    );
  }

  if (style === 'circles') {
    return (
      <div className={`grid grid-cols-4 ${compact ? 'gap-1.5 mt-3' : 'gap-2.5 sm:gap-4 mt-5'}`}>
        {units.map((u) => (
          <div key={u.label} className="flex justify-center">
            <div
              className={`rounded-full border flex flex-col items-center justify-center bg-white/60 shadow-xs ${
                compact ? 'w-12 h-12' : 'w-16 h-16 sm:w-22 sm:h-22'
              }`}
              style={{
                borderColor: `${inkColor}77`,
                boxShadow: `inset 0 0 0 3px #F5F1E6, inset 0 0 0 4px ${inkColor}35`,
              }}
            >
              <div
                className={`font-bold tabular-nums leading-none ${
                  compact ? 'text-xs' : 'text-lg sm:text-2xl'
                }`}
                style={{ color: inkColor }}
              >
                {formatVal(u.val)}
              </div>
              <div className={`mt-0.5 text-[#5A6475] ${compact ? 'text-[8px]' : 'text-[10px] sm:text-[11px]'}`}>
                {u.label}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (style === 'diamonds') {
    return (
      <div className={`grid grid-cols-4 ${compact ? 'gap-2 mt-4 mb-2' : 'gap-3 sm:gap-5 mt-7 mb-3'}`}>
        {units.map((u) => (
          <div key={u.label} className="flex justify-center items-center py-1">
            <div
              className={`rotate-45 border bg-white/65 flex items-center justify-center shadow-xs ${
                compact ? 'w-10 h-10' : 'w-14 h-14 sm:w-[74px] sm:h-[74px]'
              }`}
              style={{
                borderColor: `${inkColor}88`,
                boxShadow: `inset 0 0 0 2.5px #F5F1E6, inset 0 0 0 3.5px ${inkColor}38`,
              }}
            >
              <div className="-rotate-45 text-center leading-none">
                <div
                  className={`font-bold tabular-nums ${
                    compact ? 'text-[11px]' : 'text-base sm:text-2xl'
                  }`}
                  style={{ color: inkColor }}
                >
                  {formatVal(u.val)}
                </div>
                <div className={`mt-0.5 text-[#5A6475] ${compact ? 'text-[7.5px]' : 'text-[9px] sm:text-[10px]'}`}>
                  {u.label}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (style === 'arch') {
    return (
      <div className={`grid grid-cols-4 ${compact ? 'gap-1.5 mt-3' : 'gap-2.5 sm:gap-4 mt-5'}`}>
        {units.map((u) => (
          <div
            key={u.label}
            className={`rounded-t-full rounded-b-sm border bg-white/60 flex flex-col items-center justify-end shadow-xs ${
              compact ? 'pt-3 pb-2 px-1' : 'pt-5 pb-3.5 px-2'
            }`}
            style={{
              borderColor: `${inkColor}77`,
              boxShadow: `inset 0 0 0 2.5px #F5F1E6, inset 0 0 0 3.5px ${inkColor}30`,
            }}
          >
            <div
              className={`font-bold tabular-nums leading-none ${
                compact ? 'text-sm' : 'text-xl sm:text-3xl'
              }`}
              style={{ color: inkColor }}
            >
              {formatVal(u.val)}
            </div>
            <div className={`mt-1 text-[#5A6475] ${compact ? 'text-[8.5px]' : 'text-[11px]'}`}>
              {u.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (style === 'solid-royal') {
    return (
      <div className={`grid grid-cols-4 ${compact ? 'gap-1.5 mt-3' : 'gap-2.5 sm:gap-4 mt-5'}`}>
        {units.map((u) => (
          <div
            key={u.label}
            className={`rounded-sm border text-center shadow-sm ${
              compact ? 'py-2 px-1' : 'py-3.5 sm:py-4 px-2'
            }`}
            style={{
              backgroundColor: inkColor,
              borderColor: accentColor || '#C9A25B',
              boxShadow: `inset 0 0 0 2.5px ${inkColor}, inset 0 0 0 3.5px rgba(245,241,230,0.35)`,
              color: '#F5F1E6',
            }}
          >
            <div
              className={`font-bold tabular-nums leading-none ${
                compact ? 'text-sm' : 'text-xl sm:text-3xl'
              }`}
            >
              {formatVal(u.val)}
            </div>
            <div className={`mt-1 opacity-85 ${compact ? 'text-[8.5px]' : 'text-[11px]'}`}>
              {u.label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default: 'boxes' — Classic double-line framed stationery boxes
  return (
    <div className={`grid grid-cols-4 ${compact ? 'gap-1.5 mt-3' : 'gap-2.5 sm:gap-4 mt-5'}`}>
      {units.map((u) => (
        <div
          key={u.label}
          className={`rounded-sm border bg-white/55 text-center ${
            compact ? 'py-2 px-1' : 'py-3.5 px-2'
          }`}
          style={{
            borderColor: `${inkColor}66`,
            boxShadow: `inset 0 0 0 2.5px #F5F1E6, inset 0 0 0 3.5px ${inkColor}28`,
          }}
        >
          <div
            className={`font-bold tabular-nums leading-none ${
              compact ? 'text-sm' : 'text-xl sm:text-3xl'
            }`}
            style={{ color: inkColor }}
          >
            {formatVal(u.val)}
          </div>
          <div className={`mt-1 text-[#5A6475] ${compact ? 'text-[8.5px]' : 'text-[11px]'}`}>
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * 5 Khmer Stationery Ceremony Agenda Styles (timeline, cards, numbered, centered, two-column).
 */
export function KhmerAgendaDisplay({
  items,
  style = 'timeline',
  inkColor,
  dateHeading,
  isKm = true,
  compact = false,
}: {
  items: TimelineItem[];
  style?: AgendaStyle;
  inkColor: string;
  dateHeading?: string;
  isKm?: boolean;
  compact?: boolean;
}) {
  if (!items || items.length === 0) return null;

  const fmtTime = (t: string) => (isKm ? toKhmerDigits(t || '') : t || '');

  if (style === 'timeline') {
    return (
      <KhmerDiamondTimeline
        items={items}
        inkColor={inkColor}
        dateHeading={dateHeading}
        isKm={isKm}
        compact={compact}
      />
    );
  }

  return (
    <div className="w-full">
      {dateHeading && (
        <h3
          className={`font-khmer-display text-center leading-relaxed ${
            compact ? 'text-xs mb-3.5' : 'text-base sm:text-xl mb-6'
          }`}
          style={{ color: '#4A5568' }}
        >
          {dateHeading}
        </h3>
      )}

      {style === 'numbered' ? (
        <div className="divide-y" style={{ borderColor: `${inkColor}22` }}>
          {items.map((item, idx) => (
            <div
              key={`${style}-${item.time}-${idx}`}
              className={`flex items-start gap-3 text-left ${compact ? 'py-2.5' : 'py-4'}`}
              style={{ borderColor: `${inkColor}22` }}
            >
              <div
                className={`rounded-full shrink-0 flex items-center justify-center font-khmer-display text-white shadow-xs ${
                  compact ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs'
                }`}
                style={{ backgroundColor: inkColor }}
              >
                {isKm ? toKhmerDigits(String(idx + 1)) : idx + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className={`font-semibold text-[#222833] ${compact ? 'text-[11px]' : 'text-sm sm:text-base'}`}>
                    {item.title}
                  </div>
                  <span
                    className={`font-semibold tabular-nums px-2 py-0.5 rounded-sm border bg-white/70 ${
                      compact ? 'text-[9.5px]' : 'text-xs'
                    }`}
                    style={{ borderColor: `${inkColor}38`, color: inkColor }}
                  >
                    {fmtTime(item.time)}
                  </span>
                </div>
                {item.description && (
                  <p className={`text-[#5E6776] mt-1 leading-relaxed ${compact ? 'text-[10px]' : 'text-xs'}`}>
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : style === 'centered' ? (
        <div className={`flex flex-col items-center text-center ${compact ? 'space-y-2.5' : 'space-y-4'}`}>
          {items.map((item, idx) => (
            <div key={`${style}-${item.time}-${idx}`} className="w-full max-w-sm">
              <div
                className={`inline-block font-semibold tabular-nums tracking-wide ${
                  compact ? 'text-[10px]' : 'text-xs sm:text-sm'
                }`}
                style={{ color: inkColor }}
              >
                {fmtTime(item.time)}
              </div>
              <div className={`font-medium text-[#222833] mt-0.5 ${compact ? 'text-[11px]' : 'text-sm sm:text-base'}`}>
                {item.title}
              </div>
              {item.description && (
                <p className={`text-[#5E6776] mt-0.5 leading-relaxed ${compact ? 'text-[9.5px]' : 'text-xs'}`}>
                  {item.description}
                </p>
              )}
              {idx < items.length - 1 && (
                <div className="flex items-center justify-center gap-2 mt-2.5 opacity-45" aria-hidden>
                  <span className="h-px w-8" style={{ backgroundColor: inkColor }} />
                  <span className="w-1.5 h-1.5 rotate-45" style={{ backgroundColor: inkColor }} />
                  <span className="h-px w-8" style={{ backgroundColor: inkColor }} />
                </div>
              )}
            </div>
          ))}
        </div>
      ) : style === 'two-column' ? (
        <div className={`grid grid-cols-2 ${compact ? 'gap-2' : 'gap-3 sm:gap-4'}`}>
          {items.map((item, idx) => (
            <div
              key={`${style}-${item.time}-${idx}`}
              className={`rounded-sm border bg-white/55 text-center flex flex-col justify-between ${
                compact ? 'p-2.5' : 'p-4'
              }`}
              style={{
                borderTopWidth: '2.5px',
                borderTopColor: inkColor,
                borderRightColor: `${inkColor}35`,
                borderBottomColor: `${inkColor}35`,
                borderLeftColor: `${inkColor}35`,
              }}
            >
              <div
                className={`font-bold tabular-nums ${compact ? 'text-[10.5px]' : 'text-xs sm:text-sm'}`}
                style={{ color: inkColor }}
              >
                {fmtTime(item.time)}
              </div>
              <div className={`font-medium text-[#222833] mt-1 leading-snug ${compact ? 'text-[10.5px]' : 'text-sm'}`}>
                {item.title}
              </div>
              {item.description && !compact && (
                <p className="text-[11px] text-[#5E6776] mt-1.5 leading-relaxed">{item.description}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* 'cards' — Framed horizontal stationery cards */
        <div className={compact ? 'space-y-2' : 'space-y-3'}>
          {items.map((item, idx) => (
            <div
              key={`${style}-${item.time}-${idx}`}
              className={`flex items-start gap-3 rounded-sm border bg-white/55 text-left ${
                compact ? 'p-2.5' : 'p-4'
              }`}
              style={{ borderColor: `${inkColor}35` }}
            >
              <div
                className={`shrink-0 font-bold tabular-nums pt-0.5 ${
                  compact ? 'w-16 text-[10.5px]' : 'w-24 sm:w-28 text-xs sm:text-sm'
                }`}
                style={{ color: inkColor }}
              >
                {fmtTime(item.time)}
              </div>
              <div className="flex-1 min-w-0 border-l pl-3" style={{ borderColor: `${inkColor}26` }}>
                <div className={`font-semibold text-[#222833] ${compact ? 'text-[11px]' : 'text-sm'}`}>
                  {item.title}
                </div>
                {item.description && (
                  <p className={`text-[#5E6776] mt-0.5 leading-relaxed ${compact ? 'text-[10px]' : 'text-xs'}`}>
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Fine-art Editorial Wedding Collage Gallery:
 * - Zero gray/black letterbox bars (crisp full-bleed `object-cover` inside cream double-mat frames)
 * - Rhythmic editorial layout: featured wide photo on top (`col-span-2 aspect-[16/10]`)
 *   followed by paired portrait prints (`aspect-[4/5]`), repeating gracefully for any count.
 * - Matches the Khmer ivory stationery frame across all templates.
 */
export function KhmerEditorialGallery({
  photos,
  inkColor,
  onSelect,
  isKm = true,
  compact = false,
}: {
  photos: string[];
  inkColor: string;
  onSelect?: (src: string, index: number) => void;
  isKm?: boolean;
  compact?: boolean;
}) {
  if (!photos || photos.length === 0) return null;

  const isFeaturedSlot = (idx: number) => {
    if (photos.length === 1) return true;
    if (photos.length === 2) return false;
    // Pattern: [wide], [left, right], [wide], [left, right]...
    // If last item would sit alone on a 2-col row, let it span full width gracefully.
    if (idx % 3 === 0) return true;
    if (idx === photos.length - 1 && idx % 3 === 1) return true;
    return false;
  };

  return (
    <div className={`grid grid-cols-2 ${compact ? 'gap-2' : 'gap-3 sm:gap-4'}`}>
      {photos.map((url, idx) => {
        const wide = isFeaturedSlot(idx);
        return (
          <motion.button
            key={`${url}-${idx}`}
            type="button"
            onClick={() => onSelect?.(url, idx)}
            initial={compact ? false : { opacity: 0, y: 26, scale: 0.97 }}
            whileInView={compact ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{
              duration: 0.65,
              delay: (idx % 3) * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`group relative text-left transition-transform duration-300 hover:-translate-y-0.5 cursor-pointer ${
              wide ? 'col-span-2' : 'col-span-1'
            }`}
          >
            {/* Fine-Art Cream Double-Mat Frame */}
            <div
              className={`bg-[#FAF7F0] border shadow-[0_6px_22px_rgba(0,0,0,0.09)] ${
                compact ? 'p-1' : 'p-1.5 sm:p-2'
              }`}
              style={{ borderColor: `${inkColor}48` }}
            >
              <div
                className={`relative w-full overflow-hidden border border-black/10 bg-[#EAE3D2] ${
                  wide
                    ? compact
                      ? 'aspect-[16/10]'
                      : 'aspect-[16/10]'
                    : compact
                    ? 'aspect-[4/5]'
                    : 'aspect-[4/5]'
                }`}
              >
                <img
                  src={url}
                  alt={`Wedding photo ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover object-[center_25%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                {!compact && (
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3">
                    <span className="text-[11px] font-medium text-white/95 tracking-wide">
                      {isKm ? `រូបភាពទី ${toKhmerDigits(String(idx + 1))}` : `Photo ${idx + 1}`}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[10px] text-white">
                      {isKm ? 'ចុចដើម្បីពង្រីក' : 'Zoom'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
