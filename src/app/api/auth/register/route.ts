import { NextResponse } from 'next/server';
import {
  createUserSession,
  hashPassword,
  isValidPhone,
  loadDb,
  makeId,
  normalizePhone,
  saveDb,
  toPublicUser,
} from '@/lib/db';

export async function POST(req: Request) {
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    phone?: string;
    password?: string;
  };

  const name = String(body.name || '').trim();
  const phone = normalizePhone(String(body.phone || ''));
  const password = String(body.password || '');

  if (!name || !isValidPhone(phone) || password.length < 4) {
    return NextResponse.json(
      { error: 'សូមបំពេញឈ្មោះ លេខទូរស័ព្ទ Telegram ត្រឹមត្រូវ និងពាក្យសម្ងាត់ (យ៉ាងតិច ៤ តួអក្សរ)' },
      { status: 400 }
    );
  }

  db.users = db.users || [];
  if (db.users.some((u) => u.phone && normalizePhone(u.phone) === phone)) {
    return NextResponse.json(
      { error: 'លេខទូរស័ព្ទ Telegram នេះមានគណនីរួចហើយ' },
      { status: 409 }
    );
  }

  const user = {
    id: makeId('user'),
    name,
    phone,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  db.users.unshift(user);
  await saveDb(db);

  const token = createUserSession({
    id: user.id,
    phone: user.phone,
    name: user.name,
  });
  return NextResponse.json(
    {
      token,
      user: toPublicUser(user),
    },
    { status: 201 }
  );
}
