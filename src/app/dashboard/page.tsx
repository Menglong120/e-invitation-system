'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Eye, Lock, Pencil, Plus, Send, Trash2, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { useSite } from '@/context/SiteContext';
import { useAuth } from '@/context/AuthContext';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { buildTelegramPaymentUrl, FREE_GUEST_LIMIT, isInvitationPaid } from '@/lib/payment';
import type { Invitation } from '@/types';

const STATUS_LABELS: Record<string, string> = {
  paid: 'បានបង់ប្រាក់',
  trial: 'សាកល្បង',
  draft: 'ព្រាងទុក',
  suspended: 'ផ្អាកដំណើរការ',
};

export default function DashboardPage() {
  const { bootstrap } = useSite();
  const { user, loading: authLoading } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Invitation | null>(null);
  const [deleting, setDeleting] = useState(false);
  const templates = bootstrap?.templates || [];

  async function load(silent = false) {
    if (!silent) setLoading(true);
    try {
      const list = await api.getInvitations();
      setInvitations(list);
    } finally {
      if (!silent) setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const sync = () => {
      if (document.visibilityState === 'visible') {
        void load(true);
      }
    };
    const timer = setInterval(sync, 5000);
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteInvitation(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } finally {
      setDeleting(false);
    }
  }

  function copyLink(inv: Invitation) {
    const url = `${window.location.origin}/i/${inv.slug}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  if (!authLoading && !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-[#EDE3DA] p-8 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#F5E8E6] text-[#7A1C24] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-khmer-display text-xl text-[#2B1B1D]">
            សូមចូលប្រព័ន្ធជាមុនសិន
          </h1>
          <p className="mt-2 text-sm text-[#6E5659]">
            ចូលប្រព័ន្ធគណនីរបស់អ្នកដើម្បីមើល កែសម្រួល និងគ្រប់គ្រងធៀបការអនឡាញរបស់អ្នក។
          </p>
          <Link
            href="/login?next=/dashboard"
            className="mt-6 inline-block px-6 py-3 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-sm font-semibold"
          >
            ចូលប្រព័ន្ធ / ចុះឈ្មោះ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-khmer-display text-2xl sm:text-3xl text-[#2B1B1D]">
            ធៀបការរបស់ខ្ញុំ
          </h1>
          <p className="mt-1 text-sm text-[#6E5659]">
            គ្រប់គ្រងធៀបការអនឡាញរបស់អ្នក មើលតំណភ្ជាប់ផ្ទាល់ និងតាមដានចំនួនភ្ញៀវឆ្លើយតប។
          </p>
        </div>
        <Link
          href="/create"
          className="px-5 py-2.5 rounded-full bg-[#7A1C24] hover:bg-[#5C1219] text-white text-sm font-semibold inline-flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" /> បង្កើតធៀបការថ្មី
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-sm text-[#6E5659]">កំពុងផ្ទុកទិន្នន័យ...</div>
      ) : invitations.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EDE3DA] p-12 text-center">
          <p className="text-[#6E5659] mb-4">អ្នកមិនទាន់មានធៀបការណាមួយនៅឡើយទេ។</p>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#7A1C24] text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> បង្កើតធៀបការដំបូងរបស់អ្នក
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {invitations.map((inv) => {
            const tpl = templates.find((t) => t.id === inv.templateId);
            const paid = isInvitationPaid(inv.status);
            const payUrl = buildTelegramPaymentUrl(bootstrap?.settings?.paymentTelegram, {
              groomName: inv.groomName,
              brideName: inv.brideName,
              slug: inv.slug,
              invitationId: inv.id,
              userName: user?.name,
              userPhone: user?.phone || inv.ownerEmail,
              telegramUsername: user?.telegramUsername,
            });
            return (
              <div
                key={inv.id}
                className="bg-white rounded-3xl border border-[#EDE3DA] p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-khmer-display text-lg text-[#2B1B1D]">
                          {inv.groomName} &amp; {inv.brideName}
                        </h2>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            paid
                              ? 'bg-emerald-100 text-emerald-800'
                              : inv.status === 'suspended'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {paid
                            ? `${STATUS_LABELS[inv.status]} · ភ្ញៀវគ្មានដែនកំណត់`
                            : `${STATUS_LABELS[inv.status] || inv.status} (អតិបរមា ${FREE_GUEST_LIMIT} ភ្ញៀវ)`}
                        </span>
                      </div>
                      <p className="text-xs text-[#6E5659] mt-1">
                        {inv.weddingDate} · {inv.venueName}
                      </p>
                      <p className="text-xs text-[#8B7376] mt-0.5">
                        ម៉ូដធៀបការ៖{' '}
                        <span className="font-medium text-[#4B3B3D]">
                          {tpl?.name || inv.templateId}
                        </span>
                      </p>
                    </div>
                    <div
                      className="w-10 h-10 rounded-full shrink-0 border-2 flex items-center justify-center text-white text-xs"
                      style={{
                        backgroundColor: tpl?.palette?.primary || '#7A1C24',
                        borderColor: tpl?.palette?.accent || '#C9A25B',
                      }}
                    >
                      {tpl?.sealText || '♥'}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-[#FDFBF8] border border-[#F0E6DD]">
                      <div className="text-lg font-bold text-[#2B1B1D]">{inv.views || 0}</div>
                      <div className="text-[11px] text-[#8B7376]">អ្នកមើល</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FDFBF8] border border-[#F0E6DD]">
                      <div className="text-lg font-bold text-emerald-700">
                        {inv.stats?.attending || 0}
                      </div>
                      <div className="text-[11px] text-[#8B7376]">ចូលរួម</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FDFBF8] border border-[#F0E6DD]">
                      <div className="text-lg font-bold text-amber-700">
                        {inv.stats?.pending || 0}
                      </div>
                      <div className="text-[11px] text-[#8B7376]">រង់ចាំ</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FDFBF8] border border-[#F0E6DD]">
                      <div className="text-lg font-bold text-[#7A1C24]">
                        {inv.wishes?.length || 0}
                      </div>
                      <div className="text-[11px] text-[#8B7376]">ពាក្យជូនពរ</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F2E9E1] flex flex-wrap items-center gap-2">
                  <Link
                    href={`/i/${inv.slug}`}
                    className="px-3.5 py-2 rounded-full bg-[#7A1C24] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#5C1219]"
                  >
                    <Eye className="w-3.5 h-3.5" /> មើលធៀបការ
                  </Link>
                  <Link
                    href={`/edit/${inv.id}`}
                    className="px-3.5 py-2 rounded-full border border-[#E5D8CE] hover:bg-[#F7EFEA] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" /> កែសម្រួល / ប្តូរម៉ូដ
                  </Link>
                  <Link
                    href={`/guests?invitation=${inv.id}`}
                    className="px-3.5 py-2 rounded-full border border-[#E5D8CE] hover:bg-[#F7EFEA] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5" /> ភ្ញៀវ
                  </Link>
                  {!paid && payUrl && (
                    <a
                      href={payUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-full bg-[#229ED9] hover:bg-[#1b8cc2] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" /> បង់ប្រាក់តាម Telegram
                    </a>
                  )}
                  <button
                    onClick={() => copyLink(inv)}
                    className="px-3.5 py-2 rounded-full border border-[#E5D8CE] hover:bg-[#F7EFEA] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {copiedId === inv.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === inv.id ? 'បានចម្លង' : 'ចម្លងតំណ'}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(inv)}
                    className="ml-auto p-2 rounded-full text-red-600 hover:bg-red-50 cursor-pointer"
                    title="លុបធៀបការ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="លុបធៀបការនេះ?"
        description={
          deleteTarget
            ? `តើអ្នកពិតជាចង់លុបធៀបការ "${deleteTarget.groomName} & ${deleteTarget.brideName}" និងបញ្ជីភ្ញៀវរបស់វាមែនទេ?`
            : ''
        }
        confirmLabel="បញ្ជាក់ការលុប"
        loading={deleting}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
