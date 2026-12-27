'use client';

import { useState } from 'react';
import { CheckCircle2, Crown, Lock, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useSite } from '@/context/SiteContext';
import { buildTelegramPaymentUrl, FREE_GUEST_LIMIT, isInvitationPaid } from '@/lib/payment';

interface TelegramUpgradeBannerProps {
  status?: string;
  currentCount: number;
  groomName?: string;
  brideName?: string;
  slug?: string;
  invitationId?: string;
  compact?: boolean;
}

export function TelegramUpgradeBanner({
  status,
  currentCount,
  groomName,
  brideName,
  slug,
  invitationId,
  compact = false,
}: TelegramUpgradeBannerProps) {
  const { bootstrap } = useSite();
  const { user } = useAuth();
  const [missingNotice, setMissingNotice] = useState(false);

  const paid = isInvitationPaid(status);
  const reachedLimit = !paid && currentCount >= FREE_GUEST_LIMIT;
  const remaining = Math.max(0, FREE_GUEST_LIMIT - currentCount);
  const progressPct = Math.min(100, Math.round((currentCount / FREE_GUEST_LIMIT) * 100));

  const telegramUrl = buildTelegramPaymentUrl(bootstrap?.settings?.paymentTelegram, {
    groomName,
    brideName,
    slug,
    invitationId,
    userName: user?.name,
    userPhone: user?.phone,
    telegramUsername: user?.telegramUsername,
  });

  if (paid) {
    return (
      <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs text-emerald-900">
        <div className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>ធៀបការបានបង់ប្រាក់រួចរាល់ · អាចបញ្ចូលភ្ញៀវបានគ្មានដែនកំណត់</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-semibold shrink-0 inline-flex items-center gap-1">
          <Crown className="w-3 h-3" /> Premium
        </span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border p-4 space-y-3 ${
        reachedLimit
          ? 'bg-rose-50/90 border-rose-200 text-rose-950'
          : 'bg-amber-50/80 border-amber-200 text-amber-950'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            {reachedLimit ? (
              <Lock className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <Crown className="w-4 h-4 text-amber-600 shrink-0" />
            )}
            <span>
              {reachedLimit
                ? `គ្រប់ចំនួនភ្ញៀវកំណត់ (${FREE_GUEST_LIMIT}/${FREE_GUEST_LIMIT} នាក់) សម្រាប់កញ្ចប់មិនទាន់បង់ប្រាក់`
                : `កញ្ចប់សាកល្បង៖ អាចបញ្ចូលភ្ញៀវបាន ${currentCount}/${FREE_GUEST_LIMIT} នាក់ (នៅសល់ ${remaining} នាក់)`}
            </span>
          </div>
          {!compact && (
            <p className="text-xs opacity-85 leading-relaxed">
              {reachedLimit
                ? 'សូមចុចប៊ូតុងខាងក្រោមដើម្បីទាក់ទងបង់ប្រាក់តាម Telegram រួចបើកការបញ្ចូលភ្ញៀវគ្មានដែនកំណត់ភ្លាមៗ!'
                : 'បង់ប្រាក់តែម្តងតាម Telegram ដើម្បីដោះសោបញ្ចូលភ្ញៀវបានច្រើននាក់គ្មានដែនកំណត់។'}
            </p>
          )}
        </div>

        {telegramUrl ? (
          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-full bg-[#229ED9] hover:bg-[#1b8cc2] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm transition shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            បង់ប្រាក់តាម Telegram
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setMissingNotice((v) => !v)}
            className="px-4 py-2.5 rounded-full bg-[#229ED9] hover:bg-[#1b8cc2] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm transition shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            បង់ប្រាក់តាម Telegram
          </button>
        )}
      </div>

      {/* Quota Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-black/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            reachedLimit ? 'bg-rose-600' : 'bg-amber-500'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {missingNotice && !telegramUrl && (
        <div className="p-2.5 rounded-xl bg-white/80 border border-black/10 text-[11px] text-[#4B3B3D]">
          មិនទាន់បានកំណត់គណនី Telegram ទទួលការបង់ប្រាក់ទេ។ សូមអ្នកគ្រប់គ្រងចូលទៅ{' '}
          <strong>/admin → ការកំណត់គេហទំព័រ</strong> ហើយបញ្ចូល Telegram Username (ឬកំណត់{' '}
          <code>NEXT_PUBLIC_PAYMENT_TELEGRAM</code>)។
        </div>
      )}
    </div>
  );
}
