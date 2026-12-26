import { NextResponse } from 'next/server';
import { createUserSession, loadDb, saveDb, verifyPassword } from '@/lib/db';

export async function POST(req: Request) {
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  // Ensure default demo user exists for older db.json files
  if (!db.users) {
    db.users = [
      {
        id: 'user-demo-1',
        name: 'សុខ ដារ៉ា & ចាន់ សុខា',
        email: 'dara.sokha@example.com',
        passwordHash: '123456',
        createdAt: new Date().toISOString(),
      },
    ];
    await saveDb(db);
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ' }, { status: 401 });
  }

  const token = createUserSession({ id: user.id, email: user.email, name: user.name });
  return NextResponse.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
  });
}
