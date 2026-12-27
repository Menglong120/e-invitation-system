'use client';

import { Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, Copy, Eye, Lock, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { TelegramUpgradeBanner } from '@/components/TelegramUpgradeBanner';
import { FREE_GUEST_LIMIT, isInvitationPaid } from '@/lib/payment';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Guest, GuestStatus, Invitation } from '@/types';

function GuestsManagerContent() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [selectedInvId, setSelectedInvId] = useState(searchParams.get('invitation') || '');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState('មិត្តភក្តិ');
  const [bulkText, setBulkText] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [guestError, setGuestError] = useState('');

  useEffect(() => {
    let active = true;
    const syncInvitations = () => {
      if (document.visibilityState !== 'visible') return;
      api
        .getInvitations()
        .then((list) => {
          if (!active) return;
          setInvitations(list);
          setSelectedInvId((prev) => prev || list[0]?.id || '');
        })
        .catch(() => {});
    };

    syncInvitations();
    const timer = setInterval(syncInvitations, 5000);
    window.addEventListener('focus', syncInvitations);
    document.addEventListener('visibilitychange', syncInvitations);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', syncInvitations);
      document.removeEventListener('visibilitychange', syncInvitations);
    };
  }, []);

  async function loadGuests(invId: string) {
    if (!invId) return;
    const list = await api.getGuests(invId);
    setGuests(list);
  }

  useEffect(() => {
    if (selectedInvId) loadGuests(selectedInvId);
  }, [selectedInvId]);

  const currentInv = invitations.find((i) => i.id === selectedInvId);
  const isPaid = isInvitationPaid(currentInv?.status);
  const reachedFreeLimit = !isPaid && guests.length >= FREE_GUEST_LIMIT;

  const stats = useMemo(() => {
    const total = guests.length;
    const attending = guests.filter((g) => g.status === 'attending').length;
    const declined = guests.filter((g) => g.status === 'declined').length;
    const shuttle = guests.filter((g) => g.needShuttle).length;
    const totalSeats = guests
      .filter((g) => g.status === 'attending')
      .reduce((sum, g) => sum + (Number(g.partySize) || 1), 0);
    return {
      total,
      attending,
      declined,
      shuttle,
      totalSeats,
      replyRate: total ? Math.round(((attending + declined) / total) * 100) : 0,
    };
  }, [guests]);

  async function handleAddSingle(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !selectedInvId) return;
    setGuestError('');
    if (reachedFreeLimit) {
      setGuestError(
        `ធៀបការមិនទាន់បង់ប្រាក់អាចបញ្ចូលភ្ញៀវបានត្រឹម ${FREE_GUEST_LIMIT} នាក់ប៉ុណ្ណោះ។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`
      );
      return;
    }
    try {
      await api.createGuest({ invitationId: selectedInvId, name: newName, group: newGroup });
      setNewName('');
      loadGuests(selectedInvId);
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'មិនអាចបន្ថែមភ្ញៀវបានទេ');
    }
  }

  async function handleBulkAdd(e: FormEvent) {
    e.preventDefault();
    const names = bulkText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!names.length || !selectedInvId) return;
    setGuestError('');
    if (!isPaid && guests.length + names.length > FREE_GUEST_LIMIT) {
      const remaining = Math.max(0, FREE_GUEST_LIMIT - guests.length);
      setGuestError(
        remaining === 0
          ? `ធៀបការមិនទាន់បង់ប្រាក់អាចបញ្ចូលភ្ញៀវបានត្រឹម ${FREE_GUEST_LIMIT} នាក់ប៉ុណ្ណោះ។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`
          : `ធៀបការមិនទាន់បង់ប្រាក់នៅសល់កូតាភ្ញៀវតែ ${remaining} នាក់ទៀតប៉ុណ្ណោះ (អតិបរមា ${FREE_GUEST_LIMIT} នាក់)។ សូមបង់ប្រាក់តាម Telegram ដើម្បីបញ្ចូលភ្ញៀវគ្មានដែនកំណត់!`
      );
      return;
    }
    try {
      await api.bulkCreateGuests({ invitationId: selectedInvId, names, group: newGroup });
      setBulkText('');
      setShowBulk(false);
      loadGuests(selectedInvId);
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'មិនអាចបន្ថែមភ្ញៀវបានទេ');
    }
  }

  async function handleStatus(guest: Guest, status: GuestStatus) {
    await api.updateGuest(guest.id, { status });
    loadGuests(selectedInvId);
  }

  async function handleDelete(id: string) {
    await api.deleteGuest(id);
    loadGuests(selectedInvId);
  }

  function copyPersonalLink(guest: Guest) {
    if (!currentInv) return;
    const url = `${window.location.origin}/i/${currentInv.slug}?guest=${encodeURIComponent(
      guest.name
    )}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  if (!authLoading && !user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-[#EDE3DA] p-8 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#F5E8E6] text-[#7A1C24] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-khmer-display text-xl text-[#2B1B1D]">
            សូមចូលប្រព័ន្ធដើម្បីគ្រប់គ្រងភ្ញៀវ
          </h1>
          <p className="mt-2 text-sm text-[#6E5659]">
            ចូលប្រព័ន្ធដើម្បីបន្ថែមបញ្ជីភ្ញៀវ និងតាមដានការឆ្លើយតប RSVP ឬមើលគំរូធៀបការជាមុន។
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login?next=/guests"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-sm font-semibold"
            >
              ចូលប្រព័ន្ធ / ចុះឈ្មោះ
            </Link>
            <Link
              href="/i/sokha-and-dara?guest=%E1%9E%9B%E1%9F%84%E1%9E%80+%E1%9E%9C%E1%9E%B7%E1%9E%85%E1%9E%B7%E1%9E%8F%E1%9F%92%E1%9E%9A"
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#E5D8CE] bg-white hover:bg-[#F7EFEA] text-[#2B1B1D] text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Eye className="w-4 h-4 text-[#7A1C24]" /> មើលគំរូធៀបការ (Demo)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold text-[#7A1C24]">ប្រព័ន្ធគ្រប់គ្រងភ្ញៀវឆ្លាតវៃ</span>
          <h1 className="mt-1 font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
            បញ្ជីភ្ញៀវ និងការតាមដាន RSVP
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {invitations.length > 0 && (
            <Select value={selectedInvId} onValueChange={setSelectedInvId}>
              <SelectTrigger className="w-56 rounded-full">
                <SelectValue placeholder="ជ្រើសរើសធៀបការ" />
              </SelectTrigger>
              <SelectContent>
                {invitations.map((inv) => (
                  <SelectItem key={inv.id} value={inv.id}>
                    {inv.groomName} &amp; {inv.brideName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <button
            onClick={() => setShowBulk((v) => !v)}
            className="px-4 py-2.5 rounded-full border border-[#7A1C24] text-[#7A1C24] hover:bg-[#F5E8E6] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5" /> បន្ថែមច្រើននាក់
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { label: 'ភ្ញៀវសរុប', value: stats.total, tone: 'text-[#2B1B1D]' },
          { label: 'អត្រាឆ្លើយតប', value: `${stats.replyRate}%`, tone: 'text-[#7A1C24]' },
          { label: 'នឹងចូលរួម', value: stats.attending, tone: 'text-emerald-700' },
          { label: 'ចំនួនកៅអីសរុប', value: stats.totalSeats, tone: 'text-emerald-800' },
          { label: 'មិនបានចូលរួម', value: stats.declined, tone: 'text-rose-700' },
          { label: 'ត្រូវការរថយន្ត', value: stats.shuttle, tone: 'text-amber-700' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-[#EDE3DA] p-4 shadow-sm">
            <div className="text-[11px] text-[#8B7376]">{k.label}</div>
            <div className={`mt-1 text-2xl font-bold ${k.tone}`}>{k.value}</div>
          </div>
        ))}
      </div>

      {currentInv && (
        <div className="mb-6">
          <TelegramUpgradeBanner
            status={currentInv.status}
            currentCount={guests.length}
            groomName={currentInv.groomName}
            brideName={currentInv.brideName}
            slug={currentInv.slug}
            invitationId={currentInv.id}
          />
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#EDE3DA] p-5 mb-6 shadow-sm">
        {guestError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {guestError}
          </div>
        )}
        <form onSubmit={handleAddSingle} className="flex flex-col sm:flex-row gap-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            disabled={reachedFreeLimit}
            placeholder={
              reachedFreeLimit
                ? `គ្រប់ ${FREE_GUEST_LIMIT} នាក់ហើយ — បង់ប្រាក់តាម Telegram ដើម្បីបន្ថែមទៀត`
                : 'ឈ្មោះភ្ញៀវ (ឧ. លោក សុខា និងភរិយា)'
            }
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#E5D8CE] text-sm disabled:bg-black/5 disabled:cursor-not-allowed"
          />
          <input
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value)}
            disabled={reachedFreeLimit}
            placeholder="ក្រុម / លេខតុ"
            className="sm:w-48 px-4 py-2.5 rounded-xl border border-[#E5D8CE] text-sm disabled:bg-black/5 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={reachedFreeLimit}
            className="px-5 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#5C1219] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UserPlus className="w-4 h-4" /> បន្ថែមភ្ញៀវ
          </button>
        </form>

        {showBulk && (
          <form onSubmit={handleBulkAdd} className="mt-4 pt-4 border-t border-[#F2E9E1] space-y-3">
            <label className="block text-xs font-semibold text-[#5E4B4E]">
              បញ្ចូលឈ្មោះភ្ញៀវច្រើននាក់ (មួយឈ្មោះក្នុងមួយជួរ)៖
            </label>
            <textarea
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              disabled={reachedFreeLimit}
              placeholder={'អ្នកមីង សុខុម\nលោក វណ្ណា និងគ្រួសារ\nកញ្ញា ម៉ាលី'}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5D8CE] text-sm disabled:bg-black/5"
            />
            <button
              type="submit"
              disabled={reachedFreeLimit}
              className="px-5 py-2 rounded-full bg-[#2B1B1D] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" /> បន្ថែមទាំងអស់
            </button>
          </form>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-[#EDE3DA] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF5F0] text-xs text-[#6E5659]">
              <tr>
                <th className="px-5 py-3.5">ឈ្មោះភ្ញៀវ</th>
                <th className="px-5 py-3.5">ក្រុម / តុ</th>
                <th className="px-5 py-3.5">ស្ថានភាព RSVP</th>
                <th className="px-5 py-3.5">កៅអី &amp; កំណត់ចំណាំ</th>
                <th className="px-5 py-3.5 text-right">តំណភ្ជាប់ផ្ទាល់ខ្លួន</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2E9E1]">
              {guests.map((g) => (
                <tr key={g.id} className="hover:bg-[#FDFBF8]">
                  <td className="px-5 py-4 font-semibold text-[#2B1B1D]">{g.name}</td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#F7EFEA] text-xs text-[#5E4B4E]">
                      {g.group}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Select
                      value={g.status}
                      onValueChange={(val) => handleStatus(g, val as GuestStatus)}
                    >
                      <SelectTrigger
                        className={`h-8 w-40 rounded-full border-0 px-3 py-1 text-xs font-semibold ${
                          g.status === 'attending'
                            ? 'bg-emerald-100 text-emerald-800'
                            : g.status === 'declined'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">រង់ចាំការឆ្លើយតប</SelectItem>
                        <SelectItem value="attending">នឹងចូលរួម</SelectItem>
                        <SelectItem value="declined">មិនបានចូលរួម</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#5E4B4E]">
                    <div>
                      {g.partySize} នាក់ {g.needShuttle ? '· ត្រូវការរថយន្ត ✓' : ''}
                    </div>
                    {g.mealNotes && <div className="text-[#8B7376]">ម្ហូប៖ {g.mealNotes}</div>}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => copyPersonalLink(g)}
                        className="px-3 py-1.5 rounded-full bg-[#F5E8E6] hover:bg-[#edd7d4] text-[#7A1C24] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        {copiedId === g.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === g.id ? 'បានចម្លង!' : 'ចម្លងតំណធៀបការ'}
                      </button>
                      <button
                        onClick={() => handleDelete(g.id)}
                        className="p-1.5 rounded-full text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {guests.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#8B7376]">
                    មិនទាន់មានភ្ញៀវសម្រាប់ធៀបការនេះទេ។
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function GuestsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">កំពុងផ្ទុក...</div>}>
      <GuestsManagerContent />
    </Suspense>
  );
}
