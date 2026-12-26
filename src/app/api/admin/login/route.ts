import { NextResponse } from 'next/server';
import { createAdminSession, loadDb } from '@/lib/db';

export async function POST(req: Request) {
  const db = await loadDb();
  const { email, password } = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };
  if (
    String(email || '').trim().toLowerCase() === db.admin.email.toLowerCase() &&
    password === db.admin.passwordHash
  ) {
    const token = createAdminSession(db.admin.email, db.admin.name);
    return NextResponse.json({ token, admin: { email: db.admin.email, name: db.admin.name } });
  }
  return NextResponse.json({ error: 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ' }, { status: 401 });
}
