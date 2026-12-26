'use client';

import type { ReactElement } from 'react';
import type { ChungDoiCoverStyle, TemplatePalette } from '@/types';
import { CoverPhoto } from '@/components/covers/CoverPhoto';
import {
  BohoDriedCover,
  EditorialMinimalCover,
  LaceDoilyCover,
  MandapPavilionCover,
  MarblePainterlyCover,
  MoonGateBlossomCover,
  MoorishKeyholeCover,
  PapelPicadoCover,
  PixelRetroCover,
  PorcelainPlateCover,
  RoyalBrocadeCover,
  SantoriniDomeCover,
  ShuangxiPatternCover,
  StainedGlassCover,
  type ExtraCoverProps,
} from '@/components/covers/ExtraCovers';

const EXTRA_COVERS: Partial<
  Record<ChungDoiCoverStyle, (props: ExtraCoverProps) => ReactElement>
> = {
  'shuangxi-pattern': ShuangxiPatternCover,
  'porcelain-plate': PorcelainPlateCover,
  'moorish-keyhole': MoorishKeyholeCover,
  'mandap-pavilion': MandapPavilionCover,
  'moon-gate-blossom': MoonGateBlossomCover,
  'santorini-dome': SantoriniDomeCover,
  'papel-picado': PapelPicadoCover,
  'royal-brocade': RoyalBrocadeCover,
  'marble-painterly': MarblePainterlyCover,
  'pixel-retro': PixelRetroCover,
  'lace-doily': LaceDoilyCover,
  'boho-dried': BohoDriedCover,
  'stained-glass': StainedGlassCover,
  'editorial-minimal': EditorialMinimalCover,
};

const DEFAULT_PHOTO =
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80';
const DEFAULT_PHOTO_2 =
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80';

/** Maps each template ID to a distinct default ChungDoi cover style for gallery variety */
export function inferCoverStyleForTemplate(templateId: string): ChungDoiCoverStyle {
  const id = templateId.toLowerCase();
  // Newer genre families (checked first so e.g. "minimalism-v3" wins over "minimalism")
  if (id.includes('shuangxi')) return 'shuangxi-pattern';
  if (id.includes('porcelain')) return 'porcelain-plate';
  if (id.includes('qasr') || id.includes('saraya')) return 'moorish-keyhole';
  if (id.includes('mandap') || id.includes('mahal') || id.includes('toran')) return 'mandap-pavilion';
  if (id.includes('cherry') || id.includes('sakura')) return 'moon-gate-blossom';
  if (id.includes('santorini') || id.includes('riviera')) return 'santorini-dome';
  if (id.includes('papel') || id.includes('fiesta')) return 'papel-picado';
  if (id.includes('brocade')) return 'royal-brocade';
  if (id.includes('impasto')) return 'marble-painterly';
  if (id.includes('pixel') || id.includes('chibi')) return 'pixel-retro';
  if (id.includes('lace')) return 'lace-doily';
  if (id.includes('boho') || id.includes('dried')) return 'boho-dried';
  if (id.includes('crystal') || id.includes('chateau')) return 'stained-glass';
  if (id.includes('minimalism-v3')) return 'editorial-minimal';
  if (id.includes('lotus')) return 'lotus-watercolor';
  if (id.includes('double-happiness')) return 'curved-banner';
  if (id.includes('baroque')) return 'baroque-mirror';
  if (id.includes('dragon-phoenix')) return 'scalloped-arch';
  if (id.includes('calla') || id.includes('jasmine') || id.includes('pearl')) return 'oval-wreath';
  if (id.includes('glass') || id.includes('silk')) return 'glass-ribbon';
  if (id.includes('brown')) return 'taped-polaroid';
  if (id.includes('navy') || id.includes('minimalism')) return 'envelope-polaroid';
  if (id.includes('marble')) return 'couple-circles';
  return 'khmer-gold-frame';
}

export function ChungDoiCoverRenderer({
  style,
  palette,
  groomName,
  brideName,
  photoUrl,
  secondPhotoUrl,
  sealText = '♥',
  dateText = '១៨ · ១១ · ២០២៦',
  compact = false,
}: {
  style: ChungDoiCoverStyle;
  palette: TemplatePalette;
  groomName: string;
  brideName: string;
  photoUrl?: string;
  secondPhotoUrl?: string;
  sealText?: string;
  dateText?: string;
  compact?: boolean;
}) {
  const mainImg = photoUrl || DEFAULT_PHOTO;
  const altImg = secondPhotoUrl || DEFAULT_PHOTO_2;

  const Extra = EXTRA_COVERS[style];
  if (Extra) {
    return (
      <Extra
        palette={palette}
        groomName={groomName}
        brideName={brideName}
        mainImg={mainImg}
        altImg={altImg}
        sealText={sealText}
        dateText={dateText}
        compact={compact}
      />
    );
  }

  // 1. MINIMALISM ENVELOPE + TILTED POLAROID (Luxury V-Fold Envelope Redesign)
  if (style === 'envelope-polaroid') {
    return (
      <div
        className={`w-full flex flex-col items-center justify-between text-center ${
          compact ? 'h-full px-4 py-5' : 'py-7 px-5 rounded-3xl'
        }`}
        style={{
          background: `linear-gradient(180deg, ${palette.bg} 0%, #FFFFFF 100%)`,
          color: palette.text,
        }}
      >
        <div>
          <div className="text-[10px] tracking-[0.26em] uppercase opacity-65">
            សិរីមង្គលអាពាហ៍ពិពាហ៍
          </div>
          <div
            className={`mt-1.5 font-khmer-display ${compact ? 'text-sm' : 'text-2xl sm:text-3xl'}`}
            style={{ color: palette.primary }}
          >
            {groomName} &amp; {brideName}
          </div>
        </div>

        {/* Realistic V-Fold Open Envelope with Tilted Polaroid tucked cleanly inside */}
        <div
          className={`relative mx-auto ${
            compact ? 'my-2 w-44 h-44' : 'my-6 w-64 h-64'
          }`}
        >
          {/* Open Back Flap — flush with top of envelope body (zero gap) */}
          <div
            className={`absolute inset-x-0 z-0 ${
              compact ? 'bottom-[87px] h-[76px]' : 'bottom-[127px] h-28'
            }`}
            style={{
              backgroundColor: palette.primary,
              filter: 'brightness(0.85)',
              clipPath: 'polygon(0 100%, 50% 0, 100% 100%)',
            }}
          />

          {/* Inner Envelope Back Wall (visible inside V-opening behind Polaroid) */}
          <div
            className={`absolute bottom-0 inset-x-0 z-0 rounded-b-xl ${
              compact ? 'h-[88px]' : 'h-32'
            }`}
            style={{
              backgroundColor: palette.primary,
              filter: 'brightness(0.72)',
            }}
          />

          {/* Tilted Polaroid Photo — clipped at bottom of envelope so it never overflows below */}
          <div className="absolute inset-0 z-10 overflow-hidden rounded-b-xl pointer-events-none">
            <div
              className={`absolute left-1/2 -translate-x-1/2 rotate-3 bg-white shadow-xl border border-black/10 ${
                compact
                  ? 'bottom-5 w-28 h-32 p-1 pb-3.5'
                  : 'bottom-8 w-40 h-44 p-1.5 pb-5'
              }`}
            >
              <CoverPhoto src={mainImg} />
            </div>
          </div>

          {/* Front V-Fold Envelope Pocket with transparent top V-notch & wax seal */}
          <div
            className={`absolute bottom-0 inset-x-0 z-20 rounded-b-xl overflow-hidden drop-shadow-xl ${
              compact ? 'h-[88px]' : 'h-32'
            }`}
          >
            <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="w-full h-full" aria-hidden>
              {/* Left & right side flaps */}
              <polygon points="0,0 100,56 0,100" fill={palette.primary} />
              <polygon points="200,0 100,56 200,100" fill={palette.primary} />
              {/* Subtle lighting overlays on side flaps */}
              <polygon points="0,0 100,56 0,100" fill="rgba(255,255,255,0.06)" />
              <polygon points="200,0 100,56 200,100" fill="rgba(0,0,0,0.08)" />
              {/* Bottom triangle flap */}
              <polygon points="0,100 100,48 200,100" fill={palette.primary} />
              <polygon points="0,100 100,48 200,100" fill="rgba(0,0,0,0.14)" />
              {/* Crisp gold/accent V-crease lines */}
              <polyline
                points="0,0 100,56 200,0"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.2"
                opacity="0.75"
              />
              <polyline
                points="0,100 100,48 200,100"
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="0.8"
              />
            </svg>
            <div
              className={`absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 ${
                compact ? 'w-7 h-7 text-[10px]' : 'w-9 h-9 text-xs'
              }`}
              style={{ backgroundColor: palette.accent, borderColor: '#FFF8E7' }}
            >
              {sealText}
            </div>
          </div>
        </div>

        {!compact && <div className="text-xs opacity-75">{dateText}</div>}
      </div>
    );
  }

  // 2. TAPED POLAROID WITH WAX SEAL (ChungDoi Minimalism - Brown)
  if (style === 'taped-polaroid') {
    return (
      <div
        className={`w-full flex flex-col items-center justify-between text-center ${compact ? 'h-full px-4 py-5' : 'py-6 px-4'
          }`}
        style={{ backgroundColor: palette.bg, color: palette.text }}
      >
        <div>
          <div className="text-[10px] tracking-[0.22em] uppercase opacity-70">
            សិរីមង្គលអាពាហ៍ពិពាហ៍
          </div>
          <div
            className={`mt-1 font-khmer-display ${compact ? 'text-sm' : 'text-2xl sm:text-3xl'}`}
            style={{ color: palette.primary }}
          >
            {groomName} &amp; {brideName}
          </div>
        </div>

        <div className={`relative ${compact ? 'my-3 w-36' : 'my-7 w-60'}`}>
          {/* Washi Tape */}
          <div
            className="w-12 h-4 mx-auto -mb-2 relative z-20 -rotate-2 opacity-75 rounded-xs"
            style={{ backgroundColor: palette.accent }}
          />
          <div className="bg-white p-2 pb-6 shadow-xl -rotate-2 border border-black/5">
            <div className={`w-full ${compact ? 'h-36' : 'h-64'}`}>
              <CoverPhoto src={mainImg} />
            </div>
          </div>
          {/* Corner Wax Seal */}
          <div
            className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center text-white text-sm shadow-lg border-2"
            style={{ backgroundColor: palette.accent, borderColor: '#FFF8E7' }}
          >
            {sealText}
          </div>
        </div>

        {!compact && <div className="text-xs opacity-75">{dateText}</div>}
      </div>
    );
  }

  // 3. SCALLOPED / ORNATE ARCH FRAME (ChungDoi Lotus V2 / Dragon Phoenix V3)
  if (style === 'scalloped-arch') {
    return (
      <div
        className={`w-full flex flex-col items-center justify-between text-center ${compact ? 'h-full px-4 py-5' : 'py-7 px-5 rounded-3xl'
          }`}
        style={{ backgroundColor: palette.primary, color: '#FFF8F0' }}
      >
        <div className="w-full flex items-center justify-between gap-2 px-1">
          <span className={`font-semibold truncate ${compact ? 'text-[11px]' : 'text-sm'}`}>
            {groomName}
          </span>
          <div
            className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold border-2"
            style={{ borderColor: palette.accent, color: palette.accent }}
          >
            {sealText}
          </div>
          <span className={`font-semibold truncate ${compact ? 'text-[11px]' : 'text-sm'}`}>
            {brideName}
          </span>
        </div>

        <div
          className={`w-full mt-3 p-1.5 rounded-t-[2.5rem] rounded-b-2xl border-2 shadow-2xl overflow-hidden ${compact ? 'h-52' : 'max-w-sm h-80 my-5'
            }`}
          style={{ borderColor: palette.accent, backgroundColor: `${palette.accent}22` }}
        >
          <CoverPhoto src={mainImg} className="rounded-t-[2.1rem] rounded-b-xl" />
        </div>

        {!compact && (
          <div className="text-xs tracking-wider" style={{ color: palette.accent }}>
            {dateText}
          </div>
        )}
      </div>
    );
  }

  // 4. CURVED TOP BANNER + ARCH PHOTO (ChungDoi Double Happiness Green / Red)
  if (style === 'curved-banner') {
    return (
      <div
        className={`w-full flex flex-col items-center overflow-hidden text-center ${compact ? 'h-full pb-4' : 'pb-6 rounded-3xl'
          }`}
        style={{ backgroundColor: palette.bg, color: palette.text }}
      >
        <div
          className={`w-full px-4 text-white flex flex-col items-center justify-center rounded-b-[50%] shadow-md ${compact ? 'pt-4 pb-6' : 'pt-7 pb-10'
            }`}
          style={{ backgroundColor: palette.primary }}
        >
          <div className="text-[9px] tracking-[0.22em] uppercase opacity-80">
            សិរីមង្គលអាពាហ៍ពិពាហ៍
          </div>
          <div className="mt-2 flex items-center justify-center gap-3 w-full">
            <span className={`font-semibold truncate ${compact ? 'text-xs' : 'text-base'}`}>
              {groomName}
            </span>
            <span
              className={`font-bold shrink-0 ${compact ? 'text-xl' : 'text-3xl'}`}
              style={{ color: palette.accent }}
            >
              {sealText}
            </span>
            <span className={`font-semibold truncate ${compact ? 'text-xs' : 'text-base'}`}>
              {brideName}
            </span>
          </div>
        </div>

        <div
          className={`-mt-4 rounded-t-full overflow-hidden border-4 shadow-xl ${compact ? 'w-40 h-44' : 'w-60 h-72 my-2'
            }`}
          style={{ borderColor: palette.surface }}
        >
          <CoverPhoto src={mainImg} />
        </div>

        {!compact && (
          <div className="mt-3 text-xs font-semibold" style={{ color: palette.primary }}>
            {dateText}
          </div>
        )}
      </div>
    );
  }

  // 5. COUPLE CIRCLES + CEREMONY RIBBON (ChungDoi Traditional Split)
  if (style === 'couple-circles') {
    return (
      <div
        className={`w-full flex flex-col items-center justify-between text-center ${compact ? 'h-full px-3 py-5' : 'py-6 px-4'
          }`}
        style={{ backgroundColor: palette.bg, color: palette.text }}
      >
        <div className="flex items-center justify-center gap-3 w-full">
          <div className="flex flex-col items-center">
            <div
              className={`rounded-full overflow-hidden border-2 shadow-md ${compact ? 'w-16 h-16' : 'w-28 h-28'
                }`}
              style={{ borderColor: palette.accent }}
            >
              <CoverPhoto src={mainImg} />
            </div>
            <span
              className={`mt-2 font-semibold ${compact ? 'text-[11px]' : 'text-sm'}`}
              style={{ color: palette.primary }}
            >
              {groomName}
            </span>
          </div>

          <div
            className={`font-bold ${compact ? 'text-xl' : 'text-3xl'}`}
            style={{ color: palette.primary }}
          >
            {sealText}
          </div>

          <div className="flex flex-col items-center">
            <div
              className={`rounded-full overflow-hidden border-2 shadow-md ${compact ? 'w-16 h-16' : 'w-28 h-28'
                }`}
              style={{ borderColor: palette.accent }}
            >
              <CoverPhoto src={altImg} />
            </div>
            <span
              className={`mt-2 font-semibold ${compact ? 'text-[11px]' : 'text-sm'}`}
              style={{ color: palette.primary }}
            >
              {brideName}
            </span>
          </div>
        </div>

        <div
          className="w-full py-2 px-3 my-4 text-white text-[11px] font-semibold tracking-wider uppercase rounded-md"
          style={{ backgroundColor: palette.primary }}
        >
          កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍
        </div>

        <div className="text-xs opacity-75">{dateText}</div>
      </div>
    );
  }

  // 6. LOTUS V2 GREEN WATERCOLOR (ChungDoi lotus-v2-green)
  if (style === 'lotus-watercolor') {
    return (
      <div
        className={`w-full relative overflow-hidden flex flex-col items-center justify-between text-center ${compact ? 'h-full px-4 py-5' : 'py-7 px-5 rounded-3xl'
          }`}
        style={{
          background: `radial-gradient(circle at top right, ${palette.accent}55, ${palette.bg} 55%, #E7F0E6 100%)`,
          color: palette.text,
        }}
      >
        <div className="w-full flex items-baseline justify-between px-2">
          <span
            className={`font-khmer-display ${compact ? 'text-xs' : 'text-lg sm:text-xl'}`}
            style={{ color: palette.primary }}
          >
            {groomName}
          </span>
          <span className="text-sm opacity-60" style={{ color: palette.primary }}>
            ❦
          </span>
          <span
            className={`font-khmer-display ${compact ? 'text-xs' : 'text-lg sm:text-xl'}`}
            style={{ color: palette.primary }}
          >
            {brideName}
          </span>
        </div>

        {/* Notched Lotus Window Frame */}
        <div
          className={`relative w-full mt-3 p-1.5 rounded-[2rem] border-2 shadow-xl overflow-hidden ${compact ? 'h-52' : 'max-w-sm h-80 my-5'
            }`}
          style={{
            borderColor: palette.accent,
            backgroundColor: '#FFFFFF',
            clipPath:
              'polygon(10% 0%, 90% 0%, 100% 10%, 100% 90%, 90% 100%, 10% 100%, 0% 90%, 0% 10%)',
          }}
        >
          <CoverPhoto src={mainImg} />
        </div>

        {!compact && (
          <div className="text-xs font-semibold" style={{ color: palette.primary }}>
            {dateText}
          </div>
        )}
      </div>
    );
  }

  // 7. BAROQUE ROYAL MIRROR (ChungDoi Baroque II Emerald / Burgundy)
  if (style === 'baroque-mirror') {
    return (
      <div
        className={`w-full flex flex-col items-center justify-between text-center ${compact ? 'h-full px-4 py-5' : 'py-8 px-5 rounded-3xl'
          }`}
        style={{ backgroundColor: palette.primary, color: '#FFF7EA' }}
      >
        <div className="text-[10px] tracking-[0.26em] uppercase" style={{ color: palette.accent }}>
          សិរីមង្គលអាពាហ៍ពិពាហ៍
        </div>

        {/* Double Gold Baroque Mirror Arch */}
        <div
          className={`relative mt-3 p-2 rounded-t-[999px] rounded-b-2xl border-4 shadow-2xl ${compact ? 'w-44 h-52' : 'w-64 sm:w-72 h-80 my-5'
            }`}
          style={{ borderColor: palette.accent, backgroundColor: `${palette.accent}22` }}
        >
          <div
            className="w-full h-full rounded-t-[999px] rounded-b-xl overflow-hidden border-2"
            style={{ borderColor: '#FFF3D1' }}
          >
            <CoverPhoto src={mainImg} />
          </div>
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-xs shadow-md border"
            style={{ backgroundColor: palette.primary, borderColor: palette.accent, color: palette.accent }}
          >
            ♛
          </div>
        </div>

        <div
          className={`font-khmer-display ${compact ? 'text-sm mt-1' : 'text-2xl sm:text-3xl mt-2'}`}
          style={{ color: palette.accent }}
        >
          {groomName} &amp; {brideName}
        </div>
        {!compact && <div className="mt-1 text-xs opacity-80">{dateText}</div>}
      </div>
    );
  }

  // 8. OVAL BOTANICAL WREATH (ChungDoi Calla Lily / Jasmine White)
  if (style === 'oval-wreath') {
    return (
      <div
        className={`w-full flex flex-col items-center justify-center text-center ${compact ? 'h-full px-4 py-4' : 'py-8 px-5 rounded-3xl'
          }`}
        style={{ backgroundColor: palette.bg, color: palette.text }}
      >
        <div
          className={`relative rounded-[999px] border-2 flex flex-col items-center justify-center px-5 text-center shadow-sm ${compact ? 'w-44 h-60' : 'w-64 sm:w-72 h-84'
            }`}
          style={{ borderColor: palette.accent, backgroundColor: palette.surface }}
        >
          <div
            className="absolute inset-2 rounded-[999px] border pointer-events-none"
            style={{ borderColor: `${palette.accent}66` }}
          />
          <p className="text-[10px] tracking-[0.22em] uppercase opacity-65">
            សិរីមង្គលអាពាហ៍ពិពាហ៍
          </p>
          <div
            className={`mt-3 font-khmer-display leading-relaxed ${compact ? 'text-base' : 'text-2xl sm:text-3xl'
              }`}
            style={{ color: palette.primary }}
          >
            {groomName}
            <div className="text-sm my-1 opacity-65">&amp;</div>
            {brideName}
          </div>
          <img
            src="/images/divider_2.png"
            alt=""
            className="w-24 mx-auto my-3 opacity-80"
          />
          <div className="text-[11px] font-medium opacity-75">{dateText}</div>
          <div
            className="absolute -bottom-3 w-9 h-9 rounded-full flex items-center justify-center text-white text-xs shadow"
            style={{ backgroundColor: palette.primary }}
          >
            ❀
          </div>
        </div>
      </div>
    );
  }

  // 9. GLASS GARDEN & SILK RIBBON (ChungDoi Glass Garden Pink / Silk Ribbon)
  if (style === 'glass-ribbon') {
    return (
      <div
        className={`w-full relative overflow-hidden flex flex-col items-center justify-center text-center ${compact ? 'h-full p-4' : 'min-h-[420px] p-6 rounded-3xl'
          }`}
      >
        <img src={mainImg} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div
          className="absolute inset-0"
          style={{ backgroundColor: `${palette.primary}45` }}
        />
        <div
          className={`relative z-10 w-full rounded-3xl border backdrop-blur-md shadow-2xl ${compact ? 'p-4' : 'max-w-sm p-7'
            }`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.82)',
            borderColor: `${palette.accent}AA`,
            color: palette.text,
          }}
        >
          <div className="text-[10px] tracking-[0.24em] uppercase" style={{ color: palette.primary }}>
            សិរីមង្គលអាពាហ៍ពិពាហ៍
          </div>
          <div
            className={`mt-2 font-khmer-display leading-relaxed ${compact ? 'text-base' : 'text-2xl sm:text-3xl'
              }`}
            style={{ color: palette.primary }}
          >
            {groomName}
            <span className="block text-sm opacity-70">&amp;</span>
            {brideName}
          </div>
          <div
            className="w-16 h-0.5 mx-auto my-3 rounded-full"
            style={{ backgroundColor: palette.accent }}
          />
          <div className="text-xs font-semibold opacity-80">{dateText}</div>
        </div>
      </div>
    );
  }

  // 10. ROYAL KHMER DOUBLE-GOLD ARCH (Clean, modern luxury replacement — zero teardrop crop!)
  return (
    <div
      className={`w-full flex flex-col items-center justify-between text-center ${
        compact ? 'h-full px-4 py-5' : 'py-6 px-4'
      }`}
      style={{ backgroundColor: compact ? palette.bg : 'transparent', color: palette.text }}
    >
      <div className="flex flex-col items-center">
        <img
          src="/images/Frame_1.png"
          alt="Khmer Crest"
          className={compact ? 'w-8 h-8 object-contain mb-1' : 'w-12 h-12 object-contain mb-2'}
        />
        <span className="text-[10px] tracking-[0.22em] uppercase opacity-70">
          សិរីមង្គលអាពាហ៍ពិពាហ៍
        </span>
      </div>

      {/* Clean Double-Gold Editorial Arch Portrait */}
      <div
        className={`relative w-full p-1.5 rounded-t-[2.2rem] rounded-b-2xl border-2 shadow-lg ${
          compact ? 'my-2 h-44 max-w-[200px]' : 'my-5 h-72 sm:h-80 max-w-xs'
        }`}
        style={{ borderColor: palette.accent, backgroundColor: palette.surface }}
      >
        <div
          className="relative w-full h-full rounded-t-[1.8rem] rounded-b-xl overflow-hidden border"
          style={{ borderColor: `${palette.accent}66` }}
        >
          <CoverPhoto src={mainImg} alt={`${groomName} & ${brideName}`} />
        </div>
      </div>

      <div>
        <div
          className={`font-khmer-display ${compact ? 'text-sm' : 'text-2xl sm:text-4xl'}`}
          style={{ color: palette.primary }}
        >
          {groomName} &amp; {brideName}
        </div>
        {!compact && (
          <>
            <img src="/images/divider_2.png" alt="" className="w-40 mx-auto my-2 opacity-85" />
            <div className="text-xs opacity-75">{dateText}</div>
          </>
        )}
      </div>
    </div>
  );
}
