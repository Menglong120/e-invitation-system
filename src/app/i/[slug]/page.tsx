'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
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
import { api, getAdminToken } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useSite } from '@/context/SiteContext';
import { formatKhmerDate, toKhmerDigits } from '@/lib/khmerDate';
import { dayLabel, monthGrid, monthLabel, weekdayLabels } from '@/lib/khmerCalendar';
import { downloadInvitationIcs } from '@/lib/ics';
import { CouplePhotoFrame } from '@/components/CouplePhotoFrame';
import { inferCoverStyleForTemplate } from '@/components/ChungDoiCoverRenderer';
import { GuestNameFrame } from '@/components/GuestNameFrame';
import { KhmerEnvelopeOpening } from '@/components/KhmerEnvelopeOpening';
import {
  inferFlowerStyleForTemplate,
  KHMER_FLOWER_STYLES,
  KhmerAgendaDisplay,
  KhmerCenterCrest,
  KhmerCountdownDisplay,
  KhmerEditorialGallery,
  KhmerPaperCard,
} from '@/components/KhmerStationeryFrame';
import { Skiper16 } from '@/components/ui/skiper-ui/skiper16';
import { getSectionTheme, resolveSectionThemeId } from '@/components/sections/SectionThemes';
import {
  AGENDA_STYLE_OPTIONS,
  COLOR_MOOD_PRESETS,
  COUNTDOWN_STYLE_OPTIONS,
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
  const [isAdminSession, setIsAdminSession] = useState(false);

  useEffect(() => {
    setIsAdminSession(Boolean(getAdminToken()));
  }, []);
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
    flowerStyle: inferFlowerStyleForTemplate(activeTemplate.id),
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
  const frameBase = {
    radiusClass: cardRadiusClass,
    surfaceBg: cardSurfaceBg,
    flowerStyle: design.flowerStyle,
  };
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
  const isOwner = Boolean(
    user &&
      inv.ownerEmail &&
      (inv.ownerEmail === user.phone ||
        (user.telegramUsername && inv.ownerEmail === `@${user.telegramUsername}`) ||
        inv.ownerEmail === user.name)
  );
  const canManageInvitation = (isOwner || isAdminSession) && !guestNameFromUrl;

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
        className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
        style={{
          backgroundColor: p.primary,
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.12), rgba(0,0,0,0.28) 100%)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.94 }}
          animate={
            isOpeningCover
              ? { opacity: 0, y: -40, scale: 1.06 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: 0.75, ease: LUXURY_EASE }}
          className="relative z-10 max-w-lg w-full"
          style={{ perspective: 1000 }}
        >
          <KhmerPaperCard
            inkColor={p.primary}
            paperColor="#F5F1E6"
            flowerStyle={design.flowerStyle}
            className="text-center"
          >
            <p className="text-xs font-semibold tracking-wider text-[#5A6475]">
              {isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍' : 'THE WEDDING OF'}
            </p>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: LUXURY_EASE }}
              className="mt-3 font-khmer-display text-2xl sm:text-3xl leading-relaxed"
              style={{ color: p.primary }}
            >
              {inv.groomName}
              <span className="block text-base my-0.5 opacity-65">&amp;</span>
              {inv.brideName}
            </motion.h1>

            <KhmerCenterCrest
              color={p.primary}
              flowerStyle={design.flowerStyle}
              compact
              className="my-4!"
            />

            {/* Personalized Guest Frame */}
            <GuestNameFrame
              label={isKm ? 'សូមគោរពអញ្ជើញ' : 'Cordially Inviting'}
              name={guestNameFromUrl || (isKm ? 'ភ្ញៀវកិត្តិយសជាទីគោរព' : 'Honored Guest')}
              color={p.primary}
              mutedColor="#5A6475"
            />

            <p className="mt-3 text-xs font-medium text-[#4A5568]">{formattedDate}</p>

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
              className="mt-4 w-full py-3.5 px-6 rounded-sm text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg btn-shimmer cursor-pointer"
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
          </KhmerPaperCard>
        </motion.div>
      </div>
    );
  }

  // ---------- 2. FULL KHMER CULTURAL INVITATION ----------
  return (
    <div
      className="min-h-screen pb-24 relative"
      style={{
        backgroundColor: p.primary,
        color: '#252C37',
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.10), rgba(0,0,0,0.26) 100%)',
        backgroundAttachment: 'fixed',
      }}
    >
      <ScrollProgressBar color={p.accent} />
      {design.showPetals && <FloatingGoldPetals color={p.accent} />}

      {/* Floating Top Bar */}
      <div className="sticky top-0 z-30 backdrop-blur-md bg-black/30 border-b border-white/15 px-4 py-2.5 text-white">
        <div
          className={`max-w-2xl mx-auto flex items-center gap-2 text-xs ${
            canManageInvitation ? 'justify-between' : 'justify-center'
          }`}
        >
          {canManageInvitation && (
            <Link
              href={isAdminSession ? '/admin' : '/dashboard'}
              className="font-semibold text-white hover:underline"
            >
              ← {isAdminSession ? 'Admin' : isKm ? 'ធៀបការរបស់ខ្ញុំ' : 'Dashboard'}
            </Link>
          )}

          <div className="flex items-center gap-1.5">
            {hasMusic && (
              <button
                type="button"
                onClick={toggleMusic}
                className="px-2.5 py-1 rounded-full border border-white/20 bg-white/15 text-white hover:bg-white/25 inline-flex items-center gap-1 font-semibold cursor-pointer"
                title={inv.music?.title || 'តន្ត្រីមង្គលការ'}
              >
                {musicPlaying ? (
                  <Volume2 className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-white/75" />
                )}
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {inv.music?.title || (isKm ? 'តន្ត្រី' : 'Music')}
                </span>
              </button>
            )}
            {canManageInvitation && (
              <button
                type="button"
                onClick={() => setStyleDrawerOpen((v) => !v)}
                className="px-2.5 py-1 rounded-full border border-white/20 bg-white/15 text-white hover:bg-white/25 inline-flex items-center gap-1 font-semibold cursor-pointer"
                title="ប្តូរម៉ូដ និងស្ទីលធៀបការ"
              >
                <Palette className="w-3.5 h-3.5 text-amber-200" />
                <span>{isKm ? 'ម៉ូដ & ស្ទីល' : 'Style'}</span>
              </button>
            )}
            <button
              onClick={() => setAutoScroll((v) => !v)}
              className="px-2.5 py-1 rounded-full border border-white/20 bg-white/15 text-white hover:bg-white/25 inline-flex items-center gap-1 font-medium cursor-pointer"
              title="Auto Scroll"
            >
              {autoScroll ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="hidden sm:inline">{isKm ? 'អូសស្វ័យប្រវត្តិ' : 'Auto'}</span>
            </button>
            <button
              onClick={() => setLocale((l) => (l === 'km' ? 'en' : 'km'))}
              className="px-2.5 py-1 rounded-full border border-white/20 bg-white/15 text-white hover:bg-white/25 font-semibold cursor-pointer"
            >
              {isKm ? 'EN' : 'ខ្មែរ'}
            </button>
            <button
              onClick={handleDownloadIcs}
              className="px-2.5 py-1 rounded-full border border-white/20 bg-white/15 text-white hover:bg-white/25 inline-flex items-center gap-1 font-medium cursor-pointer"
            >
              <CalendarPlus className="w-3 h-3" />
              <span className="hidden sm:inline">{isKm ? 'រក្សាទុកថ្ងៃ' : 'Save Date'}</span>
            </button>
            {canManageInvitation && (
              <Link
                href={`/edit/${inv.id}`}
                className="px-3 py-1 rounded-full bg-[#F5F1E6] font-semibold"
                style={{ color: p.primary }}
              >
                {isKm ? 'កែសម្រួល' : 'Edit'}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* BIG FULL-WIDTH HERO COUPLE PHOTO ON TOP (Unified across all templates) */}
      {inv.coverMode !== 'text' && couplePhoto && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.85, ease: LUXURY_EASE }}
          className="relative w-full h-[76vh] min-h-[500px] sm:h-[84vh] max-h-[820px] overflow-hidden flex items-end justify-center"
        >
          <img
            src={couplePhoto}
            alt={`${inv.groomName} & ${inv.brideName}`}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.08) 38%, rgba(0,0,0,0.62) 78%, ${p.primary} 100%)`,
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease: LUXURY_EASE }}
            className="relative z-10 max-w-2xl w-full mx-auto px-5 pb-10 sm:pb-14 text-center text-white"
          >
            <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#F5E6C8] font-medium drop-shadow-xs">
              {isKm ? 'សិរីមង្គលអាពាហ៍ពិពាហ៍' : 'THE WEDDING OF'}
            </p>

            <h1 className="mt-3 font-khmer-display text-3xl sm:text-5xl leading-relaxed text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
              {inv.groomName}
              <span className="inline-block mx-2.5 sm:mx-3.5 text-2xl sm:text-3xl text-[#F5E6C8]">
                &amp;
              </span>
              {inv.brideName}
            </h1>

            <div className="mt-4 flex items-center justify-center gap-3 text-[#F5E6C8]/90" aria-hidden>
              <span className="h-px w-12 sm:w-16 bg-[#F5E6C8]/70" />
              <span className="w-2 h-2 rotate-45 bg-[#F5E6C8]" />
              <span className="h-px w-12 sm:w-16 bg-[#F5E6C8]/70" />
            </div>

            <p className="mt-3.5 text-sm sm:text-base font-medium text-white/95 drop-shadow-xs">
              {formattedDate}
            </p>
            {inv.venueName && (
              <p className="mt-1 text-xs sm:text-sm text-white/80 drop-shadow-xs">
                {inv.venueName}
              </p>
            )}
          </motion.div>
        </motion.section>
      )}

      <div className="relative z-10 max-w-2xl mx-auto px-3 sm:px-5 pt-6 sm:pt-8 space-y-6 sm:space-y-8">
        {/* CARD 1: FORMAL KHMER PARENTS & INVITATION CARD (Signature Stationery Layout) */}
        <motion.div
          key={activeLayout}
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, ease: LUXURY_EASE }}
        >
          <KhmerPaperCard
            inkColor={p.primary}
            paperColor="#F5F1E6"
            flowerStyle={design.flowerStyle}
            className="text-center"
          >
            {/* Two-Column Parents Header */}
            {(inv.groomParents || inv.brideParents) && (
              <div className="grid grid-cols-2 gap-4 sm:gap-10 text-center pt-1">
                <div>
                  <div className="text-xs sm:text-sm text-[#5A6475]">
                    {isKm ? 'ឪពុកម្តាយកូនកំលោះ' : "Groom's Parents"}
                  </div>
                  <div className="mt-1.5 text-sm sm:text-lg font-medium text-[#222833] leading-relaxed">
                    {inv.groomParents}
                  </div>
                </div>
                <div>
                  <div className="text-xs sm:text-sm text-[#5A6475]">
                    {isKm ? 'ឪពុកម្តាយកូនក្រមុំ' : "Bride's Parents"}
                  </div>
                  <div className="mt-1.5 text-sm sm:text-lg font-medium text-[#222833] leading-relaxed">
                    {inv.brideParents}
                  </div>
                </div>
              </div>
            )}

            {/* Central Khmer Floral Crest */}
            <KhmerCenterCrest
              color={p.primary}
              flowerStyle={design.flowerStyle}
              className="my-6 sm:my-7"
            />

            {/* Formal Moul Heading */}
            <h2
              className="font-khmer-display text-xl sm:text-3xl leading-relaxed tracking-wide"
              style={{ color: '#4A5568' }}
            >
              {isKm ? 'មានកិត្តិយសសូមគោរពអញ្ជើញ' : 'Cordially Invite You'}
            </h2>

            {/* Formal Greeting Message */}
            <p className="mt-4 text-sm sm:text-base leading-loose max-w-lg mx-auto text-[#2D3440]">
              {inv.greetingMessage ||
                (isKm
                  ? 'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យសិរីមង្គលដល់គូស្វាមីភរិយាថ្មី។'
                  : 'We cordially invite you to honor us with your presence and blessings as we celebrate the union of our children.')}
            </p>

            {/* Personalized Guest Frame (when opened via personalized guest link) */}
            {guestNameFromUrl && (
              <div className="mt-6">
                <GuestNameFrame
                  label={isKm ? 'សូមគោរពអញ្ជើញ' : 'Honored Guest'}
                  name={guestNameFromUrl}
                  color={p.primary}
                  mutedColor="#5A6475"
                />
              </div>
            )}

            {/* Couple Names & Date Footer */}
            <div
              className="mt-7 font-khmer-display text-2xl sm:text-3xl leading-relaxed"
              style={{ color: p.primary }}
            >
              {inv.groomName}
              <span className="inline-block mx-2.5 text-lg opacity-65">&amp;</span>
              {inv.brideName}
            </div>

            <div
              className="mt-4 inline-block px-5 py-2 text-xs sm:text-sm font-medium border"
              style={{
                borderColor: `${p.primary}44`,
                color: p.primary,
                backgroundColor: 'rgba(255,255,255,0.45)',
              }}
            >
              {formattedDate}
            </div>
          </KhmerPaperCard>
        </motion.div>

        {/* LIVE KHMER COUNTDOWN & INTERACTIVE KHMER CALENDAR */}
        {design.sections.countdown !== false && (
        <RevealSection>
          <theme.Frame p={p} base={frameBase} index={countdownIdx}>
            <theme.Heading
              p={p}
              index={countdownIdx}
              flowerStyle={design.flowerStyle}
              title={isKm ? 'រាប់ថយក្រោយថ្ងៃសិរីមង្គល' : 'Counting Down To Our Big Day'}
              dividerSrc="/images/divider_3.png"
            />

            <KhmerCountdownDisplay
              units={[
                { val: days, label: isKm ? 'ថ្ងៃ' : 'Days' },
                { val: hours, label: isKm ? 'ម៉ោង' : 'Hours' },
                { val: minutes, label: isKm ? 'នាទី' : 'Mins' },
                { val: seconds, label: isKm ? 'វិនាទី' : 'Secs' },
              ]}
              style={design.countdownStyle}
              inkColor={p.primary}
              accentColor={p.accent}
              isKm={isKm}
            />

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

        {/* AUTHENTIC KHMER WEDDING CEREMONY AGENDA (5 Stationery Styles) */}
        {design.sections.agenda !== false && (
        <RevealSection>
          <theme.Frame p={p} base={frameBase} index={agendaIdx}>
            <div className="pt-1">
              <KhmerAgendaDisplay
                items={agenda}
                style={design.agendaStyle}
                inkColor={p.primary}
                dateHeading={formattedDate}
                isKm={isKm}
              />
            </div>

            {/* Venue & Google Maps */}
            <KhmerCenterCrest
              color={p.primary}
              flowerStyle={design.flowerStyle}
              compact
              className="my-6!"
            />
            <div className="text-center">
              <div className="text-xs text-[#5A6475]">{isKm ? 'ទីតាំងប្រារព្ធពិធី' : 'Venue'}</div>
              <div className="font-bold text-base mt-1 text-[#222833]">{inv.venueName}</div>
              <div className="text-xs text-[#5A6475] mt-1">{inv.venueAddress}</div>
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

        {/* STORY & PHOTO ALBUM (Fine-Art Editorial Collage + Lightbox) */}
        {((design.sections.story !== false && inv.loveStory) ||
          (design.sections.gallery !== false && inv.photos && inv.photos.length > 0)) && (
          <theme.Frame p={p} base={frameBase} index={storyIdx}>
            <theme.Heading
              p={p}
              index={storyIdx}
              flowerStyle={design.flowerStyle}
              title={isKm ? 'រឿងរ៉ាវស្នេហា និងអាល់ប៊ុមរូបភាព' : 'Our Story & Gallery'}
              dividerSrc={design.dividerImage}
            />
            {design.sections.story !== false && inv.loveStory && (
              <p className="mt-3 text-sm text-center leading-relaxed opacity-85">{inv.loveStory}</p>
            )}
            {design.sections.gallery !== false && inv.photos && inv.photos.length > 0 && (
              <div className="mt-6">
                {design.galleryStyle === 'grid' ? (
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {inv.photos.map((url, idx) => (
                      <StaggerItem key={idx} index={idx}>
                        <button
                          type="button"
                          onClick={() => setLightboxImg(url)}
                          className="group block w-full bg-[#FAF7F0] p-1.5 sm:p-2 border shadow-[0_6px_20px_rgba(0,0,0,0.08)] cursor-pointer transition-transform duration-300 hover:-translate-y-0.5"
                          style={{ borderColor: `${p.primary}48` }}
                        >
                          <div className="aspect-[4/5] w-full overflow-hidden border border-black/10 bg-[#EAE3D2]">
                            <img
                              src={url}
                              alt={`Wedding photo ${idx + 1}`}
                              loading="lazy"
                              className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-700"
                            />
                          </div>
                        </button>
                      </StaggerItem>
                    ))}
                  </div>
                ) : design.galleryStyle === 'carousel' ? (
                  <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-3">
                    {inv.photos.map((url, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLightboxImg(url)}
                        className="group snap-center shrink-0 w-64 sm:w-72 bg-[#FAF7F0] p-1.5 sm:p-2 border shadow-[0_6px_20px_rgba(0,0,0,0.09)] cursor-pointer"
                        style={{ borderColor: `${p.primary}48` }}
                      >
                        <div className="aspect-[4/5] w-full overflow-hidden border border-black/10 bg-[#EAE3D2]">
                          <img
                            src={url}
                            alt={`Wedding photo ${idx + 1}`}
                            loading="lazy"
                            className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-700"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                ) : design.galleryStyle === 'editorial' ? (
                  <KhmerEditorialGallery
                    photos={inv.photos}
                    inkColor={p.primary}
                    isKm={isKm}
                    onSelect={(src) => setLightboxImg(src)}
                  />
                ) : (
                  <Skiper16
                    items={inv.photos.map((url, idx) => ({
                      title: isKm
                        ? `រូបភាពអនុស្សាវរីយ៍ទី ${toKhmerDigits(String(idx + 1))}`
                        : `Wedding Memory ${idx + 1}`,
                      src: url,
                    }))}
                    accentColor={p.primary}
                    isKm={isKm}
                    hintText={
                      isKm
                        ? 'អូសចុះក្រោមដើម្បីមើលរូបភាពជាន់គ្នា'
                        : 'Scroll down to glide through our photos'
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
                flowerStyle={design.flowerStyle}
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
              flowerStyle={design.flowerStyle}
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
              flowerStyle={design.flowerStyle}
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
        <RevealSection className="text-center pt-4 pb-6">
          <KhmerCenterCrest
            color="#F5F1E6"
            flowerStyle={design.flowerStyle}
            compact
            className="my-2! opacity-85"
          />
          <p className="mt-2 text-xs text-white/85">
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

              {/* 1. Khmer Flower & Kbach Ornament Switcher */}
              <div>
                <div className="text-xs font-semibold text-[#7A1C24] mb-2">
                  ១. ក្បាច់ផ្កាខ្មែរ (Khmer Flower Style — ៦ ជម្រើស)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {KHMER_FLOWER_STYLES.map((opt) => {
                    const active = design.flowerStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateLiveDesign({ flowerStyle: opt.id })}
                        className={`p-2 rounded-xl border text-center transition cursor-pointer flex flex-col items-center ${
                          active
                            ? 'border-[#7A1C24] bg-[#FBF4EE] font-bold text-[#7A1C24]'
                            : 'border-[#EDE3DA] bg-[#F5F1E6]/50 hover:border-[#C9A25B]'
                        }`}
                      >
                        <KhmerCenterCrest
                          color={p.primary}
                          flowerStyle={opt.id}
                          compact
                          className="my-0! mb-1! scale-75"
                        />
                        <div className="text-[11px] truncate w-full">{opt.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Templates Switcher */}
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
                              flowerStyle: inferFlowerStyleForTemplate(tpl.id),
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
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'skiper16', label: 'កាតជាន់អូស (Scroll)' },
                        { id: 'editorial', label: 'កូឡាជអាល់ប៊ុម' },
                        { id: 'grid', label: 'ក្រឡា ២ ជួរ' },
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

                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-[#7A1C24] mb-1.5">
                      រាប់ថយក្រោយ (៦ ជម្រើស)
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {COUNTDOWN_STYLE_OPTIONS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => updateLiveDesign({ countdownStyle: c.id })}
                          className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold border cursor-pointer truncate ${
                            design.countdownStyle === c.id
                              ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                              : 'bg-white border-[#E5D8CE] text-[#4B3B3D]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#7A1C24] mb-1.5">
                      កម្មវិធី (៥ ជម្រើស)
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {AGENDA_STYLE_OPTIONS.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => updateLiveDesign({ agendaStyle: a.id })}
                          className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold border cursor-pointer truncate ${
                            design.agendaStyle === a.id
                              ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                              : 'bg-white border-[#E5D8CE] text-[#4B3B3D]'
                          }`}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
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

      {/* Animated Photo Lightbox with Prev / Next Navigation */}
      <AnimatePresence>
        {lightboxImg && (() => {
          const allPhotos = inv.photos || [];
          const currentIdx = allPhotos.indexOf(lightboxImg);
          const hasNav = allPhotos.length > 1 && currentIdx !== -1;
          const goPrev = () => {
            if (!hasNav) return;
            setLightboxImg(allPhotos[(currentIdx - 1 + allPhotos.length) % allPhotos.length]);
          };
          const goNext = () => {
            if (!hasNav) return;
            setLightboxImg(allPhotos[(currentIdx + 1) % allPhotos.length]);
          };

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={() => setLightboxImg(null)}
            >
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/25 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>

              {hasNav && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goPrev();
                    }}
                    className="absolute left-3 sm:left-6 p-2.5 rounded-full bg-white/12 text-white hover:bg-white/25 cursor-pointer"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                    className="absolute right-3 sm:right-6 p-2.5 rounded-full bg-white/12 text-white hover:bg-white/25 cursor-pointer"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white/12 text-white text-xs font-medium">
                    {isKm
                      ? `${toKhmerDigits(String(currentIdx + 1))} / ${toKhmerDigits(String(allPhotos.length))}`
                      : `${currentIdx + 1} / ${allPhotos.length}`}
                  </div>
                </>
              )}

              <motion.img
                key={lightboxImg}
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ duration: 0.25, ease: LUXURY_EASE }}
                src={lightboxImg}
                alt="Full screen wedding photo"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[86vh] max-w-[92vw] w-auto h-auto object-contain rounded-sm border-4 border-[#FAF7F0] shadow-2xl"
              />
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
