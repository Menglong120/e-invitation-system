import { NextResponse } from 'next/server';
import { createAdminSession, hashPassword, loadDb, saveDb, verifyPassword } from '@/lib/db';

export async function POST(req: Request) {
  const db = await loadDb();
  const { email, password } = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };
  const rawPassword = String(password || '');
  if (
    String(email || '').trim().toLowerCase() === db.admin.email.toLowerCase() &&
    verifyPassword(rawPassword, db.admin.passwordHash)
  ) {
    if (!db.admin.passwordHash.startsWith('scrypt:')) {
      db.admin.passwordHash = hashPassword(rawPassword);
      await saveDb(db);
    }
    const token = createAdminSession(db.admin.email, db.admin.name);
    return NextResponse.json({ token, admin: { email: db.admin.email, name: db.admin.name } });
  }
  return NextResponse.json({ error: 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ' }, { status: 401 });
}
