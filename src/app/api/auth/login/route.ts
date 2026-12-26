import { NextResponse } from 'next/server';
import {
  createUserSession,
  hashPassword,
  loadDb,
  normalizePhone,
  saveDb,
  toPublicUser,
  verifyPassword,
} from '@/lib/db';

export async function POST(req: Request) {
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as { phone?: string; password?: string };
  const phone = normalizePhone(String(body.phone || ''));
  const password = String(body.password || '');

  if (!phone || !password) {
    return NextResponse.json(
      { error: 'សូមបំពេញលេខទូរស័ព្ទ Telegram និងពាក្យសម្ងាត់' },
      { status: 400 }
    );
  }

  const user = (db.users || []).find((u) => u.phone && normalizePhone(u.phone) === phone);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json(
      { error: 'លេខទូរស័ព្ទ Telegram ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ' },
      { status: 401 }
    );
  }

  if (!user.passwordHash.startsWith('scrypt:')) {
    user.passwordHash = hashPassword(password);
    await saveDb(db);
  }

  const token = createUserSession({
    id: user.id,
    phone: user.phone,
    name: user.name,
    telegramUsername: user.telegramUsername,
  });
  return NextResponse.json({
    token,
    user: toPublicUser(user),
  });
}
