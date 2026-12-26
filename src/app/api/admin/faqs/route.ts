import { NextResponse } from 'next/server';
import { loadDb, makeId, saveDb, verifyAdminRequest } from '@/lib/db';
import type { FaqItem } from '@/types';

export async function POST(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: 'ត្រូវការការចូលប្រើរបស់ Admin' }, { status: 401 });
  }
  const db = await loadDb();
  const body = (await req.json().catch(() => ({}))) as Partial<FaqItem>;
  const faq: FaqItem = {
    id: makeId('faq'),
    question: body.question || 'សំណួរថ្មី',
    answer: body.answer || '',
    isActive: body.isActive ?? true,
  };
  db.faqs.push(faq);
  await saveDb(db);
  return NextResponse.json(faq, { status: 201 });
}
