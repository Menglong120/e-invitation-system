'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  HelpCircle,
  KeyRound,
  LogOut,
  Mail,
  Palette,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { api, getAdminToken, setAdminToken } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { ConfirmDialog, type ConfirmDialogState } from '@/components/ConfirmDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AdminOverviewData, InvitationStatus, SiteSettings } from '@/types';

type AdminTab =
  | 'overview'
  | 'settings'
  | 'templates'
  | 'invitations'
  | 'guests'
  | 'pricing'
  | 'faqs'
  | 'guides';

export default function AdminPage() {
  const { reloadBootstrap } = useSite();
  const [token, setToken] = useState('');
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [toast, setToast] = useState('');
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState>({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  function askConfirm(opts: Omit<ConfirmDialogState, 'open'>) {
    setConfirmState({ open: true, ...opts });
  }

  async function runConfirmAction() {
    setConfirmLoading(true);
    try {
      await confirmState.onConfirm();
      setConfirmState((prev) => ({ ...prev, open: false }));
    } finally {
      setConfirmLoading(false);
    }
  }

  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [newTpl, setNewTpl] = useState({
    name: '',
    category: 'ប្រពៃណី',
    description: '',
    sealText: '♥',
    primary: '#7A1C24',
    accent: '#C9A25B',
    bg: '#FAF5F0',
  });
  const [newPlan, setNewPlan] = useState({
    name: '',
    price: '$19.99',
    localPrice: '៨០,០០០ រៀល',
    period: 'បង់តែម្តង',
    badge: '',
    featuresText: 'ម៉ូដធៀបការទាំងអស់\nភ្ញៀវឥតកំណត់',
  });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [newGuide, setNewGuide] = useState({
    title: '',
    category: 'ផែនការ',
    readTime: 'អាន ៤ នាទី',
    summary: '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    setToken(getAdminToken());
    setMounted(true);
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }

  async function loadOverview() {
    try {
      const data = await api.adminOverview();
      setOverview(data);
      setSettingsForm(data.settings);
    } catch {
      setAdminToken('');
      setToken('');
    }
  }

  useEffect(() => {
    if (token) loadOverview();
  }, [token]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await api.adminLogin(email, password);
      setAdminToken(res.token);
      setToken(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'ចូលប្រព័ន្ធមិនបានជោគជ័យ');
    }
  }

  async function handleLogout() {
    try {
      await api.adminLogout();
    } catch {}
    setAdminToken('');
    setToken('');
    setOverview(null);
  }

  async function refreshAll(msg?: string) {
    await loadOverview();
    await reloadBootstrap();
    if (msg) notify(msg);
  }

  if (!mounted) return null;

  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#EDE3DA] p-8 shadow-lg">
          <div className="w-12 h-12 rounded-2xl bg-[#7A1C24] text-white flex items-center justify-center mb-5">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-khmer-display text-2xl text-[#2B1B1D]">ផ្ទាំងគ្រប់គ្រង Admin</h1>
          <p className="mt-1.5 text-sm text-[#6E5659]">
            សូមចូលប្រព័ន្ធដោយប្រើគណនី Admin ដើម្បីចូលប្រើផ្ទាំងគ្រប់គ្រង។
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">អ៊ីមែល Admin</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E5D8CE]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">ពាក្យសម្ងាត់</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E5D8CE]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white font-semibold transition"
            >
              ចូលផ្ទាំងគ្រប់គ្រង Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!overview) {
    return <div className="p-12 text-center text-sm text-[#6E5659]">កំពុងផ្ទុកផ្ទាំងគ្រប់គ្រង...</div>;
  }

  const navTabs: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'ទិដ្ឋភាពទូទៅ', icon: BarChart3 },
    { id: 'settings', label: 'ការកំណត់គេហទំព័រ', icon: Settings },
    { id: 'templates', label: `ម៉ូដធៀបការ (${overview.templates.length})`, icon: Palette },
    { id: 'invitations', label: `ធៀបការទាំងអស់ (${overview.invitations.length})`, icon: Mail },
    { id: 'guests', label: `ភ្ញៀវ & RSVP (${overview.guests.length})`, icon: Users },
    { id: 'pricing', label: 'កញ្ចប់តម្លៃ', icon: CreditCard },
    { id: 'faqs', label: 'សំណួរ FAQ', icon: HelpCircle },
    { id: 'guides', label: 'អត្ថបទ & សុវត្ថិភាព', icon: BookOpen },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2B1B1D] text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#E5C687]" /> {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24]">
            <ShieldCheck className="w-4 h-4" /> មជ្ឈមណ្ឌលគ្រប់គ្រងប្រព័ន្ធ
          </div>
          <h1 className="font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
            គ្រប់គ្រងគេហទំព័រ {overview.settings.brandName}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="px-4 py-2 rounded-full border border-[#E5D8CE] bg-white hover:bg-[#F7EFEA] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" /> មើលគេហទំព័រផ្ទាល់
          </Link>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-full bg-[#2B1B1D] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black"
          >
            <LogOut className="w-3.5 h-3.5" /> ចាកចេញ
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white rounded-3xl border border-[#EDE3DA] p-3 shadow-sm space-y-1">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-2xl text-sm font-medium flex items-center gap-2.5 transition text-left ${
                  active
                    ? 'bg-[#7A1C24] text-white shadow-sm'
                    : 'text-[#4B3B3D] hover:bg-[#F7EFEA]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {/* 1. OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { label: 'ធៀបការសរុប', value: overview.kpis.totalInvitations },
                  {
                    label: 'បានបង់ប្រាក់ / សាកល្បង',
                    value: `${overview.kpis.paidInvitations} / ${overview.kpis.trialInvitations}`,
                  },
                  { label: 'ចំណូលប៉ាន់ស្មាន', value: `$${overview.kpis.estimatedRevenueUsd}` },
                  { label: 'ចំនួនអ្នកមើលសរុប', value: overview.kpis.totalViews },
                  {
                    label: 'ម៉ូដធៀបការសកម្ម',
                    value: `${overview.kpis.activeTemplates} / ${overview.kpis.totalTemplates}`,
                  },
                  {
                    label: 'ភ្ញៀវសរុប (អត្រា RSVP)',
                    value: `${overview.kpis.totalGuests} (${overview.kpis.rsvpRate}%)`,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-2xl border border-[#EDE3DA] p-5 shadow-sm"
                  >
                    <div className="text-xs text-[#8B7376]">{kpi.label}</div>
                    <div className="mt-1.5 text-2xl font-bold text-[#2B1B1D]">{kpi.value}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm">
                <h2 className="font-khmer-display text-lg text-[#2B1B1D] mb-4">ធៀបការថ្មីៗ</h2>
                <div className="divide-y divide-[#F2E9E1] text-sm">
                  {overview.invitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-[#2B1B1D]">
                          {inv.groomName} &amp; {inv.brideName}
                        </div>
                        <div className="text-xs text-[#7D6669]">
                          /i/{inv.slug} · {inv.views || 0} ដង · {inv.ownerEmail}
                        </div>
                      </div>
                      <Link
                        href={`/i/${inv.slug}`}
                        target="_blank"
                        className="text-xs font-semibold text-[#7A1C24] hover:underline"
                      >
                        បើកមើល
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. SETTINGS */}
          {tab === 'settings' && settingsForm && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.adminUpdateSettings(settingsForm);
                await refreshAll('បានរក្សាទុកការកំណត់គេហទំព័រ!');
              }}
              className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm space-y-5 text-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-khmer-display text-lg">ការកំណត់គេហទំព័រ និងម៉ាកយីហោ</h2>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" /> រក្សាទុក
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">ឈ្មោះគេហទំព័រ</label>
                  <input
                    value={settingsForm.brandName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ពាក្យស្លោក</label>
                  <input
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">អ៊ីមែលទំនាក់ទំនង</label>
                  <input
                    value={settingsForm.contactEmail}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">រយៈពេលឆ្លើយតប</label>
                  <input
                    value={settingsForm.supportReplyTime}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, supportReplyTime: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">ចំណងជើងធំលើទំព័រដើម (Hero)</label>
                <input
                  value={settingsForm.heroQuote}
                  onChange={(e) => setSettingsForm({ ...settingsForm, heroQuote: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">សារផ្សព្វផ្សាយផ្នែកខាងលើ</label>
                <input
                  value={settingsForm.announcementText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(
                  [
                    { key: 'announcementEnabled', label: 'បង្ហាញរបារផ្សព្វផ្សាយខាងលើ' },
                    { key: 'bilingualEnabled', label: 'បើកមុខងារ ២ ភាសា' },
                    { key: 'videoExportEnabled', label: 'បើកមុខងារវីដេអូ Stories/Reels' },
                    { key: 'maintenanceMode', label: 'បើករបៀបថែទាំ (Maintenance Mode)' },
                  ] as const
                ).map((flag) => (
                  <label
                    key={flag.key}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FDFBF8] border border-[#EDE3DA] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(settingsForm[flag.key])}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, [flag.key]: e.target.checked })
                      }
                      className="accent-[#7A1C24]"
                    />
                    <span className="text-xs font-semibold">{flag.label}</span>
                  </label>
                ))}
              </div>
            </form>
          )}

          {/* 3. TEMPLATES */}
          {tab === 'templates' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newTpl.name.trim()) return;
                  await api.adminCreateTemplate({
                    name: newTpl.name,
                    category: newTpl.category,
                    description: newTpl.description,
                    fontStyle: 'moul',
                    sealText: newTpl.sealText,
                    tags: [newTpl.category, 'ថ្មី'],
                    isNew: true,
                    isPopular: true,
                    isActive: true,
                    palette: {
                      bg: newTpl.bg,
                      surface: '#FFFFFF',
                      primary: newTpl.primary,
                      accent: newTpl.accent,
                      text: '#2B1B1D',
                      muted: '#6E5659',
                    },
                  });
                  setNewTpl({ ...newTpl, name: '', description: '' });
                  await refreshAll('បានបង្កើតម៉ូដធៀបការថ្មី!');
                }}
                className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm space-y-4 text-sm"
              >
                <h2 className="font-khmer-display text-lg flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#7A1C24]" /> បន្ថែមម៉ូដធៀបការថ្មី
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="ឈ្មោះម៉ូដធៀបការ (ឧ. ផ្កាឈូកមាស)"
                    value={newTpl.name}
                    onChange={(e) => setNewTpl({ ...newTpl, name: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                  <Select
                    value={newTpl.category}
                    onValueChange={(val) => setNewTpl({ ...newTpl, category: val })}
                  >
                    <SelectTrigger className="w-full rounded-xl">
                      <SelectValue placeholder="ជ្រើសរើសប្រភេទ" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ប្រពៃណី">ប្រពៃណី</SelectItem>
                      <SelectItem value="សាមញ្ញទំនើប">សាមញ្ញទំនើប</SelectItem>
                      <SelectItem value="ផ្កាធម្មជាតិ">ផ្កាធម្មជាតិ</SelectItem>
                      <SelectItem value="រ៉ូមែនទិក">រ៉ូមែនទិក</SelectItem>
                      <SelectItem value="ប្រណីត">ប្រណីត</SelectItem>
                      <SelectItem value="រាជវាំង">រាជវាំង</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <input
                  placeholder="ការពិពណ៌នាខ្លី..."
                  value={newTpl.description}
                  onChange={(e) => setNewTpl({ ...newTpl, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                />
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-2">
                    ពណ៌គោល៖
                    <input
                      type="color"
                      value={newTpl.primary}
                      onChange={(e) => setNewTpl({ ...newTpl, primary: e.target.value })}
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    ពណ៌លម្អ៖
                    <input
                      type="color"
                      value={newTpl.accent}
                      onChange={(e) => setNewTpl({ ...newTpl, accent: e.target.value })}
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    ផ្ទៃខាងក្រោយ៖
                    <input
                      type="color"
                      value={newTpl.bg}
                      onChange={(e) => setNewTpl({ ...newTpl, bg: e.target.value })}
                    />
                  </label>
                  <button
                    type="submit"
                    className="ml-auto px-5 py-2 rounded-full bg-[#7A1C24] text-white font-semibold"
                  >
                    បង្កើតម៉ូដថ្មី
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-3xl border border-[#EDE3DA] overflow-hidden shadow-sm divide-y divide-[#F2E9E1]">
                {overview.templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white border"
                        style={{
                          backgroundColor: tpl.palette.primary,
                          borderColor: tpl.palette.accent,
                        }}
                      >
                        {tpl.sealText || '♥'}
                      </div>
                      <div>
                        <div className="font-semibold text-[#2B1B1D]">{tpl.name}</div>
                        <div className="text-xs text-[#7D6669]">{tpl.category}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <button
                        onClick={async () => {
                          await api.adminUpdateTemplate(tpl.id, { isActive: !tpl.isActive });
                          await refreshAll('បានផ្លាស់ប្តូរស្ថានភាពម៉ូដ');
                        }}
                        className={`px-3 py-1 rounded-full font-semibold ${
                          tpl.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {tpl.isActive ? 'បង្ហាញ' : 'លាក់'}
                      </button>
                      <button
                        onClick={async () => {
                          await api.adminUpdateTemplate(tpl.id, { isPopular: !tpl.isPopular });
                          await refreshAll('បានផ្លាស់ប្តូរម៉ូដពេញនិយម');
                        }}
                        className={`px-3 py-1 rounded-full font-semibold ${
                          tpl.isPopular
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {tpl.isPopular ? 'ពេញនិយម ★' : 'ធម្មតា'}
                      </button>
                      <button
                        onClick={() =>
                          askConfirm({
                            title: 'លុបម៉ូដធៀបការ?',
                            description: `តើអ្នកពិតជាចង់លុបម៉ូដ "${tpl.name}" ចេញពីប្រព័ន្ធមែនទេ?`,
                            confirmLabel: 'លុបម៉ូដនេះ',
                            onConfirm: async () => {
                              await api.adminDeleteTemplate(tpl.id);
                              await refreshAll('បានលុបម៉ូដធៀបការ');
                            },
                          })
                        }
                        className="p-1.5 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. INVITATIONS */}
          {tab === 'invitations' && (
            <div className="bg-white rounded-3xl border border-[#EDE3DA] overflow-hidden shadow-sm">
              <div className="p-5 border-b border-[#F2E9E1] flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-khmer-display text-lg">ធៀបការអតិថិជនទាំងអស់</h2>
                <div className="flex items-center gap-2">
                  {overview.invitations.length > 0 && (
                    <button
                      onClick={() =>
                        askConfirm({
                          title: 'លុបធៀបការទាំងអស់?',
                          description:
                            'សកម្មភាពនេះនឹងលុបធៀបការអតិថិជនទាំងអស់ និងបញ្ជីភ្ញៀវទាំងអស់ចេញពីប្រព័ន្ធជាអចិន្ត្រៃយ៍។',
                          confirmLabel: 'លុបទាំងអស់',
                          onConfirm: async () => {
                            await api.adminClearData('invitations');
                            await refreshAll('បានលុបធៀបការទាំងអស់!');
                          },
                        })
                      }
                      className="px-3.5 py-1.5 rounded-full border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> លុបទាំងអស់
                    </button>
                  )}
                  <Link
                    href="/create"
                    className="px-4 py-1.5 rounded-full bg-[#7A1C24] text-white text-xs font-semibold"
                  >
                    + បង្កើតធៀបការថ្មី
                  </Link>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF5F0] text-xs text-[#6E5659]">
                    <tr>
                      <th className="px-4 py-3">គូស្វាមីភរិយា</th>
                      <th className="px-4 py-3">ថ្ងៃខែ &amp; អ្នកមើល</th>
                      <th className="px-4 py-3">ស្ថានភាពគម្រោង</th>
                      <th className="px-4 py-3 text-right">សកម្មភាព</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2E9E1]">
                    {overview.invitations.map((inv) => (
                      <tr key={inv.id}>
                        <td className="px-4 py-3">
                          <div className="font-semibold">
                            {inv.groomName} &amp; {inv.brideName}
                          </div>
                          <div className="text-xs text-[#8B7376]">/i/{inv.slug}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#5E4B4E]">
                          <div>{inv.weddingDate}</div>
                          <div>{inv.views || 0} ដង</div>
                        </td>
                        <td className="px-4 py-3">
                          <Select
                            value={inv.status}
                            onValueChange={async (val) => {
                              await api.adminUpdateInvitation(inv.id, {
                                status: val as InvitationStatus,
                              });
                              await refreshAll('បានផ្លាស់ប្តូរស្ថានភាពធៀបការ');
                            }}
                          >
                            <SelectTrigger className="h-8 w-44 rounded-full bg-[#FDFBF8] px-3 py-1 text-xs font-semibold">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="trial">សាកល្បង (៣ ថ្ងៃ)</SelectItem>
                              <SelectItem value="paid">បានបង់ប្រាក់ (អចិន្ត្រៃយ៍)</SelectItem>
                              <SelectItem value="draft">ព្រាងទុក</SelectItem>
                              <SelectItem value="suspended">ផ្អាកដំណើរការ</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/i/${inv.slug}`}
                              target="_blank"
                              className="text-xs font-semibold text-[#7A1C24] hover:underline"
                            >
                              មើល
                            </Link>
                            <Link
                              href={`/edit/${inv.id}`}
                              className="text-xs font-semibold text-[#4B3B3D] hover:underline"
                            >
                              កែ
                            </Link>
                            <button
                              onClick={() =>
                                askConfirm({
                                  title: 'លុបធៀបការនេះ?',
                                  description: `តើអ្នកពិតជាចង់លុបធៀបការ "${inv.groomName} & ${inv.brideName}" និងភ្ញៀវរបស់វាមែនទេ?`,
                                  confirmLabel: 'លុបធៀបការ',
                                  onConfirm: async () => {
                                    await api.adminDeleteInvitation(inv.id);
                                    await refreshAll('បានលុបធៀបការ');
                                  },
                                })
                              }
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. GUESTS */}
          {tab === 'guests' && (
            <div className="bg-white rounded-3xl border border-[#EDE3DA] overflow-hidden shadow-sm">
              <div className="p-5 border-b border-[#F2E9E1] flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-khmer-display text-lg">បញ្ជីភ្ញៀវ &amp; RSVP ទាំងអស់</h2>
                {overview.guests.length > 0 && (
                  <button
                    onClick={() =>
                      askConfirm({
                        title: 'លុបបញ្ជីភ្ញៀវទាំងអស់?',
                        description:
                          'សកម្មភាពនេះនឹងលុបឈ្មោះភ្ញៀវ និងការឆ្លើយតប RSVP ទាំងអស់ចេញពីប្រព័ន្ធ។',
                        confirmLabel: 'លុបភ្ញៀវទាំងអស់',
                        onConfirm: async () => {
                          await api.adminClearData('guests');
                          await refreshAll('បានលុបបញ្ជីភ្ញៀវទាំងអស់!');
                        },
                      })
                    }
                    className="px-3.5 py-1.5 rounded-full border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> លុបភ្ញៀវទាំងអស់
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF5F0] text-xs text-[#6E5659]">
                    <tr>
                      <th className="px-4 py-3">ឈ្មោះភ្ញៀវ</th>
                      <th className="px-4 py-3">ធៀបការ</th>
                      <th className="px-4 py-3">ស្ថានភាព</th>
                      <th className="px-4 py-3">ចំនួន</th>
                      <th className="px-4 py-3 text-right">លុប</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2E9E1]">
                    {overview.guests.map((g) => {
                      const inv = overview.invitations.find((i) => i.id === g.invitationId);
                      return (
                        <tr key={g.id}>
                          <td className="px-4 py-3 font-semibold">{g.name}</td>
                          <td className="px-4 py-3 text-xs text-[#6E5659]">
                            {inv ? `${inv.groomName} & ${inv.brideName}` : g.invitationId}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                g.status === 'attending'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : g.status === 'declined'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {g.status === 'attending'
                                ? 'ចូលរួម'
                                : g.status === 'declined'
                                ? 'មិនចូលរួម'
                                : 'រង់ចាំ'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs">{g.partySize} នាក់</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={async () => {
                                await api.deleteGuest(g.id);
                                await refreshAll('បានលុបភ្ញៀវ');
                              }}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-full"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. PRICING */}
          {tab === 'pricing' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newPlan.name.trim()) return;
                  await api.adminCreatePricing({
                    name: newPlan.name,
                    price: newPlan.price,
                    localPrice: newPlan.localPrice,
                    period: newPlan.period,
                    badge: newPlan.badge,
                    features: newPlan.featuresText
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  });
                  setNewPlan({ ...newPlan, name: '', badge: '' });
                  await refreshAll('បានបន្ថែមកញ្ចប់តម្លៃថ្មី!');
                }}
                className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm space-y-3 text-sm"
              >
                <h2 className="font-khmer-display text-lg">បន្ថែមកញ្ចប់តម្លៃ</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="ឈ្មោះកញ្ចប់"
                    value={newPlan.name}
                    onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                  <input
                    placeholder="តម្លៃ USD (ឧ. $19.99)"
                    value={newPlan.price}
                    onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                  <input
                    placeholder="តម្លៃជារៀល (ឧ. ៨០,០០០ រៀល)"
                    value={newPlan.localPrice}
                    onChange={(e) => setNewPlan({ ...newPlan, localPrice: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="មុខងារ (មួយជួរមួយមុខងារ)"
                  value={newPlan.featuresText}
                  onChange={(e) => setNewPlan({ ...newPlan, featuresText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5D8CE]"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#7A1C24] text-white text-xs font-semibold"
                >
                  បន្ថែមកញ្ចប់
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {overview.pricing.map((plan) => (
                  <div
                    key={plan.id}
                    className="bg-white rounded-2xl border border-[#EDE3DA] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-[#2B1B1D]">{plan.name}</h3>
                        <span className="font-bold text-[#7A1C24]">{plan.price}</span>
                      </div>
                      <p className="text-xs text-[#7D6669] mt-0.5">
                        {plan.localPrice} · {plan.period}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-xs">
                      <button
                        onClick={async () => {
                          await api.adminUpdatePricing(plan.id, { isActive: !plan.isActive });
                          await refreshAll('បានផ្លាស់ប្តូរការបង្ហាញកញ្ចប់');
                        }}
                        className={`px-3 py-1 rounded-full font-semibold ${
                          plan.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {plan.isActive ? 'បង្ហាញ' : 'លាក់'}
                      </button>
                      <button
                        onClick={async () => {
                          await api.adminDeletePricing(plan.id);
                          await refreshAll('បានលុបកញ្ចប់តម្លៃ');
                        }}
                        className="ml-auto p-1.5 text-rose-600 hover:bg-rose-50 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. FAQS */}
          {tab === 'faqs' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newFaq.question.trim()) return;
                  await api.adminCreateFaq(newFaq);
                  setNewFaq({ question: '', answer: '' });
                  await refreshAll('បានបន្ថែមសំណួរ FAQ!');
                }}
                className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm space-y-3 text-sm"
              >
                <h2 className="font-khmer-display text-lg">បន្ថែមសំណួរ FAQ</h2>
                <input
                  required
                  placeholder="សំណួរ"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="ចម្លើយ"
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#7A1C24] text-white text-xs font-semibold"
                >
                  បង្ហោះ FAQ
                </button>
              </form>

              <div className="space-y-3">
                {overview.faqs.map((f) => (
                  <div
                    key={f.id}
                    className="bg-white rounded-2xl border border-[#EDE3DA] p-4 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#2B1B1D]">{f.question}</div>
                      <p className="text-xs text-[#6E5659] mt-1">{f.answer}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await api.adminDeleteFaq(f.id);
                        await refreshAll('បានលុប FAQ');
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-full shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. GUIDES & SECURITY */}
          {tab === 'guides' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newGuide.title.trim()) return;
                  await api.adminCreateGuide(newGuide);
                  setNewGuide({
                    title: '',
                    category: 'ផែនការ',
                    readTime: 'អាន ៤ នាទី',
                    summary: '',
                  });
                  await refreshAll('បានបង្ហោះអត្ថបទណែនាំ!');
                }}
                className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm space-y-3 text-sm"
              >
                <h2 className="font-khmer-display text-lg">បង្ហោះអត្ថបទណែនាំមង្គលការ</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="ចំណងជើងអត្ថបទ"
                    value={newGuide.title}
                    onChange={(e) => setNewGuide({ ...newGuide, title: e.target.value })}
                    className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                  <input
                    placeholder="ប្រភេទ (ឧ. គន្លឹះ)"
                    value={newGuide.category}
                    onChange={(e) => setNewGuide({ ...newGuide, category: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="សេចក្តីសង្ខេប..."
                  value={newGuide.summary}
                  onChange={(e) => setNewGuide({ ...newGuide, summary: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#7A1C24] text-white text-xs font-semibold"
                >
                  បន្ថែមអត្ថបទ
                </button>
              </form>

              <div className="space-y-2">
                {overview.guides.map((g) => (
                  <div
                    key={g.id}
                    className="bg-white rounded-2xl border border-[#EDE3DA] p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-semibold text-sm">{g.title}</div>
                      <div className="text-xs text-[#7D6669]">
                        {g.category} · {g.readTime}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        await api.adminDeleteGuide(g.id);
                        await refreshAll('បានលុបអត្ថបទ');
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-full"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm space-y-4 text-sm">
                <h2 className="font-khmer-display text-lg flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#7A1C24]" /> សុវត្ថិភាព Admin &amp; ស្ដារទិន្នន័យ
                </h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.adminChangePassword(pwForm);
                    setPwForm({ currentPassword: '', newPassword: '' });
                    notify('បានប្តូរពាក្យសម្ងាត់ Admin!');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <input
                    type="password"
                    required
                    placeholder="ពាក្យសម្ងាត់បច្ចុប្បន្ន"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                  <input
                    type="password"
                    required
                    placeholder="ពាក្យសម្ងាត់ថ្មី"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    className="px-3.5 py-2 rounded-xl border border-[#E5D8CE]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#2B1B1D] text-white text-xs font-semibold"
                  >
                    ប្តូរពាក្យសម្ងាត់
                  </button>
                </form>

                <div className="pt-4 border-t border-[#F2E9E1] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#6E5659]">
                    គ្រប់គ្រងទិន្នន័យ៖ លុបធៀបការ និងភ្ញៀវទាំងអស់ ឬស្ដារទិន្នន័យគំរូដើមវិញ។
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        askConfirm({
                          title: 'លុបធៀបការ និងភ្ញៀវទាំងអស់?',
                          description:
                            'ធៀបការអតិថិជន និងបញ្ជីភ្ញៀវទាំងអស់នឹងត្រូវបានលុបចេញ ដើម្បីចាប់ផ្តើមថ្មី។',
                          confirmLabel: 'បញ្ជាក់ការលុបទាំងអស់',
                          onConfirm: async () => {
                            await api.adminClearData('all_user_data');
                            await refreshAll('បានសម្អាតធៀបការ និងភ្ញៀវទាំងអស់!');
                          },
                        })
                      }
                      className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> លុបធៀបការ &amp; ភ្ញៀវទាំងអស់
                    </button>
                    <button
                      onClick={() =>
                        askConfirm({
                          title: 'ស្ដារទិន្នន័យគំរូដើមវិញ?',
                          description:
                            'ទិន្នន័យបច្ចុប្បន្ននឹងត្រូវជំនួសដោយទិន្នន័យគំរូដើមទាំងអស់ (ម៉ូដធៀបការ តម្លៃ FAQ និងធៀបការគំរូ)។',
                          confirmLabel: 'ស្ដារទិន្នន័យដើម',
                          variant: 'default',
                          onConfirm: async () => {
                            await api.adminResetDemo();
                            await refreshAll('បានស្ដារទិន្នន័យគំរូដើម!');
                          },
                        })
                      }
                      className="px-4 py-2 rounded-full border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> ស្ដារទិន្នន័យគំរូ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        variant={confirmState.variant}
        loading={confirmLoading}
        onOpenChange={(open) => setConfirmState((prev) => ({ ...prev, open }))}
        onConfirm={runConfirmAction}
      />
    </div>
  );
}
