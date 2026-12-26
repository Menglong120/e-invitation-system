import { NextResponse } from 'next/server';
import { loadDb, saveDb, verifyAdminRequest } from '@/lib/db';
import type { SiteSettings } from '@/types';

export async function PUT(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const patch = (await req.json().catch(() => ({}))) as Partial<SiteSettings>;
  db.settings = { ...db.settings, ...patch };
  await saveDb(db);
  return NextResponse.json(db.settings);
}
