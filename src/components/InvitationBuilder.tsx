'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Link2,
  Lock,
  MapPin,
  Music,
  Palette,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { api, getAdminToken } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { useAuth } from '@/context/AuthContext';
import { CouplePhotoFrame } from '@/components/CouplePhotoFrame';
import { inferCoverStyleForTemplate } from '@/components/ChungDoiCoverRenderer';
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
import { TelegramUpgradeBanner } from '@/components/TelegramUpgradeBanner';
import { FREE_GUEST_LIMIT, isInvitationPaid } from '@/lib/payment';
import { ENVELOPE_STYLES } from '@/components/KhmerEnvelopeOpening';
import {
  AGENDA_STYLE_OPTIONS,
  COLOR_MOOD_PRESETS,
  COUNTDOWN_STYLE_OPTIONS,
  DEFAULT_DESIGN,
  resolveDesign,
  resolvePalette,
} from '@/lib/designPresets';
import type { DesignOptions } from '@/types';

interface BuilderInvitee {
  id: string;
  name: string;
  group: string;
  persisted: boolean;
}

const DEFAULT_FORM = {
  templateId: 'tpl-khmer-royal-gold',
  envelopeImage:
    '/images/vecteezy_cream-envelope-with-red-wax-seal-isolated-on-transparent_68082563.png',
  design: DEFAULT_DESIGN as DesignOptions,
  coverMode: 'frame' as 'frame' | 'text',
  couplePhotoUrl:
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
  groomName: 'សុខ ដារ៉ា',
  brideName: 'ចាន់ សុខា',
  groomParents: 'លោក សុខ វិបុល និង លោកស្រី លឹម សុភា',
  brideParents: 'លោក ចាន់ សំណាង និង លោកស្រី ពេជ្រ ម៉ាលី',
  weddingDate: '2026-11-18',
  ceremonyTime: '០៧:០០ ព្រឹក',
  receptionTime: '០៥:០០ ល្ងាច',
  venueName: 'មជ្ឈមណ្ឌលសន្និបាត និងពិព័រណ៍កោះពេជ្រ',
  venueAddress: 'សង្កាត់ទន្លេបាសាក់ ខណ្ឌចំការមន រាជធានីភ្នំពេញ',
  mapUrl: 'https://maps.google.com/?q=Koh+Pich+Phnom+Penh',
  greetingMessage:
    'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាភ្ញៀវកិត្តិយសក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ។',
  loveStory: 'សេចក្តីស្រឡាញ់គឺជាដំណើរដ៏ស្រស់ស្អាតដែលយើងដើររួមគ្នាជារៀងរហូត។',
  photosText:
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80\nhttps://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
  isBilingual: true,
  secondaryLanguage: 'English',
  giftBox: {
    enabled: true,
    bankName: 'ABA Bank (KHQR)',
    accountName: 'SOK DARA & CHAN SOKHA',
    accountNumber: '001 234 567',
    note: 'សូមអរគុណទឹកចិត្តដ៏ថ្លៃថ្លារបស់លោកអ្នក។',
    qrImageUrl: '',
  },
  music: {
    enabled: false,
    title: 'ភ្លេងការប្រពៃណីខ្មែរ',
    url: '',
  },
  ownerEmail: '',
};

export default function InvitationBuilder({ invitationId }: { invitationId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { bootstrap } = useSite();
  const { user, loading: authLoading } = useAuth();
  const templates = bootstrap?.templates || [];

  const [tab, setTab] = useState<'template' | 'couple' | 'event' | 'media' | 'guests'>('template');
  const [previewMode, setPreviewMode] = useState<'card' | 'envelope'>('card');
  const phoneScrollRef = useRef<HTMLDivElement>(null);
  const initialTemplateId = searchParams.get('template') || DEFAULT_FORM.templateId;
  const [form, setForm] = useState({
    ...DEFAULT_FORM,
    templateId: initialTemplateId,
    design: {
      ...DEFAULT_DESIGN,
      coverStyle: inferCoverStyleForTemplate(initialTemplateId),
      flowerStyle: inferFlowerStyleForTemplate(initialTemplateId),
    } as DesignOptions,
  });
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [isAdminSession, setIsAdminSession] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [uploading, setUploading] = useState<string>('');
  const [uploadError, setUploadError] = useState('');
  const [savedSlug, setSavedSlug] = useState('');
  const [invitationStatus, setInvitationStatus] = useState<string>('trial');

  useEffect(() => {
    setIsAdminSession(Boolean(getAdminToken()));
    setAdminChecked(true);
  }, []);

  // Multi-invitee & personalized link state
  const [invitees, setInvitees] = useState<BuilderInvitee[]>([]);
  const [singleGuestName, setSingleGuestName] = useState('');
  const [singleGuestGroup, setSingleGuestGroup] = useState('មិត្តភក្តិ');
  const [bulkGuestText, setBulkGuestText] = useState('');
  const [previewGuestName, setPreviewGuestName] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [addingGuests, setAddingGuests] = useState(false);
  const [guestLimitError, setGuestLimitError] = useState('');

  const isPaidInvitation = isInvitationPaid(invitationStatus) || isAdminSession;
  const reachedFreeGuestLimit = !isPaidInvitation && invitees.length >= FREE_GUEST_LIMIT;

  async function handleCouplePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('couple');
    setUploadError('');
    try {
      const { url } = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, couplePhotoUrl: url }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'ផ្ទុកឡើងរូបភាពមិនបានជោគជ័យ');
    } finally {
      setUploading('');
      e.target.value = '';
    }
  }

  async function handleAlbumUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading('album');
    setUploadError('');
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const { url } = await api.uploadImage(file);
        uploadedUrls.push(url);
      }
      setForm((prev) => {
        const existing = prev.photosText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        return { ...prev, photosText: [...existing, ...uploadedUrls].join('\n') };
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'ផ្ទុកឡើងរូបភាពមិនបានជោគជ័យ');
    } finally {
      setUploading('');
      e.target.value = '';
    }
  }

  async function handleQrUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('qr');
    setUploadError('');
    try {
      const { url } = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, giftBox: { ...prev.giftBox, qrImageUrl: url } }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'ផ្ទុកឡើង QR មិនបានជោគជ័យ');
    } finally {
      setUploading('');
      e.target.value = '';
    }
  }

  async function handleAudioUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('music');
    setUploadError('');
    try {
      const { url } = await api.uploadAudio(file);
      const cleanTitle = file.name.replace(/\.[^.]+$/, '');
      setForm((prev) => ({
        ...prev,
        music: {
          enabled: true,
          title: prev.music?.title || cleanTitle,
          url,
        },
      }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'ផ្ទុកឡើងតន្ត្រីមិនបានជោគជ័យ');
    } finally {
      setUploading('');
      e.target.value = '';
    }
  }

  function removeAlbumPhoto(index: number) {
    const list = form.photosText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    list.splice(index, 1);
    setForm({ ...form, photosText: list.join('\n') });
  }

  useEffect(() => {
    const ownerContact =
      user?.phone || (user?.telegramUsername ? `@${user.telegramUsername}` : user?.name || '');
    if (ownerContact && !invitationId) {
      setForm((prev) => ({ ...prev, ownerEmail: ownerContact }));
    }
  }, [user, invitationId]);

  useEffect(() => {
    if (!invitationId) return;
    api.getInvitations().then((list) => {
      const found = list.find((item) => item.id === invitationId);
      if (found) {
        setForm({
          ...DEFAULT_FORM,
          ...found,
          design: resolveDesign(found.design),
          photosText: (found.photos || []).join('\n'),
          giftBox: { ...DEFAULT_FORM.giftBox, ...(found.giftBox || {}) },
          music: { ...DEFAULT_FORM.music, ...(found.music || {}) },
        });
        setSavedSlug(found.slug);
        setInvitationStatus(found.status || 'trial');
      }
    });
    api.getGuests(invitationId).then((guestList) => {
      setInvitees(
        guestList.map((g) => ({
          id: g.id,
          name: g.name,
          group: g.group || 'ទូទៅ',
          persisted: true,
        }))
      );
    });
  }, [invitationId]);

  // Live-sync payment status while editing an unpaid invitation (no manual refresh needed)
  useEffect(() => {
    if (!invitationId || isPaidInvitation) return;
    const syncStatus = () => {
      if (document.visibilityState !== 'visible') return;
      api
        .getInvitations()
        .then((list) => {
          const found = list.find((item) => item.id === invitationId);
          if (found?.status) {
            setInvitationStatus(found.status);
          }
        })
        .catch(() => {});
    };
    const timer = setInterval(syncStatus, 5000);
    window.addEventListener('focus', syncStatus);
    document.addEventListener('visibilitychange', syncStatus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', syncStatus);
      document.removeEventListener('visibilitychange', syncStatus);
    };
  }, [invitationId, isPaidInvitation]);

  function getPersonalInviteUrl(guestName: string) {
    if (typeof window === 'undefined' || !savedSlug) return '';
    return `${window.location.origin}/i/${savedSlug}?guest=${encodeURIComponent(guestName)}`;
  }

  async function handleAddSingleInvitee() {
    const clean = singleGuestName.trim();
    if (!clean) return;
    setGuestLimitError('');
    if (reachedFreeGuestLimit) {
      setGuestLimitError(
        `ធៀបការមិនទាន់បង់ប្រាក់អាចបញ្ចូលភ្ញៀវបានត្រឹម ${FREE_GUEST_LIMIT} នាក់ប៉ុណ្ណោះ។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`
      );
      return;
    }
    setAddingGuests(true);
    try {
      if (invitationId) {
        const created = await api.createGuest({
          invitationId,
          name: clean,
          group: singleGuestGroup || 'ទូទៅ',
        });
        setInvitees((prev) => [
          { id: created.id, name: created.name, group: created.group, persisted: true },
          ...prev,
        ]);
      } else {
        setInvitees((prev) => [
          {
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: clean,
            group: singleGuestGroup || 'ទូទៅ',
            persisted: false,
          },
          ...prev,
        ]);
      }
      setPreviewGuestName(clean);
      setSingleGuestName('');
    } catch (err) {
      setGuestLimitError(err instanceof Error ? err.message : 'មិនអាចបន្ថែមភ្ញៀវបានទេ');
    } finally {
      setAddingGuests(false);
    }
  }

  async function handleBulkAddInvitees() {
    const names = bulkGuestText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!names.length) return;
    setGuestLimitError('');
    if (!isPaidInvitation && invitees.length + names.length > FREE_GUEST_LIMIT) {
      const remaining = Math.max(0, FREE_GUEST_LIMIT - invitees.length);
      setGuestLimitError(
        remaining === 0
          ? `ធៀបការមិនទាន់បង់ប្រាក់អាចបញ្ចូលភ្ញៀវបានត្រឹម ${FREE_GUEST_LIMIT} នាក់ប៉ុណ្ណោះ។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`
          : `ធៀបការមិនទាន់បង់ប្រាក់នៅសល់កូតាភ្ញៀវតែ ${remaining} នាក់ទៀតប៉ុណ្ណោះ (អតិបរមា ${FREE_GUEST_LIMIT} នាក់)។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`
      );
      return;
    }
    setAddingGuests(true);
    try {
      const group = singleGuestGroup || 'ទូទៅ';
      if (invitationId) {
        const created = await api.bulkCreateGuests({ invitationId, names, group });
        setInvitees((prev) => [
          ...created.map((g) => ({ id: g.id, name: g.name, group: g.group, persisted: true })),
          ...prev,
        ]);
      } else {
        const queued = names.map((name, idx) => ({
          id: `local-${Date.now()}-${idx}`,
          name,
          group,
          persisted: false,
        }));
        setInvitees((prev) => [...queued, ...prev]);
      }
      setPreviewGuestName(names[0]);
      setBulkGuestText('');
    } catch (err) {
      setGuestLimitError(err instanceof Error ? err.message : 'មិនអាចបន្ថែមភ្ញៀវបានទេ');
    } finally {
      setAddingGuests(false);
    }
  }

  async function handleRemoveInvitee(item: BuilderInvitee) {
    if (item.persisted) {
      await api.deleteGuest(item.id);
    }
    setInvitees((prev) => prev.filter((x) => x.id !== item.id));
    if (previewGuestName === item.name) setPreviewGuestName('');
  }

  function copySingleGuestLink(item: BuilderInvitee) {
    const url = getPersonalInviteUrl(item.name);
    if (!url) return;
    navigator.clipboard?.writeText(url);
    setCopiedKey(item.id);
    setTimeout(() => setCopiedKey(''), 2000);
  }

  function copyAllGuestLinks() {
    if (!savedSlug || !invitees.length) return;
    const lines = invitees.map((item) => `${item.name}: ${getPersonalInviteUrl(item.name)}`);
    navigator.clipboard?.writeText(lines.join('\n'));
    setCopiedKey('all');
    setTimeout(() => setCopiedKey(''), 2500);
  }

  const activeTemplate =
    templates.find((t) => t.id === form.templateId) ||
    templates[0] || {
      name: 'ប្រពៃណីខ្មែរ - ក្រហមមាស',
      palette: {
        bg: '#FAF5F0',
        surface: '#FFFFFF',
        primary: '#7A1C24',
        accent: '#C9A25B',
        text: '#2B1B1D',
        muted: '#6E5659',
      },
      fontStyle: 'moul' as const,
      sealText: '♥',
    };

  const resolvedDesign = resolveDesign(form.design);
  const p = resolvePalette(activeTemplate.palette, resolvedDesign);

  function updateDesign(patch: Partial<DesignOptions>) {
    setForm((prev) => ({
      ...prev,
      design: resolveDesign({ ...(prev.design || {}), ...patch }),
    }));
  }

  function toggleSection(key: keyof NonNullable<DesignOptions['sections']>) {
    setForm((prev) => {
      const current = resolveDesign(prev.design);
      return {
        ...prev,
        design: {
          ...current,
          sections: {
            ...current.sections,
            [key]: !current.sections[key],
          },
        },
      };
    });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const { photosText, ...rest } = form;
      const payload = {
        ...rest,
        photos: photosText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (invitationId) {
        const updated = await api.updateInvitation(invitationId, payload);
        setSavedSlug(updated.slug);
        setSavedNotice('បានរក្សាទុកការកែសម្រួលរួចរាល់!');
        setTimeout(() => setSavedNotice(''), 3000);
      } else {
        const created = await api.createInvitation(payload);
        setSavedSlug(created.slug);
        const unpersisted = invitees.filter((g) => !g.persisted);
        if (unpersisted.length > 0) {
          const grouped = new Map<string, string[]>();
          unpersisted.forEach((g) => {
            const list = grouped.get(g.group) || [];
            list.push(g.name);
            grouped.set(g.group, list);
          });
          for (const [group, names] of grouped.entries()) {
            await api.bulkCreateGuests({ invitationId: created.id, names, group });
          }
        }
        router.replace(`/edit/${created.id}`);
      }
    } finally {
      setSaving(false);
    }
  }

  if (!authLoading && adminChecked && !user && !isAdminSession) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-[#EDE3DA] p-8 sm:p-10 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#F5E8E6] text-[#7A1C24] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-khmer-display text-xl sm:text-2xl text-[#2B1B1D]">
            សូមចូលប្រព័ន្ធដើម្បីបង្កើតធៀបការ
          </h1>
          <p className="mt-2.5 text-sm text-[#6E5659] leading-relaxed">
            អ្នកអាចមើលគំរូធៀបការអនឡាញ (Demo) ដោយឥតគិតថ្លៃ។ ដើម្បីបង្កើត កែសម្រួល
            និងបង្កើតតំណភ្ជាប់ផ្ទាល់ខ្លួនសម្រាប់ភ្ញៀវ សូមចូលប្រព័ន្ធ ឬចុះឈ្មោះគណនីជាមុនសិន។
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/login?next=${encodeURIComponent(invitationId ? `/edit/${invitationId}` : '/create')}`}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-sm font-semibold transition"
            >
              ចូលប្រព័ន្ធ / ចុះឈ្មោះ
            </Link>
            <Link
              href="/i/sokha-and-dara?guest=%E1%9E%9B%E1%9F%84%E1%9E%80+%E1%9E%9C%E1%9E%B7%E1%9E%85%E1%9E%B7%E1%9E%8F%E1%9F%92%E1%9E%9A"
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#E5D8CE] bg-white hover:bg-[#F7EFEA] text-[#2B1B1D] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <Eye className="w-4 h-4 text-[#7A1C24]" /> មើលគំរូធៀបការ (Demo)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
            {invitationId ? 'កែសម្រួលធៀបការអនឡាញ' : 'បង្កើតធៀបការអនឡាញថ្មី'}
          </h1>
          <p className="text-sm text-[#6E5659]">
            ប្តូរម៉ូដធៀបការបានគ្រប់ពេល — ឈ្មោះ ថ្ងៃខែ ទីតាំង និងរូបភាពទាំងអស់នៅដដែល។
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdminSession && (
            <Link
              href="/admin"
              className="px-4 py-2.5 rounded-full border border-[#7A1C24]/30 bg-[#FBF4EE] text-xs font-semibold text-[#7A1C24] hover:bg-[#F5E8E6]"
            >
              ← ត្រឡប់ទៅ Admin
            </Link>
          )}
          {savedNotice && (
            <span className="px-3.5 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              ✓ {savedNotice}
            </span>
          )}
          {savedSlug && (
            <Link
              href={`/i/${savedSlug}`}
              target="_blank"
              className="px-4 py-2.5 rounded-full border border-[#E5D8CE] bg-white hover:bg-[#F7EFEA] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" /> បើកធៀបការផ្ទាល់
            </Link>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />{' '}
            {saving ? 'កំពុងរក្សាទុក...' : invitationId ? 'រក្សាទុកការផ្លាស់ប្តូរ' : 'បង្ហោះធៀបការ'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm"
        >
          <div className="flex flex-wrap gap-2 pb-5 mb-6 border-b border-[#F2E9E1]">
            {(
              [
                { id: 'template', label: '១. ជ្រើសរើសម៉ូដ' },
                { id: 'couple', label: '២. គូស្វាមីភរិយា & មាតាបិតា' },
                { id: 'event', label: '៣. ថ្ងៃខែ & ទីតាំង' },
                { id: 'media', label: '៤. រូបភាព តន្ត្រី & ចំណងដៃ' },
                { id: 'guests', label: `៥. ភ្ញៀវ & តំណផ្ទាល់ខ្លួន (${invitees.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition ${tab === t.id
                  ? 'bg-[#7A1C24] text-white'
                  : 'bg-[#F7EFEA] text-[#5E4B4E] hover:bg-[#EFE2D8]'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'template' && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7A1C24] mb-3">
                  <Palette className="w-4 h-4" /> ចុចលើម៉ូដណាមួយដើម្បីមើលគំរូភ្លាមៗ
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
                  {templates.map((tpl) => {
                    const selected = tpl.id === form.templateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            templateId: tpl.id,
                            design: resolveDesign({
                              ...(prev.design || {}),
                              colorPreset: 'default',
                              coverStyle: inferCoverStyleForTemplate(tpl.id),
                              flowerStyle: inferFlowerStyleForTemplate(tpl.id),
                            }),
                          }));
                          setPreviewMode('card');
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition flex items-center gap-3 ${selected
                          ? 'border-[#7A1C24] bg-[#FBF4EE] ring-2 ring-[#7A1C24]/20'
                          : 'border-[#EDE3DA] hover:border-[#C9A25B]'
                          }`}
                      >
                        <div
                          className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center text-white text-sm border"
                          style={{
                            backgroundColor: tpl.palette.primary,
                            borderColor: tpl.palette.accent,
                          }}
                        >
                          {tpl.sealText || '♥'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-sm text-[#2B1B1D] truncate">
                            {tpl.name}
                          </div>
                          <div className="text-[11px] text-[#7D6669]">{tpl.category}</div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#7A1C24] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Envelope Selection (saved with the invitation URL) */}
              <div className="pt-5 border-t border-[#F2E9E1]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="text-xs font-semibold text-[#7A1C24]">
                    ជ្រើសរើសម៉ូដស្រោមសំបុត្រ (បង្ហាញមុនពេលភ្ញៀវបើកធៀបការ)
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {ENVELOPE_STYLES.map((env) => {
                    const selected = form.envelopeImage === env.image;
                    return (
                      <button
                        key={env.id}
                        type="button"
                        onClick={() => {
                          setForm({ ...form, envelopeImage: env.image });
                          setPreviewMode('envelope');
                        }}
                        className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-2 cursor-pointer ${selected
                          ? 'border-[#7A1C24] bg-[#FBF4EE] ring-2 ring-[#7A1C24]/20'
                          : 'border-[#EDE3DA] hover:border-[#C9A25B] bg-white'
                          }`}
                      >
                        <img
                          src={env.image}
                          alt={env.label}
                          className="h-20 w-full object-contain drop-shadow-sm"
                        />
                        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#2B1B1D]">
                          <span>{env.label}</span>
                          {selected && <Check className="w-3.5 h-3.5 text-[#7A1C24]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pinterest-style Easy 1-Click Design Studio */}
              <div className="pt-5 border-t border-[#F2E9E1] space-y-5">
                <div className="text-xs font-semibold text-[#7A1C24] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> ជម្រើសរចនាងាយស្រួល ១-ចុច (Easy Design Studio)
                </div>

                {/* 1. Khmer Flower & Kbach Ornament Style (6 Authentic Khmer Styles) */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B1B1D] mb-2">
                    ក្បាច់ផ្កាខ្មែរ (Khmer Flower Style) — ៦ ជម្រើស
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {KHMER_FLOWER_STYLES.map((opt) => {
                      const active = resolvedDesign.flowerStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            updateDesign({ flowerStyle: opt.id });
                            setPreviewMode('card');
                          }}
                          className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center ${
                            active
                              ? 'border-[#7A1C24] bg-[#FBF4EE] ring-2 ring-[#7A1C24]/20'
                              : 'border-[#EDE3DA] bg-[#F5F1E6]/55 hover:border-[#C9A25B]'
                          }`}
                        >
                          <KhmerCenterCrest
                            color={p.primary}
                            flowerStyle={opt.id}
                            compact
                            className="my-0! mb-1.5! scale-90"
                          />
                          <div className="text-xs font-semibold text-[#2B1B1D] truncate w-full">
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-[#7D6669] truncate w-full">
                            {opt.subtitle}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Countdown Style (6 Khmer Stationery Styles) */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B1B1D] mb-2">
                    ទម្រង់រាប់ថយក្រោយ (Countdown) — ៦ ជម្រើស
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {COUNTDOWN_STYLE_OPTIONS.map((opt) => {
                      const active = resolvedDesign.countdownStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            updateDesign({ countdownStyle: opt.id });
                            setPreviewMode('card');
                          }}
                          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? 'border-[#7A1C24] bg-[#FBF4EE] ring-2 ring-[#7A1C24]/20'
                              : 'border-[#EDE3DA] bg-white hover:border-[#C9A25B]'
                          }`}
                        >
                          <div
                            className={`text-xs font-semibold truncate ${
                              active ? 'text-[#7A1C24]' : 'text-[#2B1B1D]'
                            }`}
                          >
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-[#7D6669] truncate">{opt.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Agenda Style (5 Khmer Stationery Styles) */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B1B1D] mb-2">
                    ទម្រង់កម្មវិធី (Agenda Style) — ៥ ជម្រើស
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {AGENDA_STYLE_OPTIONS.map((opt) => {
                      const active = resolvedDesign.agendaStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            updateDesign({ agendaStyle: opt.id });
                            setPreviewMode('card');
                          }}
                          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? 'border-[#7A1C24] bg-[#FBF4EE] ring-2 ring-[#7A1C24]/20'
                              : 'border-[#EDE3DA] bg-white hover:border-[#C9A25B]'
                          }`}
                        >
                          <div
                            className={`text-xs font-semibold truncate ${
                              active ? 'text-[#7A1C24]' : 'text-[#2B1B1D]'
                            }`}
                          >
                            {opt.label}
                          </div>
                          <div className="text-[10px] text-[#7D6669] truncate">{opt.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 1. Color Mood Presets */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B1B1D] mb-2">
                    ពណ៌បរិយាកាស (Color Mood)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_MOOD_PRESETS.map((preset) => {
                      const active = resolvedDesign.colorPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            updateDesign({ colorPreset: preset.id });
                            setPreviewMode('card');
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5 cursor-pointer ${active
                            ? 'border-[#7A1C24] bg-[#FBF4EE] text-[#7A1C24]'
                            : 'border-[#E5D8CE] bg-white text-[#4B3B3D] hover:border-[#C9A25B]'
                            }`}
                        >
                          {preset.palette && (
                            <span
                              className="w-3 h-3 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.palette.primary }}
                            />
                          )}
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Gallery Layout Style */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B1B1D] mb-2">
                    ទម្រង់បង្ហាញអាល់ប៊ុមរូបភាព (Photo Gallery Style)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'skiper16', label: 'កាតជាន់អូស (Scroll Stack)' },
                        { id: 'editorial', label: 'កូឡាជអាល់ប៊ុម (Editorial)' },
                        { id: 'grid', label: 'ក្រឡា ២ ជួរ (Grid)' },
                        { id: 'carousel', label: 'អូសផ្ដេក (Story)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateDesign({ galleryStyle: opt.id })}
                        className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${resolvedDesign.galleryStyle === opt.id
                          ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                          : 'bg-white border-[#E5D8CE] text-[#4B3B3D]'
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Modular Section Toggles */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B1B1D] mb-2">
                    បើក / បិទផ្នែកនីមួយៗលើធៀបការ (Show / Hide Sections)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { key: 'countdown', label: 'រាប់ថយក្រោយ & ប្រតិទិន' },
                        { key: 'agenda', label: 'កម្មវិធីសិរីមង្គល' },
                        { key: 'story', label: 'រឿងរ៉ាវស្នេហា' },
                        { key: 'gallery', label: 'អាល់ប៊ុមរូបភាព' },
                        { key: 'rsvp', label: 'បញ្ជាក់ការចូលរួម (RSVP)' },
                        { key: 'guestbook', label: 'សៀវភៅជូនពរ' },
                      ] as const
                    ).map((sec) => (
                      <label
                        key={sec.key}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FDFBF8] border border-[#EDE3DA] cursor-pointer text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(resolvedDesign.sections[sec.key])}
                          onChange={() => toggleSection(sec.key)}
                          className="accent-[#7A1C24]"
                        />
                        <span>{sec.label}</span>
                      </label>
                    ))}
                    <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FDFBF8] border border-[#EDE3DA] cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(resolvedDesign.showPetals)}
                        onChange={(e) => updateDesign({ showPetals: e.target.checked })}
                        className="accent-[#7A1C24]"
                      />
                      <span>ផ្កាមាសអណ្ដែត</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'couple' && (
            <div className="space-y-4 text-sm">
              <div className="p-3.5 rounded-2xl bg-[#FAF5F0] border border-[#EDE3DA]">
                <label className="block text-xs font-semibold mb-2">ទម្រង់គម្របធៀបការ (Cover Style)</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, coverMode: 'frame' })}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${form.coverMode === 'frame'
                      ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                      : 'bg-white border-[#E5D8CE] text-[#4B3B3D]'
                      }`}
                  >
                    ស៊ុមមាសខ្មែរ + រូបភាព
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, coverMode: 'text' })}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${form.coverMode === 'text'
                      ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                      : 'bg-white border-[#E5D8CE] text-[#4B3B3D]'
                      }`}
                  >
                    អក្សរមូលប្រពៃណីសុទ្ធ
                  </button>
                </div>
              </div>
              {form.coverMode === 'frame' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold">
                    រូបភាពគូស្វាមីភរិយា (ក្នុងស៊ុមមាសខ្មែរ)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer px-4 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading === 'couple' ? 'កំពុងផ្ទុកឡើង...' : 'ផ្ទុកឡើងរូបភាពពីឧបករណ៍'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCouplePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      value={form.couplePhotoUrl}
                      onChange={(e) => setForm({ ...form, couplePhotoUrl: e.target.value })}
                      placeholder="ឬបញ្ចូលតំណរូបភាព (URL)"
                      className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E5D8CE] font-mono text-xs"
                    />
                  </div>
                  {uploadError && <p className="text-xs text-rose-600">{uploadError}</p>}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">ឈ្មោះកូនកំលោះ</label>
                  <input
                    value={form.groomName}
                    onChange={(e) => setForm({ ...form, groomName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ឈ្មោះកូនក្រមុំ</label>
                  <input
                    value={form.brideName}
                    onChange={(e) => setForm({ ...form, brideName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">ឈ្មោះមាតាបិតាខាងប្រុស</label>
                <input
                  value={form.groomParents}
                  onChange={(e) => setForm({ ...form, groomParents: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">ឈ្មោះមាតាបិតាខាងស្រី</label>
                <input
                  value={form.brideParents}
                  onChange={(e) => setForm({ ...form, brideParents: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">សារគោរពអញ្ជើញ</label>
                <textarea
                  rows={3}
                  value={form.greetingMessage}
                  onChange={(e) => setForm({ ...form, greetingMessage: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  លេខទូរស័ព្ទ / Telegram ម្ចាស់ធៀបការ
                </label>
                <input
                  type="text"
                  value={form.ownerEmail}
                  onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                  placeholder="012 345 678 ឬ @username"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
            </div>
          )}

          {tab === 'event' && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">ថ្ងៃខែមង្គលការ</label>
                  <input
                    type="date"
                    value={form.weddingDate}
                    onChange={(e) => setForm({ ...form, weddingDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ម៉ោងពិធីពេលព្រឹក</label>
                  <input
                    value={form.ceremonyTime}
                    onChange={(e) => setForm({ ...form, ceremonyTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ម៉ោងពិសាភោជនាហារ</label>
                  <input
                    value={form.receptionTime}
                    onChange={(e) => setForm({ ...form, receptionTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">ឈ្មោះទីតាំងប្រារព្ធពិធី</label>
                <input
                  value={form.venueName}
                  onChange={(e) => setForm({ ...form, venueName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">អាសយដ្ឋានពេញ</label>
                <input
                  value={form.venueAddress}
                  onChange={(e) => setForm({ ...form, venueAddress: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">តំណភ្ជាប់ Google Maps</label>
                <input
                  value={form.mapUrl}
                  onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
            </div>
          )}

          {tab === 'media' && (
            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">រឿងរ៉ាវស្នេហា</label>
                <textarea
                  rows={3}
                  value={form.loveStory}
                  onChange={(e) => setForm({ ...form, loveStory: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE]"
                />
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold">អាល់ប៊ុមរូបភាពអាពាហ៍ពិពាហ៍</label>
                  <label className="cursor-pointer px-3.5 py-1.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading === 'album' ? 'កំពុងផ្ទុកឡើង...' : 'ផ្ទុកឡើងរូបភាព'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleAlbumUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.photosText.trim() && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {form.photosText
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((url, idx) => (
                        <div key={idx} className="relative group rounded-xl overflow-hidden h-20 border border-[#EDE3DA]">
                          <img src={url} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeAlbumPhoto(idx)}
                            className="absolute top-1 right-1 p-1 rounded-full bg-black/65 text-white opacity-90 hover:bg-rose-600"
                            title="លុបរូបភាព"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                <textarea
                  rows={2}
                  value={form.photosText}
                  onChange={(e) => setForm({ ...form, photosText: e.target.value })}
                  placeholder="ឬបញ្ចូលតំណភ្ជាប់រូបភាព (មួយតំណក្នុងមួយជួរ)"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE] font-mono text-xs"
                />
              </div>
              {/* Wedding Background Song / Music Upload */}
              <div className="p-4 rounded-2xl bg-[#FAF5F0] border border-[#EDE3DA] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 font-semibold text-xs text-[#7A1C24] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.music?.enabled)}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          music: { ...form.music, enabled: e.target.checked },
                        })
                      }
                      className="accent-[#7A1C24]"
                    />
                    <Music className="w-4 h-4" />
                    បើកតន្ត្រីមង្គលការ (Background Wedding Song)
                  </label>
                </div>

                {form.music?.enabled && (
                  <div className="space-y-3">
                    <input
                      placeholder="ឈ្មោះបទចម្រៀង (ឧ. ភ្លេងការប្រពៃណីខ្មែរ)"
                      value={form.music.title || ''}
                      onChange={(e) =>
                        setForm({ ...form, music: { ...form.music, title: e.target.value } })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE] bg-white text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer px-4 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition">
                        <Upload className="w-3.5 h-3.5" />
                        {uploading === 'music' ? 'កំពុងផ្ទុកឡើង...' : 'ផ្ទុកឡើងបទចម្រៀង (MP3/M4A)'}
                        <input
                          type="file"
                          accept="audio/*,.mp3,.m4a,.wav,.ogg"
                          onChange={handleAudioUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        placeholder="ឬបញ្ចូលតំណភ្ជាប់បទចម្រៀង (.mp3 URL)"
                        value={form.music.url || ''}
                        onChange={(e) =>
                          setForm({ ...form, music: { ...form.music, url: e.target.value } })
                        }
                        className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-[#E5D8CE] bg-white font-mono text-xs"
                      />
                    </div>
                    {form.music.url && (
                      <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-[#EDE3DA]">
                        <audio controls src={form.music.url} className="h-8 flex-1" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, music: { ...form.music, url: '' } })
                          }
                          className="text-xs text-rose-600 hover:underline px-2 cursor-pointer"
                        >
                          លុប
                        </button>
                      </div>
                    )}
                    {uploadError && <p className="text-xs text-rose-600">{uploadError}</p>}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-[#FDFBF8] border border-[#EDE3DA] space-y-3">
                <label className="flex items-center gap-2 font-semibold text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.giftBox.enabled}
                    onChange={(e) =>
                      setForm({ ...form, giftBox: { ...form.giftBox, enabled: e.target.checked } })
                    }
                    className="accent-[#7A1C24]"
                  />
                  បើកប្រអប់ចំណងដៃ (ABA / ACLEDA / KHQR)
                </label>
                {form.giftBox.enabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      placeholder="ឈ្មោះធនាគារ"
                      value={form.giftBox.bankName}
                      onChange={(e) =>
                        setForm({ ...form, giftBox: { ...form.giftBox, bankName: e.target.value } })
                      }
                      className="px-3 py-2 rounded-xl border border-[#E5D8CE] bg-white text-xs"
                    />
                    <input
                      placeholder="ឈ្មោះគណនី"
                      value={form.giftBox.accountName}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          giftBox: { ...form.giftBox, accountName: e.target.value },
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-[#E5D8CE] bg-white text-xs"
                    />
                    <input
                      placeholder="លេខគណនីធនាគារ"
                      value={form.giftBox.accountNumber}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          giftBox: { ...form.giftBox, accountNumber: e.target.value },
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-[#E5D8CE] bg-white text-xs sm:col-span-2"
                    />
                    <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
                      <label className="cursor-pointer px-3.5 py-2 rounded-xl border border-[#7A1C24] text-[#7A1C24] hover:bg-[#F5E8E6] text-xs font-semibold inline-flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        {uploading === 'qr' ? 'កំពុងផ្ទុកឡើង...' : 'ផ្ទុកឡើងរូបភាព KHQR'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQrUpload}
                          className="hidden"
                        />
                      </label>
                      {form.giftBox.qrImageUrl && (
                        <div className="flex items-center gap-2">
                          <img
                            src={form.giftBox.qrImageUrl}
                            alt="KHQR"
                            className="w-10 h-10 object-contain rounded border bg-white p-0.5"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm({ ...form, giftBox: { ...form.giftBox, qrImageUrl: '' } })
                            }
                            className="text-xs text-rose-600 hover:underline"
                          >
                            លុប QR
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'guests' && (
            <div className="space-y-5 text-sm">
              <TelegramUpgradeBanner
                status={invitationStatus}
                currentCount={invitees.length}
                groomName={form.groomName}
                brideName={form.brideName}
                slug={savedSlug}
                invitationId={invitationId}
              />

              {guestLimitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {guestLimitError}
                </div>
              )}

              {/* Single Guest Input */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={singleGuestName}
                  onChange={(e) => setSingleGuestName(e.target.value)}
                  disabled={reachedFreeGuestLimit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSingleInvitee();
                    }
                  }}
                  placeholder={
                    reachedFreeGuestLimit
                      ? `គ្រប់ ${FREE_GUEST_LIMIT} នាក់ហើយ — បង់ប្រាក់តាម Telegram ដើម្បីបន្ថែមទៀត`
                      : 'ឈ្មោះភ្ញៀវ (ឧ. លោក វិចិត្រ និងភរិយា)'
                  }
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E5D8CE] text-sm disabled:bg-black/5 disabled:cursor-not-allowed"
                />
                <input
                  value={singleGuestGroup}
                  onChange={(e) => setSingleGuestGroup(e.target.value)}
                  disabled={reachedFreeGuestLimit}
                  placeholder="ក្រុម / លេខតុ"
                  className="sm:w-36 px-3.5 py-2.5 rounded-xl border border-[#E5D8CE] text-sm disabled:bg-black/5 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  disabled={addingGuests || reachedFreeGuestLimit}
                  onClick={handleAddSingleInvitee}
                  className="px-4 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" /> បន្ថែម
                </button>
              </div>

              {/* Bulk Many Invitees Input */}
              <div className="p-4 rounded-2xl bg-[#FDFBF8] border border-[#EDE3DA] space-y-2.5">
                <label className="block text-xs font-semibold text-[#2B1B1D]">
                  ឬបញ្ចូលឈ្មោះភ្ញៀវច្រើននាក់ព្រមគ្នា (មួយឈ្មោះក្នុងមួយជួរ)៖
                </label>
                <textarea
                  rows={4}
                  value={bulkGuestText}
                  onChange={(e) => setBulkGuestText(e.target.value)}
                  disabled={reachedFreeGuestLimit}
                  placeholder={'លោក សុខ វិបុល និងភរិយា\nកញ្ញា ចាន់ ម៉ាលី\nពូ សុផល និងគ្រួសារ\nលោក បញ្ញា'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CE] bg-white text-xs leading-relaxed disabled:bg-black/5"
                />
                <button
                  type="button"
                  disabled={addingGuests || !bulkGuestText.trim() || reachedFreeGuestLimit}
                  onClick={handleBulkAddInvitees}
                  className="px-4 py-2 rounded-full bg-[#2B1B1D] hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Users className="w-3.5 h-3.5" /> បន្ថែមភ្ញៀវទាំងអស់
                </button>
              </div>

              {/* Publish Notice if New Invitation */}
              {!savedSlug && invitees.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
                  <span>
                    ចុច <strong>បង្ហោះធៀបការ</strong> ដើម្បីបង្កើតតំណភ្ជាប់ផ្ទាល់សម្រាប់ភ្ញៀវទាំង{' '}
                    {invitees.length} នាក់!
                  </span>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="px-4 py-1.5 rounded-full bg-[#7A1C24] text-white font-semibold"
                  >
                    {saving ? 'កំពុងបង្ហោះ...' : 'បង្ហោះធៀបការឥឡូវនេះ'}
                  </button>
                </div>
              )}

              {/* Invitees List with Personalized Links */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#2B1B1D] flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-[#7A1C24]" />
                    បញ្ជីភ្ញៀវ និងតំណភ្ជាប់ផ្ទាល់ខ្លួន ({invitees.length})
                  </div>
                  {savedSlug && invitees.length > 0 && (
                    <button
                      type="button"
                      onClick={copyAllGuestLinks}
                      className="px-3.5 py-1.5 rounded-full bg-[#F5E8E6] hover:bg-[#ecd7d3] text-[#7A1C24] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      {copiedKey === 'all' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedKey === 'all' ? 'បានចម្លងទាំងអស់!' : 'ចម្លងតំណភ្ជាប់ទាំងអស់'}
                    </button>
                  )}
                </div>

                {invitees.length === 0 ? (
                  <div className="text-center py-8 rounded-2xl border border-dashed border-[#E5D8CE] text-xs text-[#8B7376]">
                    មិនទាន់មានឈ្មោះភ្ញៀវនៅឡើយទេ។ បញ្ចូលឈ្មោះភ្ញៀវខាងលើដើម្បីបង្កើតតំណធៀបការផ្ទាល់ខ្លួន!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {invitees.map((item) => {
                      const url = getPersonalInviteUrl(item.name);
                      const isPreviewing = previewGuestName === item.name;
                      return (
                        <div
                          key={item.id}
                          className={`p-3 rounded-2xl border transition flex flex-col gap-2 ${isPreviewing
                            ? 'border-[#7A1C24] bg-[#FBF4EE]'
                            : 'border-[#EDE3DA] bg-white'
                            }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-semibold text-sm text-[#2B1B1D] truncate">
                                {item.name}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#F7EFEA] text-[10px] text-[#6E5659] shrink-0">
                                {item.group}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setPreviewGuestName(item.name)}
                                className="px-2.5 py-1 rounded-full border border-[#E5D8CE] hover:bg-[#F7EFEA] text-[11px] font-semibold inline-flex items-center gap-1"
                                title="មើលឈ្មោះភ្ញៀវលើគំរូ"
                              >
                                <Eye className="w-3 h-3" /> គំរូ
                              </button>
                              {savedSlug && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => copySingleGuestLink(item)}
                                    className="px-2.5 py-1 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                                  >
                                    {copiedKey === item.id ? (
                                      <Check className="w-3 h-3" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                    {copiedKey === item.id ? 'បានចម្លង' : 'ចម្លងតំណ'}
                                  </button>
                                  <Link
                                    href={`/i/${savedSlug}?guest=${encodeURIComponent(item.name)}`}
                                    target="_blank"
                                    className="p-1.5 rounded-full border border-[#E5D8CE] hover:bg-[#F7EFEA] text-[#4B3B3D]"
                                    title="បើកធៀបការភ្ញៀវនេះ"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                  </Link>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveInvitee(item)}
                                className="p-1.5 rounded-full text-rose-600 hover:bg-rose-50"
                                title="លុបភ្ញៀវ"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          {savedSlug && (
                            <div className="text-[11px] font-mono text-[#7D6669] truncate bg-[#FDFBF8] px-2.5 py-1 rounded-lg border border-[#F2E9E1]">
                              {url}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        {/* LIVE SCROLLABLE PHONE PREVIEW */}
        <div className="lg:col-span-5 flex flex-col items-center sticky top-24 self-start">
          <div className="flex items-center gap-2 mb-2.5">
            <button
              type="button"
              onClick={() => setPreviewMode('card')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${previewMode === 'card'
                ? 'bg-[#7A1C24] text-white'
                : 'bg-white border border-[#E5D8CE] text-[#5E4B4E]'
                }`}
            >
              មើលធៀបការ
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('envelope')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${previewMode === 'envelope'
                ? 'bg-[#7A1C24] text-white'
                : 'bg-white border border-[#E5D8CE] text-[#5E4B4E]'
                }`}
            >
              មើលស្រោមសំបុត្រ
            </button>
          </div>
          <div className="text-xs font-semibold text-[#8B7376] mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#7A1C24]" /> មើលគំរូផ្ទាល់ · {activeTemplate.name}
          </div>
          <div className="w-[348px] sm:w-[360px] rounded-[2.6rem] bg-[#1F1A17] p-3 shadow-2xl border-4 border-[#3A2E2B]">
            {previewMode === 'envelope' ? (
              <div
                className="phone-scroll rounded-[2rem] p-6 text-center transition-colors duration-300 h-[620px] max-h-[calc(100vh-190px)] overflow-y-auto overscroll-contain flex flex-col items-center justify-center gap-4"
                style={{ backgroundColor: p.bg, color: p.text }}
              >
                <img src="/images/Frame_1.png" alt="" className="w-10 h-10 object-contain" />
                <div className="font-khmer-display text-base" style={{ color: p.primary }}>
                  {form.groomName} &amp; {form.brideName}
                </div>
                {previewGuestName && (
                  <div
                    className="px-3 py-1 rounded-full bg-white/90 border text-[11px] font-semibold"
                    style={{ borderColor: p.accent, color: p.primary }}
                  >
                    សូមគោរពអញ្ជើញ៖ {previewGuestName}
                  </div>
                )}
                <img
                  src={form.envelopeImage}
                  alt="Selected Envelope"
                  className="w-60 h-44 object-contain drop-shadow-xl animate-float-slow"
                />
                <span
                  className="px-4 py-1.5 rounded-full text-white text-[11px] font-semibold"
                  style={{ backgroundColor: p.primary }}
                >
                  ចុចលើស្រោមសំបុត្រ ដើម្បីបើកធៀបការ
                </span>
              </div>
            ) : (
              <div
                ref={phoneScrollRef}
                className="relative phone-scroll rounded-[2rem] h-[620px] max-h-[calc(100vh-190px)] overflow-y-auto overscroll-contain scroll-smooth text-center transition-colors duration-300"
                style={{
                  backgroundColor: p.primary,
                  backgroundImage:
                    'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.12), rgba(0,0,0,0.24) 100%)',
                }}
              >
                {/* 1. Big Top Hero Photo Preview */}
                {form.coverMode === 'frame' && form.couplePhotoUrl && (
                  <div className="relative w-full h-64 shrink-0 overflow-hidden flex items-end justify-center">
                    <img
                      src={form.couplePhotoUrl}
                      alt="Couple"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.6) 75%, ${p.primary} 100%)`,
                      }}
                    />
                    <div className="relative z-10 pb-5 px-4 text-white text-center">
                      <div className="text-[10px] tracking-[0.2em] uppercase text-[#F5E6C8]">
                        សិរីមង្គលអាពាហ៍ពិពាហ៍
                      </div>
                      <div className="mt-1 font-khmer-display text-lg leading-relaxed drop-shadow">
                        {form.groomName} &amp; {form.brideName}
                      </div>
                      <div className="mt-1 text-[11px] text-white/90">{form.weddingDate}</div>
                    </div>
                  </div>
                )}

                <div className="p-3.5 space-y-3.5 pb-6">
                  {/* 2. Formal Khmer Parents & Invitation Card */}
                  <KhmerPaperCard
                    inkColor={p.primary}
                    paperColor="#F5F1E6"
                    flowerStyle={resolvedDesign.flowerStyle}
                    compact
                    className="text-center"
                  >
                    {(form.groomParents || form.brideParents) && (
                      <div className="grid grid-cols-2 gap-3 text-[10px] leading-snug">
                        <div>
                          <div className="text-[#5A6475]">ឪពុកម្តាយកូនកំលោះ</div>
                          <div className="mt-0.5 font-medium text-[#222833]">{form.groomParents}</div>
                        </div>
                        <div>
                          <div className="text-[#5A6475]">ឪពុកម្តាយកូនក្រមុំ</div>
                          <div className="mt-0.5 font-medium text-[#222833]">{form.brideParents}</div>
                        </div>
                      </div>
                    )}

                    <KhmerCenterCrest
                      color={p.primary}
                      flowerStyle={resolvedDesign.flowerStyle}
                      compact
                      className="my-2.5!"
                    />

                    <div
                      className="font-khmer-display text-sm leading-relaxed"
                      style={{ color: '#4A5568' }}
                    >
                      មានកិត្តិយសសូមគោរពអញ្ជើញ
                    </div>

                    <p className="mt-2 text-[11px] leading-relaxed text-[#2D3440]">
                      {form.greetingMessage}
                    </p>

                    {previewGuestName && (
                      <div
                        className="mt-2.5 inline-block px-3 py-0.5 text-[11px] font-semibold border"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.55)',
                          borderColor: `${p.primary}55`,
                          color: p.primary,
                        }}
                      >
                        គោរពអញ្ជើញ៖ {previewGuestName}
                      </div>
                    )}

                    <div
                      className="mt-3 font-khmer-display text-base leading-relaxed"
                      style={{ color: p.primary }}
                    >
                      {form.groomName} &amp; {form.brideName}
                    </div>

                    <div
                      className="mt-3 pt-2.5 border-t text-[10px] space-y-1 text-[#4A5568]"
                      style={{ borderColor: `${p.primary}26` }}
                    >
                      <div className="font-semibold flex items-center justify-center gap-1">
                        <Calendar className="w-3 h-3" style={{ color: p.primary }} />
                        {form.weddingDate} · {form.receptionTime}
                      </div>
                      <div className="flex items-center justify-center gap-1 opacity-85">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{form.venueName}</span>
                      </div>
                    </div>
                  </KhmerPaperCard>

                  {/* 3. Live Countdown Preview */}
                  {resolvedDesign.sections.countdown !== false && (
                    <KhmerPaperCard
                      inkColor={p.primary}
                      paperColor="#F5F1E6"
                      flowerStyle={resolvedDesign.flowerStyle}
                      compact
                      className="text-center"
                    >
                      <KhmerCenterCrest
                        color={p.primary}
                        flowerStyle={resolvedDesign.flowerStyle}
                        compact
                        className="my-0! mb-2! scale-75"
                      />
                      <div className="font-khmer-display text-xs" style={{ color: '#4A5568' }}>
                        រាប់ថយក្រោយថ្ងៃសិរីមង្គល
                      </div>
                      <KhmerCountdownDisplay
                        units={[
                          { val: 30, label: 'ថ្ងៃ' },
                          { val: 12, label: 'ម៉ោង' },
                          { val: 45, label: 'នាទី' },
                          { val: 18, label: 'វិនាទី' },
                        ]}
                        style={resolvedDesign.countdownStyle}
                        inkColor={p.primary}
                        accentColor={p.accent}
                        isKm
                        compact
                      />
                    </KhmerPaperCard>
                  )}

                  {/* 4. Ceremony Agenda Preview (All 5 Styles) */}
                  {resolvedDesign.sections.agenda !== false && (
                    <KhmerPaperCard
                      inkColor={p.primary}
                      paperColor="#F5F1E6"
                      flowerStyle={resolvedDesign.flowerStyle}
                      compact
                      className="text-center"
                    >
                      <KhmerAgendaDisplay
                        items={[
                          {
                            time: form.ceremonyTime || '០៧:០០',
                            title: 'ពិធីហែជំនូន និងសូត្រមន្ត',
                          },
                          {
                            time: '១០:០០',
                            title: 'ពិធីកាត់សក់បង្កក់សិរី',
                          },
                          {
                            time: form.receptionTime || '១៧:០០',
                            title: 'ពិធីទទួលភ្ញៀវ និងពិសាភោជនាហារ',
                          },
                        ]}
                        style={resolvedDesign.agendaStyle}
                        inkColor={p.primary}
                        dateHeading={form.weddingDate}
                        isKm
                        compact
                      />
                    </KhmerPaperCard>
                  )}

                  {/* 5. Story & Gallery Preview */}
                  {(resolvedDesign.sections.story !== false ||
                    resolvedDesign.sections.gallery !== false) && (
                    <KhmerPaperCard
                      inkColor={p.primary}
                      paperColor="#F5F1E6"
                      flowerStyle={resolvedDesign.flowerStyle}
                      compact
                      className="text-center"
                    >
                      <KhmerCenterCrest
                        color={p.primary}
                        flowerStyle={resolvedDesign.flowerStyle}
                        compact
                        className="my-0! mb-2! scale-75"
                      />
                      <div className="font-khmer-display text-xs" style={{ color: '#4A5568' }}>
                        រឿងរ៉ាវស្នេហា និងអាល់ប៊ុមរូបភាព
                      </div>
                      {resolvedDesign.sections.story !== false && form.loveStory && (
                        <p className="mt-2 text-[10px] leading-relaxed text-[#2D3440] line-clamp-3">
                          {form.loveStory}
                        </p>
                      )}
                      {resolvedDesign.sections.gallery !== false && (() => {
                        const previewPhotos = form.photosText
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .slice(0, 4);
                        const displayPhotos =
                          previewPhotos.length > 0
                            ? previewPhotos
                            : form.couplePhotoUrl
                            ? [form.couplePhotoUrl]
                            : [];
                        if (displayPhotos.length === 0) return null;
                        if (resolvedDesign.galleryStyle === 'skiper16') {
                          return (
                            <div className="mt-2">
                              <Skiper16
                                items={displayPhotos.map((src, i) => ({
                                  title: `រូបភាពទី ${i + 1}`,
                                  src,
                                }))}
                                accentColor={p.primary}
                                isKm
                                compact
                                scrollContainerRef={phoneScrollRef}
                                hintText="អូសមើលកាតជាន់គ្នា"
                              />
                            </div>
                          );
                        }
                        if (resolvedDesign.galleryStyle === 'editorial') {
                          return (
                            <div className="mt-3">
                              <KhmerEditorialGallery
                                photos={displayPhotos}
                                inkColor={p.primary}
                                isKm
                                compact
                              />
                            </div>
                          );
                        }
                        return (
                          <div
                            className={`mt-3 ${
                              resolvedDesign.galleryStyle === 'carousel'
                                ? 'flex gap-2 overflow-x-auto pb-1'
                                : 'grid grid-cols-2 gap-1.5'
                            }`}
                          >
                            {displayPhotos.map((src, i) => (
                              <div
                                key={i}
                                className={`bg-[#FAF7F0] p-1 border shadow-xs ${
                                  resolvedDesign.galleryStyle === 'carousel' ? 'w-28 shrink-0' : ''
                                }`}
                                style={{ borderColor: `${p.primary}45` }}
                              >
                                <img
                                  src={src}
                                  alt={`Gallery ${i + 1}`}
                                  className="w-full aspect-[4/5] object-cover object-center"
                                />
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </KhmerPaperCard>
                  )}

                  {/* 6. Digital Gift Box (KHQR) Preview */}
                  {form.giftBox?.enabled && (
                    <KhmerPaperCard
                      inkColor={p.primary}
                      paperColor="#F5F1E6"
                      flowerStyle={resolvedDesign.flowerStyle}
                      compact
                      className="text-center"
                    >
                      <div className="font-khmer-display text-xs" style={{ color: '#4A5568' }}>
                        ប្រអប់ចំណងដៃ (KHQR)
                      </div>
                      <div
                        className="mt-2.5 p-3 rounded-sm border bg-white/60 text-[10px] space-y-1"
                        style={{ borderColor: `${p.primary}30` }}
                      >
                        {form.giftBox.qrImageUrl && (
                          <img
                            src={form.giftBox.qrImageUrl}
                            alt="KHQR"
                            className="w-24 h-24 object-contain mx-auto mb-1.5 rounded bg-white p-1 border border-black/10"
                          />
                        )}
                        <div className="font-semibold text-[#5A6475]">{form.giftBox.bankName}</div>
                        <div className="font-bold text-[#222833]">{form.giftBox.accountName}</div>
                        <div className="font-mono font-bold" style={{ color: p.primary }}>
                          {form.giftBox.accountNumber}
                        </div>
                      </div>
                    </KhmerPaperCard>
                  )}

                  {/* 7. RSVP & Guestbook Compact Preview */}
                  {(resolvedDesign.sections.rsvp !== false ||
                    resolvedDesign.sections.guestbook !== false) && (
                    <KhmerPaperCard
                      inkColor={p.primary}
                      paperColor="#F5F1E6"
                      flowerStyle={resolvedDesign.flowerStyle}
                      compact
                      className="text-center"
                    >
                      <div className="font-khmer-display text-xs" style={{ color: '#4A5568' }}>
                        {resolvedDesign.sections.rsvp !== false
                          ? 'បញ្ជាក់ការចូលរួម (RSVP)'
                          : 'សៀវភៅជូនពរ'}
                      </div>
                      <div className="mt-2.5 space-y-1.5 text-[10px]">
                        <div className="py-1.5 px-2.5 rounded-sm border border-black/15 bg-white/80 text-left text-[#8B7376]">
                          ឈ្មោះភ្ញៀវកិត្តិយស...
                        </div>
                        <div
                          className="py-1.5 rounded-sm text-white font-semibold"
                          style={{ backgroundColor: p.primary }}
                        >
                          {resolvedDesign.sections.rsvp !== false ? 'ផ្ញើការបញ្ជាក់ (RSVP)' : 'ផ្ញើពាក្យជូនពរ'}
                        </div>
                      </div>
                    </KhmerPaperCard>
                  )}
                </div>
              </div>
            )}
          </div>
          <p className="mt-2.5 text-[11px] text-[#8B7376]">
            ↕ អូសឡើងចុះក្នុងទូរស័ព្ទដើម្បីមើលធៀបការទាំងមូលមុនបង្កើត
          </p>
        </div>
      </div>
    </div>
  );
}
