import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb, verifyAdminRequest } from '@/lib/db';
import type { WeddingGuide } from '@/types';

export async function POST(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as Partial<WeddingGuide>;
  const guide: WeddingGuide = {
    id: makeId('guide'),
    title: body.title || 'អត្ថបទណែនាំថ្មី',
    readTime: body.readTime || 'អាន ៤ នាទី',
    category: body.category || 'ផែនការ',
    summary: body.summary || '',
    isActive: body.isActive ?? true,
  };
  db.guides.unshift(guide);
  await saveDb(db);
  return NextResponse.json(guide, { status: 201 });
}
