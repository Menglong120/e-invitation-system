import { NextResponse } from 'next/server';
import { loadDb, saveDb, verifyAdminRequest } from '@/lib/db';

export async function POST(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const { scope } = (await req.json().catch(() => ({}))) as {
    scope?: 'invitations' | 'guests' | 'all_user_data';
  };

  if (scope === 'guests') {
    db.guests = [];
  } else if (scope === 'invitations') {
    db.invitations = [];
    db.guests = [];
  } else if (scope === 'all_user_data') {
    db.invitations = [];
    db.guests = [];
  } else {
    return NextResponse.json({ error: 'Invalid clear scope' }, { status: 400 });
  }

  await saveDb(db);
  return NextResponse.json({ ok: true, scope });
}
