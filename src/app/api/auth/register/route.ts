import { NextResponse } from 'next/server';
import { createUserSession, hashPassword, loadDb, makeId, saveDb } from '@/lib/db';

export async function POST(req: Request) {
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    email?: string;
    password?: string;
  };

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!name || !email || password.length < 4) {
    return NextResponse.json(
      { error: 'សូមបំពេញឈ្មោះ អ៊ីមែល និងពាក្យសម្ងាត់ (យ៉ាងតិច ៤ តួអក្សរ)' },
      { status: 400 }
    );
  }

  db.users = db.users || [];
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    return NextResponse.json({ error: 'អ៊ីមែលនេះមានគណនីរួចហើយ' }, { status: 409 });
  }

  const user = {
    id: makeId('user'),
    name,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  db.users.unshift(user);
  await saveDb(db);

  const token = createUserSession({ id: user.id, email: user.email, name: user.name });
  return NextResponse.json(
    {
      token,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
    },
    { status: 201 }
  );
}
