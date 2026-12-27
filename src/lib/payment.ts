export const FREE_GUEST_LIMIT = 5;

export function isInvitationPaid(status?: string): boolean {
  return status === 'paid';
}

export function normalizeTelegramHandle(raw?: string): string {
  const value = String(raw || '').trim();
  if (!value) return '';
  return value
    .replace(/^https?:\/\/(www\.)?(t\.me|telegram\.me)\//i, '')
    .replace(/^@+/, '')
    .split(/[/?#]/)[0]
    .trim();
}

export function buildTelegramPaymentUrl(
  configuredHandle?: string,
  info?: {
    groomName?: string;
    brideName?: string;
    slug?: string;
    invitationId?: string;
    userName?: string;
    userPhone?: string;
    telegramUsername?: string;
  }
): string {
  const handle = normalizeTelegramHandle(
    configuredHandle || process.env.NEXT_PUBLIC_PAYMENT_TELEGRAM || ''
  );
  if (!handle) return '';

  const telegramTag = info?.telegramUsername
    ? `@${info.telegramUsername.replace(/^@/, '')}`
    : '';
  const lines = [
    'សួស្តី! ខ្ញុំចង់បង់ប្រាក់ដើម្បីដំឡើងធៀបការអញ្ជើញភ្ញៀវគ្មានដែនកំណត់។',
    info?.userName ? `ឈ្មោះគណនី៖ ${info.userName}` : '',
    info?.userPhone ? `លេខទូរស័ព្ទ៖ ${info.userPhone}` : '',
    telegramTag ? `Telegram៖ ${telegramTag}` : '',
  ].filter(Boolean);

  return `https://t.me/${encodeURIComponent(handle)}?text=${encodeURIComponent(lines.join('\n'))}`;
}
