'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CalendarPlus,
  Check,
  Clock,
  Copy,
  Gift,
  Heart,
  MailOpen,
  MapPin,
  MessageSquareHeart,
  Music,
  Palette,
  Pause,
  Play,
  Save,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSite } from '@/context/SiteContext';
import { formatKhmerDate, toKhmerDigits } from '@/lib/khmerDate';
import { dayLabel, monthGrid, monthLabel, weekdayLabels } from '@/lib/khmerCalendar';
import { downloadInvitationIcs } from '@/lib/ics';
import { CouplePhotoFrame } from '@/components/CouplePhotoFrame';
import {
  ChungDoiCoverRenderer,
  inferCoverStyleForTemplate,
} from '@/components/ChungDoiCoverRenderer';
import { GuestNameFrame } from '@/components/GuestNameFrame';
import { KhmerEnvelopeOpening } from '@/components/KhmerEnvelopeOpening';
import { Skiper16 } from '@/components/ui/skiper-ui/skiper16';
import {
  getSectionTheme,
  resolveSectionThemeId,
  SECTION_THEME_OPTIONS,
} from '@/components/sections/SectionThemes';
import {
  COLOR_MOOD_PRESETS,
  COVER_STYLE_OPTIONS,
  KHMER_DIVIDERS,
  PAGE_LAYOUT_STYLES,
  resolveDesign,
  resolvePalette,
} from '@/lib/designPresets';
import {
  FloatingGoldPetals,
  LUXURY_EASE,
  RevealOrnament,
  RevealSection,
  ScrollProgressBar,
  StaggerItem,
} from '@/components/MotionPrimitives';
import type {
  DesignOptions,
  GuestStatus,
  Invitation,
  InvitationPageLayout,
  SiteSettings,
  WeddingTemplate,
  Wish,
} from '@/types';

export default function InvitationViewPage() {
  const { user } = useAuth();
  const { bootstrap } = useSite();
  const allTemplates = bootstrap?.templates || [];
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const searchParams = useSearchParams();
  const guestNameFromUrl = searchParams.get('guest') || '';

  const [data, setData] = useState<{
    invitation: Invitation;
    template: WeddingTemplate;
    settings: SiteSettings;
  } | null>(null);
  const [error, setError] = useState('');
  const [stage, setStage] = useState<'envelope' | 'cover' | 'content'>('envelope');
  const [isOpeningCover, setIsOpeningCover] = useState(false);
  const [locale, setLocale] = useState<'km' | 'en'>('km');
  const [styleDrawerOpen, setStyleDrawerOpen] = useState(false);
  const [liveTemplateId, setLiveTemplateId] = useState<string | null>(null);
  const [liveDesignOverride, setLiveDesignOverride] = useState<Partial<DesignOptions>>({});
  const [savingStyle, setSavingStyle] = useState(false);
  const [styleSavedMsg, setStyleSavedMsg] = useState('');
  const [autoScroll, setAutoScroll] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);

  // Live countdown state
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [rsvp, setRsvp] = useState<{
    name: string;
    status: GuestStatus;
    partySize: number;
    needShuttle: boolean;
    mealNotes: string;
    songRequest: string;
  }>({
    name: guestNameFromUrl,
    status: 'attending',
    partySize: 2,
    needShuttle: false,
    mealNotes: '',
    songRequest: '',
  });
  const [rsvpSent, setRsvpSent] = useState(false);

  const [wishAuthor, setWishAuthor] = useState(guestNameFromUrl);
  const [wishMsg, setWishMsg] = useState('');
  const [wishes, setWishes] = useState<Wish[]>([]);

  useEffect(() => {
    if (!slug) return;
    api
      .getInvitationBySlug(slug)
      .then((res) => {
        setData(res);
        setWishes(res.invitation.wishes || []);
      })
      .catch((err: Error) => setError(err.message));
  }, [slug]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!autoScroll || stage !== 'content') return;
    const id = setInterval(() => {
      window.scrollBy({ top: 1, behavior: 'auto' });
    }, 30);
    return () => clearInterval(id);
  }, [autoScroll, stage]);

  useEffect(() => {
    const musicUrl = data?.invitation?.music?.enabled ? data.invitation.music.url : '';
    if (!musicUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setMusicPlaying(false);
      return;
    }

    const audio = new Audio(musicUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audio.onplay = () => setMusicPlaying(true);
    audio.onpause = () => setMusicPlaying(false);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      setMusicPlaying(false);
    };
  }, [data?.invitation?.music?.enabled, data?.invitation?.music?.url]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF8] p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center border border-[#EDE3DA] shadow-sm">
          <h1 className="font-khmer-display text-xl text-[#7A1C24]">មិនអាចបើកធៀបការបានទេ</h1>
          <p className="mt-2 text-sm text-[#6E5659]">{error}</p>
          <Link
            href="/"
            className="mt-6 inline-block px-6 py-2.5 rounded-full bg-[#7A1C24] text-white text-sm font-semibold"
          >
            ត្រឡប់ទៅទំព័រដើម
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF8] text-sm text-[#6E5659]">
        កំពុងផ្ទុកធៀបការអនឡាញ...
      </div>
    );
  }

  const { invitation: inv, template: initialTemplate } = data;
  const activeTemplate =
    (liveTemplateId && allTemplates.find((t) => t.id === liveTemplateId)) || initialTemplate;
  const design = resolveDesign({
    coverStyle: inferCoverStyleForTemplate(activeTemplate.id),
    ...(inv.design || {}),
    ...liveDesignOverride,
  });
  const activeLayout: InvitationPageLayout = design.pageLayout;
  const isVelvet = activeLayout === 'modern-velvet';
  const isEditorial = activeLayout === 'editorial-magazine';
  const isArch = activeLayout === 'romantic-arch';

  const basePalette = resolvePalette(activeTemplate.palette, design);
  const p = isVelvet
    ? {
        bg: '#1A1115',
        surface: '#261A20',
        primary: '#E5C687',
        accent: '#C9A25B',
        text: '#F7EFEA',
        muted: '#C8B8B3',
      }
    : basePalette;
  const isKm = locale === 'km';
  const cardRadiusClass =
    isEditorial || design.cardStyle === 'sharp'
      ? 'rounded-none'
      : isArch
      ? 'rounded-[2.4rem]'
      : design.cardStyle === 'glass'
      ? 'rounded-[2rem] backdrop-blur-md'
      : 'rounded-[2rem]';
  const cardSurfaceBg = isVelvet
    ? '#261A20F2'
    : design.cardStyle === 'glass'
    ? `${p.surface}CC`
    : `${p.surface}F7`;

  const theme = getSectionTheme(resolveSectionThemeId(design.sectionTheme, design.coverStyle));
  const ink = theme.ink(p);
  const frameBase = { radiusClass: cardRadiusClass, surfaceBg: cardSurfaceBg };
  // Running index of visible sections (drives numbered / alternating theme details)
  let sectionCounter = 0;
  const countdownIdx = design.sections.countdown !== false ? sectionCounter++ : -1;
  const agendaIdx = design.sections.agenda !== false ? sectionCounter++ : -1;
  const storyIdx = sectionCounter++;
  const giftIdx = inv.giftBox?.enabled ? sectionCounter++ : -1;
  const rsvpIdx = design.sections.rsvp !== false ? sectionCounter++ : -1;
  const guestbookIdx = sectionCounter++;

  const weddingDateObj = new Date(`${inv.weddingDate}T08:00:00`);
  const diffMs = Math.max(0, weddingDateObj.getTime() - nowMs);
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  const seconds = Math.floor((diffMs / 1000) % 60);

  const calYear = weddingDateObj.getFullYear();
  const calMonth = weddingDateObj.getMonth();
  const calDay = weddingDateObj.getDate();
  const calCells = monthGrid(calYear, calMonth);

  const formattedDate = isKm
    ? formatKhmerDate(weddingDateObj)
    : weddingDateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const agenda =
    inv.agenda && inv.agenda.length > 0
      ? inv.agenda
      : [
        { time: inv.ceremonyTime, title: isKm ? 'ពិធីសូត្រមន្ត និងហែជំនូន' : 'Morning Ceremony' },
        { time: inv.receptionTime, title: isKm ? 'ពិធីពិសាភោជនាហារពេលល្ងាច' : 'Evening Reception' },
      ];

  const couplePhoto = inv.couplePhotoUrl || inv.photos?.[0];

  async function handleRsvp(e: FormEvent) {
    e.preventDefault();
    if (!rsvp.name.trim()) return;
    await api.submitRsvp(inv.slug, rsvp);
    setRsvpSent(true);
  }

  async function handleWish(e: FormEvent) {
    e.preventDefault();
    if (!wishAuthor.trim() || !wishMsg.trim()) return;
    const created = await api.submitWish(inv.slug, { author: wishAuthor, message: wishMsg });
    setWishes((prev) => [created, ...prev]);
    setWishMsg('');
  }

  function copyAccount() {
    navigator.clipboard?.writeText(inv.giftBox?.accountNumber || '');
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  }

  async function handleSaveLiveStyle() {
    if (!user || !inv.id) return;
    setSavingStyle(true);
    try {
      await api.updateInvitation(inv.id, {
        templateId: activeTemplate.id,
        design,
      });
      setStyleSavedMsg(isKm ? 'បានរក្សាទុកស្ទីល!' : 'Style saved!');
      setTimeout(() => setStyleSavedMsg(''), 2500);
    } catch {
      // Demo fallback invitations still preview cleanly
    } finally {
      setSavingStyle(false);
    }
  }

  function updateLiveDesign(patch: Partial<DesignOptions>) {
    setLiveDesignOverride((prev) => ({ ...prev, ...patch }));
  }

  function handleDownloadIcs() {
    downloadInvitationIcs({
      uid: inv.slug,
      title: `ពិធីមង្គលការ ${inv.groomName} & ${inv.brideName}`,
      description: inv.greetingMessage,
      location: `${inv.venueName}, ${inv.venueAddress}`,
      startDate: weddingDateObj,
    });
  }

  const hasMusic = Boolean(inv.music?.enabled && inv.music?.url);

  function startMusic() {
    if (!hasMusic || !audioRef.current) return;
    if (!audioRef.current.paused) return;
    audioRef.current.play().catch(() => {});
  }

  function toggleMusic() {
    if (!audioRef.current) return;
    if (!audioRef.current.paused) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
  }

  function handleOpenCover() {
    if (isOpeningCover) return;
    startMusic();
    setIsOpeningCover(true);
    setTimeout(() => {
      setStage('content');
      setIsOpeningCover(false);
    }, 750);
  }

  // ---------- STAGE 1: 3D PHYSICAL KHMER ENVELOPE (public/images/front_card.png & back_card.png) ----------
  if (stage === 'envelope') {
    return (
      <KhmerEnvelopeOpening
        onStart={startMusic}
        onOpen={() => {
          startMusic();
          setStage('cover');
        }}
        envelopeImage={inv.envelopeImage}
        guestName={guestNameFromUrl}
        coupleTitle={`${inv.groomName} & ${inv.brideName}`}
        primaryColor={p.primary}
        accentColor={p.accent}
        bgColor={p.bg}
        isKm={isKm}
      />
    );
  }

  // ---------- STAGE 2: KHMER COVER CARD ----------
  if (stage === 'cover') {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden"
        style={{
          backgroundColor: p.bg,
          backgroundImage: 'url(/images/bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0" style={{ backgroundColor: `${p.bg}CC` }} />
        <FloatingGoldPetals color={p.accent} />

        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={
            isOpeningCover
              ? { opacity: 0, y: -40, scale: 1.06 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: 0.75, ease: LUXURY_EASE }}
          className="relative z-10 max-w-md w-full rounded-[2rem] p-7 sm:p-9 text-center shadow-2xl border-2 backdrop-blur-sm overflow-hidden"
          style={{
            backgroundColor: `${p.surface}F4`,
            borderColor: p.accent,
            perspective: 1000,
          }}
        >
          <motion.img
            src="/images/Frame_1.png"
            alt="Khmer Wedding Emblem"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: LUXURY_EASE }}
            className="w-20 h-20 object-contain mx-auto mb-3 relative z-10"
          />

          <p className="text-xs font-semibold tracking-wide" style={{ color: p.muted }}>
            {isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍' : 'THE WEDDING OF'}
          </p>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: LUXURY_EASE }}
            className="mt-3 font-khmer-display text-2xl sm:text-3xl leading-relaxed"
            style={{ color: p.primary }}
          >
            {inv.groomName}
            <span className="block text-base my-0.5 opacity-70">&amp;</span>
            {inv.brideName}
          </motion.h1>

          <RevealOrnament
            src="/images/divider_2.png"
            alt="Khmer Kbach Divider"
            className="w-48 mx-auto my-4 opacity-90"
          />

          {/* Personalized Guest Frame */}
          <GuestNameFrame
            label={isKm ? 'សូមគោរពអញ្ជើញ' : 'Cordially Inviting'}
            name={guestNameFromUrl || (isKm ? 'ភ្ញៀវកិត្តិយសជាទីគោរព' : 'Honored Guest')}
            color={p.primary}
            mutedColor={p.muted}
          />

          <p className="mt-3 text-xs font-medium" style={{ color: p.muted }}>
            {formattedDate}
          </p>

          {/* Embossed Wax Seal Button */}
          <motion.button
            type="button"
            onClick={handleOpenCover}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            animate={isOpeningCover ? { scale: 1.35, rotate: 180, opacity: 0 } : {}}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="mt-5 w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-xl border-2 shadow-lg animate-seal-pulse cursor-pointer"
            style={{ backgroundColor: p.primary, borderColor: p.accent }}
            aria-label="Open Wax Seal"
          >
            {activeTemplate.sealText || '♥'}
          </motion.button>

          <motion.button
            onClick={handleOpenCover}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-4 w-full py-3.5 px-6 rounded-full text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg btn-shimmer cursor-pointer"
            style={{ backgroundColor: p.primary }}
          >
            <MailOpen className="w-4 h-4" />
            {isOpeningCover
              ? isKm
                ? 'កំពុងបើកធៀបការ...'
                : 'Opening...'
              : isKm
                ? 'បើកធៀបការអនឡាញ'
                : 'Open Wedding Invitation'}
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // ---------- 2. FULL KHMER CULTURAL INVITATION ----------
  return (
    <div
      className="min-h-screen pb-24 relative"
      style={{
        backgroundColor: p.bg,
        color: p.text,
        backgroundImage:
          design.backdropStyle === 'botanical'
            ? 'url(/images/bg.png)'
            : design.backdropStyle === 'silk-gradient'
            ? `radial-gradient(circle at top, ${p.accent}33, ${p.bg} 65%)`
            : 'none',
        backgroundAttachment: 'fixed',
        backgroundSize: 'cover',
      }}
    >
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundColor:
            design.backdropStyle === 'botanical' ? `${p.bg}D9` : 'transparent',
        }}
      />
      <ScrollProgressBar color={p.accent} />
      {design.showPetals && <FloatingGoldPetals color={p.accent} />}

      {/* Floating Top Bar */}
      <div className="sticky top-0 z-30 backdrop-blur-md bg-white/85 border-b border-black/5 px-4 py-2.5">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2 text-xs">
          <Link href="/" className="font-semibold hover:underline" style={{ color: p.primary }}>
            ← {isKm ? 'ទំព័រដើម' : 'Home'}
          </Link>

          <div className="flex items-center gap-1.5">
            {hasMusic && (
              <button
                type="button"
                onClick={toggleMusic}
                className="px-2.5 py-1 rounded-full border border-black/15 bg-white text-[#2B1B1D] hover:bg-black/5 inline-flex items-center gap-1 font-semibold cursor-pointer"
                title={inv.music?.title || 'តន្ត្រីមង្គលការ'}
              >
                {musicPlaying ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#7A1C24] animate-pulse" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#8B7376]" />
                )}
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {inv.music?.title || (isKm ? 'តន្ត្រី' : 'Music')}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setStyleDrawerOpen((v) => !v)}
              className="px-2.5 py-1 rounded-full border border-black/15 bg-white text-[#2B1B1D] hover:bg-black/5 inline-flex items-center gap-1 font-semibold cursor-pointer"
              title="ប្តូរម៉ូដ និងស្ទីលធៀបការ"
            >
              <Palette className="w-3.5 h-3.5 text-[#7A1C24]" />
              <span>{isKm ? 'ម៉ូដ & ស្ទីល' : 'Style'}</span>
            </button>
            <button
              onClick={() => setAutoScroll((v) => !v)}
              className="px-2.5 py-1 rounded-full border border-black/10 bg-white hover:bg-black/5 inline-flex items-center gap-1 font-medium"
              title="Auto Scroll"
            >
              {autoScroll ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="hidden sm:inline">{isKm ? 'អូសស្វ័យប្រវត្តិ' : 'Auto'}</span>
            </button>
            <button
              onClick={() => setLocale((l) => (l === 'km' ? 'en' : 'km'))}
              className="px-2.5 py-1 rounded-full border border-black/10 bg-white hover:bg-black/5 font-semibold"
            >
              {isKm ? 'EN' : 'ខ្មែរ'}
            </button>
            <button
              onClick={handleDownloadIcs}
              className="px-2.5 py-1 rounded-full border border-black/10 bg-white hover:bg-black/5 inline-flex items-center gap-1 font-medium"
            >
              <CalendarPlus className="w-3 h-3" />
              <span className="hidden sm:inline">{isKm ? 'រក្សាទុកថ្ងៃ' : 'Save Date'}</span>
            </button>
            {user ? (
              <Link
                href={`/edit/${inv.id}`}
                className="px-3 py-1 rounded-full text-white font-semibold"
                style={{ backgroundColor: p.primary }}
              >
                {isKm ? 'កែសម្រួល' : 'Edit'}
              </Link>
            ) : (
              <Link
                href="/login?next=/create"
                className="px-3 py-1 rounded-full text-white font-semibold"
                style={{ backgroundColor: p.primary }}
              >
                {isKm ? 'បង្កើតធៀបការ' : 'Create Yours'}
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 pt-8 space-y-8">
        {/* COVER & COUPLE FRAME — Adapts across all 4 Page Layout Styles */}
        <motion.section
          key={activeLayout}
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, ease: LUXURY_EASE }}
          className={`${cardRadiusClass} ${
            isEditorial ? 'overflow-hidden p-0' : 'p-7 sm:p-11'
          } text-center shadow-xl border backdrop-blur-sm`}
          style={{ backgroundColor: cardSurfaceBg, borderColor: `${p.accent}AA` }}
        >
          {isEditorial && couplePhoto ? (
            <div>
              <div className="relative h-[420px] sm:h-[480px] w-full overflow-hidden">
                <img
                  src={couplePhoto}
                  alt={`${inv.groomName} & ${inv.brideName}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/15 flex flex-col items-center justify-end p-8 text-white">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#E5C687]">
                    {isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍' : 'THE WEDDING OF'}
                  </p>
                  <h1 className="mt-2 font-khmer-display text-3xl sm:text-4xl leading-relaxed text-white">
                    {inv.groomName} &amp; {inv.brideName}
                  </h1>
                  <p className="mt-2 text-xs text-white/85">{formattedDate}</p>
                </div>
              </div>
              <div className="p-7 sm:p-10">
                {guestNameFromUrl && (
                  <div className="mb-5">
                    <GuestNameFrame
                      label={isKm ? 'សូមគោរពអញ្ជើញ' : 'Honored Guest'}
                      name={guestNameFromUrl}
                      color={p.primary}
                      mutedColor={p.muted}
                    />
                  </div>
                )}
                {(inv.groomParents || inv.brideParents) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-black/10 text-xs">
                    <div>
                      <div className="opacity-65">
                        {isKm ? 'មាតាបិតាខាងប្រុស' : "Groom's Parents"}
                      </div>
                      <div className="mt-1 font-semibold text-sm">{inv.groomParents}</div>
                    </div>
                    <div>
                      <div className="opacity-65">
                        {isKm ? 'មាតាបិតាខាងស្រី' : "Bride's Parents"}
                      </div>
                      <div className="mt-1 font-semibold text-sm">{inv.brideParents}</div>
                    </div>
                  </div>
                )}
                <p className="mt-5 text-sm leading-relaxed max-w-lg mx-auto" style={{ color: p.muted }}>
                  {inv.greetingMessage}
                </p>
              </div>
            </div>
          ) : design.coverStyle !== 'khmer-gold-frame' && !isArch ? (
            <div>
              <ChungDoiCoverRenderer
                style={design.coverStyle}
                palette={p}
                groomName={inv.groomName}
                brideName={inv.brideName}
                photoUrl={couplePhoto}
                secondPhotoUrl={inv.photos?.[1]}
                sealText={activeTemplate.sealText}
                dateText={formattedDate}
              />
              {guestNameFromUrl && (
                <div className="my-5">
                  <GuestNameFrame
                    label={isKm ? 'សូមគោរពអញ្ជើញ' : 'Honored Guest'}
                    name={guestNameFromUrl}
                    color={p.primary}
                    mutedColor={p.muted}
                  />
                </div>
              )}
              {(inv.groomParents || inv.brideParents) && (
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y text-xs mt-4"
                  style={{ borderColor: `${p.accent}33` }}
                >
                  <div>
                    <div className="opacity-65">
                      {isKm ? 'មាតាបិតាខាងប្រុស' : "Groom's Parents"}
                    </div>
                    <div className="mt-1 font-semibold text-sm">{inv.groomParents}</div>
                  </div>
                  <div>
                    <div className="opacity-65">
                      {isKm ? 'មាតាបិតាខាងស្រី' : "Bride's Parents"}
                    </div>
                    <div className="mt-1 font-semibold text-sm">{inv.brideParents}</div>
                  </div>
                </div>
              )}
              <p className="mt-5 text-sm leading-relaxed max-w-lg mx-auto" style={{ color: p.muted }}>
                {inv.greetingMessage}
              </p>
            </div>
          ) : (
            <>
              <img
                src="/images/Frame_1.png"
                alt="Khmer Royal Crest"
                className="w-16 h-16 object-contain mx-auto mb-3"
              />

              <p className="text-xs font-semibold" style={{ color: p.muted }}>
                {isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍' : 'WEDDING INVITATION'}
              </p>

              {inv.coverMode !== 'text' && couplePhoto && (
                isArch ? (
                  <div
                    className="w-56 h-72 sm:w-64 sm:h-80 mx-auto my-5 rounded-t-full overflow-hidden border-4 shadow-xl p-1.5"
                    style={{ borderColor: p.accent, backgroundColor: p.bg }}
                  >
                    <img
                      src={couplePhoto}
                      alt={`${inv.groomName} & ${inv.brideName}`}
                      className="w-full h-full object-cover rounded-t-full"
                    />
                  </div>
                ) : (
                  <div
                    className="w-60 h-72 sm:w-72 sm:h-80 mx-auto my-5 p-1.5 rounded-t-[2.4rem] rounded-b-2xl border-2 shadow-xl"
                    style={{ borderColor: p.accent, backgroundColor: p.surface }}
                  >
                    <div
                      className="relative w-full h-full rounded-t-[2rem] rounded-b-xl overflow-hidden border flex items-center justify-center bg-[#1A1416]"
                      style={{ borderColor: `${p.accent}66` }}
                    >
                      <img
                        src={couplePhoto}
                        alt=""
                        aria-hidden
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-lg opacity-45 pointer-events-none"
                      />
                      <img
                        src={couplePhoto}
                        alt={`${inv.groomName} & ${inv.brideName}`}
                        className="relative z-10 max-h-full max-w-full object-contain"
                      />
                    </div>
                  </div>
                )
              )}

              <h1
                className="mt-2 font-khmer-display text-2xl sm:text-4xl leading-relaxed"
                style={{ color: p.primary }}
              >
                {inv.groomName}
                <span className="inline-block mx-2.5 text-xl opacity-75">&amp;</span>
                {inv.brideName}
              </h1>

              <img
                src={design.dividerImage}
                alt="Khmer Kbach Divider"
                className="w-56 mx-auto my-5 opacity-90"
              />

              {guestNameFromUrl && (
                <div className="mb-5">
                  <GuestNameFrame
                    label={isKm ? 'សូមគោរពអញ្ជើញ' : 'Honored Guest'}
                    name={guestNameFromUrl}
                    color={p.primary}
                    mutedColor={p.muted}
                  />
                </div>
              )}

              {(inv.groomParents || inv.brideParents) && (
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y text-xs"
                  style={{ borderColor: `${p.accent}33` }}
                >
                  <div>
                    <div className="opacity-65">
                      {isKm ? 'មាតាបិតាខាងប្រុស' : "Groom's Parents"}
                    </div>
                    <div className="mt-1 font-semibold text-sm">{inv.groomParents}</div>
                  </div>
                  <div>
                    <div className="opacity-65">
                      {isKm ? 'មាតាបិតាខាងស្រី' : "Bride's Parents"}
                    </div>
                    <div className="mt-1 font-semibold text-sm">{inv.brideParents}</div>
                  </div>
                </div>
              )}

              <p className="mt-5 text-sm leading-relaxed max-w-lg mx-auto" style={{ color: p.muted }}>
                {inv.greetingMessage}
              </p>

              <div
                className="mt-6 inline-block px-5 py-2.5 rounded-full text-xs font-semibold border"
                style={{ backgroundColor: p.bg, borderColor: p.accent, color: p.primary }}
              >
                {formattedDate}
              </div>
            </>
          )}
        </motion.section>

        {/* LIVE KHMER COUNTDOWN & INTERACTIVE KHMER CALENDAR */}
        {design.sections.countdown !== false && (
        <RevealSection>
          <theme.Frame p={p} base={frameBase} index={countdownIdx}>
            <theme.Heading
              p={p}
              index={countdownIdx}
              title={isKm ? 'រាប់ថយក្រោយថ្ងៃសិរីមង្គល' : 'Counting Down To Our Big Day'}
              dividerSrc="/images/divider_3.png"
            />

            <div
              className={
                design.countdownStyle === 'minimal'
                  ? 'flex items-center justify-center gap-6 sm:gap-10 mt-5 py-3 border-y text-center'
                  : 'grid grid-cols-4 gap-2.5 sm:gap-4 mt-5 text-center'
              }
              style={design.countdownStyle === 'minimal' ? { borderColor: `${p.accent}55` } : {}}
            >
              {[
                { val: days, label: isKm ? 'ថ្ងៃ' : 'Days' },
                { val: hours, label: isKm ? 'ម៉ោង' : 'Hours' },
                { val: minutes, label: isKm ? 'នាទី' : 'Mins' },
                { val: seconds, label: isKm ? 'វិនាទី' : 'Secs' },
              ].map((unit, idx) => {
                const tile = theme.tile(p, idx);
                const boxed = design.countdownStyle === 'boxes';
                return (
                  <StaggerItem
                    key={unit.label}
                    index={idx}
                    className={design.countdownStyle === 'circles' ? 'flex items-center justify-center' : ''}
                  >
                    <div
                      style={
                        boxed
                          ? tile.style
                          : design.countdownStyle === 'circles'
                          ? { backgroundColor: theme.panel(p).style.backgroundColor, borderColor: `${p.accent}88` }
                          : {}
                      }
                      className={
                        boxed
                          ? tile.className
                          : design.countdownStyle === 'circles'
                          ? 'w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 flex flex-col items-center justify-center shadow-sm'
                          : ''
                      }
                    >
                      <div
                        className={`text-xl sm:text-3xl font-bold ${theme.numberFont || ''}`}
                        style={{ color: boxed ? tile.numColor : ink.strong }}
                      >
                        {isKm
                          ? toKhmerDigits(String(unit.val).padStart(2, '0'))
                          : String(unit.val).padStart(2, '0')}
                      </div>
                      <div className="text-[11px] mt-0.5 opacity-75">{unit.label}</div>
                    </div>
                  </StaggerItem>
                );
              })}
            </div>

            {/* Interactive Khmer Month Calendar */}
            <div
              className={`mt-7 p-5 max-w-sm mx-auto ${theme.panel(p).className}`}
              style={theme.panel(p).style}
            >
              <div className="text-center font-bold text-sm mb-3" style={{ color: ink.strong }}>
                {monthLabel(calYear, calMonth, locale)}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold opacity-70 mb-2">
                {weekdayLabels(locale).map((w, idx) => (
                  <div key={idx}>{w}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {calCells.map((day, idx) => {
                  const isWeddingDay = day === calDay;
                  const mark = theme.dayMark(p);
                  return (
                    <div
                      key={idx}
                      className={`h-8 flex items-center justify-center ${isWeddingDay ? mark.className : 'rounded-full'}`}
                      style={isWeddingDay ? mark.style : {}}
                    >
                      {day ? dayLabel(day, locale) : ''}
                    </div>
                  );
                })}
              </div>
              <button
                onClick={handleDownloadIcs}
                className={`mt-4 w-full py-2 text-xs font-semibold border bg-white hover:bg-black/5 inline-flex items-center justify-center gap-1.5 ${theme.btn}`}
                style={{ borderColor: p.accent, color: p.primary }}
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                {isKm ? 'បញ្ចូលទៅក្នុងប្រតិទិន (.ics)' : 'Add to Calendar (.ics)'}
              </button>
            </div>
          </theme.Frame>
        </RevealSection>
        )}

        {/* AUTHENTIC KHMER WEDDING CEREMONY AGENDA */}
        {design.sections.agenda !== false && (
        <RevealSection>
          <theme.Frame p={p} base={frameBase} index={agendaIdx}>
            <theme.Heading
              p={p}
              index={agendaIdx}
              title={isKm ? 'កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍' : 'Wedding Ceremony Agenda'}
              dividerSrc="/images/divider_4.png"
            />

            {design.agendaStyle === 'timeline' ? (
              <div
                className="mt-6 relative pl-6 border-l-2 space-y-6"
                style={{ borderColor: p.accent }}
              >
                {agenda.map((item, idx) => (
                  <StaggerItem key={idx} index={idx}>
                    <div className="relative">
                      <span
                        className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full border-2"
                        style={{ backgroundColor: ink.btnBg, borderColor: p.accent }}
                      />
                      <div className="text-xs font-bold" style={{ color: ink.strong }}>
                        {item.time}
                      </div>
                      <div className="font-semibold text-sm mt-0.5">{item.title}</div>
                      {item.description && (
                        <p className="text-xs opacity-75 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </StaggerItem>
                ))}
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {agenda.map((item, idx) => (
                  <StaggerItem key={idx} index={idx}>
                    <div
                      className={`flex gap-4 p-4 ${theme.panel(p).className}`}
                      style={theme.panel(p).style}
                    >
                      <div
                        className="w-24 sm:w-28 shrink-0 text-xs font-bold flex items-start gap-1 pt-0.5"
                        style={{ color: ink.strong }}
                      >
                        <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>{item.time}</span>
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-sm">{item.title}</div>
                        {item.description && (
                          <p className="text-xs opacity-75 mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </div>
            )}

            {/* Venue & Google Maps */}
            <div className="mt-7 pt-6 border-t text-center" style={{ borderColor: `${p.accent}44` }}>
              <div className="text-xs opacity-65">{isKm ? 'ទីតាំងប្រារព្ធពិធី' : 'Venue'}</div>
              <div className="font-bold text-base mt-1">{inv.venueName}</div>
              <div className="text-xs opacity-75 mt-1">{inv.venueAddress}</div>
              {inv.mapUrl && (
                <a
                  href={inv.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold shadow ${theme.btn}`}
                  style={{ backgroundColor: ink.btnBg, color: ink.btnText }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {isKm ? 'បើកផែនទី Google Maps' : 'Open in Google Maps'}
                </a>
              )}
            </div>
          </theme.Frame>
        </RevealSection>
        )}

        {/* STORY & PHOTO ALBUM (Skiper16 Sticky Stacked Cards + Lightbox) */}
        {((design.sections.story !== false && inv.loveStory) ||
          (design.sections.gallery !== false && inv.photos && inv.photos.length > 0)) && (
          <theme.Frame p={p} base={frameBase} index={storyIdx} className="overflow-visible!">
            <theme.Heading
              p={p}
              index={storyIdx}
              title={isKm ? 'រឿងរ៉ាវស្នេហា និងអាល់ប៊ុមរូបភាព' : 'Our Story & Gallery'}
              dividerSrc={design.dividerImage}
            />
            {design.sections.story !== false && inv.loveStory && (
              <p className="mt-3 text-sm text-center leading-relaxed opacity-85">{inv.loveStory}</p>
            )}
            {design.sections.gallery !== false && inv.photos && inv.photos.length > 0 && (
              <div className="mt-5">
                {design.galleryStyle === 'grid' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {inv.photos.map((url, idx) => (
                      <StaggerItem key={idx} index={idx}>
                        <button
                          onClick={() => setLightboxImg(url)}
                          className="relative w-full h-64 sm:h-72 overflow-hidden rounded-2xl shadow-sm group cursor-pointer bg-[#1A1416] flex items-center justify-center"
                        >
                          <img
                            src={url}
                            alt=""
                            aria-hidden
                            className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-40 pointer-events-none"
                          />
                          <img
                            src={url}
                            alt={`Wedding photo ${idx + 1}`}
                            className="relative z-10 max-h-full max-w-full object-contain group-hover:scale-[1.03] transition duration-500"
                          />
                        </button>
                      </StaggerItem>
                    ))}
                  </div>
                ) : design.galleryStyle === 'carousel' ? (
                  <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3">
                    {inv.photos.map((url, idx) => (
                      <button
                        key={idx}
                        onClick={() => setLightboxImg(url)}
                        className="relative snap-center shrink-0 w-72 sm:w-80 h-72 overflow-hidden rounded-2xl shadow-md border cursor-pointer bg-[#1A1416] flex items-center justify-center"
                        style={{ borderColor: `${p.accent}66` }}
                      >
                        <img
                          src={url}
                          alt=""
                          aria-hidden
                          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-40 pointer-events-none"
                        />
                        <img
                          src={url}
                          alt={`Wedding photo ${idx + 1}`}
                          className="relative z-10 max-h-full max-w-full object-contain hover:scale-[1.03] transition duration-500"
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <Skiper16
                    items={inv.photos.map((url, idx) => ({
                      src: url,
                      title: isKm
                        ? `រូបភាពអនុស្សាវរីយ៍ទី ${toKhmerDigits(idx + 1)}`
                        : `Wedding Memory ${idx + 1}`,
                    }))}
                    accentColor={p.accent}
                    hintText={
                      isKm
                        ? 'អូសចុះក្រោមដើម្បីមើលកម្រងរូបភាព (ចុចដើម្បីពង្រីក)'
                        : 'Scroll down to browse stacked memories (tap to zoom)'
                    }
                    onSelect={(src) => setLightboxImg(src)}
                  />
                )}
              </div>
            )}
          </theme.Frame>
        )}

        {/* DIGITAL GIFT ENVELOPE (BAKONG KHQR) */}
        {inv.giftBox?.enabled && (
          <RevealSection>
            <theme.Frame p={p} base={frameBase} index={giftIdx} className="text-center">
              <div
                className="w-11 h-11 mx-auto rounded-full flex items-center justify-center mb-3"
                style={{ backgroundColor: ink.btnBg, color: ink.btnText }}
              >
                <Gift className="w-5 h-5" />
              </div>
              <theme.Heading
                p={p}
                index={giftIdx}
                title={isKm ? 'ប្រអប់ចំណងដៃអាពាហ៍ពិពាហ៍ (KHQR)' : 'Digital Gift Envelope (KHQR)'}
              />
              <p className="mt-2 text-xs opacity-80 max-w-md mx-auto text-center">{inv.giftBox.note}</p>

              <div
                className={`mt-5 p-5 max-w-sm mx-auto text-center ${theme.panel(p).className}`}
                style={theme.panel(p).style}
              >
                {inv.giftBox.qrImageUrl && (
                  <img
                    src={inv.giftBox.qrImageUrl}
                    alt="KHQR Code"
                    className="w-48 h-48 object-contain mx-auto mb-3 rounded-xl bg-white p-2 border border-black/10"
                  />
                )}
                <div className="text-xs font-semibold opacity-70">{inv.giftBox.bankName}</div>
                <div className="mt-1 font-bold text-sm">{inv.giftBox.accountName}</div>
                <div
                  className="mt-2 font-mono text-lg font-bold tracking-wider"
                  style={{ color: ink.strong }}
                >
                  {inv.giftBox.accountNumber}
                </div>
                <button
                  onClick={copyAccount}
                  className={`mt-3 px-4 py-1.5 text-xs font-semibold bg-white text-[#2B1B1D] border border-black/10 inline-flex items-center gap-1.5 hover:bg-black/5 ${theme.btn}`}
                >
                  {copiedBank ? (
                    <Check className="w-3.5 h-3.5 text-green-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedBank
                    ? isKm
                      ? 'បានចម្លង!'
                      : 'Copied!'
                    : isKm
                      ? 'ចម្លងលេខគណនី'
                      : 'Copy Account'}
                </button>
              </div>
            </theme.Frame>
          </RevealSection>
        )}

        {/* LIVE RSVP */}
        {design.sections.rsvp !== false && (
        <RevealSection>
          <theme.Frame p={p} base={frameBase} index={rsvpIdx}>
            <theme.Heading
              p={p}
              index={rsvpIdx}
              title={isKm ? 'បញ្ជាក់ការចូលរួម (RSVP)' : 'Confirm Attendance (RSVP)'}
            />
            {rsvpSent ? (
              <div className="mt-5 p-5 rounded-2xl bg-green-50 border border-green-200 text-center text-sm text-green-800">
                <Heart className="w-6 h-6 mx-auto mb-2 text-green-600 fill-current" />
                {isKm ? 'សូមអរគុណ' : 'Thank you'}, <span className="font-semibold">{rsvp.name}</span>!
              </div>
            ) : (
              <form onSubmit={handleRsvp} className="mt-5 space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {isKm ? 'ឈ្មោះរបស់អ្នក *' : 'Your Name *'}
                  </label>
                  <input
                    required
                    value={rsvp.name}
                    onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })}
                    placeholder={isKm ? 'ឧទាហរណ៍៖ លោក វិចិត្រ និងភរិយា' : 'Your full name'}
                    className={`w-full px-4 py-2.5 ${theme.field}`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRsvp({ ...rsvp, status: 'attending' })}
                    className={`py-2.5 font-semibold border transition ${theme.btn} ${rsvp.status === 'attending'
                      ? 'border-transparent'
                      : 'bg-white text-[#2B1B1D] border-black/15'
                      }`}
                    style={rsvp.status === 'attending' ? { backgroundColor: ink.btnBg, color: ink.btnText } : {}}
                  >
                    {isKm ? 'នឹងចូលរួម' : "I'll Attend"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvp({ ...rsvp, status: 'declined' })}
                    className={`py-2.5 font-semibold border transition ${theme.btn} ${rsvp.status === 'declined'
                      ? 'bg-[#2B1B1D] text-white border-transparent'
                      : 'bg-white text-[#2B1B1D] border-black/15'
                      }`}
                  >
                    {isKm ? 'សុំអធ្យាស្រ័យ' : 'Declined'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {isKm ? 'ចំនួនអ្នកចូលរួម' : 'Party Size'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={rsvp.partySize}
                      onChange={(e) => setRsvp({ ...rsvp, partySize: Number(e.target.value) })}
                      className={`w-full px-4 py-2.5 ${theme.field}`}
                    />
                  </div>
                  {inv.rsvpQuestions?.askShuttle && (
                    <label className="flex items-center gap-2.5 pt-6 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rsvp.needShuttle}
                        onChange={(e) => setRsvp({ ...rsvp, needShuttle: e.target.checked })}
                        className="w-4 h-4"
                        style={{ accentColor: p.primary }}
                      />
                      <span className="text-xs font-medium">
                        {isKm ? 'ត្រូវការរថយន្តដឹកជញ្ជូន?' : 'Need shuttle?'}
                      </span>
                    </label>
                  )}
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 font-semibold shadow transition hover:opacity-95 ${theme.btn}`}
                  style={{ backgroundColor: ink.btnBg, color: ink.btnText }}
                >
                  {isKm ? 'ផ្ញើការបញ្ជាក់ (RSVP)' : 'Send RSVP'}
                </button>
              </form>
            )}
          </theme.Frame>
        </RevealSection>
        )}

        {/* GUESTBOOK */}
        {design.sections.guestbook !== false && (
        <RevealSection>
          <theme.Frame p={p} base={frameBase} index={guestbookIdx}>
            <theme.Heading
              p={p}
              index={guestbookIdx}
              icon={<MessageSquareHeart className="w-5 h-5" />}
              title={isKm ? 'សៀវភៅជូនពរ' : 'Guest Book Wishes'}
            />

            <form onSubmit={handleWish} className="mt-5 space-y-3">
              <input
                required
                value={wishAuthor}
                onChange={(e) => setWishAuthor(e.target.value)}
                placeholder={isKm ? 'ឈ្មោះរបស់អ្នក' : 'Your name'}
                className={`w-full px-4 py-2.5 text-sm ${theme.field}`}
              />
              <textarea
                required
                rows={3}
                value={wishMsg}
                onChange={(e) => setWishMsg(e.target.value)}
                placeholder={isKm ? 'សរសេរពាក្យជូនពរជូនគូស្វាមីភរិយាថ្មី...' : 'Write your wishes...'}
                className={`w-full px-4 py-2.5 text-sm ${theme.field}`}
              />
              <button
                type="submit"
                className={`px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 ${theme.btn}`}
                style={{ backgroundColor: ink.btnBg, color: ink.btnText }}
              >
                <Send className="w-3.5 h-3.5" /> {isKm ? 'ផ្ញើពាក្យជូនពរ' : 'Post Wish'}
              </button>
            </form>

            <div className="mt-6 space-y-3">
              {wishes.map((w) => (
                <div key={w.id} className={`p-4 ${theme.panel(p).className}`} style={theme.panel(p).style}>
                  <div className="font-semibold text-sm">{w.author}</div>
                  <p className="mt-1 text-xs opacity-85 leading-relaxed">{w.message}</p>
                </div>
              ))}
            </div>
          </theme.Frame>
        </RevealSection>
        )}

        {/* Closing Khmer Ornament */}
        <RevealSection className="text-center pt-4">
          <RevealOrnament src="/images/divider_6.png" alt="Khmer Ornament" className="w-48 mx-auto opacity-80" />
          <p className="mt-3 text-xs opacity-70">
            {isKm ? 'សូមអរគុណដ៏ជ្រាលជ្រៅសម្រាប់វត្តមានដ៏ឧត្តុង្គឧត្តមរបស់លោកអ្នក' : 'Thank you for celebrating with us'}
          </p>
        </RevealSection>
      </div>

      {/* Live ChungDoi-style Template & Mode Switcher Drawer */}
      <AnimatePresence>
        {styleDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
            onClick={() => setStyleDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white text-[#2B1B1D] h-full overflow-y-auto p-5 shadow-2xl flex flex-col gap-5"
            >
              <div className="flex items-center justify-between border-b border-[#EDE3DA] pb-3">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#7A1C24]" />
                  <h3 className="font-bold text-sm">
                    {isKm ? 'ប្តូរម៉ូដធៀបការ & ស្ទីលផ្ទាល់' : 'Live Template & Style Studio'}
                  </h3>
                </div>
                <button
                  onClick={() => setStyleDrawerOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#F7EFEA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 1. Page Layout Mode */}
              <div>
                <div className="text-xs font-semibold text-[#7A1C24] mb-2">
                  ១. ទម្រង់ទំព័រ (Page Layout Mode)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PAGE_LAYOUT_STYLES.map((st) => {
                    const active = activeLayout === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => updateLiveDesign({ pageLayout: st.id })}
                        className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                          active
                            ? 'border-[#7A1C24] bg-[#FBF4EE] font-bold text-[#7A1C24]'
                            : 'border-[#EDE3DA] hover:border-[#C9A25B]'
                        }`}
                      >
                        <div className="truncate">{st.label}</div>
                        <div className="text-[10px] opacity-65 truncate">{st.subtitle}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1B. ChungDoi Cover Style Switcher */}
              <div>
                <div className="text-xs font-semibold text-[#7A1C24] mb-2">
                  ១.២ ទម្រង់គម្របធៀបការ (ChungDoi Cover Style)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {COVER_STYLE_OPTIONS.map((opt) => {
                    const active = design.coverStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateLiveDesign({ coverStyle: opt.id })}
                        className={`p-2 rounded-xl border text-left text-[11px] transition cursor-pointer ${
                          active
                            ? 'border-[#7A1C24] bg-[#FBF4EE] font-bold text-[#7A1C24]'
                            : 'border-[#EDE3DA] hover:border-[#C9A25B]'
                        }`}
                      >
                        <div className="truncate">{opt.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1C. Section Theme Switcher (restyles countdown, agenda, gift, RSVP...) */}
              <div>
                <div className="text-xs font-semibold text-[#7A1C24] mb-2">
                  ១.៣ {isKm ? 'ស្ទីលផ្នែកខាងក្នុង' : 'Section Style'} (Countdown · Agenda · RSVP)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {SECTION_THEME_OPTIONS.map((opt) => {
                    const active = (design.sectionTheme || 'auto') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateLiveDesign({ sectionTheme: opt.id })}
                        className={`p-2 rounded-xl border text-left text-[11px] transition cursor-pointer ${
                          active
                            ? 'border-[#7A1C24] bg-[#FBF4EE] font-bold text-[#7A1C24]'
                            : 'border-[#EDE3DA] hover:border-[#C9A25B]'
                        }`}
                      >
                        <div className="truncate">{opt.label}</div>
                        <div className="text-[10px] opacity-65 truncate">{opt.subtitle}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. ChungDoi Templates Switcher */}
              {allTemplates.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[#7A1C24] mb-2">
                    ២. ម៉ូដធៀបការ ({allTemplates.length} Templates)
                  </div>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {allTemplates.map((tpl) => {
                      const active = activeTemplate.id === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            setLiveTemplateId(tpl.id);
                            updateLiveDesign({
                              colorPreset: 'default',
                              coverStyle: inferCoverStyleForTemplate(tpl.id),
                            });
                          }}
                          className={`p-2 rounded-xl border text-left text-[11px] flex items-center gap-2 transition cursor-pointer ${
                            active
                              ? 'border-[#7A1C24] bg-[#FBF4EE] font-semibold'
                              : 'border-[#EDE3DA] hover:border-[#C9A25B]'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0 border"
                            style={{
                              backgroundColor: tpl.palette.primary,
                              borderColor: tpl.palette.accent,
                            }}
                          />
                          <span className="truncate">{tpl.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Color Mood */}
              <div>
                <div className="text-xs font-semibold text-[#7A1C24] mb-2">
                  ៣. ពណ៌បរិយាកាស (Color Mood)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_MOOD_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateLiveDesign({ colorPreset: preset.id })}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        design.colorPreset === preset.id
                          ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                          : 'bg-white border-[#E5D8CE] text-[#4B3B3D]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Gallery, Countdown, Agenda & Card Modes */}
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-semibold text-[#7A1C24] mb-1.5">
                    ៤. អាល់ប៊ុមរូបភាព (Gallery Mode)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'skiper16', label: 'Skiper16' },
                        { id: 'grid', label: 'ក្រឡា Grid' },
                        { id: 'carousel', label: 'អូស Story' },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => updateLiveDesign({ galleryStyle: g.id })}
                        className={`py-1.5 rounded-xl text-[11px] font-semibold border cursor-pointer ${
                          design.galleryStyle === g.id
                            ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                            : 'bg-white border-[#E5D8CE]'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#7A1C24] mb-1.5">រាប់ថយក្រោយ</div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'boxes', label: 'ប្រអប់' },
                          { id: 'circles', label: 'រង្វង់' },
                          { id: 'minimal', label: 'ស្អាត' },
                        ] as const
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => updateLiveDesign({ countdownStyle: c.id })}
                          className={`py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                            design.countdownStyle === c.id
                              ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                              : 'bg-white border-[#E5D8CE]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#7A1C24] mb-1.5">កម្មវិធី</div>
                    <div className="grid grid-cols-2 gap-1">
                      {(
                        [
                          { id: 'cards', label: 'កាត' },
                          { id: 'timeline', label: 'ខ្សែ' },
                        ] as const
                      ).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => updateLiveDesign({ agendaStyle: a.id })}
                          className={`py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                            design.agendaStyle === a.id
                              ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                              : 'bg-white border-[#E5D8CE]'
                          }`}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#7A1C24] mb-1.5">ក្បាច់លម្អខ្មែរ</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {KHMER_DIVIDERS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => updateLiveDesign({ dividerImage: d.src })}
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          design.dividerImage === d.src
                            ? 'border-[#7A1C24] bg-[#FBF4EE]'
                            : 'border-[#EDE3DA]'
                        }`}
                      >
                        <img src={d.src} alt={d.label} className="h-4 w-full object-contain" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Save or Create CTA */}
              <div className="mt-auto pt-4 border-t border-[#EDE3DA] space-y-2">
                {user ? (
                  <>
                    <button
                      type="button"
                      disabled={savingStyle}
                      onClick={handleSaveLiveStyle}
                      className="w-full py-2.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingStyle ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកម៉ូដ & ស្ទីលនេះ'}
                    </button>
                    {styleSavedMsg && (
                      <div className="text-center text-xs font-semibold text-emerald-700">
                        ✓ {styleSavedMsg}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={`/login?next=${encodeURIComponent(`/create?template=${activeTemplate.id}`)}`}
                    className="w-full py-2.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    ប្រើម៉ូដនេះបង្កើតធៀបការរបស់អ្នក
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bottom-Right Music Disc Control */}
      {hasMusic && (
        <button
          type="button"
          onClick={toggleMusic}
          style={{ backgroundColor: p.primary, borderColor: p.accent }}
          className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full border-2 text-white shadow-xl flex items-center justify-center cursor-pointer hover:scale-105 transition"
          title={inv.music?.title || 'តន្ត្រីមង្គលការ'}
          aria-label="Toggle Wedding Music"
        >
          <Music className={`w-5 h-5 ${musicPlaying ? 'animate-spin' : ''}`} />
        </button>
      )}

      {/* Animated Photo Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
            onClick={() => setLightboxImg(null)}
          >
            <button
              onClick={() => setLightboxImg(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              src={lightboxImg}
              alt="Full screen wedding photo"
              className="max-h-[92vh] max-w-[95vw] w-auto h-auto object-contain rounded-2xl shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
