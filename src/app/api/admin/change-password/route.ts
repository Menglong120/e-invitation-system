import { NextResponse } from 'next/server';
import { hashPassword, loadDb, saveDb, verifyAdminRequest, verifyPassword } from '@/lib/db';

export async function POST(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const { currentPassword, newPassword, newEmail } = (await req.json().catch(() => ({}))) as {
    currentPassword?: string;
    newPassword?: string;
    newEmail?: string;
  };
  if (!verifyPassword(String(currentPassword || ''), db.admin.passwordHash)) {
    return NextResponse.json({ error: 'ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវទេ' }, { status: 400 });
  }
  if (newPassword && newPassword.length >= 4) {
    db.admin.passwordHash = hashPassword(newPassword);
  }
  if (newEmail) {
    db.admin.email = String(newEmail).trim();
  }
  await saveDb(db);
  return NextResponse.json({ ok: true, email: db.admin.email });
}
