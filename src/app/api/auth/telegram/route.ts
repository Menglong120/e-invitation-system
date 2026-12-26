import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  createUserSession,
  hashPassword,
  loadDb,
  makeId,
  saveDb,
  toPublicUser,
} from '@/lib/db';
import type { TelegramAuthPayload } from '@/types';

const MAX_AUTH_AGE_SECONDS = 24 * 60 * 60; // 24 hours

function verifyTelegramSignature(payload: TelegramAuthPayload, botToken: string): boolean {
  if (!payload.hash || !payload.id || !payload.auth_date) return false;

  const authDate = Number(payload.auth_date);
  if (!Number.isFinite(authDate)) return false;
  if (Math.abs(Date.now() / 1000 - authDate) > MAX_AUTH_AGE_SECONDS) {
    return false;
  }

  const entries: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(payload)) {
    if (key === 'hash' || value === undefined || value === null || value === '') continue;
    entries.push([key, String(value)]);
  }
  entries.sort(([a], [b]) => a.localeCompare(b));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join('\n');

  const secretKey = crypto.createHash('sha256').update(botToken).digest();
  const expectedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  const receivedBuf = Buffer.from(String(payload.hash), 'utf8');
  const expectedBuf = Buffer.from(expectedHash, 'utf8');
  if (receivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(receivedBuf, expectedBuf);
}

export async function POST(req: Request) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    return NextResponse.json(
      { error: 'មិនទាន់បានកំណត់ TELEGRAM_BOT_TOKEN នៅលើម៉ាស៊ីនមេទេ' },
      { status: 503 }
    );
  }

  const payload = (await req.json().catch(() => null)) as TelegramAuthPayload | null;
  if (!payload || !verifyTelegramSignature(payload, botToken)) {
    return NextResponse.json(
      { error: 'ការផ្ទៀងផ្ទាត់ Telegram មិនត្រឹមត្រូវ ឬផុតកំណត់' },
      { status: 401 }
    );
  }

  const telegramId = String(payload.id);
  const fullName =
    [payload.first_name, payload.last_name].filter(Boolean).join(' ').trim() ||
    payload.username ||
    `Telegram ${telegramId}`;
  const telegramUsername = payload.username ? String(payload.username).replace(/^@/, '') : undefined;
  const telegramPhotoUrl = payload.photo_url ? String(payload.photo_url) : undefined;

  const db = await loadDb();
  db.users = db.users || [];

  let user = db.users.find((u) => u.telegramId === telegramId);
  if (user) {
    let changed = false;
    if (fullName && user.name !== fullName) {
      user.name = fullName;
      changed = true;
    }
    if (telegramUsername && user.telegramUsername !== telegramUsername) {
      user.telegramUsername = telegramUsername;
      changed = true;
    }
    if (telegramPhotoUrl && user.telegramPhotoUrl !== telegramPhotoUrl) {
      user.telegramPhotoUrl = telegramPhotoUrl;
      changed = true;
    }
    if (changed) {
      await saveDb(db);
    }
  } else {
    user = {
      id: makeId('user'),
      name: fullName,
      phone: '',
      telegramId,
      telegramUsername,
      telegramPhotoUrl,
      passwordHash: hashPassword(crypto.randomBytes(32).toString('hex')),
      createdAt: new Date().toISOString(),
    };
    db.users.unshift(user);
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
